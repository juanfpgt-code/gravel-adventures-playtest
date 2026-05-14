import { GameIcon } from '../icons/index.js'

const LABELS = { energy: 'Energy', hydration: 'Hydration', nutrition: 'Nutrition', bike_condition: 'Bike', morale: 'Morale', money: 'Money' }

export default function TripSummary({ log }) {
  const before = log?.before || {}
  const after = log?.after || {}
  const deltas = ['energy', 'hydration', 'nutrition', 'bike_condition', 'morale', 'money']
    .map(k => ({ k, label: LABELS[k], d: (after[k] || 0) - (before[k] || 0) }))
    .filter(x => Math.abs(x.d) > 0.4)

  return (
    <div style={{ background: 'rgba(20,17,11,.78)', border: '1px solid var(--bd)', borderRadius: 12, padding: '12px 13px' }}>
      <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--green)', marginBottom: 8 }}>
        {log.type === 'hub_action' || log.type === 'service_option' ? 'Hub Log' : 'Stage Report'}
        {log.dest ? ` · ${log.dest}` : ''}
      </div>
      {(log.type === 'hub_action' || log.type === 'service_option') && (
        <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8, lineHeight: 1.5 }}>
          {log.label}: +{Math.round(log.minutes)} min · {log.time} · morale {log.morale}
          {log.message && <><br />{log.message}</>}
        </div>
      )}
      {log.section && (
        <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8 }}>
          Section · <span style={{ color: 'var(--text)', fontWeight: 600 }}>{log.section.name}</span>
        </div>
      )}
      {log.physical && (
        <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span>{window.fmtTime?.(log.physical.time) ?? `${log.physical.time}min`}</span>
          <span>{log.physical.speedKph} km/h</span>
          <span>{log.physical.liters}L water load</span>
          <span>{log.physical.kcal} kcal effort</span>
        </div>
      )}
      {log.event && <div style={{ fontSize: 11, color: 'var(--orange)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}><GameIcon name="info" px={11} />{log.event}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {deltas.map(({ k, label, d }) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 11, color: 'var(--muted)' }}>{label}</span>
            <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'var(--mono)', color: d > 0 ? 'var(--green)' : 'var(--red)' }}>
              {d > 0 ? '+' : ''}{k === 'money' ? `$${d.toFixed(0)}` : d.toFixed(0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
