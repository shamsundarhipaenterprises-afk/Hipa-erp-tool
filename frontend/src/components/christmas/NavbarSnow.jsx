import { CHRISTMAS_THEME_ENABLED } from './christmasConfig'

const BULBS = [
  'gold', 'ice', 'green', 'warm', 'gold', 'ice',
  'green', 'warm', 'gold', 'ice', 'green', 'warm',
  'gold', 'ice', 'green', 'warm', 'gold', 'ice',
]

/**
 * Decorative snow ridge, hanging icicles, and warm festive lights for the top navbar.
 * Uses pointer-events: none so all existing navbar controls remain 100% interactive.
 */
export default function NavbarSnow() {
  if (!CHRISTMAS_THEME_ENABLED) return null

  return (
    <div className="xmas-navbar" aria-hidden="true">
      <div className="xmas-navbar__lights">
        {BULBS.map((tone, i) => (
          <span key={i} className={`xmas-bulb xmas-bulb--${tone}`} />
        ))}
      </div>
      <div className="xmas-navbar__snow" />
      <div className="xmas-navbar__icicles" />
    </div>
  )
}
