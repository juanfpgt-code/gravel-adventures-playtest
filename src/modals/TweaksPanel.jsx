import { useState } from 'react'

function TweakSection({ label, children }) {
  return (
    <div style={{ borderTop: '1px solid var(--bd)', marginTop: 8, paddingTop: 8 }}>
      <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 6 }}>{label}</div>
      {children}
    </div>
  )
}

function TweakToggle({ label, val, onChange }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
      <span style={{ fontSize: 11, color: 'var(--text)' }}>{label}</span>
      <button onClick={() => onChange(!val)} style={{ width: 34, height: 18, borderRadius: 9, background: val ? '#1a5030' : 'var(--s3)', border: 'none', position: 'relative', cursor: 'pointer', transition: 'background .2s' }}>
        <div style={{ position: 'absolute', top: 2, left: val ? 16 : 2, width: 14, height: 14, borderRadius: '50%', background: val ? '#56b068' : 'var(--muted)', transition: 'left .2s' }} />
      </button>
    </div>
  )
}

export default function TweaksPanel({ gs, tw, setTw, onReset, onPatch }) {
  const WEATHER_META = window.WEATHER_META || {}

  function t(k, v) {
    const n = { ...tw, [k]: v }
    setTw(n)
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { [k]: v } }, '*')
  }

  return (
    <div className="fade-in" style={{
      position: 'fixed', bottom: 16, right: 16,
      background: 'var(--s1)', border: '1px solid var(--amber)',
      borderRadius: 10, padding: 15, width: 248, zIndex: 200,
      boxShadow: '0 12px 40px rgba(0,0,0,.7)',
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--amber)', marginBottom: 12 }}>Tweaks</div>

      <TweakSection label="Preset State">
        {[['fresh', 'Fresh Start'], ['mid', 'Mid-Journey'], ['crit', 'Critical'], ['final', 'Final Push']].map(([k, l]) => (
          <button key={k} onClick={() => onReset(k)} style={{ display: 'block', width: '100%', textAlign: 'left', background: 'var(--s2)', border: '1px solid var(--bd)', borderRadius: 5, padding: '6px 9px', marginBottom: 5, fontSize: 11, color: 'var(--text)', cursor: 'pointer' }}>
            {l}
          </button>
        ))}
      </TweakSection>

      <TweakSection label="Weather">
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {Object.entries(WEATHER_META).map(([k, v]) => (
            <button key={k} onClick={() => onPatch({ weather: k })} style={{
              background: gs.weather === k ? `${v.col}22` : 'var(--s2)',
              border: `1px solid ${gs.weather === k ? v.col : 'var(--bd)'}`,
              borderRadius: 4, padding: '3px 7px', fontSize: 10, cursor: 'pointer',
              color: gs.weather === k ? v.col : 'var(--muted)',
            }}>
              {v.icon} {v.label}
            </button>
          ))}
        </div>
      </TweakSection>

      <TweakSection label="Display">
        <TweakToggle label="Autonomy meter"    val={tw.showAutonomy}     onChange={v => t('showAutonomy', v)} />
        <TweakToggle label="Route cost preview" val={tw.showConsequences} onChange={v => t('showConsequences', v)} />
      </TweakSection>

      <button onClick={() => onReset('fresh')} style={{ marginTop: 4, display: 'block', width: '100%', background: '#1e0e0e', border: '1px solid #4a2020', borderRadius: 6, padding: '6px', fontSize: 11, color: 'var(--red)', cursor: 'pointer' }}>
        Reset Game
      </button>
    </div>
  )
}
