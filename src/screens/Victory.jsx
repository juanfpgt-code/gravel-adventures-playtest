import { GhostBtn } from '../components/Atoms.jsx'

export default function Victory({ gs, onReset }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, gap: 16, background: '#090f0a' }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', color: 'var(--green)', textTransform: 'uppercase' }}>Route Complete</div>
      <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-.02em', color: 'var(--text)' }}>Charleville-Mézières</div>
      <div style={{ fontSize: 13, color: 'var(--muted)', textAlign: 'center', lineHeight: 1.9 }}>
        Day {gs.day} · {String(gs.hour).padStart(2, '0')}:{String(gs.minute).padStart(2, '0')}<br />
        Budget remaining <span style={{ color: 'var(--green)', fontFamily: 'var(--mono)' }}>${gs.money.toFixed(0)}</span>
      </div>
      <GhostBtn col="var(--green)" onClick={() => onReset('fresh')}>Ride Again</GhostBtn>
    </div>
  )
}
