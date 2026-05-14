import { makeRetireSummary } from '../helpers.js'

export default function RetireConfirmModal({ gs, onClose, onConfirm }) {
  const summary = makeRetireSummary(gs)

  return (
    <div className="fade-in" onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,.78)',
      backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 120, padding: 16,
    }}>
      <div className="pop-in" onClick={e => e.stopPropagation()} style={{
        width: 390, maxWidth: '100%',
        background: 'var(--s1)', border: '1px solid #4a201b',
        borderRadius: 12, padding: 18,
        boxShadow: '0 14px 44px rgba(0,0,0,.72)',
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--red)', marginBottom: 9 }}>Retire from route</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>End this run?</div>
        <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 14 }}>
          This records a DNF summary and stops the current route. It is available regardless of location, services, supplies, or rider condition.
        </div>
        <div style={{ background: 'var(--s2)', border: '1px solid var(--bd)', borderRadius: 8, padding: '10px 12px', marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)', marginBottom: 5 }}>
            <span>Completed</span>
            <span style={{ fontFamily: 'var(--mono)', color: 'var(--green)', fontWeight: 700 }}>{summary.distanceCompletedKm} km</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)' }}>
            <span>Remaining</span>
            <span style={{ fontFamily: 'var(--mono)', color: 'var(--orange)', fontWeight: 700 }}>{summary.distanceRemainingKm} km</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', background: 'var(--s2)', border: '1px solid var(--bd)', borderRadius: 7, color: 'var(--muted)', fontSize: 12, fontWeight: 700 }}>
            Keep Riding
          </button>
          <button onClick={onConfirm} style={{ flex: 1, padding: '10px', background: '#3a1412', border: '1px solid var(--red)', borderRadius: 7, color: 'var(--red)', fontSize: 12, fontWeight: 700 }}>
            Confirm DNF
          </button>
        </div>
      </div>
    </div>
  )
}
