import { useId } from 'react'
import * as m from 'motion/react-m'
import { useTheme } from '@/hooks/useTheme'

// Sun rays: eight dots on a circle around the centre of the 28×28 knob.
const RAYS = Array.from({ length: 8 }, (_, i) => {
  const angle = (i * Math.PI) / 4
  return { x: 14 + Math.cos(angle) * 10.5, y: 14 + Math.sin(angle) * 10.5 }
})

// Stars sit on the left half of the track, which the knob leaves free at night.
const STARS = [
  { left: 9, top: 9, size: 3, delay: 0.16 },
  { left: 19, top: 21, size: 2, delay: 0.24 },
  { left: 25, top: 11, size: 2, delay: 0.32 },
]

const SPRING = { type: 'spring', stiffness: 300, damping: 24, mass: 1 } as const
const EASE = [0.32, 0.72, 0, 1] as const

export default function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'
  const maskId = useId()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Modo oscuro"
      onClick={toggle}
      className="group relative inline-flex h-9 w-16 shrink-0 [view-transition-name:theme-toggle] items-center overflow-hidden rounded-full border border-current/15 transition-[border-color,scale] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-current/40 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
    >
      {/* Day sky: the brand gradient. Night sky: ink. They cross-fade. */}
      <m.span
        aria-hidden
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, var(--color-accent-pink), var(--color-accent-lime))',
        }}
        initial={false}
        animate={{ opacity: isDark ? 0 : 1 }}
        transition={{ duration: 0.6, ease: EASE }}
      />
      <m.span
        aria-hidden
        className="absolute inset-0 bg-[#1c1c1c]"
        initial={false}
        animate={{ opacity: isDark ? 1 : 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      />

      {STARS.map((star) => (
        <m.span
          key={`${star.left}-${star.top}`}
          aria-hidden
          className="absolute"
          style={{ left: star.left, top: star.top, width: star.size, height: star.size }}
          initial={false}
          animate={{ opacity: isDark ? 1 : 0, scale: isDark ? 1 : 0 }}
          transition={{ ...SPRING, delay: isDark ? star.delay : 0 }}
        >
          <span
            className="block h-full w-full animate-pulse rounded-full bg-[#f0ead6]"
            style={{ animationDuration: '2.8s', animationDelay: `${star.delay * 4}s` }}
          />
        </m.span>
      ))}

      {/* Knob: a sun that sheds its rays and gets carved into a crescent. */}
      <m.span
        aria-hidden
        className="relative z-10 ml-[3px] block h-7 w-7"
        initial={false}
        animate={{ x: isDark ? 28 : 0 }}
        transition={SPRING}
      >
        <svg
          viewBox="0 0 28 28"
          className="block h-full w-full overflow-visible transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-110"
        >
          <mask id={maskId}>
            <rect width="28" height="28" fill="white" />
            <m.circle
              r="7.5"
              fill="black"
              initial={false}
              animate={{ cx: isDark ? 19 : 34, cy: isDark ? 9.5 : -4 }}
              transition={SPRING}
            />
          </mask>

          <m.g
            initial={false}
            animate={{ rotate: isDark ? -90 : 0, scale: isDark ? 0.3 : 1, opacity: isDark ? 0 : 1 }}
            transition={{ ...SPRING, opacity: { duration: 0.25, ease: EASE } }}
          >
            <g className="origin-[14px_14px] animate-[spin_24s_linear_infinite]">
              {RAYS.map((ray) => (
                <circle key={`${ray.x}-${ray.y}`} cx={ray.x} cy={ray.y} r="1.3" fill="#0a0a0a" />
              ))}
            </g>
          </m.g>

          <m.circle
            cx="14"
            cy="14"
            mask={`url(#${maskId})`}
            initial={false}
            animate={{ r: isDark ? 9 : 5.5, fill: isDark ? '#f0ead6' : '#0a0a0a' }}
            transition={{ r: SPRING, fill: { duration: 0.4, ease: EASE } }}
          />
        </svg>
      </m.span>
    </button>
  )
}
