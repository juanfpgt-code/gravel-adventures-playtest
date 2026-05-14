import sfxClickSrc from '../assets/sfx/ui-click.mp3'
import sfxHoverSrc from '../assets/sfx/ui-hover.mp3'

const clickAudio = new Audio(sfxClickSrc)
const hoverAudio = new Audio(sfxHoverSrc)
clickAudio.volume = 0.5
hoverAudio.volume = 0.4

let _enabled = false

export function setSoundEnabled(val) { _enabled = val }
export function isSoundEnabled() { return _enabled }

export function playClick() {
  if (!_enabled) return
  clickAudio.currentTime = 0
  clickAudio.play().catch(() => {})
}

export function playHover() {
  if (!_enabled) return
  hoverAudio.currentTime = 0
  hoverAudio.play().catch(() => {})
}
