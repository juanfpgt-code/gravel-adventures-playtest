import { CardHead } from './Atoms.jsx'
import { currentLocationDetails, weatherDetail, expeditionTimePhase, formatCoordinates, formatHeaderClock } from '../helpers.js'

export default function JournalPanel({ gs, node, autonomy }) {
  const NODES    = window.NODES || {}
  const location = currentLocationDetails(gs, node)
  const visited  = (gs.visited || []).slice(-5).map(id => NODES[id]?.label || id)
  const entries  = [
    {
      time: `Day ${gs.day} · ${formatHeaderClock(gs)}`,
      text: gs.log?.label
        ? `${gs.log.label}${gs.log.dest ? ` near ${gs.log.dest}` : ''}.`
        : `${location.name}: ${weatherDetail(gs.weather).toLowerCase()}`,
    },
    { time: 'Position', text: `${formatCoordinates(location)}. ${location.placeType} in ${location.region}.` },
    { time: 'Range',    text: `Estimated autonomy is ${autonomy} km on current supplies.` },
    { time: 'Route',    text: visited.length > 1 ? `Recent checkpoints: ${visited.join(' -> ')}.` : 'The route log is still clean.' },
  ]

  return (
    <aside className="journal-column">
      <section style={{
        background: 'rgba(20,17,11,.78)', border: '1px solid var(--line)',
        borderRadius: 'var(--r-card)',
        boxShadow: 'inset 0 1px 0 rgba(255,228,180,.025), 0 1px 0 rgba(0,0,0,.4)',
        display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden',
      }}>
        <CardHead title="Journal" />
        <div style={{ padding: '4px 22px 22px', display: 'flex', flexDirection: 'column', gap: 14, overflow: 'auto' }}>
          {entries.map((entry, index) => (
            <div key={`${entry.time}-${index}`}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--amber)', letterSpacing: '.12em', marginBottom: 4 }}>{entry.time}</div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 13, color: 'var(--quill)', lineHeight: 1.5, fontStyle: 'italic' }}>"{entry.text}"</div>
              {index < entries.length - 1 && <div className="rule" style={{ marginTop: 14 }} />}
            </div>
          ))}
        </div>
      </section>
    </aside>
  )
}
