import { useEffect, useRef } from 'react'

type Props = {
  /** Distance between dots, in CSS pixels. */
  cell?: number
  /** Roughly how long the fill takes to settle, in milliseconds. */
  durationMs?: number
}

const TOUCH_HOLD_MS = 320

/**
 * Hover fill for a button, drawn as the site's dot matrix: accent dots grow
 * outwards from where the pointer enters until they merge into a solid fill,
 * and shrink back towards where it leaves.
 *
 * Render it as the first child of the button. The button needs
 * `relative isolate overflow-hidden`; while the fill covers it the button
 * carries `data-filled`, so its text colour can follow.
 */
export default function DotFill({ cell = 6, durationMs = 520 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const color =
      getComputedStyle(document.documentElement).getPropertyValue('--color-accent-lime').trim() ||
      '#e8ff6b'
    // A dot this big reaches the corners of its own cell, so the grid closes
    // into a solid surface with no gaps.
    const fullRadius = cell * 0.75

    let width = 0
    let height = 0
    let rafId = 0
    let last = 0
    let progress = 0
    let target = 0
    let originX = 0
    let originY = 0

    function draw() {
      ctx!.clearRect(0, 0, width, height)
      host!.toggleAttribute('data-filled', progress > 0.45)
      if (progress <= 0) return
      ctx!.fillStyle = color
      if (progress >= 1) {
        ctx!.fillRect(0, 0, width, height)
        return
      }
      const reach = Math.max(
        Math.hypot(originX, originY),
        Math.hypot(width - originX, originY),
        Math.hypot(originX, height - originY),
        Math.hypot(width - originX, height - originY),
      )
      // Dots inside the band are still growing; behind it they are full size.
      const band = reach * 0.6
      const front = progress * (reach + band)
      ctx!.beginPath()
      for (let y = cell / 2; y < height + cell; y += cell) {
        for (let x = cell / 2; x < width + cell; x += cell) {
          const t = (front - Math.hypot(x - originX, y - originY)) / band
          if (t <= 0) continue
          const r = fullRadius * Math.min(1, t)
          ctx!.moveTo(x + r, y)
          ctx!.arc(x, y, r, 0, Math.PI * 2)
        }
      }
      ctx!.fill()
    }

    // Exponential approach: it reacts on the first frame, eases into rest, and
    // can change direction mid-way without a jump.
    const tau = durationMs / 3.5

    function tick(now: number) {
      progress += (target - progress) * (1 - Math.exp(-(now - last) / tau))
      last = now
      if (Math.abs(target - progress) < 0.002) progress = target
      draw()
      rafId = progress === target ? 0 : requestAnimationFrame(tick)
    }

    function run(to: number, x: number, y: number) {
      originX = x
      originY = y
      target = to
      if (reduced) {
        progress = to
        draw()
        return
      }
      if (!rafId) {
        last = performance.now()
        rafId = requestAnimationFrame(tick)
      }
    }

    function fromPointer(to: number) {
      return (e: PointerEvent) => {
        const r = host!.getBoundingClientRect()
        run(to, e.clientX - r.left, e.clientY - r.top)
      }
    }
    const onEnter = fromPointer(1)
    const leave = fromPointer(0)
    // A tap ends within a few frames. Hold the fill briefly on touch so the
    // wave is actually seen before it retreats.
    let holdTimer = 0
    const onLeave = (e: PointerEvent) => {
      window.clearTimeout(holdTimer)
      if (e.pointerType === 'touch') holdTimer = window.setTimeout(() => leave(e), TOUCH_HOLD_MS)
      else leave(e)
    }
    // Keyboard focus has no pointer position: fill from the centre.
    const onFocus = () => {
      if (host!.matches(':focus-visible')) run(1, width / 2, height / 2)
    }
    const onBlur = () => run(0, width / 2, height / 2)

    function resize() {
      const r = host!.getBoundingClientRect()
      width = r.width
      height = r.height
      canvas!.width = Math.ceil(width * dpr)
      canvas!.height = Math.ceil(height * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    host.addEventListener('pointerenter', onEnter)
    host.addEventListener('pointerleave', onLeave)
    host.addEventListener('focus', onFocus)
    host.addEventListener('blur', onBlur)

    return () => {
      cancelAnimationFrame(rafId)
      window.clearTimeout(holdTimer)
      ro.disconnect()
      host.removeEventListener('pointerenter', onEnter)
      host.removeEventListener('pointerleave', onLeave)
      host.removeEventListener('focus', onFocus)
      host.removeEventListener('blur', onBlur)
      host.removeAttribute('data-filled')
    }
  }, [cell, durationMs])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
    />
  )
}
