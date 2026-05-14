import { GhostBtn } from '../components/Atoms.jsx'

const MSGS = {
  exhaustion:  'Exhaustion brought you to a halt. Rest before you push further.',
  dehydration: 'Severe dehydration forced you off the bike. Find water sooner next time.',
  starvation:  'You bonked — no fuel left to turn the pedals.',
  breakdown:   'Your bike gave out. It needed attention sooner.',
  retired:     'You retired from the journey.',
}

export default function GameOver({ gs, onReset }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, gap: 20, background: '#0f0a0a' }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', color: 'var(--red)', textTransform: 'uppercase' }}>Ride Over</div>
      <div style={{ fontSize: 15, color: 'var(--muted)', textAlign: 'center', maxWidth: 280, lineHeight: 1.7 }}>
        {MSGS[gs.over_reason] || 'Unknown cause.'}
      </div>
      <GhostBtn col="var(--red)" onClick={() => onReset('fresh')}>Try Again</GhostBtn>
    </div>
  )
}
