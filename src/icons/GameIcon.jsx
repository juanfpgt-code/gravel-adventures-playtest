import { ICON_REGISTRY } from './registry.jsx'
import { ICON_SIZES } from './sizes.js'

// GameIcon — renders any icon from ICON_REGISTRY as an inline SVG.
//
// Props:
//   name       — registry key (e.g. 'pack-bidon', 'weather-rain')
//   size       — 'xs' | 'md' | 'lg' | 'xl'  (default: 'md' = 24px)
//   px         — override pixel size directly, ignores `size`
//   strokeWidth — override stroke width (default: 1.5)
//   className  — forwarded to <svg>
//   style      — forwarded to <svg>
//   aria-label — if provided, icon is labelled; otherwise aria-hidden

export function GameIcon({
  name,
  size = 'md',
  px: pxOverride,
  strokeWidth = 1.5,
  className,
  style,
  'aria-label': ariaLabel,
}) {
  const entry = ICON_REGISTRY[name]

  // Safe fallback: render an invisible placeholder at the correct size
  // so layout doesn't break when an icon key is missing.
  if (!entry) {
    const px = pxOverride ?? ICON_SIZES[size] ?? ICON_SIZES.md
    return (
      <svg
        viewBox="0 0 24 24"
        width={px}
        height={px}
        fill="none"
        aria-hidden="true"
        className={className}
        style={style}
      />
    )
  }

  const px = pxOverride ?? ICON_SIZES[size] ?? ICON_SIZES.md

  return (
    <svg
      viewBox="0 0 24 24"
      width={px}
      height={px}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={!ariaLabel || undefined}
      aria-label={ariaLabel}
      className={className}
      style={style}
    >
      {entry.el}
    </svg>
  )
}
