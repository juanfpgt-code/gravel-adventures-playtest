# Icon System — Gravel Adventures

## Architecture

Three distinct layers, each with a clear mandate:

```
┌─────────────────────────────────────────────────────────┐
│  Layer 1 — GameIcon + Registry (src/icons/)             │
│  All discrete icons: UI, stats, weather, services,      │
│  pack items, service options, route costs, events       │
├─────────────────────────────────────────────────────────┤
│  Layer 2 — Procedural SVG (inline in components)        │
│  Route map: nodes, edges, progress lines, overlays      │
│  Weather effects: rain/fog/wind CSS-animated layers     │
├─────────────────────────────────────────────────────────┤
│  Layer 3 — Raster assets (assets/)                      │
│  Service atmosphere photos (JPG)                        │
│  Cursor sprites (PNG)                                   │
└─────────────────────────────────────────────────────────┘
```

**Rule:** Never mix layers. Don't put procedural map geometry in the registry. Don't put raster icons where SVG should go.

---

## Layer 1 — GameIcon

### Component API

```jsx
import { GameIcon } from './src/icons/index.js'

<GameIcon name="stat-energy" />          // default 24px (md)
<GameIcon name="weather-rain" px={16} /> // explicit pixel override
<GameIcon name="cost-time" size="lg" />  // size token
```

**Props:**
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `name` | string | — | Registry key (required) |
| `px` | number | — | Pixel size; overrides `size` |
| `size` | `'xs'`\|`'md'`\|`'lg'`\|`'xl'` | `'md'` | Size token |
| `strokeWidth` | number | 1.5 | SVG stroke width |

**Size tokens** (defined in `src/icons/sizes.js`):
| Token | px |
|-------|----|
| `xs` | 16 |
| `md` | 24 |
| `lg` | 32 |
| `xl` | 48 |

### currentColor

All icons use `stroke="currentColor"` (or `fill="currentColor"` where appropriate). Set color on the wrapper element — never hardcode hex inside the icon:

```jsx
// Correct
<span style={{ color: 'var(--amber)' }}>
  <GameIcon name="stat-energy" px={20} />
</span>

// Wrong
<GameIcon name="stat-energy" px={20} style={{ color: '#d4803a' }} />
```

---

## Registry — `src/icons/registry.jsx`

### Key naming convention

| Prefix | Scope | Example |
|--------|-------|---------|
| `stat-` | Stat bars (LeftPanel) | `stat-energy`, `stat-hydration` |
| `weather-` | Weather display | `weather-rain`, `weather-sunny` |
| `svc-` | Service headers | `svc-supermarket`, `svc-workshop` |
| `opt-` | Service options | `opt-water`, `opt-full-repair` |
| `pack-` | Pack inventory | `pack-water`, `pack-tube` |
| `cost-` | Route cost display | `cost-energy`, `cost-elevation` |
| `evt-` | Game events | `evt-rough-road`, `evt-found-water` |
| `map-` | Map elements | `map-rider` |
| *(bare)* | UI primitives | `close`, `check`, `warning`, `coins` |

**Dynamic lookups** — ServiceModal builds keys at runtime:
```js
// Service icon: svc-${service.id.replace(/_/g, '-')}
// Option icon:  opt-${option.id.replace(/_/g, '-')}
```

### Entry format

```js
'key': {
  el: _svgConstant,       // JSX fragment of <path> / <circle> elements
  category: 'ui',         // for filtering/tooling
  lucide: 'IconName',     // Lucide source (if derived); omit if fully custom
  custom: true,           // gameplay icon with no Lucide equivalent
}
```

---

## SVG conventions

All icons follow Lucide standards:
- **viewBox:** `0 0 24 24`
- **strokeWidth:** `1.5` (default; override via prop)
- **strokeLinecap:** `round`
- **strokeLinejoin:** `round`
- **fill:** `none` (stroked icons) or `currentColor` (filled icons)

### Deriving a custom icon from Lucide

1. Find the nearest Lucide icon at [lucide.dev](https://lucide.dev)
2. Copy its `<path>` / `<circle>` elements (24×24 viewBox)
3. Modify paths for gameplay meaning (add/remove elements, adjust geometry)
4. Store as a JSX constant in the SVG constants section of `registry.jsx`
5. Add a registry entry with `custom: true`; note the Lucide source in a comment

Example — bivouac derived from Tent:
```js
const _bivouac = (
  <>
    <path d="M2 20h20"/>
    <path d="M12 5 3 20"/>
    <path d="M12 5l9 15"/>
    <path d="M7 20l5-8 5 8"/>   // inner A-frame — custom addition
  </>
)
'svc-bivouac': { el: _bivouac, category: 'services', custom: true }
```

### When to use Lucide pure vs custom derived

| Use Lucide pure | Create custom derived |
|-----------------|----------------------|
| Generic UI (close, check, arrows) | Gameplay concepts with no exact Lucide match |
| Standard semantic icons (warning, info) | Equipment/food items (bidon, gel, snack) |
| Well-known universal metaphors | Cycling-specific (tube, chain-lube, tire) |
| One-off utility actions | Stats that need distinctive silhouettes |

---

## Layer 2 — Procedural SVG

Components that render SVG directly (not via GameIcon):

| Component | What it renders | Why not GameIcon |
|-----------|-----------------|-----------------|
| `DepartPhase.jsx` — MapStage | Route nodes, edges, progress arcs | Geometry computed at runtime from coordinates |
| `DepartPhase.jsx` — weather overlays | Rain/fog/wind CSS layers | Animated CSS, not icon graphics |
| `App.jsx` — wave pattern | Background decoration | Pure decoration, no semantic meaning |

**Rule:** If the SVG geometry is computed from data (node positions, route segments), it belongs in the component. If it's a fixed decorative shape with semantic meaning, it belongs in the registry.

---

## Layer 3 — Raster assets (`assets/`)

| Path | Contents | Used by |
|------|----------|---------|
| `assets/images/services-v2/*.jpg` | Service atmosphere photos | ServiceRow.jsx |
| `assets/cursors/*.png` | Custom cursor sprites | layout.css |

Pack icon PNGs in `assets/icons/pack/` are **legacy** — the pack system now uses SVG registry icons via PackCard.jsx + GameIcon. The PNG files are retained for reference but not imported.

---

## Adding a new icon

1. **Choose the layer** — Is it a discrete UI/gameplay icon? → registry. Is it computed geometry? → component SVG.
2. **Pick the prefix** — Match the key naming table above.
3. **Define the SVG constant** — 24×24 viewBox, strokeWidth 1.5, currentColor.
4. **Add the registry entry** — Include `lucide` or `custom: true`.
5. **Use GameIcon** — `<GameIcon name="your-key" px={N} />` with color set by parent.

---

## What NOT to do

- Don't hardcode `<svg>` icon elements inside component files — add to registry instead
- Don't use emoji characters as UI icons — replace with GameIcon
- Don't set pixel colors (`#hex`) inside icon SVG paths — use `currentColor`
- Don't import from `src/icons/registry.jsx` directly — use `src/icons/index.js`
- Don't create duplicate keys — check registry before adding
