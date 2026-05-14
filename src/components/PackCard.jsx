import { useState } from 'react'
import { PACK_ITEM_CATALOG } from '../constants.js'

function packImage(item) {
  return PACK_ITEM_CATALOG[item.key]?.image ?? PACK_ITEM_CATALOG[item.action]?.image ?? null
}

export default function PackCard({ item, count, disabled, onUse }) {
  const [hover, setHover] = useState(false)
  const [press, setPress] = useState(false)
  const avail  = count > 0 && !disabled
  const low    = count === 1
  const empty  = count === 0
  const imgSrc = packImage(item)

  return (
    <button
      onClick={onUse}
      disabled={!avail}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); setPress(false) }}
      onMouseDown={() => setPress(true)}
      onMouseUp={() => setPress(false)}
      style={{
        background: hover && avail ? 'var(--s2)' : 'transparent',
        border: '1px solid transparent',
        borderRadius: 'var(--r-chip)', padding: '8px 6px',
        alignItems: 'center', gap: 12, display: 'flex', textAlign: 'left',
        opacity: avail ? 1 : .32,
        transform: press ? 'scale(.98)' : 'scale(1)',
        transition: 'background .12s, transform .1s, border-color .15s',
        boxShadow: hover && avail ? 'inset 0 1px 0 rgba(255,228,180,.025)' : 'none',
      }}
    >
      <span
        className="pack-item-icon"
        style={{ opacity: empty ? 0.25 : 1 }}
      >
        {imgSrc
          ? <img src={imgSrc} alt={item.label} style={{ width: 60, height: 60, objectFit: 'contain' }} />
          : <span style={{ fontSize: 18 }}>{item.icon}</span>
        }
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: 'var(--text)' }}>{item.label}</span>
        <span style={{ display: 'block', fontSize: 10, color: 'var(--muted)', fontFamily: 'var(--mono)', letterSpacing: '.02em' }}>
          {item.key ? 'in pack' : 'recover'}
        </span>
      </span>
      {item.key !== '' && (
        <span style={{ fontSize: 13, fontWeight: 700, color: empty ? 'var(--red)' : 'var(--text)', fontFamily: 'var(--mono)', minWidth: 24, textAlign: 'right' }}>
          {empty ? '—' : `×${count}`}
        </span>
      )}
    </button>
  )
}
