import { getWorldDb } from '../engineApi.js'
import { diffColMap, worldServiceIcons, legacyServiceIcons } from '../helpers.js'

export default function GameMap({ gs, conns, active, onHover, onSelect }) {
  const NODES      = window.NODES      || {}
  const ROUTES_RAW = window.ROUTES_RAW || []
  const worldDb    = getWorldDb()
  function getMapPos(id) {
    const loc = worldDb?.getLocation(id)
    if (loc?.mapPosition) return [loc.mapPosition.x, loc.mapPosition.y]
    return null
  }
  const reachable  = new Set(conns.map(c => c.id))
  const visited    = new Set(gs.visited || [])
  const W = 700, H = 400
  const anyActive  = active !== null

  function nodeVis(id)   { return id === gs.node || reachable.has(id) || visited.has(id) }
  function routeVis(f, t) {
    const touchesCurrent   = f === gs.node || t === gs.node
    const touchesReachable = reachable.has(f) || reachable.has(t)
    const bothVis          = nodeVis(f) && nodeVis(t)
    return bothVis && (touchesCurrent || touchesReachable || (visited.has(f) && visited.has(t)))
  }
  function nodeIcon(type, id) {
    if (id === 'charleville') return '★'
    return { city: '◆', stop: '●', event: '▲' }[type] || '●'
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid meet"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <filter id="gm-glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="gm-glow-lg"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="gm-glow-route"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="gm-blur"><feGaussianBlur stdDeviation="1.5"/></filter>
        <radialGradient id="gm-vign" cx="50%" cy="50%" r="62%">
          <stop offset="0%" stopColor="transparent"/>
          <stop offset="100%" stopColor="#0c0a07" stopOpacity=".75"/>
        </radialGradient>
      </defs>

      {/* Background */}
      <rect width={W} height={H} fill="#0d0b07"/>
      {Array.from({ length: 90 }).map((_, i) => (
        <circle key={i} cx={(i * 113 + 31) % W} cy={(i * 71 + 19) % H} r={.9} fill="#1e1c12" opacity=".5"/>
      ))}

      {/* Elevation contours */}
      <g filter="url(#gm-blur)" opacity=".38">
        <path d="M0,112 C84,88 210,104 350,96 S560,72 700,80"   fill="none" stroke="#1e1a10" strokeWidth="18"/>
        <path d="M0,220 C105,210 270,218 420,204 S600,215 700,210" fill="none" stroke="#1e1a10" strokeWidth="11"/>
        <path d="M0,300 C140,290 320,304 490,294 S640,305 700,298" fill="none" stroke="#1a1710" strokeWidth="7"/>
      </g>

      {/* Meuse river */}
      <g opacity=".45">
        <path d="M35,208 C88,200 140,192 178,188 C222,182 248,184 270,193 C295,204 308,252 332,264 C360,277 400,284 435,296 C472,308 510,290 550,278 C586,267 618,266 642,278 C662,290 682,272 700,268"
          fill="none" stroke="#142030" strokeWidth="9" strokeLinecap="round"/>
        <path d="M35,208 C88,200 140,192 178,188 C222,182 248,184 270,193 C295,204 308,252 332,264 C360,277 400,284 435,296 C472,308 510,290 550,278 C586,267 618,266 642,278 C662,290 682,272 700,268"
          fill="none" stroke="#1a3048" strokeWidth="2.5" strokeLinecap="round" opacity=".6"/>
      </g>

      {/* Routes */}
      {ROUTES_RAW.map(r => {
        const p1 = getMapPos(r.f), p2 = getMapPos(r.t)
        if (!p1 || !p2 || !routeVis(r.f, r.t)) return null
        const col      = diffColMap(r.diff)
        const isActive = (r.f === gs.node && r.t === active) || (r.t === gs.node && r.f === active)
        const isReach  = (r.f === gs.node && reachable.has(r.t)) || (r.t === gs.node && reachable.has(r.f))
        const bothVisited = visited.has(r.f) && visited.has(r.t) && !isReach
        const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2 - 22
        const d  = `M${p1[0]},${p1[1]} Q${mx},${my} ${p2[0]},${p2[1]}`
        const dash = r.surf === 'gravel' ? '8 5' : r.surf === 'mixed' ? '14 4' : 'none'
        const opacity = isActive ? 1 : bothVisited ? .12 : isReach ? (anyActive ? .08 : .48) : .08
        return (
          <g key={`${r.f}:${r.t}`}>
            {isActive && <path d={d} fill="none" stroke={col} strokeWidth="14" strokeLinecap="round" opacity=".18" filter="url(#gm-glow-route)"/>}
            <path d={d} fill="none" stroke={col}
              strokeWidth={isActive ? 3.2 : isReach ? 2 : 1}
              strokeDasharray={dash} strokeLinecap="round" opacity={opacity}
              style={{ transition: 'opacity .22s, stroke-width .18s' }}/>
            {isActive && <>
              <path d={d} fill="none" stroke={col} strokeWidth="3.2" strokeLinecap="round" opacity=".55"
                strokeDasharray="18 200" style={{ animation: 'dash-flow .9s linear infinite' }}/>
              <text x={mx} y={my - 10} textAnchor="middle" fill={col} fontSize="11" fontFamily="Space Grotesk" fontWeight="700" opacity="1">
                {r.km}km
              </text>
            </>}
          </g>
        )
      })}

      {/* Nodes */}
      {Object.entries(NODES).map(([id, node]) => {
        if (!nodeVis(id)) return null
        const pos = getMapPos(id); if (!pos) return null
        const isCur   = id === gs.node
        const isReach = reachable.has(id)
        const isVis   = visited.has(id) && !isCur
        const isAct   = active === id
        const typeCol = { city: '#56b068', stop: '#d4b84a', event: '#a87cc8' }[node.type] || '#7d7460'

        if (isVis && !isReach && !isCur) {
          return (
            <g key={id}>
              <circle cx={pos[0]} cy={pos[1]} r={4} fill={typeCol} opacity=".15"/>
              <circle cx={pos[0]} cy={pos[1]} r={4} fill="none" stroke={typeCol} strokeWidth=".5" opacity=".2"/>
            </g>
          )
        }

        const nr = node.type === 'city' ? 13 : node.type === 'stop' ? 10 : 9
        const svcs = node.services || {}
        const svcIcons = (worldServiceIcons(id) || legacyServiceIcons(svcs)).slice(0, 3)
        const scaleVal = isAct ? 1.22 : 1

        return (
          <g key={id}
            className={isReach ? 'route-node' : ''}
            data-cursor={isReach ? 'hover' : 'default'}
            style={{
              cursor: isReach ? 'pointer' : 'default',
              transform: `scale(${scaleVal})`,
              transformOrigin: `${pos[0]}px ${pos[1]}px`,
              transition: 'transform .18s cubic-bezier(.34,1.56,.64,1)',
              animation: isReach && !isCur ? 'node-appear .3s ease both' : 'none',
            }}
            onMouseEnter={() => { if (isReach) onHover(id) }}
            onMouseLeave={() => onHover(null)}
            onClick={() => { if (isReach) onSelect(id) }}
          >
            {isCur && <>
              <circle cx={pos[0]} cy={pos[1]} r={nr + 20} fill="none" stroke="#cc8a42" strokeWidth="1" opacity=".1" style={{ animation: 'pulse-crit 2.8s infinite' }}/>
              <circle cx={pos[0]} cy={pos[1]} r={nr + 12} fill="none" stroke="#cc8a42" strokeWidth="1.5" opacity=".22" style={{ animation: 'pulse-crit 2.8s infinite .7s' }}/>
            </>}
            {isAct && <>
              <circle cx={pos[0]} cy={pos[1]} r={nr + 16} fill={typeCol} opacity=".14" filter="url(#gm-glow)"/>
              <circle cx={pos[0]} cy={pos[1]} r={nr + 8} fill="none" stroke={typeCol} strokeWidth="1.5" opacity=".65" strokeDasharray="4 3" style={{ animation: 'pulse-crit 1.6s infinite' }}/>
            </>}
            {isReach && !isAct && (
              <circle cx={pos[0]} cy={pos[1]} r={nr + 7} fill="none" stroke={typeCol} strokeWidth="1"
                strokeDasharray="3.5 3" opacity={anyActive ? .06 : .42}
                style={{ transition: 'opacity .2s', animation: 'pulse-crit 3s infinite' }}/>
            )}
            <circle cx={pos[0]} cy={pos[1]} r={nr + 3}
              fill={isCur ? '#1e1808' : isReach ? '#18160a' : '#121008'}
              stroke={typeCol}
              strokeWidth={isCur ? 2.5 : isAct ? 2.2 : isReach ? 1.5 : .8}
              opacity={isCur ? 1 : isAct ? 1 : isReach ? (anyActive ? .3 : 1) : .25}
              filter={isCur ? 'url(#gm-glow-lg)' : isAct ? 'url(#gm-glow)' : 'none'}
              style={{ transition: 'opacity .22s' }}/>
            <circle cx={pos[0]} cy={pos[1]} r={nr}
              fill={typeCol}
              opacity={isCur ? .85 : isAct ? .82 : isReach ? (anyActive ? .25 : .55) : .08}
              style={{ transition: 'opacity .22s' }}/>
            <text x={pos[0]} y={pos[1] + 4} textAnchor="middle"
              fill="white" fontSize={nr - 3} fontFamily="Space Grotesk" fontWeight="700"
              opacity={isCur || isAct ? 1 : isReach ? (anyActive ? .5 : 1) : .3}
              style={{ transition: 'opacity .22s' }}>
              {nodeIcon(node.type, id)}
            </text>
            {isCur && (
              <g>
                <circle cx={pos[0]} cy={pos[1] - nr - 10} r={10} fill="#1e1808" stroke="#cc8a42" strokeWidth="1.5" opacity=".95"/>
                <text x={pos[0]} y={pos[1] - nr - 6} textAnchor="middle" fontSize="10">🚴</text>
              </g>
            )}
            <text x={pos[0]} y={pos[1] + nr + (isCur ? 22 : 18)} textAnchor="middle"
              fill={isCur ? '#cc8a42' : isAct ? '#f0dfc0' : isReach ? '#c8c0a8' : '#252015'}
              fontSize={isCur ? 12 : isReach || isAct ? 11 : 9}
              fontWeight={isCur || isAct ? '700' : '600'}
              fontFamily="Space Grotesk"
              opacity={isCur ? 1 : isAct ? 1 : isReach ? (anyActive ? .35 : 1) : .25}
              style={{ transition: 'opacity .22s' }}>
              {node.label.split('-')[0].split(' ')[0]}
            </text>
            {(isReach || isCur) && svcIcons.length > 0 && (
              <g opacity={isAct ? 1 : anyActive ? .25 : .65} style={{ transition: 'opacity .2s' }}>
                {svcIcons.map((ic, i, a) => (
                  <text key={i} x={pos[0] + ((i - (a.length - 1) / 2) * 11)} y={pos[1] - nr - (isCur ? 22 : 8)}
                    fontSize="9" textAnchor="middle">{ic}</text>
                ))}
              </g>
            )}
          </g>
        )
      })}
      <rect width={W} height={H} fill="url(#gm-vign)" pointerEvents="none"/>
    </svg>
  )
}
