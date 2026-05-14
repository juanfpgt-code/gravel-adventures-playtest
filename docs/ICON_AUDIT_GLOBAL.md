# ICON AUDIT GLOBAL — Gravel Adventures

> Objetivo: unificar todo el sistema visual alrededor de Lucide.
> Regla: Lucide puro para UI/utilitarios · SVG custom derivado de Lucide para gameplay/identidad · Procedural para mapa y overlays.
> **No tocar nada aún. Solo documentar.**

---

## Estado actual del ecosistema

| Origen | Cantidad | Archivos principales |
|--------|----------|----------------------|
| SVG custom inline — LucideIcon.jsx | 18 iconos | `src/components/LucideIcon.jsx` |
| SVG custom inline — ServiceModal Ico | 13 iconos | `src/modals/ServiceModal.jsx` |
| SVG custom inline — DepartPhase Icon | 8 iconos | `src/screens/DepartPhase.jsx` |
| Emojis Unicode | 7 usos | `GameMap.jsx`, `engine.js`, `RoutePreviewPanel.jsx`, `PreparePhase.jsx` |
| PNG pack items | 6 imágenes | `assets/icons/pack/` |
| JPG service images | 10 imágenes | `assets/images/services-v2/` |
| PNG cursores | 6 imágenes | `assets/cursors/` |
| **lucide-react (npm)** | **0 — no instalado** | — |

**Conclusión crítica:** el codebase no usa `lucide-react` en absoluto. Todo es SVG hand-crafted o emoji. Hay **tres sistemas SVG paralelos** sin relación entre sí.

---

## Sistema 1 — LucideIcon.jsx

`src/components/LucideIcon.jsx` — SVG inline con nombre como key. Usado por Banner, StatBar, LeftPanel.

| Nombre interno | Representa | Equivalente Lucide | Decisión |
|----------------|------------|--------------------|----------|
| `sunrise` | Amanecer / fase matinal | `Sunrise` | ✅ Lucide puro |
| `sun` | Mediodía / sol | `Sun` | ✅ Lucide puro |
| `sunset` | Tarde / atardecer | `Sunset` | ✅ Lucide puro |
| `moon` | Noche | `Moon` | ✅ Lucide puro |
| `zap` | Energía | `Zap` | ✅ Lucide puro |
| `droplet` | Hidratación | `Droplet` | ✅ Lucide puro |
| `apple` | Nutrición | `Apple` | ✅ Lucide puro |
| `bike` | Condición de bici | `Bike` | ✅ Lucide puro |
| `cloud-rain` | Lluvia | `CloudRain` | ✅ Lucide puro |
| `cloud-fog` | Niebla | `CloudFog` | ✅ Lucide puro |
| `cloud-lightning` | Tormenta | `CloudLightning` | ✅ Lucide puro |
| `cloud-snow` | Nieve | `CloudSnow` | ✅ Lucide puro |
| `cloud` | Nublado genérico | `Cloud` | ✅ Lucide puro |
| `coins` | Dinero / budget | `Coins` | ✅ Lucide puro |
| `arrowRight` | Flecha derecha (UI) | `ArrowRight` | ✅ Lucide puro |
| *(5 más definidos sin uso aparente)* | — | — | 🗑 Eliminar |

**Veredicto sistema 1:** todos los iconos activos tienen equivalente Lucide exacto. Migrar `LucideIcon.jsx` para que simplemente exponga iconos de `lucide-react` con el mismo API de nombre→componente.

---

## Sistema 2 — ServiceModal `Ico` object

`src/modals/ServiceModal.jsx` líneas 10-24. Iconos de gameplay para el carrito y modales de servicio.

| Nombre `Ico` | Representa | Equivalente Lucide | Derivable de Lucide | Decisión |
|--------------|------------|--------------------|---------------------|----------|
| `minus` | Decrementar stepper | `Minus` | — | ✅ Lucide puro |
| `plus` | Incrementar stepper | `Plus` | — | ✅ Lucide puro |
| `check` | Confirmar acción | `Check` | — | ✅ Lucide puro |
| `close` | Cerrar modal | `X` | — | ✅ Lucide puro |
| `wrench` | Taller / herramientas | `Wrench` | — | ✅ Lucide puro |
| `flame` | Café / calor / energía | `Flame` | — | ✅ Lucide puro |
| `coin` | Moneda / coste | `CircleDollarSign` o `Coins` | — | ✅ Lucide puro |
| `bivouac` | Tienda / alojamiento / camping | `Tent` | — | ✅ Lucide puro |
| `bidon` | Bidón de agua (700 ml, forma específica) | Sin match exacto — más cercano: `Cylinder` | Sí — forma derivada de la geometría de `Cylinder`/`FlaskConical` | 🎨 SVG custom derivado |
| `bar` | Barrita energética (barra enrollada oblonga) | Sin match exacto — más cercano: `Candy` | Sí — rectángulo oblicuo con segmentos | 🎨 SVG custom derivado |
| `gel` | Gel energético (tubo alargado con tapón) | Sin match exacto — más cercano: `Pipette` | Sí — tubo vertical con cap, derivado de `Pipette` | 🎨 SVG custom derivado |
| `salt` | Electrolitos (bote cilíndrico con puntos) | Sin match exacto — más cercano: `Package` + detalles | Sí — bote con apertura tipo `FlaskRound` + puntos | 🎨 SVG custom derivado |
| `tube` | Cámara de bici (toroide con vástago) | Sin match exacto — más cercano: `Circle` concéntrico | Sí — dos círculos concéntricos + stem como en Lucide `Disc` | 🎨 SVG custom derivado |

**Veredicto sistema 2:** 7 son Lucide puro. 5 son gameplay/identidad de juego sin equivalente — mantener como custom SVG pero derivándolos de la geometría y trazo de Lucide (strokeWidth 1.5, linecap round, etc.).

---

## Sistema 3 — DepartPhase `Icon` function

`src/screens/DepartPhase.jsx` — componente interno con `type` prop. Usado en route briefing, weather strip, condition cells.

| Tipo `Icon` | Representa | Equivalente Lucide | Decisión |
|-------------|------------|--------------------|----------|
| `close` | Cerrar briefing | `X` | ✅ Lucide puro |
| `arrow` | Botón "Start ride" | `ArrowRight` | ✅ Lucide puro |
| `compass` | Dirección / rumbo | `Compass` | ✅ Lucide puro |
| `rain` | Lluvia en ruta | `CloudRain` | ✅ Lucide puro (ya existe en sistema 1) |
| `fog` | Niebla en ruta | `CloudFog` | ✅ Lucide puro (ya existe en sistema 1) |
| `wind` | Viento en ruta | `Wind` | ✅ Lucide puro |
| `surface` | Tipo de superficie | `Road` o `Waves` (rough) | ✅ Lucide puro (`Waves` para gravel, `Minus` para paved) |
| `elev` | Perfil de elevación | `TrendingUp` o `Mountain` | ✅ Lucide puro |

**Veredicto sistema 3:** todos tienen equivalente Lucide. Este sistema se puede eliminar por completo y sustituir con Lucide directo.

---

## Emojis — inventario completo

| Emoji | Archivo | Línea aprox. | Contexto | Equivalente Lucide | Decisión |
|-------|---------|--------------|----------|--------------------|----------|
| 🚴 | `GameMap.jsx` | ~170 | Marcador del rider en el mapa SVG | `Bike` / custom SVG rider | 🎨 Custom SVG rider (el emoji no escala bien en SVG) |
| ✓ | `App.jsx` | varios | Texto de feedback ("✓ Bought...") | `Check` o mantener como texto | 📝 Mantener como texto Unicode en strings |
| 🛏 | `engine.js` | ~36 | String de capacidades del servicio (no renderizado) | — | 📝 Mantener en string interno (no visible) |
| 🛒 | `engine.js` | ~36 | String de capacidades del servicio (no renderizado) | — | 📝 Mantener en string interno (no visible) |
| 🔧 | `engine.js` | ~36 | String de capacidades del servicio (no renderizado) | — | 📝 Mantener en string interno (no visible) |
| 💧 | `RoutePreviewPanel.jsx` | ~56, ~88 | Display inline de coste de hidratación | `Droplet` | ✅ Sustituir por Lucide `Droplet` |
| 🏕 | `PreparePhase.jsx` | ~36 | EmptyState "No services here" | `Tent` | ✅ Sustituir por Lucide `Tent` |

---

## Assets de imagen — inventario

### Pack items (`assets/icons/pack/`)
Iconos PNG usados en `PackCard.jsx` vía `PACK_ITEM_IMAGES` en `constants.js`.

| Archivo | Item ID | Decisión |
|---------|---------|----------|
| `water.png` | water | 🔍 Evaluar — si la calidad visual lo justifica, mantener. Alternativa: bidon SVG custom |
| `food.png` | food | 🔍 Evaluar |
| `gel.png` | gel | 🔍 Evaluar |
| `electrolytes.png` | electrolytes | 🔍 Evaluar |
| `tools.png` | tools | 🔍 Evaluar |
| `quick-rest.png` | quick_rest | 🔍 Evaluar |

> Nota: los SVG custom del sistema 2 (bidon, bar, gel, salt, wrench) cubren los mismos conceptos. Una futura auditoría visual debe decidir si coexisten o si los SVG reemplazan los PNG.

### Service images (`assets/images/services-v2/`)
JPG atmosféricos. No son iconos — son imágenes de ambiente. **No aplica la regla de Lucide.**

| Archivo | Servicio(s) |
|---------|-------------|
| `lodging.jpg` | lodging, hotel |
| `workshop.jpg` | workshop, bike_repair |
| `supermarket.jpg` | supermarket, supplies, market |
| `cafe.jpg` | cafe, cycling_cafe |
| `bakery.jpg` | bakery, coffee_stop |
| `campsite.jpg` | camping, campsite |
| `bivouac.jpg` | shelter, bivouac |
| `pharmacy.jpg` | pharmacy, medical |
| `outdoor-gear.jpg` | outdoor, outdoor_gear |
| `gas-station.jpg` | gas_station, convenience |

**Decisión:** mantener todos. Son imágenes narrativas, no iconos.

### Cursores (`assets/cursors/`)
6 PNG. Sistema de cursor custom vía `cursor.css` + `cursor.js`. **Fuera del scope de Lucide.** Mantener.

---

## Mapa de iconos de servicio — current vs. target

El `ICON_MAP` en `ServiceModal.jsx` traduce `service.iconName` (del JSON) al key del objeto `Ico`. Estado actual y destino:

| `iconName` en JSON | Servicio | `Ico` actual | Target Lucide |
|--------------------|----------|--------------|---------------|
| `shopping-bag` | supermarket | `bidon` (custom) | `ShoppingBag` (header) + `bidon` custom (items) |
| `wrench` | workshop | `wrench` (custom) | `Wrench` (Lucide puro) |
| `bed` | lodging | `bivouac` (custom tent) | `BedDouble` (Lucide puro) |
| `coffee` | cafe | `flame` (custom flame) | `Coffee` (Lucide puro) |
| `cross` | pharmacy | `salt` (custom jar) | `Cross` o `Plus` (Lucide puro) |
| `fuel` | gas_station | `bidon` (custom) | `Fuel` (Lucide puro) |
| `croissant` | bakery | `bar` (custom) | `Croissant` (Lucide puro) |
| `tent` | camping | `bivouac` (custom) | `Tent` (Lucide puro) |
| `house` | shelter | `bivouac` (custom) | `Home` (Lucide puro) |

---

## Resumen ejecutivo — decisiones por icono

### ✅ Lucide puro (sin cambio de concepto, solo cambio de source)
Reemplazar SVG inline por el equivalente `lucide-react`:

`Sunrise` · `Sun` · `Sunset` · `Moon` · `Zap` · `Droplet` · `Apple` · `Bike` · `CloudRain` · `CloudFog` · `CloudLightning` · `CloudSnow` · `Cloud` · `Coins` · `ArrowRight` · `Wrench` · `Flame` · `CircleDollarSign` · `Tent` · `Minus` · `Plus` · `Check` · `X` · `Wind` · `Compass` · `Road` · `TrendingUp` · `ShoppingBag` · `BedDouble` · `Coffee` · `Cross` · `Fuel` · `Croissant` · `Home`

### 🎨 SVG custom derivado de Lucide
Mantener como SVG inline pero con geometría y trazo coherente con Lucide (strokeWidth 1.5, round caps, 24px viewBox):

| Nombre | Descripción | Razón para no usar Lucide |
|--------|-------------|--------------------------|
| `bidon` | Bidón de agua (700 ml ciclismo) | No existe en Lucide; geometría muy específica |
| `bar` | Barrita energética enrollada | No existe; forma oblonga con segmentos distintiva |
| `gel` | Tubo de gel energético | No existe; diferente de Pipette/Syringe |
| `salt` / `electrolytes` | Bote de sales/electrolitos | No existe; distinguible de Package/Flask |
| `tube` | Cámara de bicicleta (toroide) | No existe; círculo concéntrico con vástago específico |
| `rider` | Silueta de ciclista en mapa | `Bike` no tiene rider; necesita figura humana encima |
| `chainring` | Plato de bicicleta (corona dentada) | No existe en Lucide; muy específico ciclismo |
| `horizon` | Horizonte / moral | `Mountain` es lo más cercano pero diferente concepto |

### 🗺 Procedural — mantener como está
Overlays de mapa (rain texture, fog-war, wind flow) — son efectos visuales SVG/CSS, no iconos.

### 🗑 Eliminar
- Iconos definidos en `LucideIcon.jsx` sin uso activo
- `Icon` function de `DepartPhase.jsx` — reemplazar inline con Lucide

---

## Duplicidades detectadas

| Concepto | Sistema 1 | Sistema 2 | Sistema 3 | Emoji |
|----------|-----------|-----------|-----------|-------|
| Lluvia/Weather | `cloud-rain` (LucideIcon) | — | `rain` (DepartPhase) | — |
| Niebla | `cloud-fog` (LucideIcon) | — | `fog` (DepartPhase) | — |
| Herramienta | — | `wrench` (Ico) | — | 🔧 (engine.js) |
| Camping/Tienda | — | `bivouac` (Ico) | — | 🏕 (PreparePhase) |
| Hidratación | `droplet` (LucideIcon/StatBar) | — | — | 💧 (RoutePreviewPanel) |
| Cerrar | — | `close` (Ico) | `close` (DepartPhase) | — |

**Conclusión:** hay iconos duplicados entre los tres sistemas. La unificación en Lucide elimina las duplicidades automáticamente al tener una única fuente.

---

## Próximos pasos (no implementar aún)

1. `npm install lucide-react`
2. Reescribir `LucideIcon.jsx` como thin wrapper de `lucide-react` con el mismo API de nombre→componente
3. Eliminar `Icon` function en `DepartPhase.jsx` → sustituir con Lucide inline
4. Migrar `Ico` de `ServiceModal.jsx`: 7 iconos → Lucide puro, 5 → SVG custom normalizado
5. Sustituir emoji 💧 en `RoutePreviewPanel.jsx` con Lucide `Droplet`
6. Sustituir emoji 🏕 en `PreparePhase.jsx` con Lucide `Tent`
7. Normalizar los 5 SVG custom de gameplay al trazo de Lucide (viewBox 24, strokeWidth 1.5, round caps/joins)
8. Actualizar `ICON_MAP` en ServiceModal para usar los iconos Lucide correctos en el header del modal
