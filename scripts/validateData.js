#!/usr/bin/env node
/**
 * Data integrity validator for Gravel Adventures.
 * Exit 0 = clean (warnings allowed). Exit 1 = critical errors found.
 *
 * Usage:  node scripts/validateData.js
 *         npm run validate:data
 */

import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT      = resolve(__dirname, '..')

// ── ANSI colours ──
const R  = '\x1b[0m'
const RED  = '\x1b[31m'
const YEL  = '\x1b[33m'
const GRN  = '\x1b[32m'
const CYN  = '\x1b[36m'
const BOLD = '\x1b[1m'
const DIM  = '\x1b[2m'

// ── Load helpers ──
function load(relPath) {
  try {
    return JSON.parse(readFileSync(resolve(ROOT, relPath), 'utf8'))
  } catch (e) {
    console.error(`${RED}${BOLD}Cannot load ${relPath}:${R} ${e.message}`)
    process.exit(1)
  }
}

// ── Load data ──
const locationsData = load('data/world/locations.json')
const routesData    = load('data/routes.json')
const servicesData  = load('data/world/services.json')
const optionsData   = load('data/world/serviceOptions.json')
const schedulesData = load('data/world/schedules.json')
const eventsData    = load('data/events.json')

const locations   = locationsData.locations  ?? []
const routesRaw   = routesData.routesRaw     ?? []
const routeNodes  = routesData.nodes         ?? {}
const services    = servicesData.services    ?? []
const options     = optionsData.options      ?? {}
const timeBlocks  = schedulesData.timeBlocks ?? []
const randomEvents = (eventsData.randomEvents ?? []).filter(Boolean)
const weatherMeta  = eventsData.weatherMeta  ?? {}

// ── Result buckets keyed by category ──
const categories = []

function category(name) {
  const cat = { name, errors: [], warnings: [] }
  categories.push(cat)
  const err  = msg => cat.errors.push(msg)
  const warn = msg => cat.warnings.push(msg)
  return { err, warn }
}

// ─────────────────────────────────────────────
// Derived sets (built before checks run)
// ─────────────────────────────────────────────

const locationIdSet = new Set()
for (const loc of locations) {
  if (loc.id) locationIdSet.add(loc.id)
}

const serviceIdSet = new Set(services.map(s => s.id))
const optionIdSet  = new Set(Object.keys(options))

const knownEventIds = new Set([
  ...randomEvents.map(e => e.id),
  ...Object.keys(weatherMeta),
])

// ─────────────────────────────────────────────
// 1. Localizaciones duplicadas
// ─────────────────────────────────────────────
{
  const { err } = category('Locations — duplicates')
  const seen = new Map()
  for (const loc of locations) {
    if (!loc.id) { err(`Location missing "id" field: ${JSON.stringify(loc).slice(0, 60)}`); continue }
    if (seen.has(loc.id)) err(`Duplicate location id "${loc.id}" (appears at index ${seen.get(loc.id)} and again)`)
    else seen.set(loc.id, locations.indexOf(loc))
  }
}

// ─────────────────────────────────────────────
// 2. Nodos sin mapPosition / screenPosition
// ─────────────────────────────────────────────
{
  const { err, warn } = category('Locations — map coordinates')
  for (const loc of locations) {
    if (!loc.id) continue
    const tag = `Location "${loc.id}"`
    if (!loc.mapPosition) {
      err(`${tag}: missing mapPosition`)
    } else {
      if (typeof loc.mapPosition.x !== 'number' || typeof loc.mapPosition.y !== 'number')
        err(`${tag}: mapPosition must have numeric x and y (got ${JSON.stringify(loc.mapPosition)})`)
    }
    if (!loc.screenPosition) {
      warn(`${tag}: missing screenPosition`)
    } else {
      const { x, y } = loc.screenPosition
      if (typeof x !== 'number' || typeof y !== 'number')
        warn(`${tag}: screenPosition must have numeric x and y`)
      else if (x < 0 || x > 1 || y < 0 || y > 1)
        warn(`${tag}: screenPosition values should be in [0,1] (got x=${x}, y=${y})`)
    }
  }
}

// ─────────────────────────────────────────────
// 3. Rutas — from/to inexistentes, sin distancia
// ─────────────────────────────────────────────
{
  const { err, warn } = category('Routes — from/to and distance')
  const seenKeys = new Set()
  for (const route of routesRaw) {
    const tag = `Route "${route.f ?? '?'}→${route.t ?? '?'}"`

    if (!route.f || !locationIdSet.has(route.f))
      err(`${tag}: "from" node "${route.f}" does not exist in locations`)
    if (!route.t || !locationIdSet.has(route.t))
      err(`${tag}: "to" node "${route.t}" does not exist in locations`)

    // duplicates
    const key = `${route.f}:${route.t}`
    if (seenKeys.has(key)) err(`${tag}: duplicate route entry`)
    else seenKeys.add(key)

    // distance
    if (!Number.isFinite(route.km) || route.km <= 0)
      err(`${tag}: invalid km (${route.km}) — must be a positive number`)

    // time
    if (!Number.isFinite(route.time) || route.time <= 0)
      warn(`${tag}: invalid time (${route.time}) — expected positive minutes`)

    // wear
    if (Number.isFinite(route.wear) && route.wear < 0)
      err(`${tag}: negative wear value (${route.wear})`)
  }
}

// ─────────────────────────────────────────────
// 4. Rutas sin conexión válida (conns ↔ routesRaw)
// ─────────────────────────────────────────────
{
  const { err, warn } = category('Routes — connection consistency')

  // Build bidirectional set of routes that exist
  const routeSet = new Set(routesRaw.map(r => `${r.f}:${r.t}`))
  const routeSetBi = new Set([
    ...routesRaw.map(r => `${r.f}:${r.t}`),
    ...routesRaw.map(r => `${r.t}:${r.f}`),
  ])

  // Every conn declared in nodes must have a real route (or its reverse)
  for (const [nodeId, node] of Object.entries(routeNodes)) {
    for (const connId of (node.conns ?? [])) {
      if (!routeSetBi.has(`${nodeId}:${connId}`))
        warn(`Node "${nodeId}" lists "${connId}" in conns, but no route exists between them`)
    }
  }

  // Every route must have at least one direction reflected in conns
  for (const route of routesRaw) {
    if (!route.f || !route.t) continue
    const nodeF = routeNodes[route.f]
    const nodeT = routeNodes[route.t]
    if (!nodeF) { warn(`Route "${route.f}→${route.t}": node "${route.f}" missing from routes.json nodes`); continue }
    if (!nodeT) { warn(`Route "${route.f}→${route.t}": node "${route.t}" missing from routes.json nodes`); continue }
    const fToT = (nodeF.conns ?? []).includes(route.t)
    const tToF = (nodeT.conns ?? []).includes(route.f)
    if (!fToT && !tToF)
      warn(`Route "${route.f}→${route.t}" exists but neither node lists the other in conns`)
  }
}

// ─────────────────────────────────────────────
// 5. Servicios referenciados en localizaciones inexistentes
// ─────────────────────────────────────────────
{
  const { err, warn } = category('Locations — service references')
  for (const loc of locations) {
    if (!loc.id) continue
    for (const svcId of (loc.services ?? [])) {
      if (!serviceIdSet.has(svcId))
        err(`Location "${loc.id}" references unknown service "${svcId}"`)
    }
    // serviceHours must reference known services
    for (const svcId of Object.keys(loc.serviceHours ?? {})) {
      if (!(loc.services ?? []).includes(svcId))
        warn(`Location "${loc.id}" serviceHours entry "${svcId}" not listed in its services array`)
    }
  }
}

// ─────────────────────────────────────────────
// 6. Services — optionIds sin opción correspondiente
// ─────────────────────────────────────────────
{
  const { err } = category('Services — optionIds references')
  for (const svc of services) {
    for (const optId of (svc.optionIds ?? [])) {
      if (!optionIdSet.has(optId))
        err(`Service "${svc.id}" optionIds references unknown option "${optId}"`)
    }
  }
}

// ─────────────────────────────────────────────
// 7. ServiceOptions sin servicio padre
// ─────────────────────────────────────────────
{
  const { err, warn } = category('ServiceOptions — parent service')
  for (const [optId, opt] of Object.entries(options)) {
    if (!opt.serviceId) {
      err(`Option "${optId}" has no serviceId`)
    } else if (!serviceIdSet.has(opt.serviceId)) {
      err(`Option "${optId}" has unknown serviceId "${opt.serviceId}"`)
    } else {
      // Option should be listed in its parent service's optionIds
      const parent = services.find(s => s.id === opt.serviceId)
      if (parent && !(parent.optionIds ?? []).includes(optId))
        warn(`Option "${optId}" claims serviceId "${opt.serviceId}" but is not in that service's optionIds`)
    }

    // id key consistency
    if (opt.id && opt.id !== optId)
      warn(`Option key "${optId}" has mismatched internal id field "${opt.id}"`)
  }
}

// ─────────────────────────────────────────────
// 8. Eventos referenciados inexistentes (en secciones de ruta)
// ─────────────────────────────────────────────
{
  const { warn } = category('Routes — section event references')
  for (const route of routesRaw) {
    for (const section of (route.sections ?? [])) {
      for (const evId of (section.possibleEvents ?? [])) {
        if (!knownEventIds.has(evId))
          warn(`Route "${route.f}→${route.t}" section "${section.id ?? '?'}": possibleEvent "${evId}" not found in events.json`)
      }
    }
  }
}

// ─────────────────────────────────────────────
// 9. Horarios mal formados
// ─────────────────────────────────────────────
{
  const { err, warn } = category('Schedules — time format')
  const HH_MM = /^\d{2}:\d{2}$/

  function checkTime(context, field, value) {
    if (!value) { err(`${context}: missing "${field}"`); return }
    if (!HH_MM.test(value)) { err(`${context}: "${field}" is not HH:MM (got "${value}")`); return }
    const [h, m] = value.split(':').map(Number)
    if (h > 23 || m > 59) err(`${context}: "${field}" has out-of-range time (${value})`)
  }

  // schedules.json timeBlocks
  const blockIdSet = new Set()
  for (const block of timeBlocks) {
    if (!block.id) { err('timeBlock missing "id"'); continue }
    if (blockIdSet.has(block.id)) err(`Duplicate timeBlock id "${block.id}"`)
    else blockIdSet.add(block.id)
    checkTime(`timeBlock "${block.id}"`, 'from', block.from)
    checkTime(`timeBlock "${block.id}"`, 'to',   block.to)
  }

  // services.json defaultOpen / defaultClose
  for (const svc of services) {
    checkTime(`Service "${svc.id}"`, 'defaultOpen',  svc.defaultOpen)
    checkTime(`Service "${svc.id}"`, 'defaultClose', svc.defaultClose)
  }

  // locations serviceHours
  for (const loc of locations) {
    if (!loc.id) continue
    for (const [svcId, hours] of Object.entries(loc.serviceHours ?? {})) {
      const ctx = `Location "${loc.id}" serviceHours["${svcId}"]`
      checkTime(ctx, 'open',  hours.open)
      checkTime(ctx, 'close', hours.close)
    }
  }

  // closingSoonMinutes must be a positive number
  const csm = schedulesData.closingSoonMinutes
  if (!Number.isFinite(csm) || csm <= 0)
    warn(`schedules.json: closingSoonMinutes is invalid (${csm})`)
}

// ─────────────────────────────────────────────
// 10. Datos numéricos negativos o inválidos
// ─────────────────────────────────────────────
{
  const { err, warn } = category('Numeric data — invalid or negative values')

  // serviceOptions
  for (const [optId, opt] of Object.entries(options)) {
    const tag = `Option "${optId}"`
    if (!Number.isFinite(opt.timeMinutes) || opt.timeMinutes <= 0)
      err(`${tag}: timeMinutes must be a positive number (got ${opt.timeMinutes})`)
    if (typeof opt.cost !== 'number' || opt.cost < 0)
      err(`${tag}: cost must be ≥ 0 (got ${opt.cost})`)

    for (const [k, v] of Object.entries(opt.effects ?? {})) {
      if (k === 'inventory') {
        for (const [item, qty] of Object.entries(v)) {
          if (typeof qty !== 'number' || qty <= 0)
            err(`${tag} effects.inventory.${item}: must be a positive number (got ${qty})`)
        }
      } else if (typeof v !== 'number') {
        err(`${tag} effects.${k}: expected number, got ${typeof v} (${v})`)
      }
    }
  }

  // randomEvents fx / inv
  for (const evt of randomEvents) {
    const tag = `randomEvent "${evt.id}"`
    for (const [k, v] of Object.entries(evt.fx ?? {})) {
      if (typeof v !== 'number') err(`${tag} fx.${k}: expected number, got ${typeof v}`)
    }
    for (const [k, v] of Object.entries(evt.inv ?? {})) {
      if (typeof v !== 'number') err(`${tag} inv.${k}: expected number, got ${typeof v}`)
    }
  }

  // route sections modifiers
  const SECTION_MODS = [
    'speedModifier', 'fatigueModifier', 'hydrationModifier',
    'nutritionModifier', 'bikeWearModifier', 'eventRiskModifier',
  ]
  for (const route of routesRaw) {
    const rtag = `Route "${route.f}→${route.t}"`
    for (const section of (route.sections ?? [])) {
      const stag = `${rtag} section "${section.id ?? '?'}"`
      if (section.distanceKm !== undefined && (typeof section.distanceKm !== 'number' || section.distanceKm <= 0))
        err(`${stag}: distanceKm must be positive (got ${section.distanceKm})`)
      for (const mod of SECTION_MODS) {
        if (section[mod] !== undefined && (typeof section[mod] !== 'number' || section[mod] < 0))
          err(`${stag}: ${mod} must be a non-negative number (got ${section[mod]})`)
      }
    }

    // physical block
    const p = route.physical ?? {}
    if (p.distanceKm !== undefined && (typeof p.distanceKm !== 'number' || p.distanceKm <= 0))
      err(`Route "${route.f}→${route.t}" physical.distanceKm invalid (${p.distanceKm})`)
    if (p.elevationGain !== undefined && (typeof p.elevationGain !== 'number' || p.elevationGain < 0))
      err(`Route "${route.f}→${route.t}" physical.elevationGain negative (${p.elevationGain})`)
    if (p.expectedRideTimeHours !== undefined && (typeof p.expectedRideTimeHours !== 'number' || p.expectedRideTimeHours <= 0))
      err(`Route "${route.f}→${route.t}" physical.expectedRideTimeHours invalid (${p.expectedRideTimeHours})`)
    if (p.surface && typeof p.surface === 'object') {
      const sum = Object.values(p.surface).reduce((a, b) => a + b, 0)
      if (Math.abs(sum - 1) > 0.05)
        warn(`Route "${route.f}→${route.t}" physical.surface fractions sum to ${sum.toFixed(3)}, expected 1.0`)
    }
  }

  // location numeric fields
  for (const loc of locations) {
    if (!loc.id) continue
    if (loc.altitudeM !== undefined && (typeof loc.altitudeM !== 'number' || loc.altitudeM < 0))
      warn(`Location "${loc.id}": altitudeM must be a non-negative number (got ${loc.altitudeM})`)
    if (loc.latitude  !== undefined && (typeof loc.latitude  !== 'number' || loc.latitude  < -90  || loc.latitude  > 90))
      warn(`Location "${loc.id}": latitude out of range (${loc.latitude})`)
    if (loc.longitude !== undefined && (typeof loc.longitude !== 'number' || loc.longitude < -180 || loc.longitude > 180))
      warn(`Location "${loc.id}": longitude out of range (${loc.longitude})`)
  }
}

// ─────────────────────────────────────────────
// Output
// ─────────────────────────────────────────────

const totalErrors   = categories.reduce((n, c) => n + c.errors.length,   0)
const totalWarnings = categories.reduce((n, c) => n + c.warnings.length, 0)

console.log(`\n${BOLD}Gravel Adventures — Data Validation${R}`)
console.log(`${DIM}${new Date().toISOString()}${R}\n`)

let printed = false
for (const cat of categories) {
  if (cat.errors.length === 0 && cat.warnings.length === 0) continue
  printed = true
  console.log(`${BOLD}${CYN}▸ ${cat.name}${R}`)
  for (const msg of cat.errors)   console.log(`  ${RED}✗${R} ${msg}`)
  for (const msg of cat.warnings) console.log(`  ${YEL}⚠${R} ${msg}`)
  console.log()
}

if (!printed) {
  console.log(`${GRN}${BOLD}✓ All checks passed — no issues found.${R}\n`)
  process.exit(0)
}

// Summary line
const errPart  = totalErrors   > 0 ? `${RED}${BOLD}${totalErrors} error(s)${R}`     : `${GRN}0 errors${R}`
const warnPart = totalWarnings > 0 ? `${YEL}${totalWarnings} warning(s)${R}` : `${GRN}0 warnings${R}`
console.log(`${BOLD}Result:${R} ${errPart}  ${warnPart}\n`)

if (totalErrors > 0) {
  console.log(`${RED}${BOLD}✗ Validation failed.${R}\n`)
  process.exit(1)
} else {
  console.log(`${GRN}${BOLD}✓ No critical errors.${R} Review warnings above.\n`)
  process.exit(0)
}
