import { useState } from 'react'

// ── Delta float (animated stat change) ──
export function DeltaFloat({ delta, prefix = '', style = {} }) {
  const positive = delta > 0
  return (
    <div style={{
      position: 'absolute', pointerEvents: 'none', zIndex: 10,
      fontSize: 12, fontWeight: 700, fontFamily: 'var(--mono)',
      color: positive ? 'var(--green)' : 'var(--red)',
      animation: 'delta-float .9s ease forwards',
      ...style,
    }}>
      {positive ? '+' : ''}{prefix}{delta.toFixed(0)}
    </div>
  )
}

// ── Card / section heads ──
export function CardHead({ kicker, title, right }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '18px 22px 12px', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        {kicker && <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--amber)', letterSpacing: '.14em' }}>{kicker}</span>}
        <h2 style={{ fontFamily: 'var(--serif)', fontSize: 18, fontWeight: 500, color: 'var(--text)', letterSpacing: '-.005em' }}>{title}</h2>
      </div>
      {right}
    </div>
  )
}

export function SectionHead({ kicker, title, right }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        {kicker && <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--whisper)', letterSpacing: '.18em' }}>§ {kicker}</span>}
        <h3 style={{ fontFamily: 'var(--serif)', fontSize: 15, fontWeight: 500, color: 'var(--text)', letterSpacing: '-.005em' }}>{title}</h3>
      </div>
      {right}
    </div>
  )
}

export function SectionLabel({ children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
      <div style={{ width: 3, height: 12, background: 'var(--amber)', borderRadius: 2, flexShrink: 0 }} />
      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)' }}>{children}</span>
    </div>
  )
}

// ── Tag chip ──
export function Tag({ label, col }) {
  return (
    <span style={{
      fontSize: 8, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
      color: col, background: `${col}1a`, border: `1px solid ${col}35`,
      padding: '1px 5px', borderRadius: 3, flexShrink: 0, lineHeight: '14px',
    }}>
      {label}
    </span>
  )
}

// ── Ghost button ──
export function GhostBtn({ col, onClick, children }) {
  const [h, setH] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        background: h ? `${col}25` : `${col}15`,
        border: `1px solid ${col}50`,
        borderRadius: 8, padding: '10px 28px',
        fontSize: 13, fontWeight: 700, color: col,
        cursor: 'pointer', transition: 'background .15s',
      }}
    >
      {children}
    </button>
  )
}

// ── Empty state ──
export function EmptyState({ icon, title, sub }) {
  return (
    <div style={{ textAlign: 'center', padding: '30px 16px', color: 'var(--muted)' }}>
      <div style={{ fontSize: 26, marginBottom: 10 }}>{icon}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--stone)', marginBottom: 4 }}>{title}</div>
      {sub && <div style={{ fontSize: 11 }}>{sub}</div>}
    </div>
  )
}

// ── Summary tiles ──
export function SummaryTile({ label, value, col }) {
  return (
    <div style={{ background: 'var(--s1)', border: '1px solid var(--bd)', borderRadius: 12, padding: '13px 14px' }}>
      <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 5 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--mono)', color: col }}>{value}</div>
    </div>
  )
}

export function SummaryPanel({ title, rows }) {
  return (
    <div style={{ background: 'var(--s1)', border: '1px solid var(--bd)', borderRadius: 12, padding: '13px 14px' }}>
      <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 }}>{title}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 14px' }}>
        {rows.map(([label, value]) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <span style={{ fontSize: 11, color: 'var(--muted)' }}>{label}</span>
            <span style={{ fontSize: 12, color: 'var(--text)', fontFamily: 'var(--mono)', fontWeight: 700 }}>
              {typeof value === 'number' ? Math.round(value) : value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
