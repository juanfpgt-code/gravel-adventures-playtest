// ── Gravel Adventures — Game Data & Logic ─────────────────────────────────────

// Data variables — populated by initEngine() before React renders
let NODES, ROUTES_RAW, ROUTE_SPINE, DIFF_META, SURF_META;
let ACTIONS, PACK_ITEMS, SERVICE_META;
let WEATHER_META, RANDOM_EVENTS;
const ROUTES = {};
const SECTION_DISTANCE_WARNING_KEYS = new Set();

// ── Pure helpers ──────────────────────────────────────────────────────────────
function clamp(v, lo=0, hi=100){ return Math.min(hi, Math.max(lo, v)); }

function fmtTime(min){
  const h=Math.floor(min/60), m=min%60;
  return h>0 && m>0 ? `${h}h ${m}m` : h>0 ? `${h}h` : `${m}m`;
}

function statColor(v){
  if(v<15) return "#f87171";
  if(v<30) return "#fb923c";
  return "#4ade80";
}

function fatigueInfo(h){
  if(h<=8)  return {label:"Fresh",    col:"#4ade80"};
  if(h<=16) return {label:"Tired",    col:"#fb923c"};
  if(h<=24) return {label:"Exhausted",col:"#f87171"};
  return          {label:"Critical",  col:"#f87171"};
}

function nodeServiceIcons(id){
  if(globalThis.WORLD_DB){
    return globalThis.WORLD_DB.getLocationServices(id).map(service => service.icon).join(" ");
  }
  const s = NODES[id]?.services||{};
  return [s.lodging&&"🛏", s.market&&"🛒", s.workshop&&"🔧"].filter(Boolean).join(" ");
}

function getConnections(state){
  const node = NODES[state.node]; if(!node) return [];
  const forward = node.conns.filter(id=>!state.visited.includes(id));
  const pool = forward.length>0 ? forward : node.conns;
  return pool.map(id=>({id, node:NODES[id], route:ROUTES[`${state.node}:${id}`]})).filter(c=>c.node&&c.route);
}

function makeFallbackSection(route){
  const model = getRoutePhysicalModel(route);
  const from = NODES[route?.f]?.label || route?.f || "Route";
  const to = NODES[route?.t]?.label || route?.t || "Destination";
  return {
    id: `${route?.f || "route"}-${route?.t || "destination"}-full`,
    name: route?.desc || `${from} to ${to}`,
    description: route?.desc || `Ride from ${from} to ${to}.`,
    distanceKm: model?.distanceKm || route?.km || 0,
    surface: route?.surf || "road",
    difficulty: model?.difficulty || route?.diff || "medium",
    risk: route?.remote ? "high" : "medium",
    elevation: route?.diff === "hard" ? "climbing" : route?.diff === "easy" ? "flat" : "rolling",
    weatherExposure: model?.weatherExposure || (route?.remote ? "high" : "medium"),
    servicesAvailable: false,
    possibleEvents: [],
    moodText: route?.desc || "",
    speedModifier: 1,
    fatigueModifier: 1,
    hydrationModifier: 1,
    nutritionModifier: 1,
    bikeWearModifier: 1,
    eventRiskModifier: 1,
  };
}

function normalizeSection(section, route, index){
  const fallback = makeFallbackSection(route);
  return {
    ...fallback,
    ...section,
    id: section?.id || `${fallback.id}-${index + 1}`,
    distanceKm: Number(section?.distanceKm ?? section?.km ?? fallback.distanceKm) || 0,
    surface: section?.surface || fallback.surface,
    difficulty: section?.difficulty || fallback.difficulty,
    possibleEvents: Array.isArray(section?.possibleEvents) ? section.possibleEvents : [],
    servicesAvailable: Boolean(section?.servicesAvailable),
    speedModifier: Number(section?.speedModifier ?? 1) || 1,
    fatigueModifier: Number(section?.fatigueModifier ?? 1) || 1,
    hydrationModifier: Number(section?.hydrationModifier ?? 1) || 1,
    nutritionModifier: Number(section?.nutritionModifier ?? 1) || 1,
    bikeWearModifier: Number(section?.bikeWearModifier ?? 1) || 1,
    eventRiskModifier: Number(section?.eventRiskModifier ?? 1) || 1,
  };
}

function getRouteSections(route, fromNode){
  if(!route) return [];
  const raw = Array.isArray(route.sections) && route.sections.length > 0
    ? route.sections.map((section, index) => normalizeSection(section, route, index))
    : [makeFallbackSection(route)];
  return fromNode && fromNode === route.t ? [...raw].reverse() : raw;
}

function validateRouteSections(route){
  if(!route || !Array.isArray(route.sections) || route.sections.length === 0) return true;
  const key = `${route.f}:${route.t}`;
  const model = getRoutePhysicalModel(route);
  const routeDistance = model?.distanceKm || route.km || 0;
  const sectionDistance = getRouteSections(route).reduce((sum, section) => sum + section.distanceKm, 0);
  const margin = Math.max(1, routeDistance * .04);
  const ok = Math.abs(sectionDistance - routeDistance) <= margin;
  if(!ok && !SECTION_DISTANCE_WARNING_KEYS.has(key)){
    SECTION_DISTANCE_WARNING_KEYS.add(key);
    console.warn(`[GA] Route section distance mismatch for ${key}: sections=${sectionDistance.toFixed(1)}km route=${routeDistance.toFixed(1)}km`);
  }
  return ok;
}

function resolveSectionContext(routeOrState = readGameState(), progressKm, fromNode){
  const looksLikeRoute = routeOrState && typeof routeOrState === "object" && "km" in routeOrState && "f" in routeOrState && "t" in routeOrState;
  const state = looksLikeRoute ? null : normalizeGameState(routeOrState || readGameState());
  const route = looksLikeRoute
    ? routeOrState
    : state.selectedRoute || state.currentRoute || ROUTES[`${state.node}:${state.selectedDestination}`];
  const travelledKm = Math.max(0, Number(progressKm ?? state?.routeProgressKm ?? 0) || 0);
  const startNode = fromNode ?? state?.node;
  const sections = getRouteSections(route, startNode);
  return { route, sections, travelledKm };
}

function getCurrentSection(routeOrState = readGameState(), progressKm, fromNode){
  const { route, sections, travelledKm } = resolveSectionContext(routeOrState, progressKm, fromNode);
  if(!route || sections.length === 0) return null;
  let covered = 0;
  for(let index = 0; index < sections.length; index += 1){
    const section = sections[index];
    const end = covered + section.distanceKm;
    if(travelledKm <= end || index === sections.length - 1){
      return { ...section, index, startKm: covered, endKm: end };
    }
    covered = end;
  }
  return null;
}

function getSectionProgress(routeOrState = readGameState(), progressKm, fromNode){
  const { route, sections, travelledKm } = resolveSectionContext(routeOrState, progressKm, fromNode);
  const section = getCurrentSection(routeOrState, travelledKm, fromNode);
  const routeDistanceKm = route?.km || sections.reduce((total, sectionItem) => total + sectionItem.distanceKm, 0);
  if(!section){
    return {
      routeDistanceKm,
      travelledKm: Math.min(travelledKm, routeDistanceKm),
      sectionProgressKm: 0,
      sectionDistanceKm: 0,
      sectionProgressRatio: 0,
      routeProgressRatio: routeDistanceKm ? Math.min(1, travelledKm / routeDistanceKm) : 0,
      currentSectionIndex: -1,
      totalSections: sections.length,
    };
  }
  const sectionProgressKm = Math.max(0, Math.min(section.distanceKm, travelledKm - section.startKm));
  return {
    routeDistanceKm,
    travelledKm: Math.min(travelledKm, routeDistanceKm),
    sectionProgressKm,
    sectionDistanceKm: section.distanceKm,
    sectionProgressRatio: section.distanceKm ? sectionProgressKm / section.distanceKm : 0,
    routeProgressRatio: routeDistanceKm ? Math.min(1, travelledKm / routeDistanceKm) : 0,
    currentSectionIndex: section.index,
    totalSections: sections.length,
  };
}

function getRemainingSectionDistance(routeOrState = readGameState(), progressKm, fromNode){
  const progress = getSectionProgress(routeOrState, progressKm, fromNode);
  return Math.max(0, progress.sectionDistanceKm - progress.sectionProgressKm);
}

function getNextSection(routeOrState = readGameState(), progressKm, fromNode){
  const { route, sections, travelledKm } = resolveSectionContext(routeOrState, progressKm, fromNode);
  if(!route || sections.length === 0) return null;
  const current = getCurrentSection(routeOrState, travelledKm, fromNode);
  const nextIndex = (current?.index ?? -1) + 1;
  if(nextIndex < 0 || nextIndex >= sections.length) return null;
  const startKm = sections.slice(0, nextIndex).reduce((sum, section) => sum + section.distanceKm, 0);
  return { ...sections[nextIndex], index: nextIndex, startKm, endKm: startKm + sections[nextIndex].distanceKm };
}

function getRouteSectionSummary(route){
  if(!route) return { count:0, labels:[], text:"" };
  const sections = getRouteSections(route);
  if(!Array.isArray(route.sections) || route.sections.length === 0){
    return { count:1, labels:["full stage"], text:"1 sector: full stage" };
  }
  const labels = sections.map(section => section.name || section.id).filter(Boolean);
  const shortLabels = labels.map(label => label.replace(/\b(Meuse|Route|Section)\b/gi, "").trim()).filter(Boolean);
  const display = shortLabels.slice(0, 5);
  const suffix = shortLabels.length > display.length ? ", ..." : "";
  return {
    count: sections.length,
    labels,
    text: `${sections.length} sectors: ${display.join(", ")}${suffix}`,
  };
}

function getSectionSimulationContext(routeOrState = readGameState(), progressKm, fromNode, gameState = readGameState()){
  const section = getCurrentSection(routeOrState, progressKm, fromNode);
  const nextSection = getNextSection(routeOrState, progressKm, fromNode);
  const progress = getSectionProgress(routeOrState, progressKm, fromNode);
  if(!section) return { section:null, nextSection:null, progress };
  const state = normalizeGameState(gameState);
  const daylight = getDaylightPhase(state);
  const weather = weatherContext(state.weather);
  return {
    section,
    nextSection,
    progress,
    narrative: section.moodText || section.description || section.name,
    surface: section.surface,
    elevation: section.elevation,
    risk: section.risk,
    modifiers: {
      speed: section.speedModifier,
      fatigue: section.fatigueModifier,
      hydration: section.hydrationModifier,
      nutrition: section.nutritionModifier,
      bikeWear: section.bikeWearModifier,
      eventRisk: section.eventRiskModifier,
    },
    possibleEvents: section.possibleEvents || [],
    environment: { daylight, weather },
  };
}

function calculateSectionRideImpact(routeOrState = readGameState(), progressKm, fromNode, gameState = readGameState()){
  const { route } = resolveSectionContext(routeOrState, progressKm, fromNode);
  const context = getSectionSimulationContext(routeOrState, progressKm, fromNode, gameState);
  if(!route || !context.section) return { energy:0, hydration:0, nutrition:0, bike:0, time:0, eventRisk:0 };
  const routeCost = calculateRealisticRide(route, gameState);
  const distanceRatio = context.section.distanceKm / Math.max(1, routeCost.physical.distanceKm);
  return {
    energy: routeCost.energy * distanceRatio * context.modifiers.fatigue,
    hydration: routeCost.hydration * distanceRatio * context.modifiers.hydration,
    nutrition: routeCost.nutrition * distanceRatio * context.modifiers.nutrition,
    bike: routeCost.bike * distanceRatio * context.modifiers.bikeWear,
    time: routeCost.time * distanceRatio * context.modifiers.speed,
    eventRisk: calculateRouteRisk(route, gameState, routeCost) * context.modifiers.eventRisk,
    context,
  };
}

const PHYSICS_CONFIG = {
  waterUnitLiters: 0.75,
  foodUnitKcal: 650,
  bikeWeightKg: 13,
  baseGearKg: 8,
  inventoryWeightKg: { water:.75, food:.35, gel:.08, electrolytes:.05, tools:.45 },
  surfaceSpeedKph: { asphalt:20, gravel:15, mud:8, rock:10 },
  travelMinutesPerKm: { asphalt:12, gravel:20, mud:30, rock:28 },
  difficultyTimeMult: { easy:1, medium:1.12, hard:1.35 },
  elevationTimeMult: { rolling:1.15, hard:1.5, severe:2 },
  surfaceEnergy: { asphalt:1, gravel:1.18, mud:1.55, rock:1.42 },
  surfaceBikeWear: { asphalt:.08, gravel:.18, mud:.34, rock:.42 },
};

const HUB_PASSIVE_DECAY = {
  perHour: {
    energy: -0.6,
    hydration: -1.2,
    nutrition: -0.8,
    fatigue: 0.1,
    bike_condition: 0,
  },
  moralePerHour: {
    clearDay: 0.15,
    rain: -0.25,
    wind: -0.15,
    heat: -0.12,
    night: -0.18,
  },
};

const HUB_ACTION_TIME_COSTS = {
  drink_water: 5,
  eat_food: 18,
  consume_gel: 5,
  consume_electrolytes: 5,
  use_tools: 45,
  quick_rest: 30,
  wait: 60,
};

const HUB_ACTION_STAT_EFFECTS = {
  drink_water: { hydration: 30 },
  eat_food: { nutrition: 25, energy: 2, morale: 1 },
  consume_gel: { energy: 20, hydration: -8 },
  consume_electrolytes: { hydration: 18, morale: 1 },
  use_tools: { bike_condition: 20, morale: 1 },
  quick_rest: { energy: 12, morale: 4, fatigue: -1.5 },
};


const MORALE_THRESHOLDS = [
  { min: 85, label: "Inspired", col: "#4ade80", recoveryMult: 1.08, eventRiskMult: .92, fatigueMult: .94 },
  { min: 70, label: "Focused", col: "#86efac", recoveryMult: 1.04, eventRiskMult: .96, fatigueMult: .97 },
  { min: 50, label: "Stable", col: "#e0dbd2", recoveryMult: 1, eventRiskMult: 1, fatigueMult: 1 },
  { min: 32, label: "Drained", col: "#fb923c", recoveryMult: .96, eventRiskMult: 1.06, fatigueMult: 1.04 },
  { min: 18, label: "Lonely", col: "#f87171", recoveryMult: .92, eventRiskMult: 1.12, fatigueMult: 1.08 },
  { min: 0, label: "Broken", col: "#ef4444", recoveryMult: .88, eventRiskMult: 1.18, fatigueMult: 1.12 },
];

const MORALE_EFFECTS = {
  safeArrival: 2,
  difficultArrival: 4,
  dehydrationWarning: -2,
  hungerWarning: -2,
  breakdownWarning: -3,
};

function normalizeSurfaceMix(surface = {}){
  const mix = {
    asphalt: Number(surface.asphalt || 0),
    gravel: Number(surface.gravel || 0),
    mud: Number(surface.mud || 0),
    rock: Number(surface.rock || 0),
  };
  const total = Object.values(mix).reduce((sum, value) => sum + Math.max(0, value), 0);
  if(total <= 0) return { asphalt:1, gravel:0, mud:0, rock:0 };
  return Object.fromEntries(Object.entries(mix).map(([key, value]) => [key, Math.max(0, value) / total]));
}

function surfaceMixFromLegacyRoute(route){
  if(route?.surf === "gravel") return { asphalt:.12, gravel:.68, mud:.14, rock:.06 };
  if(route?.surf === "mixed") return { asphalt:.55, gravel:.35, mud:.08, rock:.02 };
  return { asphalt:.92, gravel:.08, mud:0, rock:0 };
}

function elevationFromLegacyRoute(route){
  const base = (route?.km || 0) * ({ easy:7, medium:15, hard:25 }[route?.diff] || 12);
  return Math.round(base);
}

function getRoutePhysicalModel(route){
  if(!route) return null;
  const physical = route.physical || {};
  const surface = normalizeSurfaceMix(physical.surface || surfaceMixFromLegacyRoute(route));
  const distanceKm = Number(physical.distanceKm ?? route.km ?? 0) || 0;
  const elevationGain = Number(physical.elevationGain ?? elevationFromLegacyRoute(route)) || 0;
  const expectedRideTimeHours = estimateBikepackingRideHours(distanceKm, elevationGain, surface, route);
  return {
    distanceKm,
    elevationGain,
    surface,
    expectedRideTimeHours,
    difficulty: physical.difficulty || route.diff || "medium",
    weatherExposure: physical.weatherExposure || (route.remote ? "high" : "medium"),
    resupplyPoints: Number(physical.resupplyPoints ?? 0) || 0,
    waterRisk: physical.waterRisk || (route.remote ? "high" : "medium"),
    bikeStress: physical.bikeStress || (route.remote ? "high" : route.diff === "hard" ? "high" : "medium"),
    remoteLevel: physical.remoteLevel || (route.remote ? "high" : "low"),
    noServicesKm: Number(physical.noServicesKm ?? (route.remote ? distanceKm : Math.max(0, distanceKm - 5))) || 0,
    lastWaterKm: Number(physical.lastWaterKm ?? (physical.resupplyPoints ? distanceKm : 0)) || 0,
    technicalDifficulty: physical.technicalDifficulty || route.diff || "medium",
    mentalLoad: physical.mentalLoad || (route.remote ? "high" : "low"),
  };
}

function weightedSurfaceValue(surface, values){
  return Object.entries(surface).reduce((sum, [key, ratio]) => sum + ratio * (values[key] ?? 1), 0);
}

function estimateBaseRideHours(distanceKm, elevationGain, surface){
  const surfaceSpeed = 1 / Object.entries(surface).reduce((sum, [key, ratio]) => {
    return sum + ratio / (PHYSICS_CONFIG.surfaceSpeedKph[key] || 14);
  }, 0);
  const rollingHours = distanceKm / Math.max(6, surfaceSpeed);
  const climbingHours = elevationGain / 850;
  return Math.max(.25, rollingHours + climbingHours);
}

function estimateBikepackingRideHours(distanceKm, elevationGain, surface, route = {}){
  const baseMinutesPerKm = weightedSurfaceValue(surface, PHYSICS_CONFIG.travelMinutesPerKm);
  const gradeMetersPerKm = distanceKm > 0 ? elevationGain / distanceKm : 0;
  const elevationMult = gradeMetersPerKm >= 35
    ? PHYSICS_CONFIG.elevationTimeMult.severe
    : gradeMetersPerKm >= 24
      ? PHYSICS_CONFIG.elevationTimeMult.hard
      : gradeMetersPerKm >= 14
        ? PHYSICS_CONFIG.elevationTimeMult.rolling
        : 1;
  const difficultyMult = levelMult(route?.physical?.technicalDifficulty || route?.diff || "medium", PHYSICS_CONFIG.difficultyTimeMult);
  const minutes = distanceKm * baseMinutesPerKm * elevationMult * difficultyMult;
  return Math.max(.25, minutes / 60);
}

function getPackWeightKg(state = readGameState()){
  return PHYSICS_CONFIG.bikeWeightKg
    + PHYSICS_CONFIG.baseGearKg
    + (state.water || 0) * PHYSICS_CONFIG.inventoryWeightKg.water
    + (state.food || 0) * PHYSICS_CONFIG.inventoryWeightKg.food
    + (state.gel || 0) * PHYSICS_CONFIG.inventoryWeightKg.gel
    + (state.electrolytes || 0) * PHYSICS_CONFIG.inventoryWeightKg.electrolytes
    + (state.tools || 0) * PHYSICS_CONFIG.inventoryWeightKg.tools;
}

function getDaylightPhase(state = readGameState()){
  const minutes = (state.hour || 0) * 60 + (state.minute || 0);
  if(minutes >= 5*60 && minutes < 7*60) return { id:"dawn", label:"Dawn", visibility:"low", speedMult:1.06, energyMult:1.04, riskMult:1.12 };
  if(minutes >= 7*60 && minutes < 18*60) return { id:"day", label:"Day", visibility:"good", speedMult:1, energyMult:1, riskMult:1 };
  if(minutes >= 18*60 && minutes < 21*60) return { id:"dusk", label:"Dusk", visibility:"falling", speedMult:1.12, energyMult:1.08, riskMult:1.18 };
  return { id:"night", label:"Night", visibility:"poor", speedMult:1.35, energyMult:1.22, riskMult:1.45 };
}

function moraleInfo(value){
  const morale = clamp(Number(value ?? 65), 0, 100);
  return MORALE_THRESHOLDS.find(item => morale >= item.min) || MORALE_THRESHOLDS[MORALE_THRESHOLDS.length - 1];
}

function getMoraleInfo(gameState = readGameState()){
  const state = normalizeGameState(gameState);
  return moraleInfo(state.morale);
}

function getHubActionMinutes(actionId, fallbackHours = 0){
  return HUB_ACTION_TIME_COSTS[actionId] ?? Math.round((fallbackHours || 0) * 60);
}

function summarizeStatDelta(before, after){
  const keys = ["energy", "hydration", "nutrition", "bike_condition", "morale", "hwr", "money", "water", "food", "gel", "electrolytes", "tools"];
  return keys.reduce((out, key) => {
    const delta = (after[key] || 0) - (before[key] || 0);
    if(Math.abs(delta) >= .05) out[key] = Number(delta.toFixed(2));
    return out;
  }, {});
}

function applyHubPassiveDecay(gameState, minutes){
  const state = normalizeGameState(gameState);
  const hours = Math.max(0, minutes) / 60;
  const daylight = getDaylightPhase(state);
  const moraleWeather = HUB_PASSIVE_DECAY.moralePerHour[state.weather] || 0;
  const moraleLight = daylight.id === "day" || daylight.id === "dawn"
    ? HUB_PASSIVE_DECAY.moralePerHour.clearDay
    : HUB_PASSIVE_DECAY.moralePerHour.night;
  const hwr = Math.max(0, (state.hwr || 0) + HUB_PASSIVE_DECAY.perHour.fatigue * hours);
  return normalizeGameState({
    ...state,
    energy: clamp((state.energy || 0) + HUB_PASSIVE_DECAY.perHour.energy * hours),
    hydration: clamp((state.hydration || 0) + HUB_PASSIVE_DECAY.perHour.hydration * hours),
    nutrition: clamp((state.nutrition || 0) + HUB_PASSIVE_DECAY.perHour.nutrition * hours),
    bike_condition: clamp(state.bike_condition || 0),
    morale: clamp((state.morale ?? 65) + (moraleWeather + moraleLight) * hours),
    hwr,
    hours_without_rest: hwr,
  });
}

function advanceHubTime(gameState, minutes, options = {}){
  const before = normalizeGameState(gameState);
  let next = applyHubPassiveDecay(before, minutes);
  Object.assign(next, advanceClockMins(next, minutes));
  if(options.fatigueDelta) {
    const hwr = Math.max(0, (next.hwr || 0) + options.fatigueDelta);
    next.hwr = hwr;
    next.hours_without_rest = hwr;
  }
  if(options.moraleDelta) next.morale = clamp((next.morale ?? 65) + options.moraleDelta);
  return normalizeGameState(next);
}

function applyHubActionEffects(gameState, actionId, action = ACTIONS[actionId]){
  const state = normalizeGameState(gameState);
  const effects = HUB_ACTION_STAT_EFFECTS[actionId] || {};
  const morale = moraleInfo(state.morale);
  const next = { ...state };
  for(const [key, value] of Object.entries(effects)){
    if(key === "fatigue") continue;
    const adjusted = ["energy", "hydration", "nutrition"].includes(key) && value > 0
      ? value * morale.recoveryMult
      : value;
    next[key] = clamp((next[key] ?? 0) + adjusted);
  }
  if(action?.cap < 100 && Number.isFinite(next.bike_condition)){
    // Cap repairs at the action ceiling, but never reduce a condition that was already above it
    next.bike_condition = Math.max(state.bike_condition, Math.min(next.bike_condition, action.cap));
  }
  if(effects.fatigue){
    const hwr = Math.max(0, (next.hwr || 0) + effects.fatigue);
    next.hwr = hwr;
    next.hours_without_rest = hwr;
  }
  return normalizeGameState(next);
}

function actionOnlyChangesInventory(action){
  return action
    && (!action.fx || Object.keys(action.fx).length === 0)
    && action.gain
    && Object.keys(action.gain).length > 0;
}

function makeActionLog(label, before, after, minutes){
  return {
    type: "hub_action",
    label,
    minutes,
    before,
    after,
    deltas: summarizeStatDelta(before, after),
    time: `Day ${after.day} ${String(after.hour).padStart(2, "0")}:${String(after.minute).padStart(2, "0")}`,
    morale: moraleInfo(after.morale).label,
  };
}

function weatherContext(weather){
  return {
    clear: { tempC:18, speedMult:1, energyMult:1, hydrationMult:1, bikeMult:1, riskMult:1 },
    rain:  { tempC:12, speedMult:1.16, energyMult:1.12, hydrationMult:.95, bikeMult:1.35, riskMult:1.25 },
    wind:  { tempC:16, speedMult:1.18, energyMult:1.22, hydrationMult:1.08, bikeMult:1.05, riskMult:1.12 },
    heat:  { tempC:31, speedMult:1.10, energyMult:1.08, hydrationMult:1.55, bikeMult:1, riskMult:1.10 },
  }[weather] || { tempC:18, speedMult:1, energyMult:1, hydrationMult:1, bikeMult:1, riskMult:1 };
}

function levelMult(value, table){
  return table[value] ?? table.medium ?? 1;
}

function calculateRealisticRide(route, gameState = readGameState()){
  if(!route) return { energy:0, hydration:0, nutrition:0, bike:0, time:0, waterNeed:0, foodNeed:0 };
  const state = normalizeGameState(gameState);
  const model = getRoutePhysicalModel(route);
  const daylight = getDaylightPhase(state);
  const weather = weatherContext(state.weather);
  const surfaceEnergy = weightedSurfaceValue(model.surface, PHYSICS_CONFIG.surfaceEnergy);
  const surfaceBikeWear = weightedSurfaceValue(model.surface, PHYSICS_CONFIG.surfaceBikeWear);
  const packKg = getPackWeightKg(state);
  const packMult = 1 + Math.max(0, packKg - 20) * .012;
  const fatigueHours = state.hwr || state.hours_without_rest || 0;
  const fatigueMult = fatigueHours <= 8 ? 1 : fatigueHours <= 16 ? 1.10 : fatigueHours <= 24 ? 1.25 : 1.50;
  const lowEnergyMult = state.energy < 25 ? 1.22 : state.energy < 45 ? 1.10 : 1;
  const remoteMult = levelMult(model.remoteLevel, { low:1, medium:1.04, high:1.10 });
  const technicalMult = levelMult(model.technicalDifficulty, { low:1, medium:1.07, high:1.18 });
  const exposureMult = levelMult(model.weatherExposure, { low:.96, medium:1, high:1.07 });
  const baseHours = model.expectedRideTimeHours || estimateBaseRideHours(model.distanceKm, model.elevationGain, model.surface);
  const rideHours = Math.max(.2, baseHours * weather.speedMult * daylight.speedMult * packMult * fatigueMult * lowEnergyMult * technicalMult);
  const speedKph = model.distanceKm / rideHours;
  // Workload scales with distance + elevation; game hours are 5–10× real time so
  // the rideHours coefficient is kept small to avoid compounding the inflation.
  const workload = model.distanceKm * 0.45 + model.elevationGain / 95 + rideHours * 0.30;
  const energy = workload * surfaceEnergy * weather.energyMult * daylight.energyMult * packMult * fatigueMult * remoteMult;
  // Hydration: ~0.025 L/km base + small elevation and time components.
  // Weather/exposure multipliers apply on top. Real-world ref: 0.4–0.8 L/h.
  const liters = (model.distanceKm * 0.025 + model.elevationGain * 0.0006 + rideHours * 0.03) * weather.hydrationMult * exposureMult * (daylight.id === "night" ? .85 : 1);
  // Nutrition: ~22 kcal/km + elevation + small time component.
  const kcal = (model.distanceKm * 22 + model.elevationGain * 0.65 + rideHours * 22) * surfaceEnergy * packMult;
  const bike = (model.distanceKm * surfaceBikeWear + model.elevationGain / 420) * weather.bikeMult * levelMult(model.bikeStress, { low:.75, medium:1, high:1.28 });
  return {
    energy: Math.round(clamp(energy, 0, 95)),
    hydration: Math.round(clamp(liters * 10, 0, 95)),
    nutrition: Math.round(clamp(kcal / 80, 0, 95)),
    bike: Math.round(clamp(bike, 1, 40)),
    time: Math.round(rideHours * 60),
    waterNeed: Math.max(0, Math.floor(liters / PHYSICS_CONFIG.waterUnitLiters)),
    foodNeed: Math.max(0, Math.floor(kcal / PHYSICS_CONFIG.foodUnitKcal)),
    liters: Number(liters.toFixed(2)),
    kcal: Math.round(kcal),
    speedKph: Number(speedKph.toFixed(1)),
    packKg: Number(packKg.toFixed(1)),
    daylight,
    weather,
    physical: model,
  };
}

function calculateRouteRisk(route, gameState = readGameState(), ride = calculateRealisticRide(route, gameState)){
  const model = ride.physical || getRoutePhysicalModel(route);
  const daylight = ride.daylight || getDaylightPhase(gameState);
  const state = normalizeGameState(gameState);
  const base = .10;
  const remote = levelMult(model.remoteLevel, { low:0, medium:.06, high:.14 });
  const technical = levelMult(model.technicalDifficulty, { low:0, medium:.05, high:.11 });
  const exposure = levelMult(model.weatherExposure, { low:0, medium:.03, high:.08 });
  const weather = { clear:0, rain:.09, wind:.07, heat:.06 }[state.weather] || 0;
  const light = { dawn:.04, day:0, dusk:.07, night:.16 }[daylight.id] || 0;
  const fatigue = (state.hwr || 0) > 16 ? .08 : (state.hwr || 0) > 8 ? .04 : 0;
  return clamp(base + remote + technical + exposure + weather + light + fatigue, .05, .55);
}

function rollRouteEvent(route, gameState = readGameState(), ride = calculateRealisticRide(route, gameState)){
  const chance = calculateRouteRisk(route, gameState, ride);
  if(Math.random() > chance) return null;
  const pool = RANDOM_EVENTS.filter(Boolean);
  return pool[Math.floor(Math.random() * pool.length)] || null;
}

function weatherMults(w){
  return { clear:{e:1,h:1,b:1,t:1}, rain:{e:1.2,h:1,b:1.3,t:1.2}, wind:{e:1.25,h:1.1,b:1.1,t:1.15}, heat:{e:1.15,h:1.5,b:1,t:1.1} }[w]||{e:1,h:1,b:1,t:1};
}

function advanceClockMins(s, mins){
  let {day,hour,minute}=s;
  let total = hour*60+minute+Math.round(mins);
  day  += Math.floor(total/1440); total%=1440;
  hour  = Math.floor(total/60);
  minute= total%60;
  return {day,hour,minute};
}

function applyDecay(s, hours){
  const fatMult = s.hours_without_rest<=8?1:s.hours_without_rest<=16?1.4:1.8;
  return {
    energy:         clamp(s.energy         - 1.5*hours*fatMult),
    hydration:      clamp(s.hydration      - 2.0*hours),
    nutrition:      clamp(s.nutrition      - 1.0*hours),
    bike_condition: clamp(s.bike_condition - 0.3*hours),
  };
}

function checkGameOver(s){
  if(s.energy<=0)         return "exhaustion";
  if(s.hydration<=0)      return "dehydration";
  if(s.nutrition<=0)      return "starvation";
  if(s.bike_condition<=0) return "breakdown";
  return null;
}

function routeDistanceBetween(fromId, toId){
  return ROUTES[`${fromId}:${toId}`]?.km || 0;
}

function shortestDistanceToFinish(startId, finishId = "charleville"){
  if(!startId || startId === finishId) return 0;
  const distances = { [startId]: 0 };
  const queue = [startId];
  while(queue.length){
    queue.sort((a, b) => distances[a] - distances[b]);
    const nodeId = queue.shift();
    if(nodeId === finishId) return distances[nodeId];
    const node = NODES[nodeId];
    (node?.conns || []).forEach(nextId => {
      const km = routeDistanceBetween(nodeId, nextId);
      if(!km) return;
      const nextDistance = distances[nodeId] + km;
      if(distances[nextId] === undefined || nextDistance < distances[nextId]){
        distances[nextId] = nextDistance;
        queue.push(nextId);
      }
    });
  }
  return 0;
}

function calculateCompletedDistance(gameState = readGameState()){
  const state = normalizeGameState(gameState);
  const visited = Array.isArray(state.visited) ? state.visited : [];
  let completed = 0;
  for(let index = 1; index < visited.length; index += 1){
    completed += routeDistanceBetween(visited[index - 1], visited[index]);
  }
  const activeRoute = state.selectedRoute || (state.selectedDestination ? ROUTES[`${state.node}:${state.selectedDestination}`] : null);
  if(activeRoute && state.phase === "depart"){
    completed += Math.max(0, Math.min(activeRoute.km || 0, Number(state.routeProgressKm) || 0));
  }
  return Number(completed.toFixed(1));
}

function makeRunSummary(gameState = readGameState(), status = "retired"){
  const state = normalizeGameState(gameState);
  const completed = calculateCompletedDistance(state);
  const remaining = shortestDistanceToFinish(state.node);
  return {
    status,
    reason: status === "retired" ? "Retired from route" : status,
    distanceCompletedKm: completed,
    distanceRemainingKm: Number(remaining.toFixed(1)),
    day: state.day,
    hour: state.hour,
    minute: state.minute,
    stats: {
      energy: state.energy,
      hydration: state.hydration,
      nutrition: state.nutrition,
      bike_condition: state.bike_condition,
      morale: state.morale,
      hwr: state.hwr,
    },
    inventory: {
      water: state.water || 0,
      food: state.food || 0,
      gel: state.gel || 0,
      electrolytes: state.electrolytes || 0,
      tools: state.tools || 0,
      money: state.money || 0,
    },
    visited: [...(state.visited || [])],
    currentNode: state.node,
  };
}

function rollWeather(){
  const r=Math.random();
  return r<0.50?"clear":r<0.75?"rain":r<0.90?"wind":"heat";
}

function baseGameState(overrides = {}){
  const initial = globalThis.createInitialState
    ? globalThis.createInitialState(overrides)
    : {
        node:"lieja", currentNode:"lieja", visited:["lieja"], phase:"prepare",
        selectedDestination:null, selectedRoute:null,
        currentRoute:null, routeProgressKm:0, currentSectionId:null,
        day:1, hour:8, minute:0, weather:"clear",
        energy:70, hydration:70, nutrition:70, bike_condition:75,
        morale:65,
        money:35, water:2, food:2, gel:1, electrolytes:0, tools:1,
        hwr:0, hours_without_rest:0,
        modal:null, feedback:null, log:null,
        status:"playing", is_over:false, over_reason:null, is_won:false,
        ...overrides,
      };
  return normalizeGameState(initial);
}

function normalizeGameState(state){
  const node = state.node ?? state.currentNode ?? "lieja";
  const rest = state.hours_without_rest ?? state.hwr ?? 0;
  const isWon = Boolean(state.is_won || state.status === "won");
  const isRetired = state.status === "retired" || state.status === "DNF" || state.over_reason === "retired";
  const isOver = Boolean(state.is_over || state.status === "lost" || isRetired);
  return {
    ...state,
    node,
    currentNode: node,
    visited: Array.isArray(state.visited) ? [...state.visited] : ["lieja"],
    hwr: rest,
    hours_without_rest: rest,
    routeProgressKm: Number.isFinite(Number(state.routeProgressKm)) ? Number(state.routeProgressKm) : 0,
    currentSectionId: state.currentSectionId ?? null,
    electrolytes: Number.isFinite(Number(state.electrolytes)) ? Math.max(0, Number(state.electrolytes)) : 0,
    morale: Number.isFinite(Number(state.morale)) ? clamp(Number(state.morale)) : 65,
    status: isWon ? "won" : isRetired ? "retired" : isOver ? "lost" : "playing",
    is_won: isWon,
    is_over: isOver,
  };
}

function readGameState(){
  if(globalThis.getState) return normalizeGameState(globalThis.getState());
  if(!globalThis.__gaState) globalThis.__gaState = baseGameState();
  return normalizeGameState(globalThis.__gaState);
}

function writeGameState(next){
  const normalized = normalizeGameState(next);
  if(globalThis.setState) return globalThis.setState(normalized);
  globalThis.__gaState = normalized;
  return globalThis.__gaState;
}

function resetGame(overrides = {}){
  const next = baseGameState(overrides);
  if(globalThis.resetState) return globalThis.resetState(next);
  return writeGameState(next);
}

function getAvailableRoutes(gameState = readGameState()){
  return getConnections(normalizeGameState(gameState));
}

function selectDestination(nodeId){
  const state = readGameState();
  if(state.is_over || state.is_won) return state;
  const conn = getAvailableRoutes(state).find(c => c.id === nodeId);
  if(!conn) return state;
  const section = getCurrentSection(conn.route, 0, state.node);
  return writeGameState({
    ...state,
    phase: "depart",
    selectedDestination: nodeId,
    selectedRoute: conn.route,
    currentRoute: conn.route,
    routeProgressKm: 0,
    currentSectionId: section?.id || null,
  });
}

function calculateRouteCost(route, gameState = readGameState()){
  return calculateRealisticRide(route, gameState);
}

function advanceTime(minutes, gameState = readGameState()){
  return writeGameState(advanceHubTime(gameState, minutes));
}

function checkWinCondition(gameState = readGameState()){
  const state = normalizeGameState(gameState);
  if(state.node !== "charleville") return false;
  writeGameState({ ...state, status:"won", is_won:true, is_over:false });
  return true;
}

function checkLoseCondition(gameState = readGameState()){
  const state = normalizeGameState(gameState);
  const reason = checkGameOver(state);
  if(!reason) return false;
  writeGameState({ ...state, status:"lost", is_over:true, is_won:false, over_reason:reason });
  return reason;
}

function retireFromRoute(){
  const state = readGameState();
  if(state.is_won || state.status === "retired") return state;
  const retiredSummary = makeRunSummary(state, "retired");
  return writeGameState({
    ...state,
    status: "retired",
    is_over: true,
    is_won: false,
    over_reason: "retired",
    selectedDestination: null,
    selectedRoute: null,
    routeProgressKm: Number(state.routeProgressKm || 0),
    phase: "retired",
    modal: null,
    feedback: null,
    retiredSummary,
  });
}

function travelToSelectedDestination(){
  const state = readGameState();
  if(state.is_over || state.is_won) return state;

  const destination = state.selectedDestination;
  const route = state.selectedRoute || ROUTES[`${state.node}:${destination}`];
  if(!destination || !route) return state;

  const cost = calculateRouteCost(route, state);
  const before = {
    energy: state.energy,
    hydration: state.hydration,
    nutrition: state.nutrition,
    bike_condition: state.bike_condition,
    money: state.money,
  };
  let next = {
    ...state,
    energy: clamp(state.energy - cost.energy),
    hydration: clamp(state.hydration - cost.hydration),
    nutrition: clamp(state.nutrition - cost.nutrition),
    bike_condition: clamp(state.bike_condition - cost.bike),
  };

  const evtRoll = rollRouteEvent(route, state, cost);
  let evtLabel = null;
  if(evtRoll){
    for(const [key, value] of Object.entries(evtRoll.fx || {})){
      next[key] = clamp((next[key] || 0) + value);
    }
    for(const [key, value] of Object.entries(evtRoll.inv || {})){
      next[key] = (next[key] || 0) + value;
    }
    evtLabel = evtRoll.label;
  }

  const waterNeed = cost.waterNeed ?? Math.max(0, Math.floor(route.km / 20) + (state.weather === "heat" ? 1 : 0));
  const foodNeed = cost.foodNeed ?? Math.max(0, Math.floor(route.time / 80));
  next.water = Math.max(0, (next.water || 0) - Math.min(waterNeed, next.water || 0));
  next.food = Math.max(0, (next.food || 0) - Math.min(foodNeed, next.food || 0));

  next = normalizeGameState({
    ...next,
    ...advanceClockMins(next, cost.time),
    hwr: (state.hwr || 0) + cost.time / 60,
    hours_without_rest: (state.hours_without_rest || state.hwr || 0) + cost.time / 60,
    weather: rollWeather(),
    selectedDestination: null,
    selectedRoute: null,
    currentRoute: route,
    routeProgressKm: route.km,
    currentSectionId: getCurrentSection(route, route.km, state.node)?.id || null,
  });

  const reason = checkGameOver(next);
  if(reason){
    return writeGameState({ ...next, status:"lost", is_over:true, is_won:false, over_reason:reason });
  }

  next.node = destination;
  next.currentNode = destination;
  next.visited = [...new Set([...(state.visited || []), destination])];
  next.phase = "prepare";
  next.is_won = destination === "charleville";
  next.status = next.is_won ? "won" : "playing";
  next.log = {
    before,
    after: {
      energy: next.energy,
      hydration: next.hydration,
      nutrition: next.nutrition,
      bike_condition: next.bike_condition,
      money: next.money,
    },
    event: evtLabel,
    dest: NODES[destination]?.label,
    physical: cost,
  };
  next.feedback = { msg:`→  Arrived at ${NODES[destination]?.label}`, col:"var(--blue)", key:Date.now() };
  return writeGameState(next);
}

function usePackItem(itemId){
  const state = readGameState();
  if(state.is_over || state.is_won) return state;
  const item = PACK_ITEMS.find(i => i.key === itemId || i.action === itemId);
  if(!item) return state;
  const action = ACTIONS[item.action];
  if(!action) return state;

  // Always consume item.key (not action.inv) so snack/dry_fruits/etc. decrement themselves
  if ((state[item.key] || 0) < 1) {
    return writeGameState({
      ...state,
      feedback: { msg:`✗  No ${item.label} left`, col:"var(--orange)", key:Date.now() },
    });
  }

  const before = { ...state };
  let next = { ...state };
  next[item.key] = (next[item.key] || 0) - 1;
  const minutes = getHubActionMinutes(item.action, action.time);
  next = advanceHubTime(next, minutes);
  next = applyHubActionEffects(next, item.action, action);

  const reason = checkGameOver(next);
  if(reason) return writeGameState({ ...next, status:"lost", is_over:true, over_reason:reason });
  return writeGameState({
    ...next,
    log: makeActionLog(item.label, before, next, minutes),
    feedback: { msg:`✓  ${item.label}`, col:"var(--green)", key:Date.now() },
  });
}

function useService(serviceId){
  const state = readGameState();
  if(state.is_over || state.is_won) return state;
  if(globalThis.WORLD_DB?.getOption?.(serviceId)){
    const result = globalThis.WORLD_DB.applyServiceOption(serviceId, state);
    if(!result.ok){
      return writeGameState({
        ...state,
        modal:null,
        feedback: { msg:`✗  ${result.message}`, col:"var(--orange)", key:Date.now() },
      });
    }
    const reason = checkGameOver(result.state);
    if(reason) return writeGameState({ ...result.state, status:"lost", is_over:true, over_reason:reason });
    return writeGameState({
      ...result.state,
      log: result.log,
      feedback: { msg:`✓  ${result.option.label}`, col:"var(--green)", key:Date.now() },
    });
  }
  const action = ACTIONS[serviceId];
  if(!action) return state;
  if(action.money > 0 && state.money < action.money){
    return writeGameState({
      ...state,
      modal:null,
      feedback: { msg:"✗  Not enough money", col:"var(--red)", key:Date.now() },
    });
  }

  const before = { ...state };
  let next = { ...state, modal:null };
  if(action.money > 0) next.money = Math.max(0, next.money - action.money);
  for(const [key, value] of Object.entries(action.gain || {})) next[key] = (next[key] || 0) + value;
  const minutes = getHubActionMinutes(serviceId, action.time);
  next = actionOnlyChangesInventory(action)
    ? normalizeGameState({ ...next, ...advanceClockMins(next, minutes) })
    : advanceHubTime(next, minutes);
  next = applyHubActionEffects(next, serviceId, action);

  const reason = checkGameOver(next);
  if(reason) return writeGameState({ ...next, status:"lost", is_over:true, over_reason:reason });
  return writeGameState({
    ...next,
    log: makeActionLog(action.label, before, next, minutes),
    feedback: { msg:`✓  ${action.label}`, col:"var(--green)", key:Date.now() },
  });
}

export async function initEngine(){
  async function fetchEngineData(path){
    const runtime = globalThis.GA_RUNTIME_DATA;
    if(path.includes("routes.json") && runtime?.routes) return runtime.routes;
    if(path.includes("services.json") && runtime?.services) return runtime.services;
    if(path.includes("events.json") && runtime?.events) return runtime.events;

    const response = await fetch(new URL(path, import.meta.url));
    if(!response.ok) throw new Error(`Failed to load engine data from ${path}: HTTP ${response.status}`);
    return response.json();
  }

  const [routeData, serviceData, eventData] = await Promise.all([
    fetchEngineData("../data/routes.json"),
    fetchEngineData("../data/services.json"),
    fetchEngineData("../data/events.json"),
  ]);

  NODES      = routeData.nodes;
  ROUTES_RAW = routeData.routesRaw;
  ROUTE_SPINE = routeData.routeSpine;
  DIFF_META  = routeData.diffMeta;
  SURF_META  = routeData.surfMeta;
  ACTIONS    = serviceData.actions;
  PACK_ITEMS = serviceData.packItems;
  SERVICE_META = serviceData.serviceMeta ?? {};
  WEATHER_META = eventData.weatherMeta;
  RANDOM_EVENTS = eventData.randomEvents;

  ROUTES_RAW.forEach(r => {
    ROUTES[`${r.f}:${r.t}`] = r;
    ROUTES[`${r.t}:${r.f}`] = r;
  });

  ROUTES_RAW.forEach(validateRouteSections);

  Object.assign(window, {
    NODES, ROUTES, ACTIONS, PACK_ITEMS, SERVICE_META, WEATHER_META,
    DIFF_META, SURF_META, ROUTE_SPINE,
    clamp, fmtTime, statColor, fatigueInfo, nodeServiceIcons, getConnections,
    weatherMults, advanceClockMins, applyDecay, checkGameOver, rollWeather, RANDOM_EVENTS,
    routeDistanceBetween, shortestDistanceToFinish, calculateCompletedDistance, makeRunSummary,
    getRouteSections, validateRouteSections, getCurrentSection, getSectionProgress,
    getRemainingSectionDistance, getNextSection, getRouteSectionSummary,
    getSectionSimulationContext, calculateSectionRideImpact,
    PHYSICS_CONFIG, getRoutePhysicalModel, getPackWeightKg, getDaylightPhase,
    calculateRealisticRide, calculateRouteRisk, rollRouteEvent,
    HUB_PASSIVE_DECAY, HUB_ACTION_TIME_COSTS, HUB_ACTION_STAT_EFFECTS,
    MORALE_THRESHOLDS, MORALE_EFFECTS, getMoraleInfo, applyHubPassiveDecay,
    advanceHubTime, applyHubActionEffects, getHubActionMinutes, makeActionLog,
    summarizeStatDelta,
    resetGame, getAvailableRoutes, selectDestination, calculateRouteCost,
    travelToSelectedDestination, usePackItem, useService, advanceTime,
    checkWinCondition, checkLoseCondition, retireFromRoute,
  });
}
