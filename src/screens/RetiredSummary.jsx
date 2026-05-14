import { GhostBtn, SummaryTile, SummaryPanel } from '../components/Atoms.jsx'
import { makeRetireSummary } from '../helpers.js'

export default function RetiredSummary({ gs, onReset }) {
  const NODES   = window.NODES || {}
  const summary = gs.retiredSummary || makeRetireSummary(gs)
  const stats   = summary.stats     || {}
  const inv     = summary.inventory || {}
  const visited = (summary.visited  || []).map(id => NODES[id]?.label || id)

  const statRows = [
    ['Energy',    stats.energy],
    ['Hydration', stats.hydration],
    ['Nutrition', stats.nutrition],
    ['Bike',      stats.bike_condition],
    ['Morale',    stats.morale],
    ['Fatigue',   stats.hwr],
  ]
  const invRows = [
    ['Water',        inv.water],
    ['Food',         inv.food],
    ['Gel',          inv.gel],
    ['Electrolytes', inv.electrolytes],
    ['Tools',        inv.tools],
    ['Money',        `$${Math.round(inv.money || 0)}`],
  ]

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 28, background: '#100d0b' }}>
      <div style={{ maxWidth: 620, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.18em', color: 'var(--orange)', textTransform: 'uppercase', marginBottom: 8 }}>DNF</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--text)', letterSpacing: '-.02em' }}>Retired from route</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
            Day {summary.day} · {String(summary.hour).padStart(2, '0')}:{String(summary.minute).padStart(2, '0')}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <SummaryTile label="Distance completed" value={`${summary.distanceCompletedKm || 0} km`} col="var(--green)" />
          <SummaryTile label="Distance remaining"  value={`${summary.distanceRemainingKm  || 0} km`} col="var(--orange)" />
        </div>
        <SummaryPanel title="Player stats" rows={statRows} />
        <SummaryPanel title="Inventory"    rows={invRows}  />
        <div style={{ background: 'var(--s1)', border: '1px solid var(--bd)', borderRadius: 12, padding: '13px 14px' }}>
          <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 }}>Visited checkpoints</div>
          <div style={{ fontSize: 12, color: 'var(--text)', lineHeight: 1.7 }}>{visited.length ? visited.join(' → ') : 'No checkpoints recorded'}</div>
        </div>
        <GhostBtn col="var(--orange)" onClick={() => onReset('fresh')}>Start New Run</GhostBtn>
      </div>
    </div>
  )
}
