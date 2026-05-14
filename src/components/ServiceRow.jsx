import { useState } from 'react'
import { getServiceImage, getServiceImageAlt, serviceStatusLabel } from '../helpers.js'

export default function ServiceRow({ service, catKey, nodeId, disabled, onOpen }) {
  const NODES       = window.NODES       || {}
  const SERVICE_META = window.SERVICE_META || {}

  const meta        = service || SERVICE_META[catKey] || {}
  const serviceView = { ...meta, id: service?.id || catKey, type: service?.type || service?.id || catKey }
  const actions     = NODES[nodeId]?.services?.[catKey] || []
  const [hover, setHover] = useState(false)

  const preview = service
    ? service.description
    : ({
        lodging:  actions.includes('hotel') ? 'Camping · Hostel · Hotel' : actions.includes('hostel') ? 'Camping · Hostel' : 'Camping only',
        market:   actions.filter(a => a.startsWith('buy_')).map(a => ({ buy_water: 'Water', buy_food: 'Food', buy_gel: 'Gel', buy_tools: 'Tools' })[a]).join(' · '),
        workshop: actions.includes('full_repair') ? 'Basic · Medium · Full repair' : 'Basic repair',
      }[catKey] || '')

  const isClosed    = service?.status && !service.status.isOpen
  const statusColor = service?.status?.isOpen
    ? service.status.state === 'closing_soon' ? 'var(--orange)' : 'var(--green)'
    : 'var(--red)'
  const serviceTiming = service?.status
    ? service.status.isOpen
      ? `Until ${service.status.closesAt || meta.defaultClose || ''}`.trim()
      : service.status.opensAt ? `Opens at ${service.status.opensAt}` : serviceStatusLabel(service.status)
    : ''

  return (
    <button
      onClick={onOpen}
      disabled={disabled || isClosed}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`service-card ${disabled || isClosed ? 'service-card--closed' : ''}`}
      style={{
        background: hover ? 'var(--paper2)' : 'var(--paper)',
        border: '1px solid var(--line)',
        borderRadius: 'var(--r-card)', padding: 0,
        width: '100%', textAlign: 'left',
        transition: 'background .15s, transform .15s',
        opacity: 1,
        cursor: disabled || isClosed ? 'not-allowed' : 'pointer',
        transform: hover ? 'translateX(2px)' : 'none',
      }}
    >
      <div className="service-card-media">
        <img
          className="service-card-image"
          src={getServiceImage(serviceView)}
          alt={getServiceImageAlt(serviceView)}
          onError={e => { e.currentTarget.src = getServiceImage({ type: 'cafe' }) }}
        />
        <div className="service-card-overlay" />
      </div>
      <div style={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0, opacity: (disabled || isClosed) ? .7 : 1 }}>
        <div style={{ fontFamily: 'var(--serif)', fontSize: 18, fontWeight: 500, color: isClosed ? 'var(--quill)' : 'var(--text)', letterSpacing: '-.01em', marginBottom: 2 }}>{meta.label}</div>
        <div style={{ fontSize: 10, fontFamily: 'var(--mono)', letterSpacing: '.12em', textTransform: 'uppercase', color: isClosed ? 'var(--whisper)' : 'var(--amber)', marginBottom: 5 }}>{meta.purpose || 'Hub service'}</div>
        <div className="service-card-description" style={{ fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.4 }}>{preview}</div>
      </div>
      <div style={{ padding: '18px 20px 18px 0', display: 'flex', alignItems: 'center', gap: 18 }}>
        {service?.status && (
          <div style={{ textAlign: 'right', minWidth: 76 }}>
            <div className="kicker" style={{ color: statusColor, marginBottom: 2 }}>{service.status.isOpen ? 'Open' : 'Closed'}</div>
            <div style={{ fontSize: 10.5, color: 'var(--muted)', fontFamily: 'var(--mono)', whiteSpace: 'nowrap' }}>{serviceTiming}</div>
          </div>
        )}
        <span style={{ color: hover ? 'var(--amber)' : 'var(--whisper)', fontSize: 22, transition: 'color .15s' }}>›</span>
      </div>
    </button>
  )
}
