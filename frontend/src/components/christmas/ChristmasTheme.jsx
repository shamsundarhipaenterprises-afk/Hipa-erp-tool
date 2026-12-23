import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { CHRISTMAS_THEME_ENABLED } from './christmasConfig'
import './christmas.css'

function SnowPineTree({ className }) {
  return (
    <svg className={className} viewBox="0 0 120 140" fill="none" aria-hidden="true">
      <rect x="54" y="118" width="12" height="18" rx="2" fill="#475569" />
      <path d="M60 12 L28 54 H44 L20 88 H38 L14 120 H106 L82 88 H100 L76 54 H92 Z" fill="#1e5631" />
      {/* Snow caps on pine tiers */}
      <path d="M60 12 L46 31 C52 34 57 30 62 33 C67 35 71 31 74 31 Z" fill="#f8fafc" />
      <path d="M44 54 L31 70 C40 73 46 68 54 71 C62 74 70 68 78 71 C83 73 86 70 89 70 L76 54 Z" fill="#f1f5f9" />
      <path d="M38 88 L22 106 C34 110 46 103 58 107 C70 111 84 104 98 106 L82 88 Z" fill="#e2e8f0" />
    </svg>
  )
}

function StarIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2L14.4 9.2L21.6 12L14.4 14.8L12 22L9.6 14.8L2.4 12L9.6 9.2L12 2Z" />
    </svg>
  )
}

function createFlake(width, height, randomY = false) {
  const layer = Math.random()
  const radius = layer < 0.45 ? 1.1 + Math.random() * 1.1 : layer < 0.82 ? 2.0 + Math.random() * 1.4 : 3.2 + Math.random() * 1.4
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -10 - Math.random() * 40,
    radius,
    speedY: 0.35 + radius * 0.28 + Math.random() * 0.35,
    swayAmp: 0.25 + Math.random() * 0.65,
    swayFreq: 0.006 + Math.random() * 0.012,
    phase: Math.random() * Math.PI * 2,
    alpha: layer < 0.45 ? 0.35 + Math.random() * 0.25 : 0.55 + Math.random() * 0.35,
    crystal: radius > 3.6 && Math.random() > 0.45,
  }
}

/**
 * Global Winter Wonderland overlay:
 * - Continuous canvas snowfall with varied sizes, speeds, and horizontal sway
 * - Subtle winter-blue ambient atmosphere & snow-covered pine silhouettes
 * - Subtle twinkling stars and a small "Merry Christmas" greeting
 * Respects prefers-reduced-motion and cleans up all timers/listeners on unmount.
 */
export default function ChristmasTheme() {
  const { user } = useAuth()
  const canvasRef = useRef(null)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )

  useEffect(() => {
    if (!CHRISTMAS_THEME_ENABLED || typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e) => setReducedMotion(e.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  useEffect(() => {
    if (!CHRISTMAS_THEME_ENABLED || reducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let rafId = 0
    let tick = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const targetCount = width < 640 ? 36 : width < 1024 ? 52 : 68
    const flakes = Array.from({ length: targetCount }, () => createFlake(width, height, true))

    const drawCrystal = (f) => {
      ctx.save()
      ctx.translate(f.x, f.y)
      ctx.strokeStyle = `rgba(255, 255, 255, ${f.alpha})`
      ctx.lineWidth = 1
      const r = f.radius
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3)
        ctx.beginPath()
        ctx.moveTo(-r, 0)
        ctx.lineTo(r, 0)
        ctx.stroke()
      }
      ctx.restore()
    }

    const frame = () => {
      if (!document.hidden) {
        tick += 1
        ctx.clearRect(0, 0, width, height)
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i]
          f.y += f.speedY
          f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp

          if (f.y > height + 12) {
            flakes[i] = createFlake(width, height, false)
            continue
          }
          if (f.x > width + 12) f.x = -10
          else if (f.x < -12) f.x = width + 10

          if (f.crystal) {
            drawCrystal(f)
          } else {
            ctx.beginPath()
            ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2)
            ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`
            ctx.fill()
          }
        }
      }
      rafId = window.requestAnimationFrame(frame)
    }

    window.addEventListener('resize', resize, { passive: true })
    rafId = window.requestAnimationFrame(frame)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [reducedMotion])

  if (!CHRISTMAS_THEME_ENABLED) return null

  const rawName = (user?.name || user?.username || '').trim()
  const greeting = rawName ? `Merry Christmas, ${rawName}` : 'Merry Christmas'

  return (
    <>
      <div className="xmas-atmosphere" aria-hidden="true">
        <div className="xmas-stars">
          <span className="xmas-star xmas-star--1"><StarIcon size={12} /></span>
          <span className="xmas-star xmas-star--ice xmas-star--2"><StarIcon size={10} /></span>
          <span className="xmas-star xmas-star--3"><StarIcon size={13} /></span>
          <span className="xmas-star xmas-star--ice xmas-star--4"><StarIcon size={11} /></span>
          <span className="xmas-star xmas-star--5"><StarIcon size={9} /></span>
        </div>

        <div className="xmas-trees">
          <SnowPineTree className="xmas-tree xmas-tree--left" />
          <SnowPineTree className="xmas-tree" />
        </div>
      </div>

      <div className="xmas-greeting" aria-hidden="true">
        <span className="xmas-greeting__star">
          <StarIcon size={13} />
        </span>
        <span>{greeting}</span>
      </div>

      {!reducedMotion && <canvas ref={canvasRef} className="xmas-snow-canvas" aria-hidden="true" />}
    </>
  )
}
