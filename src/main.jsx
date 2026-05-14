import '../data/runtimeData.js'   // sets window.GA_RUNTIME_DATA (inline data bundle)
import './cursor.js'

import { Component } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { initWorldDatabase } from './worldDatabase.js'
import { initEngine } from './engine.js'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidCatch(error) {
    console.error('[GA] Render failed:', error)
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, color: '#f87171', fontFamily: 'monospace', background: '#0a0806', minHeight: '100vh' }}>
          {this.state.error?.message || 'Render failed'}
        </div>
      )
    }
    return this.props.children
  }
}

async function start(){
  await Promise.all([initWorldDatabase(), initEngine()])
  createRoot(document.getElementById('root')).render(<ErrorBoundary><App /></ErrorBoundary>)
}

start().catch(err => {
  console.error('[GA] Initialization failed:', err)
  const root = document.getElementById('root')
  root.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;
                height:100vh;background:#111;color:#f87171;font-family:monospace;
                gap:1rem;padding:2rem;text-align:center">
      <div style="font-size:2rem">&#9888;</div>
      <div style="font-size:1.1rem;font-weight:bold">Gravel Adventures failed to start</div>
      <div style="font-size:0.85rem;color:#94a3b8;max-width:420px">${err?.message ?? 'Unknown initialization error'}</div>
      <button onclick="location.reload()"
              style="margin-top:1rem;padding:0.5rem 1.5rem;background:#1e293b;color:#94a3b8;
                     border:1px solid #334155;border-radius:6px;cursor:pointer;font-family:monospace">
        Retry
      </button>
    </div>
  `
})
