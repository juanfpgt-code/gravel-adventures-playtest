import { useState, useEffect } from 'react'
import { GameIcon } from '../icons/index.js'
import { DeltaFloat } from './Atoms.jsx'
import { statState, statWarningLabel } from '../helpers.js'

export default function StatBar({ statKey, label, icon, iconCol, value, flash, onFlashDone }) {
  const state  = statState(value)
  const warn   = statWarningLabel(statKey, value)
  const isCrit = state === 'critical'
  const isWarn = state === 'warning'
  const barCol = isCrit ? 'var(--red)' : isWarn ? 'var(--orange)' : 'var(--green)'
  const [flashing, setFlashing] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => { setReady(true) }, [])

  useEffect(() => {
    if (flash) {
      setFlashing(true)
      const t = setTimeout(() => { setFlashing(false); onFlashDone?.() }, 700)
      return () => clearTimeout(t)
    }
  }, [flash?.id])

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '30px minmax(0, 1fr) 92px', alignItems: 'center', gap: 12, marginBottom: 7 }}>
        <div className="stat-icon" style={{
          width: 30, height: 30, flexShrink: 0, borderRadius: 'var(--r-chip)',
          background: 'var(--paper2)', border: '1px solid var(--line)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: iconCol || barCol,
        }}>
          <GameIcon name={icon} size="md" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', letterSpacing: '-.005em' }}>{label}</div>
          <div style={{ fontSize: 10.5, color: 'var(--muted)', fontStyle: 'italic', fontFamily: 'var(--serif)', marginTop: 1 }}>
            {isCrit ? 'critical' : isWarn ? 'watch closely' : 'steady'}
          </div>
        </div>
        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center', gap: 3 }}>
          <span style={{
            width: '100%', textAlign: 'right',
            fontSize: 13, fontWeight: 700, color: barCol,
            fontFamily: 'var(--mono)', letterSpacing: '-.02em',
            fontVariantNumeric: 'tabular-nums',
            animation: isCrit ? 'pulse-crit .9s infinite' : 'none',
          }}>
            {Math.round(value)}
          </span>
          {warn && (
            <span style={{
              maxWidth: '100%', textAlign: 'right',
              fontSize: 9, fontWeight: 700, color: warn.col,
              lineHeight: '11px',
              animation: isCrit ? 'pulse-crit 1s infinite' : 'none',
            }}>
              {warn.text}
            </span>
          )}
        </div>
      </div>
      <div style={{
        height: 3, borderRadius: 2, background: 'var(--s2)', overflow: 'hidden', position: 'relative',
        animation: isCrit ? 'glow-crit 1.4s infinite' : isWarn ? 'glow-warn 2s infinite' : 'none',
      }}>
        <div style={{
          height: '100%', borderRadius: 2, width: `${value}%`,
          background: barCol, opacity: .88,
          transition: ready ? 'width .4s cubic-bezier(.4,0,.2,1)' : 'none',
          animation: flashing ? 'bar-flash .5s ease' : 'none',
        }} />
        {[25, 50, 75].map(mark => (
          <div key={mark} style={{ position: 'absolute', left: `${mark}%`, top: 0, bottom: 0, width: 1, background: 'var(--bg)', opacity: .65 }} />
        ))}
      </div>
      {flash && <DeltaFloat key={flash.id} delta={flash.delta} style={{ top: -2, right: 0 }} />}
    </div>
  )
}
