// @refresh reset
import { useState, useEffect, useRef } from 'react'
import { TWEAK_DEFAULTS, PRESETS } from './constants.js'
import {
  calcAutonomy, advanceClockMins, hubAdvance, hubApplyActionEffects,
  hubActionLog, hubActionMinutes, actionOnlyChangesInventory,
  legacyServiceStatus, currentLocationId, currentClock,
  makeRetireSummary, clamp,
} from './helpers.js'
import {
  checkGameOver, weatherMults, rollWeather, getConnections,
  rollRouteEvent, calculateRouteCost,
  getNodes, getRoutes, getActions, getPackItems, getWeatherMeta, getWorldDb,
} from './engineApi.js'
import { playClick }    from './sounds.js'
import Banner            from './components/Banner.jsx'
import LeftPanel         from './components/LeftPanel.jsx'
import JournalPanel      from './components/JournalPanel.jsx'
import RightPanel        from './screens/RightPanel.jsx'
import PhaseTabs         from './screens/PhaseTabs.jsx'
import StartScreen       from './screens/StartScreen.jsx'
import RetireConfirmModal from './modals/RetireConfirmModal.jsx'
import ServiceModal       from './modals/ServiceModal.jsx'
import TweaksPanel        from './modals/TweaksPanel.jsx'

const STORAGE_KEY = 'ga_slice_v2'

// ── Decorative SVG background ──
function ContourBackground() {
  return (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0, opacity: .18 }} preserveAspectRatio="none" viewBox="0 0 1280 720">
      <defs>
        <radialGradient id="ga-vign" cx="50%" cy="40%" r="80%">
          <stop offset="0%"   stopColor="#1a1208" stopOpacity="0"/>
          <stop offset="100%" stopColor="#000"    stopOpacity="1"/>
        </radialGradient>
      </defs>
      {Array.from({ length: 14 }).map((_, i) => {
        const y    = 80 + i * 60 + Math.sin(i * 1.3) * 30
        const wave = `M -50 ${y} Q 200 ${y - 40 + i * 3} 460 ${y + 20 - i * 2} T 980 ${y - 10} T 1380 ${y + 30}`
        return <path key={i} d={wave} stroke="#3a2c18" strokeWidth=".6" fill="none" opacity={.5 + i * .02}/>
      })}
      <rect width="1280" height="720" fill="url(#ga-vign)"/>
    </svg>
  )
}

// ── State helpers ──
function makeState(p = 'fresh') {
  const base = { ...PRESETS[p] || PRESETS.fresh }
  base.currentNode         = base.node
  base.hours_without_rest  = base.hwr || 0
  return { ...base, morale: base.morale ?? 65, electrolytes: base.electrolytes || 0, currentRoute: null, routeProgressKm: 0, currentSectionId: null, modal: null, feedback: null, log: null, status: 'playing', is_over: false, over_reason: null, is_won: false }
}

function syncLoadedState(s) {
  const node       = s.node || s.currentNode || 'lieja'
  const hwr        = s.hwr ?? s.hours_without_rest ?? 0
  const isRetired  = s.status === 'retired' || s.status === 'DNF' || s.over_reason === 'retired'
  const isOver     = Boolean(s.is_over || s.status === 'lost' || isRetired)
  return {
    ...s, node, currentNode: node, hwr, hours_without_rest: hwr,
    morale: clamp(s.morale ?? 65),
    electrolytes: Number.isFinite(Number(s.electrolytes)) ? Math.max(0, Number(s.electrolytes)) : 0,
    status: s.is_won ? 'won' : isRetired ? 'retired' : isOver ? 'lost' : s.status || 'playing',
    is_over: isOver,
  }
}

export default function App() {
  const [tw,          setTw]          = useState(TWEAK_DEFAULTS)
  const [tweaksOpen,  setTweaksOpen]  = useState(false)
  const [screen,      setScreen]      = useState('start')
  const [hasSave]                      = useState(() => {
    try { return Boolean(localStorage.getItem(STORAGE_KEY)) } catch { return false }
  })
  const [gs,          setGs]          = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) return syncLoadedState(JSON.parse(saved))
    } catch {}
    return makeState()
  })
  const [activePhase, setActivePhase] = useState(() => gs.phase === 'depart' ? 'depart' : 'prepare')
  const [flashes,     setFlashes]     = useState({})
  const [clockSecond, setClockSecond] = useState(0)
  const prevStats          = useRef({})
  const hubMinuteRemainder = useRef(0)

  // Global click sound — fires on any interactive element
  useEffect(() => {
    function onAnyClick(e) {
      const el = e.target
      if (!el) return
      const interactive = el.closest('button, a, [role="button"]')
      const hasCursor = interactive || window.getComputedStyle(el).cursor === 'pointer'
      if (hasCursor) playClick()
    }
    document.addEventListener('click', onAnyClick, true)
    return () => document.removeEventListener('click', onAnyClick, true)
  }, [])

  // Persist + detect stat changes for delta flashes
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(gs)) } catch {}
    const STAT_KEYS = ['energy', 'hydration', 'nutrition', 'bike_condition', 'money']
    const newFlash  = {}
    for (const k of STAT_KEYS) {
      const prev = prevStats.current[k], curr = gs[k] || 0
      if (prev !== undefined && Math.abs(curr - prev) > 0.4) newFlash[k] = { delta: curr - prev, id: Date.now() + k }
    }
    if (Object.keys(newFlash).length) setFlashes(f => ({ ...f, ...newFlash }))
    prevStats.current = { energy: gs.energy, hydration: gs.hydration, nutrition: gs.nutrition, bike_condition: gs.bike_condition, money: gs.money }
  }, [gs])

  // Passive hub decay every 15s real time
  useEffect(() => {
    let last = Date.now()
    const timer = setInterval(() => {
      const now = Date.now(), minutes = (now - last) / 60000; last = now
      hubMinuteRemainder.current += minutes
      const whole = Math.floor(hubMinuteRemainder.current)
      if (whole < 1) return
      hubMinuteRemainder.current -= whole
      setGs(s => {
        if (screen === 'start') return s
        if (s.is_over || s.is_won || s.phase === 'depart') return s
        return syncLoadedState(hubAdvance(s, whole))
      })
    }, 15000)
    return () => clearInterval(timer)
  }, [screen])

  // Clock ticker
  useEffect(() => {
    if (gs.is_over || gs.is_won || gs.status === 'retired') return
    const timer = setInterval(() => setClockSecond(s => (s + 1) % 60), 1000)
    return () => clearInterval(timer)
  }, [gs.is_over, gs.is_won, gs.status])

  // Edit mode bridge
  useEffect(() => {
    function h(e) {
      if (e.data?.type === '__activate_edit_mode')   setTweaksOpen(true)
      if (e.data?.type === '__deactivate_edit_mode') setTweaksOpen(false)
    }
    window.addEventListener('message', h)
    window.parent.postMessage({ type: '__edit_mode_available' }, '*')
    return () => window.removeEventListener('message', h)
  }, [])

  function syncState(s) { return syncLoadedState(s) }
  function patch(o)     { setGs(s => syncState({ ...s, ...o })) }
  function changePhase(phase) {
    setActivePhase(phase)
    patch({ phase })
  }

  function requestRetire()  { setGs(s => syncState({ ...s, modal: { type: 'retire' } })) }
  function confirmRetire()  {
    setGs(s => {
      if (s.is_won || s.status === 'retired') return s
      return syncState({ ...s, status: 'retired', is_over: true, is_won: false, over_reason: 'retired', selectedDestination: null, selectedRoute: null, phase: 'retired', modal: null, feedback: null, retiredSummary: makeRetireSummary(s) })
    })
  }

  function usePackItem(key) {
    const PACK_ITEMS = getPackItems()
    const ACTIONS    = getActions()
    const item = PACK_ITEMS.find(i => i.key === key); if (!item) return
    const act  = ACTIONS[item.action];                if (!act)  return
    setGs(s => {
      if (s.is_over) return s
      // Use item.key for availability check and decrement — not act.inv —
      // so snack/dry_fruits/prepared_meal consume themselves, not gs.food
      if ((s[item.key] || 0) < 1)
        return { ...s, feedback: { msg: `✗  No ${item.label} left`, col: 'var(--orange)', key: Date.now() } }
      const before = { ...s }
      let n = { ...s }
      n[item.key] = (n[item.key] || 0) - 1
      const minutes = hubActionMinutes(item.action, act.time)
      n = hubAdvance(n, minutes)
      n = hubApplyActionEffects(n, item.action, act)
      const reason = checkGameOver(n); if (reason) return { ...n, is_over: true, over_reason: reason }
      return { ...n, log: hubActionLog(item.label, before, n, minutes), feedback: { msg: `✓  ${item.label}`, col: 'var(--green)', key: Date.now() } }
    })
  }

  function executeService(id) {
    const worldDb = getWorldDb()
    if (worldDb?.getOption?.(id)) {
      setGs(s => {
        try {
          if (s.is_over || s.is_won) return s
          const result = worldDb.applyServiceOption(id, s)
          if (!result.ok) return { ...s, modal: null, feedback: { msg: `✗  ${result.message}`, col: 'var(--orange)', key: Date.now() } }
          const reason = checkGameOver(result.state)
          if (reason) return { ...result.state, is_over: true, over_reason: reason }
          return { ...result.state, log: result.log, feedback: { msg: `✓  ${result.option.label}`, col: 'var(--green)', key: Date.now() } }
        } catch (err) {
          console.error('[GA] Service failed:', err)
          return { ...s, modal: null, feedback: { msg: `✗  ${err?.message || 'Service failed'}`, col: 'var(--red)', key: Date.now() } }
        }
      })
      return
    }
    const ACTIONS = getActions()
    const act = ACTIONS[id]; if (!act) return
    setGs(s => {
      if (s.is_over) return s
      const status = legacyServiceStatus(act, s)
      if (status && !status.isOpen) return { ...s, modal: null, feedback: { msg: `✗  ${status.label}`, col: 'var(--orange)', key: Date.now() } }
      if (act.money > 0 && s.money < act.money) return { ...s, modal: null, feedback: { msg: '✗  Not enough money', col: 'var(--red)', key: Date.now() } }
      const before = { ...s }
      let n = { ...s, modal: null }
      if (act.money > 0) n.money = Math.max(0, n.money - act.money)
      for (const [k, v] of Object.entries(act.gain || {})) n[k] = (n[k] || 0) + v
      const minutes = hubActionMinutes(id, act.time)
      n = actionOnlyChangesInventory(act) ? syncState({ ...n, ...advanceClockMins(n, minutes) }) : hubAdvance(n, minutes)
      n = hubApplyActionEffects(n, id, act)
      const reason = checkGameOver(n); if (reason) return { ...n, is_over: true, over_reason: reason }
      return { ...n, log: hubActionLog(act.label, before, n, minutes), feedback: { msg: `✓  ${act.label}`, col: 'var(--green)', key: Date.now() } }
    })
  }

  function confirmServiceCart(lines) {
    const worldDb = getWorldDb()
    setGs(s => {
      try {
        if (s.is_over || s.is_won) return s
        const serviceId = s.modal?.type
        if (!worldDb?.getService?.(serviceId)) return s
        const locationId = currentLocationId(s)
        const clock = currentClock(s)
        const status = worldDb.getServiceStatus?.(serviceId, locationId, clock)
        if (status && !status.isOpen) {
          return { ...s, modal: null, feedback: { msg: `✗  ${status.label}`, col: 'var(--orange)', key: Date.now() } }
        }

        const available = new Map((worldDb.getServiceOptions?.(serviceId, locationId, clock) || []).map(option => [option.id, option]))
        const selected = (lines || [])
          .map(line => ({ option: available.get(line.id), qty: Math.max(0, Math.floor(Number(line.qty) || 0)) }))
          .filter(line => line.option && line.qty > 0)

        if (!selected.length) return { ...s, modal: null }

        for (const line of selected) {
          const stock = Number(line.option.stock ?? line.option.maxStock)
          if (Number.isFinite(stock) && line.qty > stock) {
            return { ...s, feedback: { msg: `✗  Only ${stock} ${line.option.label} in stock`, col: 'var(--orange)', key: Date.now() } }
          }
        }

        const total = selected.reduce((sum, line) => sum + (Number(line.option.cost) || 0) * line.qty, 0)
        if (total > (s.money || 0)) {
          return { ...s, feedback: { msg: '✗  Not enough money', col: 'var(--red)', key: Date.now() } }
        }

        const before = { ...s }
        const minutes = Math.max(...selected.map(line => Number(line.option.timeMinutes) || 0), 0)
        let next = syncState({ ...s, modal: null, money: Math.max(0, (s.money || 0) - total), ...advanceClockMins(s, minutes) })

        for (const line of selected) {
          const inventory = line.option.effects?.inventory || {}
          for (const [itemId, amount] of Object.entries(inventory)) {
            next[itemId] = Math.max(0, (next[itemId] || 0) + (Number(amount) || 0) * line.qty)
          }
        }

        const label = selected.map(line => `${line.qty} ${line.option.label}`).join(', ')
        next.log = {
          type: 'service_option',
          label: 'Supermarket purchase',
          minutes,
          message: `${label} added to the pack. $${total.toFixed(0)} spent.`,
          before,
          after: next,
          time: `Day ${next.day} ${String(next.hour).padStart(2, '0')}:${String(next.minute).padStart(2, '0')}`,
          morale: window.getMoraleInfo?.(next)?.label || '',
        }
        next.feedback = { msg: `✓  Bought ${selected.reduce((sum, line) => sum + line.qty, 0)} supplies`, col: 'var(--green)', key: Date.now() }
        return next
      } catch (err) {
        console.error('[GA] Cart purchase failed:', err)
        return { ...s, feedback: { msg: '✗  Purchase failed', col: 'var(--red)', key: Date.now() } }
      }
    })
  }

  function travelTo(destId) {
    setActivePhase('prepare')
    const ROUTES = getRoutes()
    const NODES  = getNodes()
    setGs(s => {
      if (s.is_over) return s
      const route   = ROUTES[`${s.node}:${destId}`]; if (!route) return s
      const cost    = calculateRouteCost(route, s)
      const before  = { energy: s.energy, hydration: s.hydration, nutrition: s.nutrition, bike_condition: s.bike_condition, money: s.money }
      let n = { ...s }
      n.energy         = clamp(s.energy         - cost.energy)
      n.hydration      = clamp(s.hydration      - cost.hydration)
      n.nutrition      = clamp(s.nutrition      - cost.nutrition)
      n.bike_condition = clamp(s.bike_condition - cost.bike)
      const evtRoll = rollRouteEvent(route, s, cost)
      let evtLabel = null
      if (evtRoll) {
        for (const [k, v] of Object.entries(evtRoll.fx  || {})) n[k] = clamp(n[k] + v)
        for (const [k, v] of Object.entries(evtRoll.inv || {})) n[k === 'money' ? 'money' : k] = (n[k === 'money' ? 'money' : k] || 0) + v
        evtLabel = evtRoll.label
      }
      const wNeed = cost.waterNeed ?? Math.max(0, Math.floor(route.km / 20) + (s.weather === 'heat' ? 1 : 0))
      const fNeed = cost.foodNeed  ?? Math.max(0, Math.floor(route.time / 80))
      n.water = Math.max(0, (n.water || 0) - Math.min(wNeed, n.water || 0))
      n.food  = Math.max(0, (n.food  || 0) - Math.min(fNeed, n.food  || 0))
      const adjMin = cost.time ?? Math.round(route.time * (weatherMults(s.weather).t || 1))
      Object.assign(n, advanceClockMins(n, adjMin))
      n.hwr = (s.hwr || 0) + adjMin / 60
      n.hours_without_rest = n.hwr
      n.weather       = rollWeather()
      n.currentRoute  = route
      n.routeProgressKm   = route.km
      n.currentSectionId  = null
      const reason = checkGameOver(n); if (reason) return { ...n, is_over: true, over_reason: reason }
      n.node = destId; n.currentNode = destId
      n.visited = [...new Set([...s.visited, destId])]
      n.phase   = 'prepare'
      if (destId === 'charleville') { n.is_won = true; n.status = 'won' }
      n.log      = { before, after: { energy: n.energy, hydration: n.hydration, nutrition: n.nutrition, bike_condition: n.bike_condition, money: n.money }, event: evtLabel, dest: NODES[destId]?.label, physical: cost }
      n.feedback = { msg: `→  Arrived at ${NODES[destId]?.label}`, col: 'var(--blue)', key: Date.now() }
      return n
    })
  }

  function reset(p = 'fresh') {
      localStorage.removeItem(STORAGE_KEY)
    hubMinuteRemainder.current = 0
    setClockSecond(0)
    setGs(makeState(p))
    setActivePhase('prepare')
    setFlashes({})
  }

  const NODES        = getNodes()
  const WEATHER_META = getWeatherMeta()
  const node     = NODES[gs.node]
  const wMeta    = WEATHER_META[gs.weather] || WEATHER_META.clear || {}
  const conns    = getConnections(gs)
  const autonomy = calcAutonomy(gs)

  if (screen === 'start') {
    return (
      <StartScreen
        hasSave={hasSave}
        onNewRide={() => { reset('fresh'); setScreen('hub') }}
        onContinueRide={() => setScreen('hub')}
      />
    )
  }

  return (
    <div className="ga-shell">
      <ContourBackground />
      <Banner gs={gs} node={node} wMeta={wMeta} moneyFlash={flashes.money} onRetire={requestRetire} />
      {!gs.is_over && !gs.is_won && gs.status !== 'retired' && (
        <div className="phase-switcher-wrap">
          <PhaseTabs phase={activePhase} onPhase={changePhase} />
        </div>
      )}
      <div className="ga-main">
        {activePhase === 'prepare' && (
          <LeftPanel
            gs={gs} tw={tw} autonomy={autonomy} flashes={flashes}
            onUseItem={usePackItem}
            onFlashDone={k => setFlashes(f => { const n = { ...f }; delete n[k]; return n })}
          />
        )}
        <RightPanel
          gs={gs} conns={conns} wMeta={wMeta} tw={tw}
          activePhase={activePhase}
          onTravel={travelTo}
          onOpenModal={type => patch({ modal: { type, actions: NODES[gs.node]?.services?.[type] || [] } })}
          onReset={reset}
        />
        {activePhase === 'prepare' && <JournalPanel gs={gs} node={node} autonomy={autonomy} />}
      </div>
      {gs.modal?.type === 'retire'
        ? <RetireConfirmModal gs={gs} onClose={() => patch({ modal: null })} onConfirm={confirmRetire} />
        : gs.modal && <ServiceModal gs={gs} onClose={() => patch({ modal: null })} onExecute={executeService} onConfirmCart={confirmServiceCart} />
      }
      {tweaksOpen && (
        <TweaksPanel gs={gs} tw={tw} setTw={setTw} onReset={reset}
          onPatch={o => setGs(s => syncState({ ...s, ...o, modal: null, feedback: null, log: null, is_over: false, is_won: false, status: 'playing' }))}
        />
      )}
    </div>
  )
}
