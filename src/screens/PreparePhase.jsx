import ServiceRow from '../components/ServiceRow.jsx'
import { SectionHead, EmptyState } from '../components/Atoms.jsx'
import { GameIcon } from '../icons/index.js'
import { worldServicesForLocation, currentLocationId, currentClock, currentLocationDetails, weatherDetail, expeditionTimePhase, capitalize } from '../helpers.js'

function locationJournalLine(gs) {
  const NODES    = window.NODES || {}
  const WEATHER_META = window.WEATHER_META || {}
  const node     = NODES[gs.node]
  const location = currentLocationDetails(gs, node)
  const weather  = (WEATHER_META[gs.weather] || WEATHER_META.clear || {}).label?.toLowerCase() || gs.weather
  const time     = expeditionTimePhase(gs).label.toLowerCase()
  return `${location.name} sits quiet in ${location.region}. ${capitalize(weather)} conditions define the ${time}; there is time to resupply, rest, and choose the next line carefully.`
}

export default function PreparePhase({ gs, onOpenModal }) {
  const worldServices      = worldServicesForLocation(gs)
  const closedWorldServices = window.WORLD_DB
    ? window.WORLD_DB.getUnavailableServices(currentLocationId(gs), currentClock(gs))
    : []
  const NODES = window.NODES || {}
  const svcs  = NODES[gs.node]?.services || {}
  const cats  = worldServices || Object.keys(svcs).filter(k => svcs[k]?.length)

  return (
    <div>
      <div style={{ padding: '4px 0 12px', fontFamily: 'var(--serif)', fontSize: 15, lineHeight: 1.6, color: 'var(--quill)', maxWidth: 620 }}>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--amber)', letterSpacing: '.18em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>From the journal</span>
        <em>{locationJournalLine(gs)}</em>
      </div>

      <div className="rule" style={{ marginBottom: 18 }} />
      <SectionHead title="Services in town" right={<span className="folio">{cats.length} listed</span>} />

      {cats.length === 0
        ? <EmptyState icon={<GameIcon name="svc-camping" px={26} />} title="No services here" sub="Use pack items or continue riding" />
        : <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            {cats.map(item => {
              const service = typeof item === 'string' ? null : item
              const key     = service?.id || item
              return (
                <ServiceRow
                  key={key}
                  service={service}
                  catKey={key}
                  nodeId={gs.node}
                  disabled={gs.is_over}
                  onOpen={() => onOpenModal(key)}
                />
              )
            })}
          </div>
      }

      {closedWorldServices.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <SectionHead title="Closed services" right={<span className="folio">{closedWorldServices.length} closed</span>} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            {closedWorldServices.map(service => (
              <ServiceRow key={service.id} service={service} catKey={service.id} nodeId={gs.node} disabled onOpen={() => {}} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
