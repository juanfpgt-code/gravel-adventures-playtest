import PreparePhase from './PreparePhase.jsx'
import DepartPhase from './DepartPhase.jsx'
import GameOver from './GameOver.jsx'
import RetiredSummary from './RetiredSummary.jsx'
import Victory from './Victory.jsx'
import FeedbackBar from '../components/FeedbackBar.jsx'
import TripSummary from '../components/TripSummary.jsx'

export default function RightPanel({ gs, conns, wMeta, tw, activePhase, onTravel, onOpenModal, onReset }) {
  if (gs.status === 'retired') return <RetiredSummary gs={gs} onReset={onReset} />
  if (gs.is_over)              return <GameOver       gs={gs} onReset={onReset} />
  if (gs.is_won)               return <Victory        gs={gs} onReset={onReset} />

  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{
        flex: 1,
        overflow: activePhase === 'depart' ? 'hidden' : 'auto',
        padding: activePhase === 'depart' ? '0' : '18px 18px 0 0',
        display: 'flex',
        flexDirection: 'column',
        gap: activePhase === 'depart' ? 0 : 16,
        minHeight: 0,
        scrollbarGutter: activePhase === 'depart' ? 'auto' : 'stable',
      }}>
        {activePhase === 'prepare'
          ? <PreparePhase key={gs.node + 'p'} gs={gs} onOpenModal={onOpenModal} />
          : <DepartPhase  key={gs.node + 'd'} gs={gs} conns={conns} wMeta={wMeta} tw={tw} onTravel={onTravel} />
        }
        {activePhase === 'prepare' && gs.feedback && <FeedbackBar key={gs.feedback.key} msg={gs.feedback.msg} col={gs.feedback.col} />}
        {activePhase === 'prepare' && gs.log      && <TripSummary log={gs.log} />}
      </div>
    </div>
  )
}
