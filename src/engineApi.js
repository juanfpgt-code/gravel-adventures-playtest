// ── Engine API ────────────────────────────────────────────────────────────────
// Single import point for all engine functions and data.
// Internally reads from window.* globals set by initEngine() / initWorldDatabase().
// When engine.js is fully refactored to ES exports, only this file changes.

// ── Game-logic functions ──────────────────────────────────────────────────────

export function checkGameOver(state) {
  return window.checkGameOver?.(state) ?? null
}

export function weatherMults(weather) {
  return window.weatherMults?.(weather) ?? { e: 1, h: 1, b: 1, t: 1 }
}

export function rollWeather() {
  return window.rollWeather?.() ?? 'clear'
}

export function getConnections(gameState) {
  return window.getConnections?.(gameState) ?? []
}

export function rollRouteEvent(route, state, cost) {
  if (window.rollRouteEvent) return window.rollRouteEvent(route, state, cost)
  const events = window.RANDOM_EVENTS ?? []
  return events[Math.floor(Math.random() * events.length)] ?? null
}

export function calculateRouteCost(route, state) {
  return window.calculateRouteCost?.(route, state)
    ?? { energy: 20, hydration: 20, nutrition: 10, bike: 5 }
}

// ── Data accessors ────────────────────────────────────────────────────────────
// Always call these inside event handlers / setGs callbacks — never at module
// scope — so the values reflect the state after initEngine() completes.

export function getNodes()        { return window.NODES        ?? {} }
export function getRoutes()       { return window.ROUTES       ?? {} }
export function getActions()      { return window.ACTIONS      ?? {} }
export function getPackItems()    { return window.PACK_ITEMS   ?? [] }
export function getWeatherMeta()  { return window.WEATHER_META ?? {} }
export function getRandomEvents() { return window.RANDOM_EVENTS ?? [] }

// worldDatabase API (set by initWorldDatabase, kept here for a single import)
export function getWorldDb()      { return window.WORLD_DB ?? null }

// ── Additional data accessors ─────────────────────────────────────────────────

export function getServiceMeta()  { return window.SERVICE_META ?? {} }

// ── Route / section functions ─────────────────────────────────────────────────
// Return undefined when engine not loaded — callers fall back to local logic.

export function getRouteSections(route, fromNode) {
  return window.getRouteSections?.(route, fromNode)
}
export function getCurrentSection(route, progressKm, fromNode) {
  return window.getCurrentSection?.(route, progressKm, fromNode)
}
export function getSectionProgress(route, progressKm, fromNode) {
  return window.getSectionProgress?.(route, progressKm, fromNode)
}
export function getRouteSectionSummary(route) {
  return window.getRouteSectionSummary?.(route)
}

// ── Hub / action functions ─────────────────────────────────────────────────────

export function getHubActionMinutes(actionId, fallbackHours = 0) {
  return window.getHubActionMinutes?.(actionId, fallbackHours)
    ?? Math.round((fallbackHours || 0) * 60)
}
export function advanceHubTime(s, minutes, options) {
  return window.advanceHubTime?.(s, minutes, options)
}
export function applyHubActionEffects(s, actionId, action) {
  return window.applyHubActionEffects?.(s, actionId, action) ?? s
}
export function makeActionLog(label, before, after, minutes) {
  return window.makeActionLog?.(label, before, after, minutes)
}
export function getMoraleInfo(gs) {
  return window.getMoraleInfo?.(gs) ?? { label: 'Stable', col: 'var(--text)' }
}

// ── Distance / summary functions ───────────────────────────────────────────────

export function routeDistanceBetween(fromId, toId) {
  return window.routeDistanceBetween?.(fromId, toId)
    ?? (getRoutes()[`${fromId}:${toId}`]?.km ?? 0)
}
export function shortestDistanceToFinish(startId, finishId) {
  return window.shortestDistanceToFinish?.(startId, finishId)
}
export function calculateCompletedDistance(gs) {
  return window.calculateCompletedDistance?.(gs)
}
export function makeRunSummary(gs, status) {
  return window.makeRunSummary?.(gs, status)
}
