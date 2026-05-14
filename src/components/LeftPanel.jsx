import StatBar from './StatBar.jsx'
import PackCard from './PackCard.jsx'
import AutonomyMeter from './AutonomyMeter.jsx'
import { CardHead } from './Atoms.jsx'
import { PACK_ITEM_CATALOG } from '../constants.js'

const STATS = [
  { key: 'energy',         label: 'Energy',    icon: 'stat-energy',    iconCol: 'var(--amber)' },
  { key: 'hydration',      label: 'Hydration', icon: 'stat-hydration', iconCol: 'var(--sky)'   },
  { key: 'nutrition',      label: 'Nutrition', icon: 'stat-nutrition', iconCol: 'var(--moss)'  },
  { key: 'bike_condition', label: 'Bike',      icon: 'stat-bike',      iconCol: 'var(--quill)' },
]

const CARD_STYLE = {
  background: 'rgba(20,17,11,.78)',
  border: '1px solid var(--bd)',
  borderRadius: 'var(--r-card)',
  overflow: 'hidden',
  boxShadow: 'inset 0 1px 0 rgba(255,228,180,.025), 0 1px 0 rgba(0,0,0,.4)',
}

export default function LeftPanel({ gs, tw, autonomy, flashes, onUseItem, onFlashDone }) {
  const loadKg = Object.entries(PACK_ITEM_CATALOG)
    .reduce((sum, [key, item]) => sum + (gs[key] || 0) * item.weight, 0)

  const PACK_ITEMS = window.PACK_ITEMS || []
  return (
    <div className="left-panel">
      {/* Body & bike */}
      <section style={CARD_STYLE}>
        <CardHead title="Body & bike" />
        <div className="left-panel__stats">
          {STATS.map(s => (
            <StatBar
              key={s.key}
              statKey={s.key}
              label={s.label}
              icon={s.icon}
              iconCol={s.iconCol}
              value={gs[s.key] || 0}
              flash={flashes[s.key]}
              onFlashDone={() => onFlashDone(s.key)}
            />
          ))}
        </div>
      </section>

      {/* Pack */}
      <section style={{ ...CARD_STYLE, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <CardHead
          title="Pack"
          right={<span style={{ fontSize: 10.5, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>{loadKg.toFixed(1)} kg</span>}
        />
        <div className="left-panel__pack">
          {PACK_ITEMS.map(item => {
            const count = item.key ? (gs[item.key] || 0) : Infinity
            return (
              <PackCard
                key={item.key || 'rest'}
                item={item}
                count={count}
                disabled={gs.is_over || gs.is_won}
                onUse={() => onUseItem(item.key)}
              />
            )
          })}
        </div>
        <div className="rule" style={{ margin: '0 18px' }} />
        {tw.showAutonomy && <AutonomyMeter autonomy={autonomy} />}
      </section>
    </div>
  )
}
