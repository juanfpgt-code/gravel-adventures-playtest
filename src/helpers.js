import { SERVICE_IMAGES } from './constants.js'
import {
  calculateRouteCost,
  getWorldDb, getServiceMeta,
  getNodes, getRoutes,
  getRouteSections, getCurrentSection, getSectionProgress, getRouteSectionSummary,
  getHubActionMinutes, advanceHubTime, applyHubActionEffects, makeActionLog, getMoraleInfo,
  routeDistanceBetween, shortestDistanceToFinish, calculateCompletedDistance, makeRunSummary,
} from './engineApi.js'

// ── Route cost / hints ────────────────────────────────────────────────────────

export function calcRouteCost(route, gs) {
  // Delegates entirely to engineApi; local fallback was removed because it
  // referenced `weatherMults` which was never in scope here (silent dead code).
  return calculateRouteCost(route, gs)
}

export function routeHints(cost, gs) {
  const hints = []
  const eAfter = gs.energy    - cost.energy
  const hAfter = gs.hydration - cost.hydration
  const bAfter = gs.bike_condition - cost.bike
  if (eAfter < 15)      hints.push({ text: 'Arrive exhausted',       col: 'var(--red)' })
  else if (eAfter < 28) hints.push({ text: 'Arrive tired',           col: 'var(--orange)' })
  if (hAfter < 10)      hints.push({ text: 'Dehydration risk',       col: 'var(--red)' })
  else if (hAfter < 22) hints.push({ text: 'You should refill soon', col: 'var(--orange)' })
  if (bAfter < 15)      hints.push({ text: 'Bike breakdown risk',    col: 'var(--red)' })
  else if (bAfter < 30) hints.push({ text: 'Bike at risk',           col: 'var(--orange)' })
  if ((gs.water || 0) === 0 && cost.hydration > 8) hints.push({ text: 'No water in pack', col: 'var(--red)' })
  return hints
}

// ── Route sections ────────────────────────────────────────────────────────────

export function uiRouteSections(route, fromNode) {
  const engineResult = getRouteSections(route, fromNode)
  if (engineResult !== undefined) return engineResult
  if (!route) return []
  const fallback = {
    id: `${route.f || 'route'}-${route.t || 'destination'}-full`,
    name: route.desc || 'Route section',
    description: route.desc || '',
    distanceKm: route.km || 0,
    surface: route.surf || 'road',
    difficulty: route.diff || 'medium',
    risk: route.remote ? 'high' : 'medium',
    elevation: route.diff === 'hard' ? 'climbing' : route.diff === 'easy' ? 'flat' : 'rolling',
    weatherExposure: route.remote ? 'high' : 'medium',
    servicesAvailable: false,
    possibleEvents: [],
    moodText: route.desc || '',
  }
  const sections = Array.isArray(route.sections) && route.sections.length
    ? route.sections.map((section, index) => ({
        ...fallback, ...section,
        id: section.id || `${fallback.id}-${index + 1}`,
        distanceKm: Number(section.distanceKm ?? section.km ?? fallback.distanceKm) || 0,
        possibleEvents: Array.isArray(section.possibleEvents) ? section.possibleEvents : [],
        servicesAvailable: Boolean(section.servicesAvailable),
      }))
    : [fallback]
  return fromNode && fromNode === route.t ? [...sections].reverse() : sections
}

export function uiCurrentSection(route, progressKm = 0, fromNode) {
  const engineResult = getCurrentSection(route, progressKm, fromNode)
  if (engineResult !== undefined) return engineResult
  const sections = uiRouteSections(route, fromNode)
  let covered = 0
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i]
    const end = covered + s.distanceKm
    if (progressKm <= end || i === sections.length - 1) return { ...s, index: i, startKm: covered, endKm: end }
    covered = end
  }
  return null
}


export function uiRouteSectionSummary(route) {
  const engineResult = getRouteSectionSummary(route)
  if (engineResult !== undefined) return engineResult
  const sections = uiRouteSections(route)
  if (!Array.isArray(route?.sections) || !route.sections.length) return { count: 1, labels: ['full stage'], text: '1 sector: full stage' }
  const labels  = sections.map(s => s.name || s.id).filter(Boolean)
  const display = labels.slice(0, 5)
  return { count: sections.length, labels, text: `${sections.length} sectors: ${display.join(', ')}${labels.length > display.length ? ', ...' : ''}` }
}

// ── Stat helpers ──────────────────────────────────────────────────────────────

export function statState(v) {
  if (v < 15) return 'critical'
  if (v < 32) return 'warning'
  return 'ok'
}

export function statWarningLabel(key, v) {
  if (v >= 32) return null
  const crit = v < 15
  const labels = {
    energy:         crit ? 'Exhausted'        : 'Low energy',
    hydration:      crit ? 'Dehydration risk' : 'Getting thirsty',
    nutrition:      crit ? 'Bonking'          : 'Hungry',
    bike_condition: crit ? 'Breakdown risk'   : 'Bike at risk',
  }
  return { text: labels[key] || 'Critical', col: crit ? 'var(--red)' : 'var(--orange)' }
}

// ── Pack ──────────────────────────────────────────────────────────────────────

export function calcAutonomy(gs) {
  const wKm = (gs.water || 0) * 20 + (gs.electrolytes || 0) * 10
  const fKm = (gs.food  || 0) * 50
  const gKm = (gs.gel   || 0) * 8
  return Math.round(Math.min(wKm, fKm) + gKm)
}

// ── Clock helpers ─────────────────────────────────────────────────────────────

export function advanceClockMins(s, mins) {
  let { day, hour, minute } = s
  let t = hour * 60 + minute + Math.round(mins)
  day  += Math.floor(t / 1440); t %= 1440
  hour  = Math.floor(t / 60);  minute = t % 60
  return { day, hour, minute }
}

export function hubActionMinutes(actionId, fallbackHours = 0) {
  return getHubActionMinutes(actionId, fallbackHours)
}

export function hubAdvance(s, minutes, options = {}) {
  const engineResult = advanceHubTime(s, minutes, options)
  if (engineResult !== undefined) return engineResult
  const hours = Math.max(0, minutes) / 60
  const n = { ...s }
  Object.assign(n, advanceClockMins(n, minutes))
  n.energy    = clamp((n.energy    || 0) - 0.6 * hours)
  n.hydration = clamp((n.hydration || 0) - 1.2 * hours)
  n.nutrition = clamp((n.nutrition || 0) - 0.8 * hours)
  n.morale    = clamp((n.morale ?? 65) + (options.moraleDelta || 0))
  n.hwr       = Math.max(0, (n.hwr || 0) + 0.1 * hours + (options.fatigueDelta || 0))
  n.hours_without_rest = n.hwr
  return n
}

export function hubApplyActionEffects(s, actionId, action) {
  return applyHubActionEffects(s, actionId, action)
}

export function hubActionLog(label, before, after, minutes) {
  const engineResult = makeActionLog(label, before, after, minutes)
  if (engineResult !== undefined) return engineResult
  return {
    type: 'hub_action', label, minutes, before, after, deltas: {},
    time: `Day ${after.day} ${String(after.hour).padStart(2, '0')}:${String(after.minute).padStart(2, '0')}`,
    morale: getMoraleInfo(after).label,
  }
}

export function actionOnlyChangesInventory(action) {
  return action && (!action.fx || Object.keys(action.fx).length === 0) && action.gain && Object.keys(action.gain).length > 0
}

// ── Service helpers ───────────────────────────────────────────────────────────

const UI_LEGACY_SERVICE_TO_WORLD_SERVICE = { market: 'supermarket', workshop: 'workshop', lodging: 'lodging' }

export function currentLocationId(gs) {
  return gs.currentLocationId || gs.node || gs.currentNode || 'lieja'
}

export function currentClock(gs) {
  return { hour: gs.hour || 0, minute: gs.minute || 0 }
}

export function legacyServiceStatus(action, gs) {
  const worldServiceId = UI_LEGACY_SERVICE_TO_WORLD_SERVICE[action?.cat]
  const db = getWorldDb()
  if (!worldServiceId || !db?.getServiceStatus) return null
  return db.getServiceStatus(worldServiceId, currentLocationId(gs), currentClock(gs))
}

export function worldServicesForLocation(gs) {
  const db = getWorldDb()
  if (!db) return null
  const locationId = currentLocationId(gs)
  if (!db.getLocation(locationId)) return null
  return db.getAvailableServices(locationId, currentClock(gs))
}

export function serviceStatusLabel(status) {
  return status?.label || 'Closed'
}

export function optionEffectSummary(option) {
  return getWorldDb()?.summarizeEffect(option) ?? ''
}

export function worldServiceBadges(locationId) {
  const db = getWorldDb()
  if (!db) return null
  const services = db.getLocationServices(locationId)
  return services.length ? services.map(s => `${s.icon} ${s.label}`) : null
}

export function worldServiceIcons(locationId) {
  const db = getWorldDb()
  if (!db) return null
  const services = db.getLocationServices(locationId)
  return services.length ? services.map(s => s.icon) : null
}

export function legacyServiceBadges(serviceMap = {}) {
  const meta = getServiceMeta()
  return Object.keys(serviceMap).map(key => {
    const m = meta[key] || {}
    return `${m.icon || ''} ${m.label || key}`.trim()
  })
}

export function legacyServiceIcons(serviceMap = {}) {
  const meta = getServiceMeta()
  return Object.keys(serviceMap).map(key => meta[key]?.icon || '•')
}

// ── Image helpers ─────────────────────────────────────────────────────────────

export function normalizeServiceType(service = {}) {
  return String(service.type || service.id || service.cat || service.key || 'fallback').toLowerCase().replace(/[\s-]+/g, '_')
}

export function getServiceImage(service = {}) {
  if (service.image)    return service.image
  if (service.imageUrl) return service.imageUrl
  const key = normalizeServiceType(service)
  return SERVICE_IMAGES[key] || SERVICE_IMAGES.fallback
}

export function getServiceImageAlt(service = {}) {
  const label   = service.label || service.name || 'Service'
  const purpose = service.purpose || service.type || service.id || 'hub stop'
  return `${label} atmospheric ${purpose} image`
}

// ── Clock / time display ──────────────────────────────────────────────────────

export function formatHeaderClock(gs) {
  return `${String(gs.hour || 0).padStart(2, '0')}:${String(gs.minute || 0).padStart(2, '0')}`
}

export function expeditionTimePhase(gs) {
  const minutes = (Number(gs?.hour) || 0) * 60 + (Number(gs?.minute) || 0)
  if (minutes >= 5*60  && minutes < 12*60) return { label: 'Morning',   icon: 'weather-sunrise' }
  if (minutes >= 12*60 && minutes < 18*60) return { label: 'Afternoon', icon: 'weather-sunny' }
  if (minutes >= 18*60 && minutes < 21*60) return { label: 'Evening',   icon: 'weather-sunset' }
  return { label: 'Night', icon: 'weather-night' }
}

export function weatherIconName(weather) {
  const key = String(weather || 'clear').toLowerCase()
  if (key.includes('rain'))                            return 'weather-rain'
  if (key.includes('fog') || key.includes('mist'))    return 'weather-fog'
  if (key.includes('storm') || key.includes('thunder')) return 'weather-lightning'
  if (key.includes('snow'))                            return 'weather-snow'
  if (key.includes('wind'))                            return 'weather-wind'
  if (key.includes('heat'))                            return 'weather-heat'
  if (key.includes('cloud'))                           return 'weather-cloud'
  return 'weather-sunny'
}

export function weatherDetail(weather) {
  const key = String(weather || 'clear').toLowerCase()
  if (key === 'rain')        return 'Roads slick. Visibility 4 km.'
  if (key === 'wind')        return 'Exposed gusts. Hold the line.'
  if (key === 'heat')        return 'Hydration burns faster.'
  if (key.includes('fog'))   return 'Low visibility. Ride steady.'
  if (key.includes('storm')) return 'High risk. Shelter advised.'
  if (key.includes('snow'))  return 'Cold surface. Grip reduced.'
  if (key.includes('cloud')) return 'Muted light. Stable roads.'
  return 'Dry roads. Visibility 10 km.'
}

// ── Location helpers ──────────────────────────────────────────────────────────

export function titleCaseWords(value) {
  return String(value || '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

export function firstRealValue(...values) {
  return values.find(v => v !== undefined && v !== null && v !== '')
}

export function currentLocationDetails(gs, node) {
  const id            = gs?.node || gs?.currentNode || 'lieja'
  const worldLocation = getWorldDb()?.getLocation?.(id) ?? {}
  const latitude  = firstRealValue(worldLocation.latitude, worldLocation.lat, worldLocation.coordinates?.lat, worldLocation.coordinates?.latitude)
  const longitude = firstRealValue(worldLocation.longitude, worldLocation.lng, worldLocation.lon, worldLocation.coordinates?.lng, worldLocation.coordinates?.lon, worldLocation.coordinates?.longitude)
  return {
    id,
    name:      firstRealValue(worldLocation.name, node?.label, 'Unknown'),
    latitude,
    longitude,
    region:    firstRealValue(worldLocation.region,   'Region pending'),
    country:   firstRealValue(worldLocation.country,  'Country pending'),
    altitudeM: firstRealValue(worldLocation.altitudeM, worldLocation.altitude, worldLocation.elevationM, worldLocation.elevation),
    placeType: firstRealValue(worldLocation.placeType, worldLocation.mainRole, node?.role, node?.type && titleCaseWords(node.type), 'Waypoint'),
  }
}

export function formatCoordinates(location) {
  const lat = Number(location.latitude)
  const lon = Number(location.longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return 'N° coordinates pending'
  return `N° ${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'} · ${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'}`
}

// ── Route distance helpers ────────────────────────────────────────────────────

export function uiRouteDistanceBetween(fromId, toId) {
  return routeDistanceBetween(fromId, toId)
}

export function uiShortestDistanceToFinish(startId, finishId = 'charleville') {
  const engineResult = shortestDistanceToFinish(startId, finishId)
  if (engineResult !== undefined) return engineResult
  if (!startId || startId === finishId) return 0
  const NODES = getNodes()
  const distances = { [startId]: 0 }
  const queue = [startId]
  while (queue.length) {
    queue.sort((a, b) => distances[a] - distances[b])
    const nodeId = queue.shift()
    if (nodeId === finishId) return distances[nodeId]
    ;(NODES[nodeId]?.conns || []).forEach(nextId => {
      const km = uiRouteDistanceBetween(nodeId, nextId); if (!km) return
      const next = distances[nodeId] + km
      if (distances[nextId] === undefined || next < distances[nextId]) { distances[nextId] = next; queue.push(nextId) }
    })
  }
  return 0
}

export function uiCompletedDistance(gs) {
  const engineResult = calculateCompletedDistance(gs)
  if (engineResult !== undefined) return engineResult
  const ROUTES  = getRoutes()
  const visited = Array.isArray(gs.visited) ? gs.visited : []
  let done = 0
  for (let i = 1; i < visited.length; i++) done += uiRouteDistanceBetween(visited[i - 1], visited[i])
  const activeRoute = gs.selectedRoute || (gs.selectedDestination ? ROUTES[`${gs.node}:${gs.selectedDestination}`] : null)
  if (activeRoute && gs.phase === 'depart') done += Math.max(0, Math.min(activeRoute.km || 0, Number(gs.routeProgressKm) || 0))
  return Number(done.toFixed(1))
}

export function makeRetireSummary(gs) {
  const engineResult = makeRunSummary(gs, 'retired')
  if (engineResult !== undefined) return engineResult
  return {
    status:               'retired',
    reason:               'Retired from route',
    distanceCompletedKm:  uiCompletedDistance(gs),
    distanceRemainingKm:  Number(uiShortestDistanceToFinish(gs.node).toFixed(1)),
    day: gs.day, hour: gs.hour, minute: gs.minute,
    stats:     { energy: gs.energy, hydration: gs.hydration, nutrition: gs.nutrition, bike_condition: gs.bike_condition, morale: gs.morale, hwr: gs.hwr },
    inventory: { water: gs.water || 0, food: gs.food || 0, gel: gs.gel || 0, electrolytes: gs.electrolytes || 0, tools: gs.tools || 0, money: gs.money || 0 },
    visited:   [...(gs.visited || [])],
    currentNode: gs.node,
  }
}

// ── Misc ──────────────────────────────────────────────────────────────────────

export function capitalize(s) { return s ? s[0].toUpperCase() + s.slice(1) : '' }

export function diffColMap(d) { return { easy: '#56b068', medium: '#d4803a', hard: '#d95f5f' }[d] || '#7d7460' }

export function clamp(v) { return Math.max(0, Math.min(100, v)) }
