export default function PhaseTabs({ phase, onPhase }) {
  const phases = [
    ['prepare', '01', 'Prepare'],
    ['depart', '02', 'Depart'],
  ]

  return (
    <div className="phase-switcher" role="tablist" aria-label="Expedition phase">
      {phases.map(([p, number, label]) => {
        const on = phase === p
        return (
          <button
            key={p}
            className={`phase-switcher__tab${on ? ' is-active' : ''}`}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onPhase(p)}
          >
            <span className="phase-switcher__num">{number}</span>
            <span className="phase-switcher__label">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
