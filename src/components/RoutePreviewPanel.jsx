import { calcRouteCost, routeHints, uiRouteSectionSummary, worldServiceBadges, legacyServiceBadges } from '../helpers.js'
import { GameIcon } from '../icons/index.js'

export default function RoutePreviewPanel({ conn, gs, tw, isSelected, onTravel }) {
  const DIFF_META = window.DIFF_META || {}
  const SURF_META = window.SURF_META || {}
  const fmtTime   = window.fmtTime   || (m => `${Math.floor(m / 60)}h ${m % 60}m`)

  const { node, route } = conn
  const diff    = DIFF_META[route.diff]    || DIFF_META.medium    || { col: '#d4803a', label: route.diff }
  const surf    = SURF_META[route.surf]    || SURF_META.road      || { col: '#7d7460', label: route.surf }
  const cost    = calcRouteCost(route, gs)
  const adjMin  = cost.time ?? route.time
  const physical = cost.physical || window.getRoutePhysicalModel?.(route)
  const dominantSurface = physical?.surface
    ? Object.entries(physical.surface).sort((a, b) => b[1] - a[1])[0]?.[0]
    : route.surf
  const hints         = routeHints(cost, gs)
  const sectionSummary = uiRouteSectionSummary(route)
  const typeCol       = { city: 'var(--green)', stop: '#d4b84a', event: '#a87cc8' }[node.type] || 'var(--muted)'
  const hasRisk       = hints.length > 0
  function costCol(cur, amt) { const a = cur - amt; return a < 15 ? 'var(--red)' : a < 35 ? 'var(--orange)' : 'var(--green)' }

  return (
    <div className="pop-in" style={{
      position: 'absolute', bottom: 12, right: 12, width: 244,
      background: 'rgba(20,17,11,.96)',
      border: `1px solid ${isSelected ? diff.col + '90' : 'var(--bd2)'}`,
      borderRadius: 12,
      boxShadow: `0 18px 42px rgba(0,0,0,.48)${isSelected ? `,0 0 0 1px ${diff.col}22` : ''}`,
      overflow: 'hidden',
    }}>
      <div style={{ height: 3, background: diff.col, opacity: .7 }} />

      {/* Header */}
      <div style={{ padding: '11px 14px 9px' }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 8, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--amber)', marginBottom: 7 }}>
          Route Briefing
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', letterSpacing: '-.01em' }}>
            {node.label.split('-')[0]}
          </span>
          <span style={{
            fontSize: 8, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase',
            color: typeCol, background: `${typeCol}15`, border: `1px solid ${typeCol}35`,
            padding: '1px 5px', borderRadius: 3, flexShrink: 0,
          }}>{node.role}</span>
        </div>

        {/* Instant-read stat strip */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 7 }}>
          {[
            { icon: 'cost-time',      val: fmtTime(adjMin),                  col: 'var(--stone)' },
            { icon: 'cost-elevation', val: `${physical?.elevationGain || 0}m`, col: 'var(--stone)' },
            { icon: 'cost-energy',    val: `−${cost.energy}`,                 col: costCol(gs.energy,    cost.energy) },
            { icon: 'cost-hydration', val: `−${cost.hydration}`,              col: costCol(gs.hydration, cost.hydration) },
          ].map(x => (
            <div key={x.icon} style={{ flex: 1, background: 'var(--s2)', border: '1px solid var(--bd)', borderRadius: 6, padding: '5px 4px', textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 1, color: x.col }}><GameIcon name={x.icon} px={12} /></div>
              <div style={{ fontSize: 10, fontWeight: 700, fontFamily: 'var(--mono)', color: x.col }}>{x.val}</div>
            </div>
          ))}
        </div>

        {/* Tags */}
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 8, fontWeight: 700, textTransform: 'uppercase', color: diff.col, background: `${diff.col}16`, border: `1px solid ${diff.col}35`, padding: '2px 6px', borderRadius: 6 }}>{diff.label}</span>
          <span style={{ fontSize: 8, fontWeight: 700, textTransform: 'uppercase', color: surf.col, background: `${surf.col}14`, border: `1px solid ${surf.col}35`, padding: '2px 6px', borderRadius: 6 }}>{dominantSurface || surf.label}</span>
          {route.remote && <span style={{ fontSize: 8, fontWeight: 700, color: 'var(--red)', background: 'rgba(154,74,58,.12)', border: '1px solid rgba(154,74,58,.32)', padding: '2px 6px', borderRadius: 6, textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: 3 }}><GameIcon name="warning" px={8} /> Remote</span>}
          {physical?.remoteLevel && <span style={{ fontSize: 8, fontWeight: 700, textTransform: 'uppercase', color: 'var(--stone)', background: 'var(--s2)', border: '1px solid var(--bd)', padding: '2px 6px', borderRadius: 6 }}>Risk {physical.remoteLevel}</span>}
          {Number.isFinite(physical?.resupplyPoints) && <span style={{ fontSize: 8, fontWeight: 700, textTransform: 'uppercase', color: 'var(--stone)', background: 'var(--s2)', border: '1px solid var(--bd)', padding: '2px 6px', borderRadius: 6 }}>{physical.resupplyPoints} resupply</span>}
          {cost.speedKph && <span style={{ fontSize: 8, fontWeight: 700, textTransform: 'uppercase', color: 'var(--stone)', background: 'var(--s2)', border: '1px solid var(--bd)', padding: '2px 6px', borderRadius: 6 }}>{cost.speedKph} km/h</span>}
        </div>
      </div>

      {/* Section summary */}
      {sectionSummary.count > 1 && (
        <div style={{ padding: '7px 14px', borderTop: '1px solid var(--bd)', fontSize: 10, color: 'var(--muted)', lineHeight: 1.35, background: 'rgba(200,137,63,.035)' }}>
          {sectionSummary.text}
        </div>
      )}

      {/* Cost bars */}
      <div style={{ padding: '8px 14px 10px', borderTop: '1px solid var(--bd)', borderBottom: '1px solid var(--bd)' }}>
        <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--dim)', marginBottom: 8 }}>Resource Cost</div>
        {[
          { icon: 'cost-energy',    l: 'Energy',    v: cost.energy,    cur: gs.energy },
          { icon: 'cost-hydration', l: 'Hydration', v: cost.hydration, cur: gs.hydration },
          { icon: 'cost-nutrition', l: 'Nutrition', v: cost.nutrition, cur: gs.nutrition },
          { icon: 'cost-bike-wear', l: 'Bike',      v: cost.bike,      cur: gs.bike_condition },
        ].map(x => {
          const col   = costCol(x.cur, x.v)
          const after = Math.max(0, x.cur - x.v)
          return (
            <div key={x.l} style={{ marginBottom: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                <span style={{ fontSize: 10, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}><GameIcon name={x.icon} px={11} /> {x.l}</span>
                <span style={{ fontSize: 10, fontWeight: 700, fontFamily: 'var(--mono)', color: col }}>−{x.v} → {Math.round(after)}</span>
              </div>
              <div style={{ height: 3, borderRadius: 2, background: 'var(--s2)', overflow: 'hidden', position: 'relative' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${x.cur}%`, background: 'var(--bd2)', borderRadius: 2, opacity: .45 }}/>
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${after}%`, background: col, borderRadius: 2, opacity: .88, transition: 'width .3s' }}/>
              </div>
            </div>
          )
        })}
      </div>

      {/* Risk hints */}
      {hasRisk && (
        <div style={{ padding: '7px 14px', borderBottom: '1px solid var(--bd)', background: 'rgba(160,40,40,.07)' }}>
          {hints.map((h, i) => (
            <div key={i} style={{ fontSize: 10, fontWeight: 700, color: h.col, display: 'flex', alignItems: 'center', gap: 5, marginBottom: i < hints.length - 1 ? 4 : 0 }}>
              <GameIcon name="warning" px={12} />{h.text}
            </div>
          ))}
        </div>
      )}

      {/* Services */}
      {(worldServiceBadges(conn.id) || Object.keys(node.services || {})).length > 0 && (
        <div style={{ padding: '6px 14px', borderBottom: '1px solid var(--bd)', fontSize: 10, color: 'var(--muted)', display: 'flex', gap: 10 }}>
          {(worldServiceBadges(conn.id) || legacyServiceBadges(node.services)).slice(0, 4).map((s, i) => (
            <span key={i}>{s}</span>
          ))}
        </div>
      )}

      {/* Travel CTA */}
      <div style={{ padding: '10px 14px' }}>
        {isSelected ? (
          <button
            onClick={onTravel}
            onMouseEnter={e => { e.currentTarget.style.filter = 'brightness(1.1)'; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = `0 8px 28px ${diff.col}60` }}
            onMouseLeave={e => { e.currentTarget.style.filter = 'none'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = `0 4px 18px ${diff.col}45` }}
            style={{
              width: '100%', padding: '13px',
              background: diff.col, border: `1px solid ${diff.col}`,
              borderRadius: 8, fontSize: 13, fontWeight: 700, color: '#0c0a07',
              cursor: 'pointer', transition: 'filter .15s, transform .15s, box-shadow .15s',
              letterSpacing: '0.03em', boxShadow: `0 4px 18px ${diff.col}45`,
            }}
          >
            Ride to {node.label.split('-')[0].split(' ')[0]} →
          </button>
        ) : (
          <div style={{ padding: '11px', background: 'var(--s2)', border: '1px solid var(--bd)', borderRadius: 8, textAlign: 'center', fontSize: 11, color: 'var(--muted)' }}>
            Select a destination node
          </div>
        )}
      </div>
    </div>
  )
}
