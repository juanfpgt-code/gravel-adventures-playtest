// Icon registry — single source of truth for all game icons.
// All paths follow Lucide conventions: viewBox 24×24, strokeWidth 1.5, round caps/joins.
// Lucide-equivalent icons carry `lucide` (component name) for future migration.
// Custom gameplay icons carry `custom: true` — no Lucide equivalent exists.

// ─── UI ──────────────────────────────────────────────────────────────────────

const _close = (
  <>
    <path d="M18 6 6 18"/>
    <path d="m6 6 12 12"/>
  </>
)

const _check = <path d="M20 6 9 17l-5-5"/>

const _plus = (
  <>
    <path d="M5 12h14"/>
    <path d="M12 5v14"/>
  </>
)

const _minus = <path d="M5 12h14"/>

const _arrowRight = (
  <>
    <path d="M5 12h14"/>
    <path d="m12 5 7 7-7 7"/>
  </>
)

const _arrowLeft = (
  <>
    <path d="M19 12H5"/>
    <path d="m12 19-7-7 7-7"/>
  </>
)

const _arrowUp = (
  <>
    <path d="M12 19V5"/>
    <path d="m5 12 7-7 7 7"/>
  </>
)

const _arrowDown = (
  <>
    <path d="M12 5v14"/>
    <path d="m19 12-7 7-7-7"/>
  </>
)

// Lucide Info: circle with vertical bar and dot
const _info = (
  <>
    <circle cx="12" cy="12" r="10"/>
    <path d="M12 16v-4"/>
    <path d="M12 8h.01"/>
  </>
)

// Lucide TriangleAlert: warning triangle with exclamation
const _warning = (
  <>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
    <path d="M12 9v4"/>
    <path d="M12 17h.01"/>
  </>
)

// Lucide Settings: gear with centre circle
const _settings = (
  <>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
    <circle cx="12" cy="12" r="3"/>
  </>
)

const _compass = (
  <>
    <circle cx="12" cy="12" r="10"/>
    <path d="M16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88Z"/>
  </>
)

const _trendingUp = (
  <>
    <path d="M22 7 13.5 15.5 8.5 10.5 2 17"/>
    <path d="M16 7h6v6"/>
  </>
)

const _mapPin = (
  <>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
    <circle cx="12" cy="10" r="3"/>
  </>
)

// ─── STATS ───────────────────────────────────────────────────────────────────

const _zap = (
  <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46L12 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46L12 14Z"/>
)

const _droplet = (
  <path d="M12 2.69 17.66 8.35a8 8 0 1 1-11.31 0Z"/>
)

const _apple = (
  <>
    <path d="M12 6.5c1.5-2.1 3.7-2.4 5.2-1.2 1.8 1.4 1.8 4.7.5 8.1-1.2 3.1-3 6.1-5.7 6.1s-4.5-3-5.7-6.1c-1.3-3.4-1.3-6.7.5-8.1 1.5-1.2 3.7-.9 5.2 1.2Z"/>
    <path d="M12 6.5c0-2.2 1.4-3.6 3.4-4.1"/>
    <path d="M12 6.5c-1.2-.8-2.3-1-3.3-.7"/>
  </>
)

const _bike = (
  <>
    <circle cx="5.5" cy="17.5" r="3.5"/>
    <circle cx="18.5" cy="17.5" r="3.5"/>
    <path d="M15 6h2.5l1 3"/>
    <path d="M8 9h4l3 8H9.5l3.5-8"/>
    <path d="m5.5 17.5 3.5-8"/>
    <path d="M12 9l-2-3H7"/>
  </>
)

const _coins = (
  <>
    <ellipse cx="12" cy="5" rx="7" ry="3"/>
    <path d="M5 5v6c0 1.7 3.1 3 7 3s7-1.3 7-3V5"/>
    <path d="M5 11v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>
  </>
)

const _circlePoundSterling = (
  <>
    <circle cx="12" cy="12" r="10"/>
    <path d="M16 9.4a4 4 0 1 0 0 5.2"/>
    <path d="M8 12h5"/>
  </>
)

const _clock = (
  <>
    <circle cx="12" cy="12" r="10"/>
    <path d="M12 6v6l4 2"/>
  </>
)

const _sunrise = (
  <>
    <path d="M12 2v8"/>
    <path d="m4.93 10.93 1.41 1.41"/>
    <path d="M2 18h2"/>
    <path d="M20 18h2"/>
    <path d="m19.07 10.93-1.41 1.41"/>
    <path d="M22 22H2"/>
    <path d="m8 6 4-4 4 4"/>
    <path d="M16 18a4 4 0 0 0-8 0"/>
  </>
)

// ─── WEATHER ─────────────────────────────────────────────────────────────────

const _sun = (
  <>
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2v2"/>
    <path d="M12 20v2"/>
    <path d="m4.93 4.93 1.41 1.41"/>
    <path d="m17.66 17.66 1.41 1.41"/>
    <path d="M2 12h2"/>
    <path d="M20 12h2"/>
    <path d="m6.34 17.66-1.41 1.41"/>
    <path d="m19.07 4.93-1.41 1.41"/>
  </>
)

const _sunset = (
  <>
    <path d="M12 10V2"/>
    <path d="m4.93 10.93 1.41 1.41"/>
    <path d="M2 18h2"/>
    <path d="M20 18h2"/>
    <path d="m19.07 10.93-1.41 1.41"/>
    <path d="M22 22H2"/>
    <path d="m16 6-4 4-4-4"/>
    <path d="M16 18a4 4 0 0 0-8 0"/>
  </>
)

const _moon = (
  <path d="M12 3a6 6 0 0 0 9 7.35A9 9 0 1 1 12 3Z"/>
)

const _cloud = (
  <path d="M17.5 19H8a6 6 0 1 1 5.2-9A4.5 4.5 0 1 1 17.5 19Z"/>
)

const _cloudRain = (
  <>
    <path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/>
    <path d="M16 14v6"/>
    <path d="M8 14v6"/>
    <path d="M12 16v6"/>
  </>
)

const _cloudFog = (
  <>
    <path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/>
    <path d="M16 17H7"/>
    <path d="M17 21H9"/>
  </>
)

const _cloudLightning = (
  <>
    <path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/>
    <path d="M13 14h-2l-2 7 6-9h-3l2-5"/>
  </>
)

const _cloudSnow = (
  <>
    <path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/>
    <path d="M8 15h.01"/>
    <path d="M8 19h.01"/>
    <path d="M12 17h.01"/>
    <path d="M12 21h.01"/>
    <path d="M16 15h.01"/>
    <path d="M16 19h.01"/>
  </>
)

const _wind = (
  <>
    <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/>
    <path d="M9.6 4.6A2 2 0 1 1 11 8H2"/>
    <path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>
  </>
)

// ─── SERVICES — base shapes ───────────────────────────────────────────────────

const _wrench = (
  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
)

const _tent = (
  <>
    <path d="M3.5 21 14 3"/>
    <path d="M20.5 21 10 3"/>
    <path d="M15.5 21 12 15l-3.5 6"/>
    <path d="M2 21h20"/>
  </>
)


const _shoppingBag = (
  <>
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
    <path d="M3 6h18"/>
    <path d="M16 10a4 4 0 0 1-8 0"/>
  </>
)

const _bedDouble = (
  <>
    <path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/>
    <path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/>
    <path d="M12 10v10"/>
    <path d="M2 20h20"/>
  </>
)

// Medical cross (filled cross shape, Lucide Cross)
const _cross = (
  <path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/>
)

// Fuel pump (simplified Lucide Fuel)
const _fuel = (
  <>
    <path d="M3 22V7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v13"/>
    <path d="M3 22h14"/>
    <path d="M5 10h8"/>
    <path d="M14 9h3a1 1 0 0 1 1 1v3a1 1 0 0 0 2 0V7l-3-3"/>
  </>
)

// Croissant (crescent horn pastry, simplified Lucide Croissant)
const _croissant = (
  <>
    <path d="M4.6 13.1 10.4 9.9A4 4 0 0 1 10 8a4 4 0 0 1 4-4 4 4 0 0 1 4 4c0 .97-.3 1.87-.8 2.6l5.8 3.3"/>
    <path d="M19.4 13.1A9 9 0 0 1 12 21a9 9 0 0 1-7.4-7.9"/>
  </>
)

const _home = (
  <>
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <path d="M9 22V12h6v10"/>
  </>
)

// Coffee cup with steam (Lucide Coffee) — editorial cafe icon
const _coffee = (
  <>
    <path d="M17 8h1a4 4 0 1 1 0 8h-1"/>
    <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/>
    <path d="M6 2v2"/>
    <path d="M10 2v2"/>
    <path d="M14 2v2"/>
  </>
)

// Bivouac — ultra-low A-frame bivi (custom outdoor editorial)
const _bivouac = (
  <>
    <path d="M2 20h20"/>
    <path d="M12 5 3 20"/>
    <path d="M12 5l9 15"/>
    <path d="M7 20l5-8 5 8"/>
  </>
)

// Two overlapping drops (Lucide Droplets) — outdoor water point
const _droplets = (
  <>
    <path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/>
    <path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>
  </>
)

// Backpack (Lucide Backpack) — outdoor gear
const _backpack = (
  <>
    <path d="M4 20V10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    <path d="M8 21v-5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v5"/>
    <path d="M8 10h8"/>
    <path d="M8 18h8"/>
  </>
)

// ─── STATS — custom gameplay icons ───────────────────────────────────────────

// Fatigue: Lucide-derived hourglass — time on the bike, sand running out
const _fatigue = (
  <>
    <path d="M5 2h14"/>
    <path d="M5 22h14"/>
    <path d="M17 2v5l-5 5 5 5v5"/>
    <path d="M7 2v5l5 5-5 5v5"/>
  </>
)

// Morale: editorial mountain ridgeline — outdoor / expedition spirit
const _morale = (
  <>
    <path d="M2 20h20"/>
    <path d="M2 20l5-8 3 4 4-9 6 13"/>
  </>
)

// ─── PACK — custom gameplay icons ─────────────────────────────────────────────

const _bidon = (
  <>
    <path d="M12 2v3"/>
    <path d="M10 5h4v1h-4z"/>
    <path d="M8 6h8v13a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V6z"/>
    <path d="M8.5 13h7"/>
  </>
)

const _snack = (
  <>
    <path d="M3 9l2-3h14l2 3"/>
    <path d="M3 9h18v6H3z"/>
    <path d="M3 15l2 3h14l2-3"/>
    <path d="M9 9v6"/>
    <path d="M15 9v6"/>
  </>
)

const _gel = (
  <>
    <path d="M10 5a2 2 0 0 1 4 0"/>
    <path d="M10 5h4v14l-2 3-2-3V5z"/>
    <path d="M10 8h4"/>
    <path d="M10.5 11.5h3"/>
    <path d="M10.5 14.5h3"/>
  </>
)

const _electrolytes = (
  <>
    <path d="M8 9a4 2 0 0 1 8 0"/>
    <path d="M8 9h8v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9z"/>
    <path d="M9 13h6"/>
    <path d="M10 16h.01M12 16h.01M14 16h.01M11 18h.01M13 18h.01"/>
  </>
)

// Quick rest: hammock between two posts
const _quickRest = (
  <>
    <path d="M5 4v16"/>
    <path d="M19 4v16"/>
    <path d="M5 9c4 5 10 5 14 0"/>
  </>
)

// Bicycle inner tube with Presta valve
const _tube = (
  <>
    <circle cx="12" cy="14" r="7"/>
    <circle cx="12" cy="14" r="3"/>
    <path d="M12 7V2"/>
    <path d="M10.5 5.5h3"/>
    <path d="M11 7h2"/>
  </>
)

// ─── SERVICE OPTIONS — custom gameplay icons ───────────────────────────────────

// Prepared meal — bowl with steam curls (custom editorial)
const _preparedMeal = (
  <>
    <path d="M3 13h18"/>
    <path d="M5 13c0 5 3.1 8 7 8s7-3 7-8"/>
    <path d="M9 7c0 2 1 3 1 3s1-1 1-3"/>
    <path d="M13 5c0 2 1 3 1 3s1-1 1-3"/>
  </>
)

// Supply pack — 3D box (Lucide Package)
const _supplyPack = (
  <>
    <path d="M16.5 9.4 7.55 4.24"/>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
    <path d="M3.27 6.96 12 12.01l8.73-5.05"/>
    <path d="M12 22.08V12"/>
  </>
)

// Emergency kit — first-aid box with carry handle
const _emergencyKit = (
  <>
    <rect x="2" y="6" width="20" height="14" rx="2"/>
    <path d="M12 10v6M9 13h6"/>
    <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/>
  </>
)

// Search (Lucide Search) — quick inspection / check
const _search = (
  <>
    <circle cx="11" cy="11" r="8"/>
    <path d="m21 21-4.3-4.3"/>
  </>
)

// Chain lube — oil drop over chain links (custom cycling)
const _chainLube = (
  <>
    <rect x="3" y="9" width="5" height="4" rx="1.5"/>
    <rect x="10" y="9" width="5" height="4" rx="1.5"/>
    <path d="M8 11h2M15 11h2"/>
    <path d="M18.5 5c0 1.5-1.5 3-1.5 3s-1.5-1.5-1.5-3a1.5 1.5 0 1 1 3 0z"/>
  </>
)

// Tire — wheel cross-section with spokes (custom cycling)
const _tireReplacement = (
  <>
    <circle cx="12" cy="12" r="9"/>
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>
  </>
)

// Utensils (Lucide Utensils) — breakfast, dining
const _utensils = (
  <>
    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/>
    <path d="M7 2v20"/>
    <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>
  </>
)

// Hot meal — bowl with three steam plumes (custom editorial)
const _hotMeal = (
  <>
    <path d="M2 12h20"/>
    <path d="M4 12c0 5.5 3.6 9 8 9s8-3.5 8-9"/>
    <path d="M8 7c0-2 1.5-3 1.5-3s1.5 1 1.5 3"/>
    <path d="M12 5c0-2 1.5-3 1.5-3s1.5 1 1.5 3"/>
    <path d="M16 7c0-2 1.5-3 1.5-3s1.5 1 1.5 3"/>
  </>
)

// Long break — seat/bench rest shape (custom editorial)
const _longBreak = (
  <>
    <path d="M5 11V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6"/>
    <path d="M3 11h18v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6v-2z"/>
    <path d="M9 19v2"/>
    <path d="M15 19v2"/>
  </>
)

// Short rest — Lucide Pause (two vertical bars)
const _shortRest = (
  <>
    <rect x="6" y="4" width="4" height="16" rx="1"/>
    <rect x="14" y="4" width="4" height="16" rx="1"/>
  </>
)

// Bandage strip — angled oval with cross centre (custom editorial)
const _bandage = (
  <>
    <path d="M3.5 14a5 5 0 0 0 7.07 7.07l10-10A5 5 0 0 0 13.5 4l-10 10z"/>
    <path d="M12 9v6M9 12h6"/>
  </>
)

// Pill capsule (Lucide Pill)
const _pill = (
  <path d="M10.5 4.5a4.5 4.5 0 1 1 6.364 6.364L6.864 20.864 3 17l10.5-10.5"/>
)

// Shield with approval arc — protection / anti-chafing (custom editorial)
const _shield = (
  <>
    <path d="M12 2s-8 3-8 10c0 4 2 7 8 10 6-3 8-6 8-10 0-7-8-10-8-10z"/>
    <path d="M9 12s1 2 3 2 3-2 3-2"/>
  </>
)

// ─── EVENTS — custom gameplay icons ───────────────────────────────────────────

// Rough road — bumpy terrain profile
const _roughRoad = (
  <>
    <path d="M2 20h20"/>
    <path d="M5 16l2-4 2 3 3-5 3 4 2-3 2 5"/>
  </>
)

// Person silhouette (Lucide User) — helpful local
const _user = (
  <>
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </>
)

// ─── ROUTE COSTS — custom gameplay icons ──────────────────────────────────────

// Wavy road cross-section — surface type indicator
const _surface = (
  <>
    <path d="M2 14c2.7-3 6.3-3 9 0s6.3 3 9 0"/>
    <path d="M2 18c2.7-3 6.3-3 9 0s6.3 3 9 0" opacity=".45"/>
  </>
)

// ─── MAP — custom gameplay icons ──────────────────────────────────────────────

// Cyclist silhouette: Lucide Bike frame + rider figure
const _rider = (
  <>
    <circle cx="5.5" cy="17.5" r="3.5"/>
    <circle cx="18.5" cy="17.5" r="3.5"/>
    <path d="M15 6h2.5l1 3"/>
    <path d="M8 9h4l3 8H9.5l3.5-8"/>
    <path d="m5.5 17.5 3.5-8"/>
    <path d="M12 9l-2-3H7"/>
    <circle cx="16" cy="3.5" r="1.5"/>
    <path d="M15.5 5l-2.5 4"/>
    <path d="M13 9l3-1.5"/>
  </>
)

// ─── REGISTRY ─────────────────────────────────────────────────────────────────

export const ICON_REGISTRY = {

  // UI
  'close':        { el: _close,       category: 'ui', lucide: 'X' },
  'check':        { el: _check,       category: 'ui', lucide: 'Check' },
  'plus':         { el: _plus,        category: 'ui', lucide: 'Plus' },
  'minus':        { el: _minus,       category: 'ui', lucide: 'Minus' },
  'arrow-right':  { el: _arrowRight,  category: 'ui', lucide: 'ArrowRight' },
  'arrow-left':   { el: _arrowLeft,   category: 'ui', lucide: 'ArrowLeft' },
  'arrow-up':     { el: _arrowUp,     category: 'ui', lucide: 'ArrowUp' },
  'arrow-down':   { el: _arrowDown,   category: 'ui', lucide: 'ArrowDown' },
  'compass':      { el: _compass,     category: 'ui', lucide: 'Compass' },
  'trending-up':  { el: _trendingUp,  category: 'ui', lucide: 'TrendingUp' },
  'map-pin':      { el: _mapPin,      category: 'ui', lucide: 'MapPin' },
  'info':         { el: _info,        category: 'ui', lucide: 'Info' },
  'warning':      { el: _warning,     category: 'ui', lucide: 'TriangleAlert' },
  'settings':     { el: _settings,    category: 'ui', lucide: 'Settings' },

  // Stats — canonical prefixed keys (StatBar / LeftPanel)
  'stat-energy':    { el: _zap,      category: 'stats', lucide: 'Zap' },
  'stat-hydration': { el: _droplet,  category: 'stats', lucide: 'Droplet' },
  'stat-nutrition': { el: _apple,    category: 'stats', lucide: 'Apple' },
  'stat-bike':      { el: _bike,     category: 'stats', lucide: 'Bike' },
  'stat-fatigue':   { el: _fatigue,  category: 'stats', custom: true },
  'stat-morale':    { el: _morale,   category: 'stats', custom: true },

  // Stats — legacy / generic aliases
  'energy':         { el: _zap,      category: 'stats', lucide: 'Zap' },
  'hydration':      { el: _droplet,  category: 'stats', lucide: 'Droplet' },
  'nutrition':      { el: _apple,    category: 'stats', lucide: 'Apple' },
  'morale':         { el: _morale,   category: 'stats', custom: true },
  'bike-condition': { el: _bike,     category: 'stats', lucide: 'Bike' },
  'money':          { el: _circlePoundSterling, category: 'stats', lucide: 'CirclePoundSterling' },
  'time':           { el: _clock,    category: 'stats', lucide: 'Clock' },

  // Weather
  'weather-sunny':     { el: _sun,           category: 'weather', lucide: 'Sun' },
  'weather-sunrise':   { el: _sunrise,        category: 'weather', lucide: 'Sunrise' },
  'weather-sunset':    { el: _sunset,         category: 'weather', lucide: 'Sunset' },
  'weather-night':     { el: _moon,           category: 'weather', lucide: 'Moon' },
  'weather-cloud':     { el: _cloud,          category: 'weather', lucide: 'Cloud' },
  'weather-rain':      { el: _cloudRain,      category: 'weather', lucide: 'CloudRain' },
  'weather-fog':       { el: _cloudFog,       category: 'weather', lucide: 'CloudFog' },
  'weather-lightning': { el: _cloudLightning, category: 'weather', lucide: 'CloudLightning' },
  'weather-snow':      { el: _cloudSnow,      category: 'weather', lucide: 'CloudSnow' },
  'weather-wind':      { el: _wind,           category: 'weather', lucide: 'Wind' },

  // Services — svc-* canonical prefix, keyed by service.id (used by ServiceModal)
  'svc-supermarket':  { el: _shoppingBag, category: 'services', lucide: 'ShoppingBag' },
  'svc-workshop':     { el: _wrench,      category: 'services', lucide: 'Wrench' },
  'svc-cafe':         { el: _coffee,      category: 'services', lucide: 'Coffee' },
  'svc-lodging':      { el: _bedDouble,   category: 'services', lucide: 'BedDouble' },
  'svc-pharmacy':     { el: _cross,       category: 'services', lucide: 'Cross' },
  'svc-bakery':       { el: _croissant,   category: 'services', lucide: 'Croissant' },
  'svc-camping':      { el: _tent,        category: 'services', lucide: 'Tent' },
  'svc-shelter':      { el: _home,        category: 'services', lucide: 'Home' },
  'svc-gas-station':  { el: _fuel,        category: 'services', lucide: 'Fuel' },
  'svc-bivouac':      { el: _bivouac,     category: 'services', custom: true },
  'svc-water-point':  { el: _droplets,    category: 'services', lucide: 'Droplets' },
  'svc-outdoor-gear': { el: _backpack,    category: 'services', lucide: 'Backpack' },

  // Pack — game-key names (PackCard)
  'pack-water':        { el: _bidon,        category: 'pack', custom: true },
  'pack-food':         { el: _snack,        category: 'pack', custom: true },
  'pack-gel':          { el: _gel,          category: 'pack', custom: true },
  'pack-electrolytes': { el: _electrolytes, category: 'pack', custom: true },
  'pack-tools':        { el: _wrench,       category: 'pack', lucide: 'Wrench' },
  'pack-tube':         { el: _tube,         category: 'pack', custom: true },
  'pack-medical-kit':  { el: _cross,        category: 'pack', lucide: 'Cross' },
  'pack-quick-rest':   { el: _quickRest,    category: 'pack', custom: true },

  // Service options — opt-* prefix, keyed by option.id with _ → - (ServiceModal)
  'opt-water':            { el: _bidon,          category: 'service-options', custom: true },
  'opt-snack':            { el: _snack,          category: 'service-options', custom: true },
  'opt-prepared-meal':    { el: _preparedMeal,   category: 'service-options', custom: true },
  'opt-supply-pack':      { el: _supplyPack,     category: 'service-options', lucide: 'Package' },
  'opt-energy-gel':       { el: _gel,            category: 'service-options', custom: true },
  'opt-quick-check':      { el: _search,         category: 'service-options', lucide: 'Search' },
  'opt-basic-adjustment': { el: _wrench,         category: 'service-options', lucide: 'Wrench' },
  'opt-full-repair':      { el: _settings,       category: 'service-options', lucide: 'Settings' },
  'opt-chain-lube':       { el: _chainLube,      category: 'service-options', custom: true },
  'opt-tire-replacement': { el: _tireReplacement,category: 'service-options', custom: true },
  'opt-quick-coffee':     { el: _coffee,         category: 'service-options', lucide: 'Coffee' },
  'opt-breakfast':        { el: _utensils,       category: 'service-options', lucide: 'Utensils' },
  'opt-hot-meal':         { el: _hotMeal,        category: 'service-options', custom: true },
  'opt-long-break':       { el: _longBreak,      category: 'service-options', custom: true },
  'opt-short-rest':       { el: _shortRest,      category: 'service-options', lucide: 'Pause' },
  'opt-few-hours-sleep':  { el: _moon,           category: 'service-options', lucide: 'Moon' },
  'opt-full-night':       { el: _moon,           category: 'service-options', lucide: 'Moon' },
  'opt-good-room':        { el: _bedDouble,      category: 'service-options', lucide: 'BedDouble' },
  'opt-basic-care':       { el: _bandage,        category: 'service-options', custom: true },
  'opt-pain-relief':      { el: _pill,           category: 'service-options', lucide: 'Pill' },
  'opt-anti-chafing':     { el: _shield,         category: 'service-options', custom: true },
  'opt-electrolytes':     { el: _electrolytes,   category: 'service-options', custom: true },
  'opt-emergency-kit':    { el: _emergencyKit,   category: 'service-options', custom: true },

  // Map — custom
  'map-rider': { el: _rider, category: 'map', custom: true },

  // Route costs
  'cost-money':     { el: _circlePoundSterling,   category: 'route-costs', lucide: 'CirclePoundSterling' },
  'cost-time':      { el: _clock,      category: 'route-costs', lucide: 'Clock' },
  'cost-distance':  { el: _trendingUp, category: 'route-costs', lucide: 'TrendingUp' },
  'cost-elevation': { el: _trendingUp, category: 'route-costs', lucide: 'TrendingUp' },
  'cost-energy':    { el: _zap,        category: 'route-costs', lucide: 'Zap' },
  'cost-hydration': { el: _droplet,    category: 'route-costs', lucide: 'Droplet' },
  'cost-nutrition': { el: _apple,      category: 'route-costs', lucide: 'Apple' },
  'cost-bike-wear': { el: _bike,       category: 'route-costs', lucide: 'Bike' },
  'cost-surface':   { el: _surface,    category: 'route-costs', custom: true },

  // UI — extra aliases
  'coins': { el: _circlePoundSterling, category: 'ui', lucide: 'CirclePoundSterling' },

  // Weather — heat alias
  'weather-heat': { el: _sun, category: 'weather', lucide: 'Sun' },

  // Events
  'evt-rough-road':    { el: _roughRoad, category: 'events', custom: true },
  'evt-heat-wave':     { el: _sun,       category: 'events', lucide: 'Sun' },
  'evt-lost-time':     { el: _clock,     category: 'events', lucide: 'Clock' },
  'evt-helpful-local': { el: _user,      category: 'events', custom: true },
  'evt-found-water':   { el: _droplet,   category: 'events', lucide: 'Droplet' },
  'evt-found-food':    { el: _apple,     category: 'events', lucide: 'Apple' },
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

export function getIcon(name) {
  return ICON_REGISTRY[name] ?? null
}

export function getIconEl(name) {
  return ICON_REGISTRY[name]?.el ?? null
}

export function hasIcon(name) {
  return Object.prototype.hasOwnProperty.call(ICON_REGISTRY, name)
}

export function getIconsByCategory(category) {
  return Object.entries(ICON_REGISTRY)
    .filter(([, entry]) => entry.category === category)
    .map(([name]) => name)
}
