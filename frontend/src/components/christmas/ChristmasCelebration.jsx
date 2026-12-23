import { useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { CHRISTMAS_THEME_ENABLED } from './christmasConfig'

const BURST_ITEMS = [
  { id: 1, dx: '-110px', dy: '-85px', rot: '-22deg', delay: '0ms', color: '#dc2626', ribbon: '#fbbf24', type: 'gift' },
  { id: 2, dx: '112px', dy: '-80px', rot: '20deg', delay: '40ms', color: '#16a34a', ribbon: '#fef3c7', type: 'gift' },
  { id: 3, dx: '-125px', dy: '25px', rot: '-16deg', delay: '80ms', color: '#0284c7', ribbon: '#f8fafc', type: 'gift' },
  { id: 4, dx: '125px', dy: '30px', rot: '18deg', delay: '60ms', color: '#d97706', ribbon: '#ffffff', type: 'gift' },
  { id: 5, dx: '-65px', dy: '-115px', rot: '-12deg', delay: '30ms', color: '#fbbf24', type: 'star' },
  { id: 6, dx: '68px', dy: '-112px', rot: '15deg', delay: '70ms', color: '#7dd3fc', type: 'star' },
  { id: 7, dx: '-82px', dy: '88px', rot: '-25deg', delay: '90ms', color: '#34d399', type: 'star' },
  { id: 8, dx: '85px', dy: '86px', rot: '24deg', delay: '50ms', color: '#f87171', type: 'star' },
  { id: 9, dx: '0px', dy: '-126px', rot: '0deg', delay: '20ms', color: '#fde047', type: 'star' },
  { id: 10, dx: '-42px', dy: '105px', rot: '-10deg', delay: '100ms', color: '#bae6fd', type: 'star' },
  { id: 11, dx: '45px', dy: '105px', rot: '10deg', delay: '110ms', color: '#fbbf24', type: 'star' },
]

function GiftSvg({ color, ribbon }) {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="5" y="13" width="22" height="15" rx="3" fill={color} />
      <rect x="3" y="9" width="26" height="5" rx="2" fill={color} />
      <rect x="14" y="9" width="4" height="19" fill={ribbon} />
      <rect x="5" y="15" width="22" height="3" fill={ribbon} opacity="0.9" />
      <path d="M16 9 C12 9 9 5 12 3 C14.5 1.5 16 6 16 9 Z" fill={ribbon} />
      <path d="M16 9 C20 9 23 5 20 3 C17.5 1.5 16 6 16 9 Z" fill={ribbon} />
    </svg>
  )
}

function BurstStarSvg({ color }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <path d="M12 2L14.4 9.2L21.6 12L14.4 14.8L12 22L9.6 14.8L2.4 12L9.6 9.2L12 2Z" />
    </svg>
  )
}

/**
 * Festive pop-up shown after Check In / Check Out succeeds.
 * Bursts gift boxes and stars, displays "Merry Christmas", and auto-closes cleanly.
 */
export default function ChristmasCelebration({ open, kind, name, onClose }) {
  const { user } = useAuth()
  useEffect(() => {
    if (!open || !CHRISTMAS_THEME_ENABLED) return
    const timer = window.setTimeout(onClose, 2800)
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open || !CHRISTMAS_THEME_ENABLED) return null

  const displayName = (name || user?.name || user?.username || '').trim()
  const title = displayName ? `Merry Christmas, ${displayName}!` : 'Merry Christmas!'

  return (
    <div className="xmas-celebration-backdrop" onClick={onClose} role="status" aria-live="polite">
      <div className="xmas-celebration" onClick={(e) => e.stopPropagation()}>
        <div className="xmas-celebration__burst" aria-hidden="true">
          {BURST_ITEMS.map((item) => (
            <span
              key={item.id}
              className="xmas-celebration__particle"
              style={{
                '--dx': item.dx,
                '--dy': item.dy,
                '--rot': item.rot,
                animationDelay: item.delay,
              }}
            >
              {item.type === 'gift' ? (
                <GiftSvg color={item.color} ribbon={item.ribbon} />
              ) : (
                <BurstStarSvg color={item.color} />
              )}
            </span>
          ))}
        </div>

        <div className="xmas-celebration__snowcap" aria-hidden="true" />
        <div className="xmas-celebration__icon" aria-hidden="true">
          <GiftSvg color="#dc2626" ribbon="#fde047" />
        </div>
        <h3 className="xmas-celebration__title">{title}</h3>
        <p className="xmas-celebration__subtitle">
          {kind === 'in'
            ? 'Checked in successfully. Wishing you a joyful day!'
            : 'Checked out successfully. Happy Holidays!'}
        </p>
      </div>
    </div>
  )
}
