import { useEffect, useMemo, useRef, useState } from 'react'
import { getWorldDb, calculateRouteCost } from '../engineApi.js'
import { GameIcon } from '../icons/index.js'

const ROUTE_NOTES = {
  lieja: 'Expedition start. Full preparation options before the road narrows.',
  huy: 'River town. A practical early resupply before Namur.',
  namur: 'Strategic junction. The first serious route decisions begin here.',
  vallee_sauvage: 'Remote bivouac. Quiet, exposed, and light on services.',
  anhee: 'Rural waypoint. A simple line along the Meuse.',
  ciney: 'Workshop town. Useful maintenance before rougher riding.',
  rochefort: 'Recovery hub. Caves, coffee, and a safer reset.',
  dinant: 'Riverside hub. Beautiful, emotional, and useful before the border.',
  givet: 'Border transition. Last reliable place before forest isolation.',
  revin: 'Forest campsite. Limited supplies, good for recovery.',
  bogny: 'Exposed sector. Treat it as rough simulation terrain.',
  charleville: 'Finish city. Complete recovery and end-of-route services.',
}

const FALLBACK_EDGES = [
  ['lieja', 'huy', 'road', 'easy', 25],
  ['huy', 'namur', 'road', 'easy', 28],
  ['namur', 'vallee_sauvage', 'gravel', 'hard', 18],
  ['vallee_sauvage', 'dinant', 'gravel', 'hard', 14],
  ['namur', 'ciney', 'mixed', 'medium', 28],
  ['ciney', 'rochefort', 'gravel', 'medium', 22],
  ['rochefort', 'dinant', 'mixed', 'medium', 25],
  ['namur', 'anhee', 'road', 'easy', 15],
  ['anhee', 'dinant', 'road', 'easy', 12],
  ['dinant', 'givet', 'road', 'medium', 25],
  ['givet', 'revin', 'mixed', 'easy', 18],
  ['revin', 'charleville', 'road', 'medium', 20],
  ['givet', 'bogny', 'gravel', 'hard', 20],
  ['bogny', 'charleville', 'gravel', 'hard', 16],
]

const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : ''
const findNode = (nodes, id) => nodes.find(n => n.id === id)
const findEdge = (edges, aId, bId) => {
  const e = edges.find(([a, b]) => (a === aId && b === bId) || (a === bId && b === aId))
  return e ? { surface: e[2], diff: e[3], km: e[4] } : null
}

function computeKnown(prog, edges) {
  const set = new Set(prog.visited)
  prog.visited.forEach(v => edges.forEach(([a, b]) => {
    if (a === v) set.add(b)
    if (b === v) set.add(a)
  }))
  return set
}

function nodeState(n, prog, knownIds, edges) {
  if (n.id === prog.current) return 'current'
  if (prog.visited.includes(n.id)) return 'visited'
  if (knownIds.has(n.id)) {
    const neighbour = edges.some(([a, b]) => (a === n.id && prog.visited.includes(b)) || (b === n.id && prog.visited.includes(a)))
    return neighbour ? 'available' : 'rumoured'
  }
  const neighbourOfKnown = edges.some(([a, b]) => (a === n.id && knownIds.has(b)) || (b === n.id && knownIds.has(a)))
  return neighbourOfKnown ? 'rumoured' : 'hidden'
}

function buildRouteNodes() {
  const source = window.NODES || {}
  const worldDb = getWorldDb()
  return Object.keys(source).map(id => {
    const node = source[id] || {}
    const loc = worldDb?.getLocation(id) || {}
    const sp = loc.screenPosition || {}
    const services = Object.keys(node.services || {})
    return {
      id,
      label: node.label || id,
      x: sp.x ?? 0.5,
      y: sp.y ?? 0.5,
      type: node.type || loc.placeType || 'stop',
      services,
      elev: loc.altitudeM || 120,
      notes: ROUTE_NOTES[id] || node.role || 'Unknown road segment.',
    }
  })
}

function buildRouteEdges() {
  const raw = window.ROUTES_RAW || []
  const edges = raw.map(r => [r.f, r.t, r.surf, r.diff, r.km])
  return edges.length ? edges : FALLBACK_EDGES
}

function buildProgress(gs) {
  return {
    current: gs.node || gs.currentNode || 'lieja',
    visited: [...new Set([...(gs.visited || []), gs.node || gs.currentNode || 'lieja'])],
  }
}

function weatherFromGame(gs) {
  const hour = Number(gs.hour ?? 12)
  const weather = gs.weather || 'clear'
  const isRain = weather === 'rain'
  return {
    rain: isRain,
    wind: isRain || weather === 'wind',
    fog: isRain || (weather === 'rain' && (hour <= 9 || hour >= 18)),
    heat: weather === 'heat',
    label: weather === 'clear' ? 'Clear' : cap(weather),
  }
}


export default function DepartPhase({ gs, onTravel }) {
  const [selectedId, setSelectedId] = useState(null)
  const [hoverId, setHoverId] = useState(null)
  const routeNodes = buildRouteNodes()
  const routeEdges = useMemo(() => buildRouteEdges(), [])
  const progress = useMemo(() => buildProgress(gs), [gs])
  const weather = useMemo(() => weatherFromGame(gs), [gs])
  const knownIds = useMemo(() => computeKnown(progress, routeEdges), [progress, routeEdges])
  const nodes = useMemo(() => routeNodes.map(n => ({ ...n, state: nodeState(n, progress, knownIds, routeEdges) })), [routeNodes, progress, knownIds, routeEdges])
  const selected = nodes.find(n => n.id === selectedId && n.state !== 'hidden')

  return (
    <div className={`route-map-shell route-map-shell--${gs.weather || 'clear'}`}>
      <MapStage
        nodes={nodes}
        edges={routeEdges}
        progress={progress}
        weather={weather}
        selectedId={selected?.id || null}
        hoverId={hoverId}
        setHoverId={setHoverId}
        onClickNode={n => n.state !== 'hidden' && setSelectedId(n.id)}
      />
      <WeatherBadgeStrip weather={weather} gs={gs} />
      <Legend progress={progress} nodes={nodes} edges={routeEdges} />
      <MapControls />
      {selected && (
        <BriefingPanel
          key={selected.id}
          node={selected}
          fromNode={findNode(nodes, progress.current)}
          edge={findEdge(routeEdges, progress.current, selected.id)}
          weather={weather}
          gs={gs}
          onTravel={onTravel}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  )
}

function MapStage({ nodes, edges, progress, weather, selectedId, hoverId, setHoverId, onClickNode }) {
  const stageRef = useRef(null)
  const [size, setSize] = useState({ w: 1280, h: 720 })

  useEffect(() => {
    function measure() {
      if (!stageRef.current) return
      const r = stageRef.current.getBoundingClientRect()
      setSize({ w: r.width, h: r.height })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const px = n => ({ x: n.x * size.w, y: n.y * size.h })

  return (
    <div ref={stageRef} className="route-map-stage">
      <div className="route-map-raster" />
      <div className="route-map-veil" />
      <FogOfWar nodes={nodes} size={size} />
      {weather.fog && <FogLayer size={size} nodes={nodes} />}
      {weather.rain && <RainLayer size={size} nodes={nodes} />}
      {weather.wind && <WindLayer size={size} />}
      <svg width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} className="route-map-svg">
        <defs>
          <filter id="routeAmberGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {edges.map(([aId, bId, surface, diff, km], i) => {
          const a = nodes.find(n => n.id === aId)
          const b = nodes.find(n => n.id === bId)
          if (!a || !b || (a.state === 'hidden' && b.state === 'hidden')) return null
          const selected = selectedId && ((aId === progress.current && bId === selectedId) || (bId === progress.current && aId === selectedId))
          const hover = hoverId && ((aId === progress.current && bId === hoverId) || (bId === progress.current && aId === hoverId))
          const traveled = progress.visited.includes(aId) && progress.visited.includes(bId)
          const known = a.state !== 'hidden' && b.state !== 'hidden'
          return <EdgePath key={i} A={px(a)} B={px(b)} idx={i} isSelected={selected} isHover={hover} isTraveled={traveled} isKnown={known} surface={surface} diff={diff} km={km} />
        })}
        {nodes.map(n => (
          <NodeMark
            key={n.id}
            n={n}
            p={px(n)}
            isSelected={selectedId === n.id}
            isHover={hoverId === n.id}
            onEnter={() => setHoverId(n.id)}
            onLeave={() => setHoverId(null)}
            onClick={() => onClickNode(n)}
          />
        ))}
      </svg>
      {hoverId && hoverId !== selectedId && <HoverPreview node={nodes.find(n => n.id === hoverId)} edges={edges} progress={progress} size={size} />}
    </div>
  )
}

function EdgePath({ A, B, idx, isSelected, isHover, isTraveled, isKnown, km }) {
  const dx = B.x - A.x
  const dy = B.y - A.y
  const len = Math.max(Math.hypot(dx, dy), 1)
  const sign = idx % 2 === 0 ? 1 : -1
  const wobble = Math.sin(idx * 1.7) * .06 + .10
  const ox = -dy / len * wobble * len * sign
  const oy = dx / len * wobble * len * sign
  const c1 = { x: A.x + dx * .35 + ox * .7, y: A.y + dy * .35 + oy * .7 }
  const c2 = { x: A.x + dx * .65 + ox * 1.1, y: A.y + dy * .65 + oy * 1.1 }
  const d = `M ${A.x} ${A.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${B.x} ${B.y}`
  let stroke = 'rgba(232,210,170,.18)'
  let width = .9
  let dash = '2 6'
  if (!isKnown) { stroke = 'rgba(232,210,170,.08)'; width = .7; dash = '1 9' }
  if (isTraveled) { stroke = 'rgba(184,168,128,.35)'; width = 1; dash = null }
  if (isHover) { stroke = 'rgba(224,165,90,.65)'; width = 1.6; dash = '4 7' }
  if (isSelected) { stroke = 'rgba(240,196,122,.95)'; width = 2; dash = '6 6' }
  const labelX = (c1.x + c2.x) / 2
  const labelY = (c1.y + c2.y) / 2

  return (
    <g>
      {isSelected && <path d={d} stroke="rgba(224,165,90,.45)" strokeWidth="6" fill="none" filter="url(#routeAmberGlow)" opacity=".55" />}
      <path d={d} stroke={stroke} strokeWidth={width} strokeDasharray={dash || undefined} fill="none" strokeLinecap="round" className={isSelected ? 'route-map-draw-line' : ''} />
    </g>
  )
}

function NodeMark({ n, p, isSelected, isHover, onEnter, onLeave, onClick }) {
  if (n.state === 'hidden') return null
  const current = n.state === 'current'
  const visited = n.state === 'visited'
  const available = n.state === 'available'
  const rumoured = n.state === 'rumoured'
  let ring = { outer: 0, color: 'transparent', dash: null, opacity: 0 }
  let dot = { r: 3, fill: 'rgba(232,210,170,.6)', stroke: 'rgba(20,17,11,.9)' }
  let labelColor = 'rgba(232,210,170,.7)'
  let labelStyle = 'normal'
  if (current) { ring = { outer: 12, color: 'rgba(240,196,122,.95)', dash: '3 3', opacity: 1 }; dot = { r: 5, fill: '#f0c47a', stroke: 'rgba(20,17,11,.95)' }; labelColor = '#f3ead8' }
  else if (isSelected) { ring = { outer: 14, color: 'rgba(224,165,90,.85)', dash: '4 4', opacity: 1 }; dot = { r: 5, fill: '#e0a55a', stroke: 'rgba(20,17,11,.95)' }; labelColor = '#f3ead8' }
  else if (isHover) { ring = { outer: 10, color: 'rgba(184,173,149,.6)', dash: null, opacity: .9 }; dot = { r: 4, fill: 'rgba(232,210,170,.95)', stroke: 'rgba(20,17,11,.95)' }; labelColor = '#f3ead8' }
  else if (visited) { ring = { outer: 8, color: 'rgba(184,168,128,.4)', dash: null, opacity: .9 }; dot = { r: 3.2, fill: 'rgba(184,168,128,.85)', stroke: 'rgba(20,17,11,.9)' }; labelColor = 'rgba(232,210,170,.8)' }
  else if (available) { ring = { outer: 8, color: 'rgba(232,210,170,.3)', dash: '2 3', opacity: .85 }; dot = { r: 3.2, fill: 'rgba(232,210,170,.6)', stroke: 'rgba(20,17,11,.9)' } }
  else if (rumoured) { dot = { r: 2.4, fill: 'rgba(184,173,149,.35)', stroke: 'rgba(20,17,11,.85)' }; labelColor = 'rgba(184,173,149,.52)'; labelStyle = 'italic' }

  const showLabel = current || isSelected || isHover || visited || available || rumoured
  return (
    <g className="route-map-node" onMouseEnter={onEnter} onMouseLeave={onLeave} onClick={onClick}>
      {ring.outer > 0 && <circle cx={p.x} cy={p.y} r={ring.outer} fill="none" stroke={ring.color} strokeWidth={current || isSelected ? 1.3 : 1} strokeDasharray={ring.dash || undefined} opacity={ring.opacity} />}
      {current && <circle cx={p.x} cy={p.y} fill="none" stroke="rgba(240,196,122,.55)" strokeWidth="1"><animate attributeName="r" from="8" to="20" dur="2.2s" repeatCount="indefinite" /><animate attributeName="opacity" from=".55" to="0" dur="2.2s" repeatCount="indefinite" /></circle>}
      <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
      <circle cx={p.x} cy={p.y} r={dot.r + .8} fill={dot.fill} stroke="rgba(240,196,122,.75)" strokeWidth={current || isSelected ? 1.8 : 1.35} />
      {showLabel && (
        <g transform={`translate(${p.x}, ${p.y + 22})`}>
          <text textAnchor="middle" fontFamily="Newsreader" fontSize={current || isSelected ? 15 : 12.5} fontWeight={current || isSelected ? 500 : 400} fontStyle={labelStyle} fill={labelColor} className="route-map-node-label">
            {rumoured ? 'Rumoured' : n.label}
          </text>
          {(current || isSelected) && <text textAnchor="middle" y="13" fontFamily="Space Mono" fontSize="9" fill="rgba(184,173,149,.7)" letterSpacing=".1em" className="route-map-node-label">{n.elev} M · {n.type.toUpperCase()}</text>}
        </g>
      )}
      {(current || isSelected || isHover || visited) && n.services?.length > 0 && (
        <g transform={`translate(${p.x}, ${p.y - 16})`}>
          {n.services.map((sv, i) => (
            <circle key={sv} cx={(i - (n.services.length - 1) / 2) * 7} cy="0" r="1.5" fill={sv === 'lodging' ? 'rgba(184,173,149,.85)' : sv === 'market' ? 'rgba(106,138,90,.9)' : 'rgba(224,165,90,.95)'} />
          ))}
        </g>
      )}
    </g>
  )
}

function FogOfWar({ nodes, size }) {
  const known = nodes.filter(n => n.state !== 'hidden')
  const cx = known.length ? known.reduce((s, n) => s + n.x, 0) / known.length : 0.5
  const cy = known.length ? known.reduce((s, n) => s + n.y, 0) / known.length : 0.5
  const spread = known.length > 1
    ? Math.max(...known.map(n => Math.hypot((n.x - cx) * size.w, (n.y - cy) * size.h)))
    : 0
  const r = Math.max(spread + 260, 360)
  const pcx = cx * size.w
  const pcy = cy * size.h
  return (
    <svg className="route-map-weather-svg route-map-fog-war" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
      <defs>
        <radialGradient id="routeFog" cx={pcx} cy={pcy} r={r} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(8,6,4,.18)" />
          <stop offset="55%" stopColor="rgba(8,6,4,.42)" />
          <stop offset="100%" stopColor="rgba(8,6,4,.82)" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#routeFog)" />
    </svg>
  )
}

function SceneLightLayer({ nodes, size, currentId, selectedId, hoverId }) {
  return (
    <svg className="route-map-weather-svg route-map-scene-light" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
      <defs>
        <radialGradient id="routeNodeLight">
          <stop offset="0%" stopColor="rgba(255,222,162,.42)" />
          <stop offset="34%" stopColor="rgba(224,165,90,.18)" />
          <stop offset="72%" stopColor="rgba(120,78,41,.055)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
      {nodes.map(n => {
        const active = n.id === currentId || n.id === selectedId || n.id === hoverId
        const r = active ? 118 : n.state === 'available' ? 86 : 58
        return <circle key={n.id} cx={n.x * size.w} cy={n.y * size.h} r={r} fill="url(#routeNodeLight)" />
      })}
    </svg>
  )
}

function RainLayer({ size, nodes }) {
  const known = nodes.filter(n => n.state !== 'hidden')
  const cx = known.length ? known.reduce((s, n) => s + n.x, 0) / known.length : 0.45
  const cy = known.length ? known.reduce((s, n) => s + n.y, 0) / known.length : 0.35
  const pcx = cx * size.w
  const pcy = cy * size.h
  return (
    <div className="route-map-weather-layer">
      <svg className="route-map-weather-svg" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
        <defs>
          <radialGradient id="routeRainBlob1"><stop offset="0%" stopColor="rgba(72,96,124,.68)" /><stop offset="60%" stopColor="rgba(72,96,124,.22)" /><stop offset="100%" stopColor="rgba(72,96,124,0)" /></radialGradient>
          <radialGradient id="routeRainBlob2"><stop offset="0%" stopColor="rgba(88,110,140,.48)" /><stop offset="80%" stopColor="rgba(88,110,140,0)" /></radialGradient>
        </defs>
        <g className="route-map-rain-drift">
          <ellipse cx={pcx - size.w*.04} cy={pcy - size.h*.16} rx={size.w*.20} ry={size.h*.14} fill="url(#routeRainBlob1)" />
          <ellipse cx={pcx + size.w*.13} cy={pcy - size.h*.09} rx={size.w*.15} ry={size.h*.10} fill="url(#routeRainBlob2)" />
          <ellipse cx={pcx - size.w*.02} cy={pcy + size.h*.04} rx={size.w*.11} ry={size.h*.07} fill="url(#routeRainBlob2)" />
        </g>
      </svg>
      <div className="route-map-rain-texture" style={{ left: `${Math.max(0, (cx - .12) * 100)}%`, top: `${Math.max(0, (cy - .22) * 100)}%` }} />
      <div className="route-map-rain-breathe" style={{ left: `${Math.max(0, (cx - .20) * 100)}%`, top: `${Math.max(0, (cy - .18) * 100)}%` }} />
    </div>
  )
}

function FogLayer({ size, nodes }) {
  const known = nodes.filter(n => n.state !== 'hidden')
  const cx = known.length ? known.reduce((s, n) => s + n.x, 0) / known.length : 0.40
  const cy = known.length ? known.reduce((s, n) => s + n.y, 0) / known.length : 0.40
  const pcx = cx * size.w
  const pcy = cy * size.h
  return (
    <svg className="route-map-weather-svg route-map-weather-layer" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
      <defs>
        <radialGradient id="routeFogBlob1"><stop offset="0%" stopColor="rgba(215,205,182,.52)" /><stop offset="60%" stopColor="rgba(215,205,182,.16)" /><stop offset="100%" stopColor="rgba(215,205,182,0)" /></radialGradient>
        <radialGradient id="routeFogBlob2"><stop offset="0%" stopColor="rgba(195,190,178,.38)" /><stop offset="100%" stopColor="rgba(195,190,178,0)" /></radialGradient>
      </defs>
      <g className="route-map-fog-drift">
        <ellipse cx={pcx + size.w*.05} cy={pcy + size.h*.15} rx={size.w*.30} ry={size.h*.07} fill="url(#routeFogBlob1)" />
        <ellipse cx={pcx - size.w*.09} cy={pcy + size.h*.24} rx={size.w*.22} ry={size.h*.06} fill="url(#routeFogBlob2)" />
        <ellipse cx={pcx + size.w*.16} cy={pcy + size.h*.07} rx={size.w*.16} ry={size.h*.05} fill="url(#routeFogBlob2)" />
      </g>
    </svg>
  )
}

function WindLayer({ size }) {
  const lines = Array.from({ length: 8 }).map((_, i) => {
    const y = (i + 1) / 9 * size.h
    const amp = 30 + (i % 3) * 10
    const period = 220 + (i % 2) * 40
    let d = `M -40 ${y}`
    for (let x = 0; x <= size.w + 40; x += period) d += ` Q ${x + period / 2} ${y - amp * (i % 2 ? 1 : -1)}, ${x + period} ${y}`
    return { d, dur: 18 + i * 2, w: .7 + (i % 3) * .15, op: .6 + (i % 2) * .2 }
  })
  return (
    <svg className="route-map-weather-svg route-map-wind-layer" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
      {lines.map((l, i) => <path key={i} d={l.d} stroke="rgba(232,222,200,.85)" strokeWidth={l.w} fill="none" strokeDasharray="14 26" strokeLinecap="round" opacity={l.op} style={{ animation: `route-wind-flow ${l.dur}s linear infinite` }} />)}
    </svg>
  )
}

function WeatherBadgeStrip({ weather, gs }) {
  const items = []
  if (weather.rain) items.push({ k: 'weather-rain',  label: 'Rain front',   col: 'var(--sky)',    desc: 'Slick roads · moving south' })
  if (weather.fog)  items.push({ k: 'weather-fog',   label: 'Low cloud',    col: 'var(--quill)',  desc: 'Valleys · 2-4 km vis.' })
  if (weather.wind) items.push({ k: 'weather-wind',  label: 'Headwind',     col: 'var(--sun)',    desc: 'W -> E · exposed ridges' })
  if (weather.heat) items.push({ k: 'weather-heat',  label: 'Heat load',    col: 'var(--orange)', desc: 'Hydration risk · open roads' })
  if (!items.length) items.push({ k: 'weather-sunny', label: 'Clear window', col: 'var(--quill)',  desc: 'Stable visibility · dry line' })
  return (
    <div className="route-weather-strip">
      <div className="route-map-panel-head"><span className="kicker kicker--a">Weather over the country</span><span className="folio">{String(gs.hour ?? 0).padStart(2, '0')}:{String(gs.minute ?? 0).padStart(2, '0')}</span></div>
      {items.map(it => <div key={it.k} className="route-weather-item"><span style={{ color: it.col }}><GameIcon name={it.k} px={14} /></span><div><b>{it.label}</b><small>{it.desc}</small></div></div>)}
    </div>
  )
}

function Legend({ progress, nodes }) {
  const available = nodes.filter(n => n.state === 'available').length
  const visited = nodes.filter(n => n.state === 'visited' || n.state === 'current').length
  return (
    <div className="route-map-legend">
      <span className="kicker kicker--a">Legend</span>
      <LegendDot label="Here" col="var(--sun)" pulse />
      <LegendDot label="Visited" col="rgba(184,168,128,.85)" />
      <LegendDot label="Reachable" col="rgba(232,210,170,.6)" dashed />
      <LegendDot label="Rumoured" col="rgba(184,173,149,.35)" />
      <span className="route-map-legend-count">{visited} visited · {available} reachable</span>
    </div>
  )
}

function LegendDot({ label, col, dashed, pulse }) {
  return <span className="route-map-legend-dot"><span style={{ background: dashed ? 'transparent' : col, border: dashed ? `1px dashed ${col}` : 'none' }}>{pulse && <i style={{ borderColor: col }} />}</span>{label}</span>
}

function MapControls() {
  return (
    <div className="route-map-controls" aria-label="Map controls">
      {['+', '-', '◎'].map(label => <button key={label} type="button">{label}</button>)}
    </div>
  )
}

function HoverPreview({ node, edges, progress, size }) {
  if (!node || node.state === 'hidden' || node.state === 'rumoured') return null
  const edge = findEdge(edges, progress.current, node.id)
  const x = node.x * size.w
  const y = node.y * size.h
  const right = x > size.w * .66
  const bottom = y > size.h * .66
  return (
    <div className="route-hover-preview" style={{ left: right ? undefined : x + 28, right: right ? size.w - (x - 28) : undefined, top: bottom ? undefined : y + 28, bottom: bottom ? size.h - (y - 28) : undefined }}>
      <div><strong>{node.label}</strong><span className="folio">{node.elev} m</span></div>
      {edge && <p className="route-hover-meta">{edge.km} km · {edge.surface} · {edge.diff}</p>}
      <em>{node.notes}</em>
      <small>CLICK FOR BRIEFING {'->'}</small>
    </div>
  )
}

function BriefingPanel({ node, fromNode, edge, weather, gs, onTravel, onClose }) {
  const route   = window.ROUTES?.[`${fromNode?.id}:${node.id}`]
  const cost    = route ? calculateRouteCost(route, gs) : null
  const fmtMin  = m => { const h = Math.floor(m / 60); const mm = m % 60; return `${h}h ${String(mm).padStart(2, '0')}m` }

  if (!fromNode) return null

  const costRows = cost ? [
    { icon: 'cost-energy',    label: 'Energy',    delta: -cost.energy,    after: Math.round(Math.max(0, (gs.energy        || 0) - cost.energy)),    warn: (gs.energy        || 0) - cost.energy    < 20 },
    { icon: 'cost-hydration', label: 'Hydration', delta: -cost.hydration, after: Math.round(Math.max(0, (gs.hydration     || 0) - cost.hydration)), warn: (gs.hydration     || 0) - cost.hydration < 25 },
    { icon: 'cost-nutrition', label: 'Nutrition', delta: -cost.nutrition, after: Math.round(Math.max(0, (gs.nutrition     || 0) - cost.nutrition)), warn: (gs.nutrition     || 0) - cost.nutrition < 20 },
    { icon: 'cost-bike-wear', label: 'Bike wear', delta: -cost.bike,      after: Math.round(Math.max(0, (gs.bike_condition || 0) - cost.bike)),     warn: (gs.bike_condition || 0) - cost.bike     < 20 },
  ] : []

  const elevGain    = cost?.physical?.elevationGain ?? 0
  const timeDisplay = cost ? fmtMin(cost.time) : '—'

  const wm = cost?.weather
  const weatherPenalties = wm ? [
    wm.speedMult     > 1.05 && `+${Math.round((wm.speedMult     - 1) * 100)}% time`,
    wm.energyMult    > 1.05 && `+${Math.round((wm.energyMult    - 1) * 100)}% energy`,
    wm.hydrationMult > 1.05 && `+${Math.round((wm.hydrationMult - 1) * 100)}% hydration`,
    wm.bikeMult      > 1.05 && `+${Math.round((wm.bikeMult      - 1) * 100)}% bike wear`,
  ].filter(Boolean) : []

  return (
    <aside className="route-briefing panel-in">
      <div className="route-briefing-head">
        <div>
          <div className="route-briefing-kicker"><span>§ Route briefing</span><span className="folio">N° {node.id.slice(0, 3).toUpperCase()}</span></div>
          <p>From {fromNode.label} {'->'}</p>
          <h2>{node.label}</h2>
          <small>{cap(node.type)} · {node.elev} m elevation</small>
        </div>
        <button onClick={onClose}><GameIcon name="close" px={12} /></button>
      </div>
      {!edge ? (
        <p className="route-briefing-copy">No direct road from {fromNode.label}. You will need to ride through other settlements first.</p>
      ) : (
        <>
          <div className="route-hero-stats">
            <HeroStat label="Distance" value={edge.km} unit="km" />
            <HeroStat label="Elevation" value={`+${elevGain}`} unit="m" />
            <HeroStat label="Estimated" value={timeDisplay} />
          </div>
          <section><span className="kicker kicker--a">The Road</span><p className="route-briefing-copy">{routeProse(fromNode, node, edge)}</p></section>
          <section>
            <span className="kicker">Conditions</span>
            <div className="route-condition-grid">
              <ConditionCell icon="cost-surface"   label="Surface"    value={cap(edge.surface)} />
              <ConditionCell icon="cost-elevation" label="Profile"    value={profileFor(edge.diff)} />
              <ConditionCell icon="compass"        label="Heading"    value={headingFor(fromNode, node)} />
              <ConditionCell icon="warning"        label="Difficulty" value={cap(edge.diff)} />
            </div>
          </section>
          <section>
            <span className="kicker">Weather on the route</span>
            <div className="route-weather-hints">
              {weather.rain && <span><GameIcon name="weather-rain"  px={14} /> Light rain reported along the way</span>}
              {weather.fog  && <span><GameIcon name="weather-fog"   px={14} /> Low cloud in the valleys at dawn</span>}
              {weather.wind && <span><GameIcon name="weather-wind"  px={14} /> Headwind expected, W {'->'} E</span>}
              {weather.heat && <span><GameIcon name="weather-heat"  px={14} /> Heat load raises hydration risk</span>}
              {!weather.rain && !weather.fog && !weather.wind && !weather.heat && <span><GameIcon name="weather-sunny" px={14} /> Clear conditions on this line</span>}
              {weatherPenalties.length > 0 && <span style={{ opacity: .7 }}>Effect: {weatherPenalties.join(', ')}</span>}
            </div>
          </section>
          <section><span className="kicker">Expected effect</span>{costRows.length > 0 ? costRows.map(c => <CostRow key={c.label} {...c} />) : <p className="route-briefing-copy" style={{ fontSize: 11 }}>Route data unavailable.</p>}</section>
          <section><span className="kicker">On arrival</span><div className="route-service-chips">{node.services.map(s => <span key={s}>{cap(s)}</span>)}</div></section>
          <div className="route-briefing-actions">
            <button onClick={onClose}>Step back</button>
            <button
              disabled={node.state !== 'available' || !onTravel}
              onClick={() => { onTravel(node.id); onClose() }}
            >Start Ride <GameIcon name="arrow-right" px={13} /></button>
          </div>
        </>
      )}
    </aside>
  )
}

function HeroStat({ label, value, unit }) {
  return <div><span className="kicker">{label}</span><strong>{value}</strong>{unit && <small>{unit}</small>}</div>
}

function ConditionCell({ icon, label, value }) {
  return <div className="route-condition-cell"><GameIcon name={icon} px={16} /><div><span className="kicker">{label}</span><strong>{value}</strong></div></div>
}

function CostRow({ icon, label, delta, after, warn }) {
  return <div className={`route-cost-row${warn ? ' is-warn' : ''}`}><GameIcon name={icon} px={14} /><span>{label}</span><b>{delta > 0 ? '+' : ''}{delta}</b><small>{'->'} {after}</small></div>
}


function routeProse(from, to, edge) {
  const surf = edge.surface === 'gravel' ? 'rough gravel and forest doubletrack' : edge.surface === 'mixed' ? 'broken tarmac and a few gravel sections' : 'good asphalt'
  const climb = edge.diff === 'easy' ? 'flat to gently rolling' : edge.diff === 'medium' ? 'with a long, steady climb out of the valley' : 'with two sustained climbs and a fast, technical descent'
  return `Leaves ${from.label} on ${surf}, ${climb}. The road thins as it approaches ${to.label}; expect few cars, occasional gates, and one long bridge over the river.`
}

function profileFor(diff) {
  return diff === 'easy' ? 'Rolling' : diff === 'medium' ? 'Valley climb' : 'Steep'
}

function headingFor(a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'East' : 'West'
  return dy > 0 ? 'South' : 'North'
}
