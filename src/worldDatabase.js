// ── Gravel Adventures — Runtime World Database ───────────────────────────────

export async function initWorldDatabase(){
  const WORLD_DATA_PATHS = {
    locations: "../data/world/locations.json",
    services: "../data/world/services.json",
    serviceOptions: "../data/world/serviceOptions.json",
    schedules: "../data/world/schedules.json",
    stageDistribution: "../data/world/stageDistribution.json",
  };

  const EFFECT_KEYS = new Set(["energy", "hydration", "nutrition", "fatigue", "morale", "bikeCondition", "inventory"]);
  const QUALITY_RANK = {
    no: 0,
    temporary: 1,
    basic: 1,
    mini: 1,
    very_limited: 1,
    limited: 2,
    small: 2,
    camping: 2,
    yes: 3,
    good: 4,
    full: 5,
    many: 5,
    premium: 6,
    excellent: 6,
    "24h": 6,
    "24h_nearby": 6,
  };

  async function fetchWorldJson(path){
    const runtimeWorld = globalThis.GA_RUNTIME_DATA?.world;
    if(path.includes("locations.json") && runtimeWorld?.locations) return runtimeWorld.locations;
    if(path.includes("serviceOptions.json") && runtimeWorld?.serviceOptions) return runtimeWorld.serviceOptions;
    if(path.includes("services.json") && runtimeWorld?.services) return runtimeWorld.services;
    if(path.includes("schedules.json") && runtimeWorld?.schedules) return runtimeWorld.schedules;
    if(path.includes("stageDistribution.json") && runtimeWorld?.stageDistribution) return runtimeWorld.stageDistribution;

    const response = await fetch(new URL(path, import.meta.url));
    if(!response.ok) throw new Error(`[GA world] Failed to load ${path}: HTTP ${response.status}`);
    return response.json();
  }

  const [locRaw, svcRaw, optRaw, schRaw, stgRaw] = await Promise.all([
    fetchWorldJson(WORLD_DATA_PATHS.locations),
    fetchWorldJson(WORLD_DATA_PATHS.services),
    fetchWorldJson(WORLD_DATA_PATHS.serviceOptions),
    fetchWorldJson(WORLD_DATA_PATHS.schedules),
    fetchWorldJson(WORLD_DATA_PATHS.stageDistribution),
  ]);
  const raw = { locations: locRaw, services: svcRaw, serviceOptions: optRaw, schedules: schRaw, stageDistribution: stgRaw };

  const locations = Object.fromEntries((raw.locations.locations || []).map(item => [item.id, item]));
  const services = Object.fromEntries((raw.services.services || []).map(item => [item.id, item]));
  const options = raw.serviceOptions.options || {};
  const schedules = raw.schedules || { timeBlocks: [] };
  const stages = raw.stageDistribution.stages || [];

  function warn(message, detail){
    if(detail !== undefined) console.warn(`[GA world] ${message}`, detail);
    else console.warn(`[GA world] ${message}`);
  }

  function clamp(value, lo = 0, hi = 100){
    return Math.min(hi, Math.max(lo, Number(value) || 0));
  }

  function normalizeId(value){
    return String(value || "").trim();
  }

  function currentLocationId(gameState = globalThis.readGameState?.()){
    return gameState?.currentLocationId || gameState?.node || gameState?.currentNode || "lieja";
  }

  function timeToMinutes(value){
    if(value && typeof value === "object"){
      return ((Number(value.hour) || 0) * 60 + (Number(value.minute) || 0)) % 1440;
    }
    if(typeof value === "number") return ((Math.round(value) % 1440) + 1440) % 1440;
    const text = String(value || "00:00");
    const match = text.match(/^(\d{1,2}):(\d{2})$/);
    if(!match) return 0;
    return ((Number(match[1]) || 0) * 60 + (Number(match[2]) || 0)) % 1440;
  }

  function minutesToTime(minutes){
    const value = ((Math.round(minutes) % 1440) + 1440) % 1440;
    return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
  }

  function isValidTime(value){
    return typeof value === "string" && /^([01]?\d|2[0-3]):[0-5]\d$/.test(value);
  }

  function isWithinWindow(now, open, close){
    const start = timeToMinutes(open);
    const end = timeToMinutes(close);
    if(start === end) return true;
    if(start < end) return now >= start && now < end;
    return now >= start || now < end;
  }

  function minutesUntil(now, target){
    return (timeToMinutes(target) - now + 1440) % 1440;
  }

  function getLocation(locationId){
    return locations[normalizeId(locationId)] || locations.lieja || null;
  }

  function getService(serviceId){
    return services[normalizeId(serviceId)] || null;
  }

  function getOption(optionId){
    return options[normalizeId(optionId)] || null;
  }

  function getLocationServiceQuality(locationId, serviceId){
    const location = getLocation(locationId);
    return location?.serviceAvailability?.[serviceId] || null;
  }

  function getLocationOverride(locationId, serviceId){
    const location = getLocation(locationId);
    const hours = location?.serviceHours?.[serviceId];
    if(!hours) return null;
    return { defaultOpen: hours.open, defaultClose: hours.close };
  }

  function withServiceStatus(service, locationId, currentTime){
    return {
      ...service,
      quality: getLocationServiceQuality(locationId, service.id),
      status: getServiceStatus(service.id, locationId, currentTime),
    };
  }

  function getLocationServices(locationId){
    const location = getLocation(locationId);
    if(!location) return [];
    return (location.services || []).map(getService).filter(Boolean);
  }

  function getTimeBlock(currentTime){
    const now = timeToMinutes(currentTime);
    return (schedules.timeBlocks || []).find(block => isWithinWindow(now, block.from, block.to)) || null;
  }

  function getServiceHours(serviceId, locationId){
    const service = typeof serviceId === "object" ? serviceId : getService(serviceId);
    const override = getLocationOverride(locationId, service?.id);
    return {
      open: override?.defaultOpen || service?.defaultOpen || "00:00",
      close: override?.defaultClose || service?.defaultClose || "23:59",
    };
  }

  function isServiceOpen(serviceOrId, currentTime, locationOverride){
    const service = typeof serviceOrId === "object" ? serviceOrId : getService(serviceOrId);
    if(!service) return false;
    const open = locationOverride?.defaultOpen || locationOverride?.open || service.defaultOpen;
    const close = locationOverride?.defaultClose || locationOverride?.close || service.defaultClose;
    return isWithinWindow(timeToMinutes(currentTime), open, close);
  }

  function getServiceStatus(serviceId, locationId, currentTime){
    const service = getService(serviceId);
    if(!service) return { state: "closed", label: "Closed", isOpen: false, opensAt: null, closesAt: null };
    const hours = getServiceHours(serviceId, locationId);
    const now = timeToMinutes(currentTime);
    const open = isWithinWindow(now, hours.open, hours.close);
    if(open){
      const untilClose = minutesUntil(now, hours.close);
      const closingSoon = untilClose > 0 && untilClose <= (schedules.closingSoonMinutes || 60);
      return {
        state: closingSoon ? "closing_soon" : "open",
        label: closingSoon ? "Closing soon" : "Open",
        isOpen: true,
        opensAt: hours.open,
        closesAt: hours.close,
      };
    }
    return {
      state: "opens_at",
      label: `Closed · opens at ${hours.open}`,
      isOpen: false,
      opensAt: hours.open,
      closesAt: hours.close,
    };
  }

  function getAvailableServices(locationId, currentTime){
    return getLocationServices(locationId)
      .map(service => withServiceStatus(service, locationId, currentTime))
      .filter(service => service.status.isOpen);
  }

  function getUnavailableServices(locationId, currentTime){
    return getLocationServices(locationId)
      .map(service => withServiceStatus(service, locationId, currentTime))
      .filter(service => !service.status.isOpen);
  }

  function qualityAllows(option, quality){
    if(!option.requiredQuality || option.requiredQuality.length === 0) return true;
    if(option.requiredQuality.includes(quality)) return true;
    const serviceRank = QUALITY_RANK[quality] ?? 0;
    return option.requiredQuality.some(required => serviceRank >= (QUALITY_RANK[required] ?? 999));
  }

  function availabilityAllows(option, currentTime){
    if(!option.availability || option.availability === "all") return true;
    const block = getTimeBlock(currentTime);
    if(option.availability === "day") return block && block.id !== "night";
    if(option.availability === "night") return block?.id === "night";
    return block?.id === option.availability;
  }

  function serviceCanOfferOption(serviceId, option){
    if(!option) return false;
    if(option.serviceId === serviceId) return true;
    return (getService(serviceId)?.optionIds || []).includes(option.id);
  }

  function getServiceOptions(serviceId, locationId, currentTime){
    const quality = getLocationServiceQuality(locationId, serviceId);
    return (getService(serviceId)?.optionIds || [])
      .map(getOption)
      .filter(option => serviceCanOfferOption(serviceId, option))
      .filter(option => availabilityAllows(option, currentTime))
      .filter(option => qualityAllows(option, quality));
  }

  function applyPassiveTime(gameState, minutes){
    if(globalThis.advanceHubTime) return globalThis.advanceHubTime(gameState, minutes);
    const hours = Math.max(0, minutes) / 60;
    return {
      ...gameState,
      energy: clamp((gameState.energy || 0) - 0.6 * hours),
      hydration: clamp((gameState.hydration || 0) - 1.2 * hours),
      nutrition: clamp((gameState.nutrition || 0) - 0.8 * hours),
    };
  }

  function advanceClockOnly(gameState, minutes){
    if(globalThis.advanceClockMins) return { ...gameState, ...globalThis.advanceClockMins(gameState, minutes) };
    let day = Number(gameState.day || 1);
    let total = (Number(gameState.hour) || 0) * 60 + (Number(gameState.minute) || 0) + Math.round(minutes || 0);
    day += Math.floor(total / 1440);
    total = ((total % 1440) + 1440) % 1440;
    return { ...gameState, day, hour: Math.floor(total / 60), minute: total % 60 };
  }

  function effectsAreInventoryOnly(effects = {}){
    const keys = Object.keys(effects || {});
    return keys.length === 1 && keys[0] === "inventory";
  }

  function applyEffects(gameState, effects = {}){
    const next = { ...gameState };
    for(const [key, value] of Object.entries(effects)){
      if(key === "inventory"){
        for(const [itemId, amount] of Object.entries(value || {})){
          next[itemId] = Math.max(0, (next[itemId] || 0) + amount);
        }
      }else if(key === "fatigue"){
        const hwr = Math.max(0, (next.hwr || next.hours_without_rest || 0) + value);
        next.hwr = hwr;
        next.hours_without_rest = hwr;
      }else if(key === "bikeCondition"){
        next.bike_condition = clamp((next.bike_condition || 0) + value);
      }else{
        next[key] = clamp((next[key] || 0) + value);
      }
    }
    return next;
  }

  function summarizeEffect(option){
    const labels = {
      energy: "Energy",
      hydration: "Hydration",
      nutrition: "Nutrition",
      fatigue: "Fatigue",
      morale: "Morale",
      bikeCondition: "Bike condition",
    };
    const first = Object.entries(option.effects || {}).find(([key, value]) => {
      if(key === "inventory") return Object.keys(value || {}).length > 0;
      return value !== 0;
    });
    if(!first) return "";
    if(first[0] === "inventory"){
      const [item, amount] = Object.entries(first[1] || {})[0] || [];
      return item ? `+${amount} ${humanize(item)}` : "";
    }
    const amount = Number(first[1]) || 0;
    return `${amount > 0 ? "+" : ""}${amount} ${labels[first[0]] || humanize(first[0])}`;
  }

  function makeOptionLog(option, before, after){
    const message = option.logMessage || option.description || "Done.";
    const deltas = globalThis.summarizeStatDelta ? globalThis.summarizeStatDelta(before, after) : {};
    return {
      type: "service_option",
      label: option.label,
      minutes: option.timeMinutes,
      message,
      before,
      after,
      deltas,
      time: `Day ${after.day} ${String(after.hour).padStart(2, "0")}:${String(after.minute).padStart(2, "0")}`,
      morale: globalThis.getMoraleInfo?.(after)?.label || "",
    };
  }

  function resolveServiceForOption(option, state){
    const modalService = state?.modal?.type;
    if(modalService && getService(modalService)?.optionIds?.includes(option.id)) return modalService;
    const location = getLocation(currentLocationId(state));
    const offeredHere = (location?.services || []).find(serviceId => getService(serviceId)?.optionIds?.includes(option.id));
    return offeredHere || option.serviceId;
  }

  function applyServiceOption(optionId, gameState){
    const state = { ...(gameState || globalThis.readGameState?.() || {}) };
    const option = getOption(optionId);
    if(!option) return { ok: false, state, message: "Option unavailable." };
    const locationId = currentLocationId(state);
    const serviceId = resolveServiceForOption(option, state);
    const location = getLocation(locationId);
    if(!location?.services?.includes(serviceId)){
      return { ok: false, state, message: "Service unavailable here." };
    }
    const currentTime = { hour: state.hour, minute: state.minute };
    const status = getServiceStatus(serviceId, locationId, currentTime);
    if(!status.isOpen){
      return { ok: false, state, message: status.label };
    }
    const available = getServiceOptions(serviceId, locationId, currentTime).some(item => item.id === option.id);
    if(!available){
      return { ok: false, state, message: "Option unavailable at this stop." };
    }
    if(option.cost > 0 && (state.money || 0) < option.cost){
      return { ok: false, state, message: "Not enough money." };
    }

    const before = { ...state };
    let next = { ...state, modal: null };
    next.money = Math.max(0, (next.money || 0) - (option.cost || 0));
    next = effectsAreInventoryOnly(option.effects)
      ? advanceClockOnly(next, option.timeMinutes || 0)
      : applyPassiveTime(next, option.timeMinutes || 0);
    next = applyEffects(next, option.effects);
    return {
      ok: true,
      state: next,
      option,
      log: makeOptionLog(option, before, next),
      message: `${option.label} · ${option.timeMinutes || 0} min · ${option.logMessage || option.description}`,
    };
  }

  function getStageContext(fromId, toId){
    return stages.find(stage => (
      (stage.from === fromId && stage.to === toId) ||
      (stage.from === toId && stage.to === fromId)
    )) || null;
  }

  function humanize(value){
    return String(value || "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, char => char.toUpperCase());
  }

  function validateWorldData(){
    Object.values(locations).forEach(location => {
      if(!Array.isArray(location.services) || location.services.length === 0) warn(`Location without services: ${location.id}`);
      (location.services || []).forEach(serviceId => {
        if(!services[serviceId]) warn(`Location ${location.id} references missing service: ${serviceId}`);
      });
    });
    Object.values(services).forEach(service => {
      if(!isValidTime(service.defaultOpen) || !isValidTime(service.defaultClose)){
        warn(`Service ${service.id} has malformed schedule`);
      }
      (service.optionIds || []).forEach(optionId => {
        if(!options[optionId]) warn(`Service ${service.id} references missing option: ${optionId}`);
      });
    });
    Object.values(options).forEach(option => {
      if(!services[option.serviceId]) warn(`Option ${option.id} has invalid serviceId: ${option.serviceId}`);
      if(!Number.isFinite(Number(option.timeMinutes))) warn(`Option ${option.id} has no valid timeMinutes`);
      if(!Number.isFinite(Number(option.cost))) warn(`Option ${option.id} has no valid cost`);
      Object.keys(option.effects || {}).forEach(key => {
        if(!EFFECT_KEYS.has(key)) warn(`Option ${option.id} has unknown effect: ${key}`);
      });
    });
    (schedules.timeBlocks || []).forEach(block => {
      if(!isValidTime(block.from) || !isValidTime(block.to)) warn(`Time block ${block.id} has malformed hours`);
    });
  }

  validateWorldData();

  const api = {
    raw,
    getLocation,
    getLocationServices,
    getService,
    getServiceOptions,
    getAvailableServices,
    getUnavailableServices,
    getServiceStatus,
    applyServiceOption,
    getTimeBlock,
    getStageContext,
    getOption,
    getLocationServiceQuality,
    summarizeEffect,
    humanize,
    minutesToTime,
    timeToMinutes,
  };

  Object.assign(window, {
    WORLD_DB: api,
    getLocation,
    getLocationServices,
    getService,
    getServiceOptions,
    getAvailableServices,
    getUnavailableServices,
    getServiceStatus,
    applyServiceOption,
    getTimeBlock,
    getStageContext,
  });
}
