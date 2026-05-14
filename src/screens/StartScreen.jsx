import { useRef, useState } from 'react'
import startVideo from '../../assets/start-bg.mp4'
import { setSoundEnabled, playClick, playHover } from '../sounds.js'

function FrameMark({ pos }) {
  return <span className={`start-screen__frame start-screen__frame--${pos}`} aria-hidden="true" />
}

function MenuItem({ item, index, active, onHover, onFocus, onLeave, onClick }) {
  return (
    <button
      className={`start-screen__menu-item ${active ? 'is-active' : ''}`}
      style={{ animationDelay: `${520 + index * 70}ms` }}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onFocus={onFocus}
      onBlur={onLeave}
      onClick={onClick}
    >
      <span className="start-screen__menu-num">0{index + 1}</span>
      <span className="start-screen__menu-label">{item.label}</span>
      <span className="start-screen__menu-dash">—</span>
    </button>
  )
}

export default function StartScreen({ hasSave, onNewRide, onContinueRide }) {
  const [hovered, setHovered] = useState(null)
  const [exiting, setExiting] = useState(false)
  const [audioOn, setAudioOn] = useState(false)
  const videoRef = useRef(null)
  const audioRef = useRef(null)

  function assignVideoRef(el) {
    videoRef.current = el
    if (el) {
      el.muted = true
      el.playbackRate = 0.85
    }
  }

  function handleLoaded() {
    const v = videoRef.current
    if (v) v.playbackRate = 0.85
  }

  function toggleAudio() {
    const a = audioRef.current
    if (!a) return
    if (audioOn) {
      a.pause()
      setSoundEnabled(false)
      setAudioOn(false)
    } else {
      a.play().then(() => {
        setSoundEnabled(true)
        setAudioOn(true)
        playClick()
      }).catch(() => setAudioOn(false))
    }
  }

  const items = [
    { id: 'new', label: 'New Ride', hint: 'Begin a new journey' },
    { id: 'continue', label: 'Continue Ride', hint: hasSave ? 'Resume the saved ride' : 'Enter the current route plan' },
    { id: 'settings', label: 'Settings', hint: 'Display · Audio · Controls' },
    { id: 'credits', label: 'Credits', hint: 'The hands behind it' },
    { id: 'exit', label: 'Exit', hint: 'Close the game' },
  ]

  function pick(id) {
    if (id !== 'new' && id !== 'continue') return
    if (exiting) return
    setExiting(true)
    window.setTimeout(() => {
      if (id === 'new') onNewRide()
      else onContinueRide()
    }, 460)
  }

  const hint = items.find(item => item.id === hovered)?.hint || ' '

  return (
    <section className={`start-screen ${exiting ? 'is-exiting' : ''}`}>
      <video
        ref={assignVideoRef}
        className="start-screen__media"
        src={startVideo}
        autoPlay
        loop
        playsInline
        onLoadedData={handleLoaded}
        aria-hidden="true"
      />
      <audio ref={audioRef} src={startVideo} loop preload="auto" />
      <div className="start-screen__tone" />
      <div className="start-screen__veil" />
      <div className="start-screen__vignette" />

      <FrameMark pos="tl" />
      <FrameMark pos="tr" />
      <FrameMark pos="bl" />
      <FrameMark pos="br" />

      <header className="start-screen__header">
        <div className="start-screen__header-left">
          <span className="start-screen__rec">● REC · 2026</span>
          <span className="folio">EDITION 01 · WALLONIE</span>
        </div>
        <span className="start-screen__coords">50.4674° N · 4.8720° E</span>
      </header>

      <div className="start-screen__title">
        <div className="start-screen__kicker">An endurance journal</div>
        <h1>
          <span>Gravel</span>
          <span>Adventures</span>
        </h1>
        <div className="start-screen__ornament" />
        <p>Quiet roads. Long days. Honest miles.</p>
      </div>

      <nav className="start-screen__menu" aria-label="Start menu">
        {items.map((item, index) => (
          <MenuItem
            key={item.id}
            item={item}
            index={index}
            active={hovered === item.id}
            onHover={() => { setHovered(item.id); playHover() }}
            onFocus={() => setHovered(item.id)}
            onLeave={() => setHovered(null)}
            onClick={() => pick(item.id)}
          />
        ))}
        <div className="start-screen__hint">{hint}</div>
      </nav>

      <footer className="start-screen__footer">
        <span className="folio">v1.4 · build 26.05</span>
        <span className="folio">- Press any to begin -</span>
        <span className="folio">© Atelier Gravel</span>
      </footer>

      <button
        onClick={toggleAudio}
        style={{
          position: 'absolute', bottom: 18, right: 18,
          fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.12em',
          color: audioOn ? 'var(--amber)' : 'var(--muted)',
          background: 'transparent',
          border: '1px solid ' + (audioOn ? 'rgba(200,137,63,.4)' : 'var(--line)'),
          borderRadius: 'var(--r-chip)',
          padding: '6px 10px', cursor: 'pointer',
          transition: 'color .2s, border-color .2s',
        }}
      >
        {audioOn ? '♪ music on' : '♪ music off'}
      </button>
    </section>
  )
}
