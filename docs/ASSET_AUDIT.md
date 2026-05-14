# Asset Audit

Generated: 2026-05-14  
Scope: `assets/` directory (excludes `node_modules/`, `dist/`)

---

## Methodology

- **Direct imports**: `new URL('../assets/...', import.meta.url).href` in JS/JSX source
- **CSS references**: `url(...)` in `styles/` and `src/cursor.css`
- **HTML references**: `<link>`, `<src>` in `index.html`
- **Inline SVG icons**: icons in `src/icons/registry.jsx` are inline SVG paths — the corresponding PNG/SVG files in `assets/icons/` are legacy raster originals and are NOT imported by the current codebase

---

## assets/cursors/

| File | Status | Where referenced |
|---|---|---|
| cursor-active.png | **keep** | `src/cursor.js`, `src/cursor.css` |
| cursor-default.png | **keep** | `src/cursor.js`, `src/cursor.css` |
| cursor-hover.png | **keep** | `src/cursor.js`, `src/cursor.css` |
| cursor-disabled.png | **keep** | `src/cursor.css` |
| cursor-drag.png | **keep** | `src/cursor.css` |
| cursor-loading.png | **keep** | `src/cursor.css` |

---

## assets/fonts/

| File | Status | Notes |
|---|---|---|
| `.gitkeep` | keep | Directory intentionally empty; fonts loaded via Google Fonts CDN in `index.html` |

---

## assets/sfx/

| File | Status | Where referenced |
|---|---|---|
| ui-click.mp3 | **keep** | `src/sounds.js` |
| ui-hover.mp3 | **keep** | `src/sounds.js` |

---

## assets/icons/pack/

Pack item images are imported via `new URL(...)` in `src/constants.js`.  
Icons for the same items also exist as inline SVG in `src/icons/registry.jsx` — those do NOT use these files.

| File | Status | Where referenced |
|---|---|---|
| dry_fruits.png | **keep** | `src/constants.js` (pack item image) |
| electrolytes.png | **keep** | `src/constants.js` (pack item image) |
| first-aid.png | **keep** | `src/constants.js` (pack item image) |
| food.png | **keep** | `src/constants.js` (pack item image) |
| gel.png | **keep** | `src/constants.js` (pack item image) |
| hex_keys.png | **keep** | `src/constants.js` (mapped to `tools` key) |
| pack.png | **keep** | `src/constants.js` (mapped to `supply_pack` key) |
| prepared_meal.png | **keep** | `src/constants.js` (pack item image) |
| quick-rest.png | **review later** | No import found; `pack-quick-rest` icon is inline SVG |
| snack.png | **keep** | `src/constants.js` (pack item image) |
| water.png | **keep** | `src/constants.js` (pack item image) |
| bidon.svg | **review later** | No import found; water uses `water.png`; icon is inline SVG |
| electrolytes.svg | **review later** | No import found; `electrolytes.png` is the active import |
| gel.svg | **review later** | No import found; `gel.png` is the active import |
| multitools.png | **review later** | No import found |
| snack.svg | **review later** | No import found; `snack.png` is the active import |
| tools.png | **review later** | No import found; `hex_keys.png` is the active import for the `tools` key |
| tube.svg | **review later** | No import found; `pack-tube` icon is inline SVG |

---

## assets/icons/map/

| File | Status | Notes |
|---|---|---|
| rider.svg | **review later** | No import found; `map-rider` icon is inline SVG in `src/icons/registry.jsx` |

---

## assets/icons/ (empty placeholder dirs)

These directories contain only `.gitkeep` and no assets. They were created for future use.

| Dir | Status |
|---|---|
| events/ | keep placeholder |
| route-costs/ | keep placeholder |
| service-options/ | keep placeholder |
| services/ | keep placeholder |
| stats/ | keep placeholder |
| ui/ | keep placeholder |
| weather/ | keep placeholder |

---

## assets/images/services-v2/

Service background images imported via `new URL(...)` in `src/constants.js`.

| File | Status | Where referenced |
|---|---|---|
| bakery.jpg | **keep** | `src/constants.js` (`bakery`, `coffee_stop`) |
| bivouac_2.png | **keep** | `src/constants.js` (`bivouac`, `shelter`) |
| breakfast.png | **keep** | `src/constants.js` (`breakfast`) |
| cafe.jpg | **keep** | `src/constants.js` (`cafe`, `cycling_cafe`) |
| campsite.jpg | **keep** | `src/constants.js` (`camping`, `campsite`) |
| coffee.png | **keep** | `src/constants.js` (`quick_coffee`) |
| gas-station.jpg | **keep** | `src/constants.js` (`convenience`, `gas_station`) |
| hot_meal.png | **keep** | `src/constants.js` (`hot_meal`) |
| lodging.jpg | **keep** | `src/constants.js` (`hotel`, `lodging`) |
| long_break.png | **keep** | `src/constants.js` (`long_break`) |
| outdoor-gear.jpg | **keep** | `src/constants.js` (`outdoor`, `outdoor_gear`, `outdoor_gear_shop`, `fallback`) |
| pharmacy_2.png | **keep** | `src/constants.js` (`medical`, `pharmacy`) |
| supermarket.jpg | **keep** | `src/constants.js` (`market`, `supermarket`, `supplies`) |
| workshop.jpg | **keep** | `src/constants.js` (`bike_repair`, `workshop`) |
| bivouac.jpg | **review later** | Not imported; `bivouac_2.png` is the active file |
| pharmacy.jpg | **review later** | Not imported; `pharmacy_2.png` is the active file |

---

## assets/ (root)

| File | Status | Where referenced |
|---|---|---|
| start-bg.mp4 | **keep** | `src/screens/StartScreen.jsx` (via import) |
| world-map-preview.jpg | **keep** | `styles/layout.css` (`.route-map-raster` background) |

---

## Summary

| Status | Count | Action |
|---|---|---|
| keep | 30 | In active use, do not touch |
| review later | 9 | Not currently imported; verify before removing |

### Files flagged for future review (not imported anywhere)

```
assets/icons/pack/quick-rest.png
assets/icons/pack/bidon.svg
assets/icons/pack/electrolytes.svg
assets/icons/pack/gel.svg
assets/icons/pack/multitools.png
assets/icons/pack/snack.svg
assets/icons/pack/tools.png
assets/icons/pack/tube.svg
assets/icons/map/rider.svg
assets/images/services-v2/bivouac.jpg
assets/images/services-v2/pharmacy.jpg
```

> **Note:** Before removing any "review later" file, confirm it is not referenced by a dynamic string lookup (e.g. a computed path) that would not appear in a static grep.
