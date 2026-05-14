import { useState } from 'react'
import { GameIcon } from '../icons/index.js'
import { currentLocationId, currentClock } from '../helpers.js'
import { PACK_ITEM_CATALOG, CAFE_OPTION_IMAGES } from '../constants.js'
import { playClick } from '../sounds.js'

// ── Service classification ─────────────────────────────────────────────────────
const PACK_SHOP_SERVICES = new Set(['supermarket', 'gas_station'])

// ── Display config per cart-item id (col + stockDefault; weight from PACK_ITEM_CATALOG) ──
const ITEM_DISPLAY = {
  water:         { col: 'sky',   stockDefault: 8  },
  snack:         { col: 'amber', stockDefault: 12 },
  dry_fruits:    { col: 'amber', stockDefault: 8  },
  energy_gel:    { col: 'moss',  stockDefault: 6  },
  prepared_meal: { col: 'amber', stockDefault: 4  },
  supply_pack:   { col: 'sky',   stockDefault: 3  },
  electrolytes:  { col: 'sun',   stockDefault: 4  },
  medical_kit:   { col: 'clay',  stockDefault: 3  },
  tools:         { col: 'quill', stockDefault: 4  },
  emergency_kit: { col: 'clay',  stockDefault: 2  },
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatEffects(effects = {}) {
  const LABELS = {
    energy:        'Energy',
    hydration:     'Hydration',
    nutrition:     'Nutrition',
    bikeCondition: 'Bike',
    morale:        'Morale',
    fatigue:       'Rest',
  }
  return Object.entries(effects)
    .filter(([k]) => k !== 'inventory')
    .map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${LABELS[k] || k}`)
    .join(' · ')
}

function formatInventoryGain(inventory = {}) {
  const LABELS = { water: 'water', food: 'food', gel: 'gel', electrolytes: 'salts', tools: 'tools' }
  return Object.entries(inventory)
    .map(([k, v]) => `+${v} ${LABELS[k] || k}`)
    .join(', ')
}

function fmtDuration(minutes) {
  if (!minutes) return ''
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} min`
  return m ? `${h}h ${m}m` : `${h}h`
}

function estimatePackWeightKg(gs) {
  return Object.entries(PACK_ITEM_CATALOG)
    .reduce((sum, [key, item]) => sum + (gs[key] || 0) * item.weight, 0)
}

function serviceHours(service) {
  if (!service.defaultOpen || !service.defaultClose) return null
  return `${service.defaultOpen} – ${service.defaultClose}`
}

// ── Style constants ───────────────────────────────────────────────────────────
function modalShell(w) {
  return {
    width: w,
    maxWidth: '92vw',
    background: 'rgba(20,17,11,.96)',
    border: '1px solid var(--line2)',
    borderRadius: 'var(--r-card)',
    boxShadow: '0 28px 80px rgba(0,0,0,.7), inset 0 1px 0 rgba(255,228,180,.04)',
    position: 'relative',
    overflow: 'hidden',
  }
}

const btnPrimary = {
  display: 'flex', alignItems: 'center', gap: 8,
  padding: '10px 18px',
  fontFamily: 'inherit', fontSize: 12, fontWeight: 600,
  letterSpacing: '0.02em',
  color: '#f2e4c8',
  background: 'linear-gradient(180deg, rgba(200,137,63,.30), rgba(200,137,63,.18))',
  border: '1px solid rgba(224,165,90,.55)',
  borderRadius: 'var(--r-chip)',
  transition: 'background .15s, border-color .15s',
  cursor: 'pointer',
}

const btnQuiet = {
  padding: '10px 16px',
  fontFamily: 'var(--mono)', fontSize: 10.5, fontWeight: 600,
  letterSpacing: '0.16em', textTransform: 'uppercase',
  color: 'var(--muted)', background: 'transparent',
  border: '1px solid var(--line2)', borderRadius: 'var(--r-chip)',
  transition: 'color .15s, border-color .15s',
  cursor: 'pointer',
}

// ── ModalHead ─────────────────────────────────────────────────────────────────
function ModalHead({ service, onClose }) {
  const hours = serviceHours(service)
  return (
    <div style={{
      padding: '18px 26px 16px',
      borderBottom: '1px solid var(--line)',
      display: 'flex', alignItems: 'center', gap: 14,
    }}>
      <div style={{
        width: 42, height: 42, flexShrink: 0,
        background: 'var(--paper2)', border: '1px solid var(--line)',
        borderRadius: 'var(--r-chip)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--amber)',
      }}>
        <GameIcon name={`svc-${service.id.replace(/_/g, '-')}`} px={22} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--amber)', letterSpacing: '0.18em' }}>§ SERVICE</span>
          {hours && <span className="folio">{hours}</span>}
        </div>
        <h3 style={{
          fontFamily: 'var(--serif)', fontSize: 24, fontWeight: 500,
          color: 'var(--text)', letterSpacing: '-0.015em', lineHeight: 1.1, marginTop: 2,
        }}>
          {service.label}
        </h3>
      </div>
      <button
        onClick={onClose}
        style={{
          width: 32, height: 32, flexShrink: 0, color: 'var(--muted)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: '1px solid var(--line)', borderRadius: 'var(--r-chip)',
          transition: 'color .15s, background .15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.color = 'var(--text)'; e.currentTarget.style.background = 'var(--paper2)' }}
        onMouseLeave={e => { e.currentTarget.style.color = 'var(--muted)'; e.currentTarget.style.background = 'transparent' }}
      >
        <GameIcon name="close" px={12} />
      </button>
    </div>
  )
}

// ── Stepper ───────────────────────────────────────────────────────────────────
function Stepper({ value, onMinus, onPlus, disabledMinus, disabledPlus, bumpedKey }) {
  const empty = value === 0
  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      background: empty ? 'transparent' : 'var(--paper)',
      border: '1px solid ' + (empty ? 'var(--line)' : 'rgba(200,137,63,.45)'),
      borderRadius: 'var(--r-chip)',
      overflow: 'hidden',
      transition: 'background .2s, border-color .2s',
    }}>
      <button
        onClick={onMinus}
        disabled={disabledMinus}
        style={{
          width: 34, height: 34,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: disabledMinus ? 'var(--whisper)' : 'var(--quill)',
          transition: 'color .15s, background .15s',
        }}
        onMouseEnter={e => !disabledMinus && (e.currentTarget.style.background = 'var(--paper2)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      >
        <GameIcon name="minus" px={14} />
      </button>
      <div
        key={bumpedKey || 'idle'}
        style={{
          minWidth: 34, height: 34,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700,
          color: empty ? 'var(--whisper)' : 'var(--text)',
          letterSpacing: '-0.02em',
          borderLeft: empty ? 'none' : '1px solid var(--line)',
          borderRight: empty ? 'none' : '1px solid var(--line)',
          animation: bumpedKey ? 'qty-tick .25s ease' : 'none',
        }}
      >
        {value}
      </div>
      <button
        onClick={onPlus}
        disabled={disabledPlus}
        style={{
          width: 34, height: 34,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: disabledPlus ? 'var(--whisper)' : 'var(--amber)',
          transition: 'color .15s, background .15s',
        }}
        onMouseEnter={e => !disabledPlus && (e.currentTarget.style.background = 'var(--paper2)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      >
        <GameIcon name="plus" px={14} />
      </button>
    </div>
  )
}

// ── SummaryStat ───────────────────────────────────────────────────────────────
function SummaryStat({ label, value, mono, accent }) {
  return (
    <div>
      <div className="kicker" style={{ marginBottom: 3 }}>{label}</div>
      <div style={{
        fontFamily: mono ? 'var(--mono)' : 'var(--serif)',
        fontSize: 14, fontWeight: 600,
        color: accent ? `var(--${accent})` : 'var(--text)',
        letterSpacing: mono ? '-0.02em' : '-0.005em',
      }}>
        {value}
      </div>
    </div>
  )
}

// ── CartLine ──────────────────────────────────────────────────────────────────
function CartLine({ line, isLast, bumpedKey, onMinus, onPlus }) {
  const disp = ITEM_DISPLAY[line.id] || { col: 'amber', stockDefault: 6 }
  const has = line.count > 0
  const rawStock = line.stock ?? line.maxStock
  const stock = Number.isFinite(Number(rawStock)) ? Number(rawStock) : disp.stockDefault
  const soldOut = stock === 0
  const cap = line.count >= stock
  const inv = line.effects?.inventory || {}
  const invStr = Object.keys(inv).length ? formatInventoryGain(inv) : null
  const packKey = Object.keys(inv)[0]
  const itemImg = packKey ? PACK_ITEM_CATALOG[packKey]?.image : null
  const itemWeight = packKey ? (PACK_ITEM_CATALOG[packKey]?.weight ?? 0.05) : 0.05

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '60px 1fr auto auto',
      alignItems: 'center', gap: 18,
      padding: '14px 4px',
      borderBottom: isLast ? 'none' : '1px solid var(--rule)',
      opacity: soldOut ? 0.4 : 1,
      position: 'relative',
      background: has ? 'var(--paper2)' : 'transparent',
      borderRadius: has ? 'var(--r-chip)' : 0,
      transition: 'background .15s',
    }}>
      {has && (
        <div style={{
          position: 'absolute', left: -26, top: 8, bottom: 8, width: 2,
          background: 'var(--amber)', borderRadius: 1, opacity: .65,
        }} />
      )}

      <div style={{
        width: 60, height: 60,
        background: 'var(--paper)', border: '1px solid var(--line)',
        borderRadius: 'var(--r-chip)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: has ? 1 : 0.55,
        transition: 'opacity .2s',
        overflow: 'hidden',
        flexShrink: 0,
      }}>
        {itemImg
          ? <img src={itemImg} alt={line.label} style={{ width: 46, height: 46, objectFit: 'contain' }} />
          : <GameIcon name={`opt-${line.id.replace(/_/g, '-')}`} px={24} />
        }
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontFamily: 'var(--serif)', fontSize: 16, color: 'var(--text)', letterSpacing: '-0.005em' }}>
            {line.label}
          </span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--whisper)' }}>
            {stock} in stock
          </span>
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
          {line.description}{invStr ? ` · ${invStr}` : ''}
        </div>
      </div>

      <div style={{ textAlign: 'right' }}>
        <div style={{
          fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700,
          color: has ? 'var(--amber)' : 'var(--quill)',
          letterSpacing: '-0.02em',
        }}>
          €{Number(line.cost || 0).toFixed(2)}
        </div>
        <div style={{
          fontSize: 9.5, color: 'var(--whisper)',
          fontFamily: 'var(--mono)', letterSpacing: '0.05em', marginTop: 2,
        }}>
          {itemWeight.toFixed(2)} kg
        </div>
      </div>

      <Stepper
        value={line.count}
        onMinus={onMinus}
        onPlus={onPlus}
        disabledMinus={line.count <= 0 || soldOut}
        disabledPlus={cap || soldOut}
        bumpedKey={bumpedKey?.startsWith(line.id) ? bumpedKey : null}
      />
    </div>
  )
}

// ── PackShopModal ─────────────────────────────────────────────────────────────
function PackShopModal({ service, options, gs, onClose, onConfirmCart }) {
  const initialQty = () => Object.fromEntries(options.map(o => [o.id, 0]))
  const [qty, setQty] = useState(initialQty)
  const [lastBumped, setLastBumped] = useState(null)

  function bump(id, delta) {
    const opt = options.find(o => o.id === id)
    const disp = ITEM_DISPLAY[id] || {}
    const rawStock = opt?.stock ?? opt?.maxStock
    const stock = Number.isFinite(Number(rawStock)) ? Number(rawStock) : (disp.stockDefault ?? 99)
    setQty(q => ({ ...q, [id]: Math.max(0, Math.min(stock, (q[id] || 0) + delta)) }))
    setLastBumped(id + '-' + Date.now())
  }

  const lines = options.map(opt => {
    const packKey = Object.keys(opt.effects?.inventory || {})[0]
    const weightKg = packKey ? (PACK_ITEM_CATALOG[packKey]?.weight ?? 0.05) : 0.05
    return { ...opt, count: qty[opt.id] || 0, weightKg }
  })

  const total       = lines.reduce((a, l) => a + l.count * (l.cost || 0), 0)
  const totalUnits  = lines.reduce((a, l) => a + l.count, 0)
  const totalWeight = lines.reduce((a, l) => a + l.count * l.weightKg, 0)
  const overBudget  = total > (gs.money || 0)
  const packNow     = estimatePackWeightKg(gs)

  function handleConfirm() {
    const confirmed = lines.filter(l => l.count > 0).map(l => ({ id: l.id, qty: l.count }))
    if (confirmed.length) onConfirmCart(confirmed)
  }

  return (
    <div style={modalShell(640)}>
      <ModalHead service={service} onClose={onClose} />

      <div style={{ padding: '10px 26px 0', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <p style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 12.5, color: 'var(--muted)' }}>
          {service.description}
        </p>
        <span className="folio">{options.length} on shelf</span>
      </div>

      <div style={{
        margin: '14px 26px 0',
        borderTop: '1px solid var(--line)',
        borderBottom: '1px solid var(--line)',
        maxHeight: 320, overflow: 'auto',
      }}>
        {lines.length === 0
          ? <div style={{ padding: '24px', textAlign: 'center', color: 'var(--muted)', fontFamily: 'var(--serif)', fontStyle: 'italic' }}>
              Nothing available right now.
            </div>
          : lines.map((l, i) => (
              <CartLine
                key={l.id}
                line={l}
                isLast={i === lines.length - 1}
                bumpedKey={lastBumped}
                onMinus={() => bump(l.id, -1)}
                onPlus={() => bump(l.id, +1)}
              />
            ))
        }
      </div>

      <div style={{
        margin: '14px 26px 0',
        padding: '14px 16px',
        background: overBudget ? 'rgba(154,74,58,.10)' : 'var(--paper2)',
        border: '1px solid ' + (overBudget ? 'rgba(154,74,58,.35)' : 'var(--line)'),
        borderRadius: 'var(--r-card)',
        display: 'flex', alignItems: 'center', gap: 18,
      }}>
        <div style={{ display: 'flex', gap: 22, flex: 1 }}>
          <SummaryStat label="Items" value={totalUnits} mono accent={totalUnits > 0 ? 'amber' : 'whisper'} />
          <SummaryStat label="Added weight" value={`${totalWeight.toFixed(2)} kg`} mono />
          <SummaryStat label="Pack after" value={`${(packNow + totalWeight).toFixed(2)} kg`} mono />
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="kicker" style={{ marginBottom: 3 }}>Total</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, justifyContent: 'flex-end' }}>
            <span style={{
              fontFamily: 'var(--mono)', fontSize: 24, fontWeight: 700,
              color: overBudget ? 'var(--clay)' : 'var(--text)',
              letterSpacing: '-0.03em',
            }}>
              €{total.toFixed(2)}
            </span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10.5, color: 'var(--muted)' }}>
              / €{Number(gs.money || 0).toFixed(2)}
            </span>
          </div>
          {overBudget && (
            <div style={{
              fontFamily: 'var(--serif)', fontStyle: 'italic',
              fontSize: 10.5, color: 'var(--clay)', marginTop: 2,
              animation: 'flick 1.6s infinite',
            }}>
              Not enough in the wallet.
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: '18px 26px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={onClose} style={btnQuiet}>Step away</button>
        <div style={{ flex: 1 }} />
        <button
          onClick={() => setQty(initialQty())}
          disabled={totalUnits === 0}
          style={{ ...btnQuiet, opacity: totalUnits === 0 ? 0.4 : 1 }}
        >
          Clear
        </button>
        <button
          onClick={handleConfirm}
          disabled={totalUnits === 0 || overBudget}
          style={{ ...btnPrimary, opacity: totalUnits === 0 || overBudget ? 0.45 : 1 }}
        >
          <GameIcon name="check" px={14} /> Confirm purchase
        </button>
      </div>
    </div>
  )
}

// ── ServiceOptionsModal ───────────────────────────────────────────────────────
function ServiceOptionsModal({ service, options, gs, onClose, onExecute }) {
  return (
    <div style={modalShell(460)}>
      <ModalHead service={service} onClose={onClose} />

      {service.description && (
        <div style={{ padding: '12px 26px 4px' }}>
          <p style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 13, color: 'var(--quill)', lineHeight: 1.5 }}>
            {service.description}
          </p>
        </div>
      )}

      <div style={{
        padding: '10px 18px 6px',
        display: 'flex', flexDirection: 'column', gap: 8,
        maxHeight: 440, overflow: 'auto',
      }}>
        {options.length === 0
          ? <div style={{ padding: '24px', textAlign: 'center', color: 'var(--muted)', fontFamily: 'var(--serif)', fontStyle: 'italic' }}>
              No options available right now.
            </div>
          : options.map(opt => {
              const canAfford = !opt.cost || (gs.money || 0) >= opt.cost
              const effects   = opt.effects || {}
              const effectStr = formatEffects(effects)
              const inv       = effects.inventory || {}
              const invStr    = Object.keys(inv).length ? formatInventoryGain(inv) : null
              const duration  = fmtDuration(opt.timeMinutes)
              const meta      = [effectStr, invStr, duration].filter(Boolean).join(' · ')
              const iconName  = `opt-${opt.id.replace(/_/g, '-')}`
              const optImg    = CAFE_OPTION_IMAGES[opt.id] ?? null

              return (
                <button
                  key={opt.id}
                  onClick={() => canAfford && onExecute(opt.id)}
                  disabled={!canAfford}
                  style={{
                    background: canAfford ? 'var(--paper2)' : 'var(--paper)',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--r-chip)',
                    padding: '14px 16px',
                    display: 'flex', alignItems: 'center', gap: 14,
                    opacity: canAfford ? 1 : 0.38,
                    cursor: canAfford ? 'pointer' : 'not-allowed',
                    width: '100%', textAlign: 'left',
                    transition: 'background .12s, border-color .12s',
                  }}
                  onMouseEnter={e => canAfford && (e.currentTarget.style.background = 'var(--paper3)')}
                  onMouseLeave={e => (e.currentTarget.style.background = canAfford ? 'var(--paper2)' : 'var(--paper)')}
                >
                  <div style={{
                    width: optImg ? 60 : 36, height: optImg ? 60 : 36, flexShrink: 0,
                    background: 'var(--paper)', border: '1px solid var(--line)',
                    borderRadius: 'var(--r-chip)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--amber)',
                    overflow: 'hidden',
                  }}>
                    {optImg
                      ? <img src={optImg} alt={opt.label} style={{ width: 60, height: 60, objectFit: 'contain' }} />
                      : <GameIcon name={iconName} px={18} />
                    }
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontFamily: 'var(--serif)', fontSize: 15, fontWeight: 500,
                      color: 'var(--text)', letterSpacing: '-0.01em', marginBottom: 4,
                    }}>
                      {opt.label}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.5 }}>
                      {opt.description}
                    </div>
                    {meta && (
                      <div style={{
                        marginTop: 5,
                        fontFamily: 'var(--mono)', fontSize: 10.5,
                        color: 'var(--quill)', letterSpacing: '0.01em',
                      }}>
                        {meta}
                      </div>
                    )}
                  </div>
                  <div style={{
                    fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700,
                    color: canAfford ? 'var(--moss)' : 'var(--clay)',
                    flexShrink: 0, letterSpacing: '-0.02em',
                  }}>
                    {opt.cost > 0 ? `€${opt.cost}` : 'Free'}
                  </div>
                </button>
              )
            })
        }
      </div>

      <div style={{ padding: '14px 18px 18px', borderTop: '1px solid var(--line)' }}>
        <button onClick={onClose} style={btnQuiet}>Step away</button>
      </div>
    </div>
  )
}

// ── ServiceModal ──────────────────────────────────────────────────────────────
export default function ServiceModal({ gs, onClose, onExecute, onConfirmCart }) {
  const type    = gs.modal?.type
  const worldDb = window.WORLD_DB
  const service = worldDb?.getService?.(type)
  const options = worldDb?.getServiceOptions?.(type, currentLocationId(gs), currentClock(gs)) ?? []

  if (!service) return null

  const isPackShop = PACK_SHOP_SERVICES.has(type)

  return (
    <div
      onClick={() => { playClick(); onClose() }}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(8,6,4,0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'fade-in .25s ease both',
        padding: 24,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{ animation: 'slide-up .3s cubic-bezier(.2,.6,.2,1) both' }}
      >
        {isPackShop
          ? <PackShopModal
              service={service}
              options={options}
              gs={gs}
              onClose={onClose}
              onConfirmCart={onConfirmCart}
            />
          : <ServiceOptionsModal
              service={service}
              options={options}
              gs={gs}
              onClose={onClose}
              onExecute={onExecute}
            />
        }
      </div>
    </div>
  )
}
