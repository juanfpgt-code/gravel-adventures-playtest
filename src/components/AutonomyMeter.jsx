import { GameIcon } from '../icons/index.js'

export default function AutonomyMeter({ autonomy }) {
  const low = autonomy < 30
  const mid = autonomy < 60

  return (
    <div style={{ padding: '14px 22px 18px' }}>
      <div className="kicker" style={{ marginBottom: 6 }}>Autonomy</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{
          fontSize: 32, fontWeight: 700, fontFamily: 'var(--mono)',
          lineHeight: 1, letterSpacing: '-.04em',
          color: low ? 'var(--red)' : mid ? 'var(--amber)' : 'var(--sand)',
        }}>
          {autonomy}
        </span>
        <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>km</span>
      </div>
      <div style={{ fontSize: 11, color: 'var(--quill)', fontFamily: 'var(--serif)', fontStyle: 'italic', marginTop: 4, marginBottom: 8 }}>
        on current supplies
      </div>
      <div style={{ height: 3, borderRadius: 2, background: 'var(--s1)', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${Math.min((autonomy / 120) * 100, 100)}%`,
          borderRadius: 2,
          background: low ? 'var(--red)' : mid ? 'var(--amber)' : 'var(--green)',
          opacity: .88, transition: 'width .4s',
        }} />
      </div>
      {low && <div style={{ fontSize: 10, color: 'var(--red)', marginTop: 6, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}><GameIcon name="warning" px={10} /> Resupply before leaving</div>}
    </div>
  )
}
