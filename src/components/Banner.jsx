import { Fragment } from 'react'
import { GameIcon } from '../icons/index.js'
import { DeltaFloat } from './Atoms.jsx'
import { currentLocationDetails, expeditionTimePhase, weatherIconName, weatherDetail, formatHeaderClock, formatCoordinates } from '../helpers.js'

function HeaderBlock({ icon, iconClass = '', label, value, subtext, variant = '' }) {
  return (
    <div className={`header-block ${variant === 'weather' ? 'header-block--weather' : ''}`}>
      <div className={`header-icon ${iconClass}`}><GameIcon name={icon} px={20} /></div>
      <div>
        <div className="header-label">{label}</div>
        <div className="header-value">{value}</div>
        <div className="header-subtext">{subtext}</div>
      </div>
    </div>
  )
}

export default function Banner({ gs, node, wMeta, moneyFlash, onRetire }) {
  const location   = currentLocationDetails(gs, node)
  const timePhase  = expeditionTimePhase(gs)
  const weatherName = weatherIconName(gs.weather)
  const moneyValue = Math.round(Number(gs.money) || 0)
  const altitude   = Number(location.altitudeM)
  const metaItems  = [
    location.region,
    location.country,
    Number.isFinite(altitude) ? `${Math.round(altitude)} m` : 'Altitude pending',
    location.placeType,
  ].filter(Boolean)

  return (
    <div className="expedition-header">
      <div className="expedition-place">
        <div className="expedition-coordinates">{formatCoordinates(location)}</div>
        <div className="expedition-title">{location.name}</div>
        <div className="expedition-meta">
          {metaItems.map((item, index) => (
            <Fragment key={`${item}-${index}`}>
              {index > 0 && ' · '}
              {index === metaItems.length - 1 ? <strong>{item}</strong> : item}
            </Fragment>
          ))}
        </div>
      </div>

      <div className="expedition-context">
        <HeaderBlock icon={timePhase.icon} label="DAY & TIME" value={`Day ${gs.day || 1} · ${formatHeaderClock(gs)}`} subtext={timePhase.label} />
        <HeaderBlock icon={weatherName} iconClass="header-icon--weather" label="WEATHER" value={wMeta?.label || gs.weather || 'Clear'} subtext={weatherDetail(gs.weather)} variant="weather" />
        <div className="header-divider" aria-hidden="true" />
        <div className="money-wrap">
          <HeaderBlock icon="coins" iconClass="header-icon--money" label="MONEY" value={`€ ${moneyValue}`} subtext="for the day" />
          {moneyFlash && <DeltaFloat key={moneyFlash.id} delta={moneyFlash.delta} prefix="€" style={{ bottom: '100%', right: 28 }} />}
        </div>
        {!gs.is_over && !gs.is_won && gs.status !== 'retired' && (
          <button className="retire-button" onClick={onRetire}><span>Retire</span></button>
        )}
      </div>
    </div>
  )
}
