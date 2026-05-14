// ── Tweak defaults ──
export const TWEAK_DEFAULTS = {
  showAutonomy:     true,
  showConsequences: true,
  accentColor:      '#cc8a42',
}

// ── Game-state presets ──
const NEW_ITEMS = { snack:0, dry_fruits:0, prepared_meal:0, supply_pack:0, medical_kit:0 }
export const PRESETS = {
  fresh: { energy:70, hydration:70, nutrition:70, bike_condition:75, morale:65, money:35, water:2, food:2, gel:1, electrolytes:0, tools:1, ...NEW_ITEMS, day:1, hour:8, minute:0, node:'lieja', currentNode:'lieja', visited:['lieja'], weather:'clear', hwr:0, hours_without_rest:0, phase:'prepare', selectedDestination:null, selectedRoute:null, currentRoute:null, routeProgressKm:0, currentSectionId:null, status:'playing' },
  mid:   { energy:55, hydration:42, nutrition:62, bike_condition:52, morale:52, money:22, water:1, food:2, gel:0, electrolytes:1, tools:1, ...NEW_ITEMS, day:1, hour:14, minute:30, node:'namur', currentNode:'namur', visited:['lieja','huy','namur'], weather:'rain', hwr:6, hours_without_rest:6, phase:'prepare', selectedDestination:null, selectedRoute:null, currentRoute:null, routeProgressKm:0, currentSectionId:null, status:'playing' },
  crit:  { energy:18, hydration:12, nutrition:24, bike_condition:22, morale:30, money:5, water:0, food:1, gel:0, electrolytes:0, tools:0, ...NEW_ITEMS, day:2, hour:19, minute:0, node:'dinant', currentNode:'dinant', visited:['lieja','huy','namur','anhee','dinant'], weather:'wind', hwr:16, hours_without_rest:16, phase:'prepare', selectedDestination:null, selectedRoute:null, currentRoute:null, routeProgressKm:0, currentSectionId:null, status:'playing' },
  final: { energy:68, hydration:58, nutrition:72, bike_condition:68, morale:72, money:10, water:2, food:1, gel:1, electrolytes:1, tools:1, ...NEW_ITEMS, day:2, hour:10, minute:0, node:'givet', currentNode:'givet', visited:['lieja','huy','namur','anhee','dinant','givet'], weather:'clear', hwr:8, hours_without_rest:8, phase:'prepare', selectedDestination:null, selectedRoute:null, currentRoute:null, routeProgressKm:0, currentSectionId:null, status:'playing' },
}

// ── Service images — uses services-v2 (active set) ──
export const SERVICE_IMAGES = {
  lodging:           new URL('../assets/images/services-v2/lodging.jpg', import.meta.url).href,
  hotel:             new URL('../assets/images/services-v2/lodging.jpg', import.meta.url).href,
  workshop:          new URL('../assets/images/services-v2/workshop.jpg', import.meta.url).href,
  bike_repair:       new URL('../assets/images/services-v2/workshop.jpg', import.meta.url).href,
  supermarket:       new URL('../assets/images/services-v2/supermarket.jpg', import.meta.url).href,
  supplies:          new URL('../assets/images/services-v2/supermarket.jpg', import.meta.url).href,
  market:            new URL('../assets/images/services-v2/supermarket.jpg', import.meta.url).href,
  cafe:              new URL('../assets/images/services-v2/cafe.jpg', import.meta.url).href,
  cycling_cafe:      new URL('../assets/images/services-v2/cafe.jpg', import.meta.url).href,
  bakery:            new URL('../assets/images/services-v2/bakery.jpg', import.meta.url).href,
  coffee_stop:       new URL('../assets/images/services-v2/bakery.jpg', import.meta.url).href,
  camping:           new URL('../assets/images/services-v2/campsite.jpg', import.meta.url).href,
  campsite:          new URL('../assets/images/services-v2/campsite.jpg', import.meta.url).href,
  shelter:           new URL('../assets/images/services-v2/bivouac_2.png', import.meta.url).href,
  bivouac:           new URL('../assets/images/services-v2/bivouac_2.png', import.meta.url).href,
  pharmacy:          new URL('../assets/images/services-v2/pharmacy_2.png', import.meta.url).href,
  medical:           new URL('../assets/images/services-v2/pharmacy_2.png', import.meta.url).href,
  outdoor:           new URL('../assets/images/services-v2/outdoor-gear.jpg', import.meta.url).href,
  outdoor_gear:      new URL('../assets/images/services-v2/outdoor-gear.jpg', import.meta.url).href,
  outdoor_gear_shop: new URL('../assets/images/services-v2/outdoor-gear.jpg', import.meta.url).href,
  gas_station:       new URL('../assets/images/services-v2/gas-station.jpg', import.meta.url).href,
  convenience:       new URL('../assets/images/services-v2/gas-station.jpg', import.meta.url).href,
  fallback:          new URL('../assets/images/services-v2/outdoor-gear.jpg', import.meta.url).href,
}

// ── Pack item catalog — single source of truth for images, weights and metadata ──
export const PACK_ITEM_CATALOG = {
  water:         { label: 'Bidon',       image: new URL('../assets/icons/pack/water.png',         import.meta.url).href, weight: 0.50, type: 'consumable' },
  food:          { label: 'Energy bar',  image: new URL('../assets/icons/pack/food.png',          import.meta.url).href, weight: 0.06, type: 'consumable' },
  gel:           { label: 'Gel',         image: new URL('../assets/icons/pack/gel.png',           import.meta.url).href, weight: 0.04, type: 'consumable' },
  electrolytes:  { label: 'Electrolytes',image: new URL('../assets/icons/pack/electrolytes.png',  import.meta.url).href, weight: 0.02, type: 'consumable' },
  tools:         { label: 'Hex keys',    image: new URL('../assets/icons/pack/hex_keys.png',      import.meta.url).href, weight: 0.45, type: 'tool'       },
  supply_pack:   { label: 'Day kit',     image: new URL('../assets/icons/pack/pack.png',          import.meta.url).href, weight: 0.60, type: 'bundle'     },
  dry_fruits:    { label: 'Mixed nuts',  image: new URL('../assets/icons/pack/dry_fruits.png',    import.meta.url).href, weight: 0.12, type: 'consumable' },
  medical_kit:   { label: 'First aid',   image: new URL('../assets/icons/pack/first-aid.png',     import.meta.url).href, weight: 0.25, type: 'medical'    },
  prepared_meal: { label: 'Pasta tray',  image: new URL('../assets/icons/pack/prepared_meal.png', import.meta.url).href, weight: 0.35, type: 'food'       },
  snack:         { label: 'Crisps',      image: new URL('../assets/icons/pack/snack.png',         import.meta.url).href, weight: 0.08, type: 'consumable' },
}

// ── Café service option images ──
export const CAFE_OPTION_IMAGES = {
  quick_coffee: new URL('../assets/images/services-v2/coffee.png',     import.meta.url).href,
  breakfast:    new URL('../assets/images/services-v2/breakfast.png',  import.meta.url).href,
  hot_meal:     new URL('../assets/images/services-v2/hot_meal.png',   import.meta.url).href,
  long_break:   new URL('../assets/images/services-v2/long_break.png', import.meta.url).href,
}
