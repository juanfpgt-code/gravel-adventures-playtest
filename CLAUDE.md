# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # start Vite dev server (http://localhost:5173)
npm run build        # production build → dist/
npm run preview      # serve production build (http://localhost:4173)
npm run validate:data  # validate JSON data files via scripts/validateData.js
```

## Architecture

**Stack:** React 18 + Vite, no router, single-page app. All state lives in `App.jsx` via `useState`.

**Game loop:** `App.jsx` owns `gs` (game state), which is persisted to `localStorage` under key `ga_slice_v2`. Helper functions (`src/helpers.js`) and engine checks (`src/engineApi.js`) are pure — they receive state and return new state. `App.jsx` calls `setGs` with the result.

**Engine pattern:** `src/engine.js` runs `initEngine()` which exposes game data on `window.*`. `src/engineApi.js` provides React-safe wrappers that call those globals. Never import `engine.js` directly from components — always go through `engineApi.js`.

**Data sources (two layers, must stay in sync):**
- `data/routes.json` — game graph: nodes, routes (edges with km/time/cost), services
- `data/world/` — richer world metadata: `locations.json`, `schedules.json`, `serviceOptions.json`, `services.json`, `stageDistribution.json`
- `data/runtimeData.js` — a compiled JS export that mirrors both layers. **Must be kept in sync manually**: whenever `routes.json`, `locations.json`, `schedules.json`, `serviceOptions.json`, `services.json`, or `stageDistribution.json` change, update `runtimeData.js` to match. It is not auto-generated; there is no build step for it.
- `data/events.json`, `data/services.json` — event rolls and legacy service definitions

**ID vs label separation:** Internal node IDs (e.g. `"lieja"`, `"charleville"`) are stable keys used throughout JS/JSON. Display names (`"label"` in routes.json, `"name"` in locations.json) are what the player sees. Never change IDs; only change display labels.

**Phase system:** The game has two active phases (`"prepare"` and `"depart"`) plus terminal states (`"won"`, `"retired"`, `"lost"`). `activePhase` in `App.jsx` controls which panel is shown. `PreparePhase` (hub actions, pack management) and `DepartPhase` (map, route selection, travel) are the two main screens.

**Map rendering (`DepartPhase.jsx`):** SVG overlay on a CSS raster background. Nodes are positioned by normalised `x/y` coords in `routes.json`, scaled to the container via a `useResizeObserver`. Weather overlays (rain, fog, wind) render as CSS-animated layers above the SVG via z-index stacking in `layout.css`.

**Styling:** Single stylesheet at `styles/layout.css` — no CSS modules, no Tailwind. CSS custom properties (`--stat-*`, `--orange`, `--green`, etc.) defined on `:root`.

**State helpers flow:** user action → `App.jsx` handler → `hubAdvance` / `advanceClockMins` / `hubApplyActionEffects` (from `helpers.js`) → `checkGameOver` (from `engineApi.js`) → `setGs`.
