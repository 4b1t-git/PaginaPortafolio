import { useEffect, useRef, useState } from 'react'
import type { Project } from '@/data/projects'

type Props = { project: Project }

function DitherOverlay({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    let rafId = 0
    let w = 0
    let h = 0
    const cell = 7
    // Fases por celda — fijas durante la vida del canvas. Hacen que cada
    // punto respire en su propio compás sin parpadeo aleatorio por frame.
    let phases: Float32Array = new Float32Array(0)

    function resize() {
      const r = canvas!.parentElement!.getBoundingClientRect()
      w = Math.ceil(r.width)
      h = Math.ceil(r.height)
      canvas!.width = w * dpr
      canvas!.height = h * dpr
      canvas!.style.width = `${w}px`
      canvas!.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cols = Math.ceil(w / cell)
      const rows = Math.ceil(h / cell)
      phases = new Float32Array(cols * rows)
      for (let n = 0; n < phases.length; n++) phases[n] = Math.random() * Math.PI * 2
    }

    function draw(now: number) {
      const t = now / 1000
      ctx.clearRect(0, 0, w, h)
      const cols = Math.ceil(w / cell)
      const rows = Math.ceil(h / cell)
      ctx.fillStyle = '#0a0a0a'
      // Onda base lenta + pulso por celda. Velocidad ~0.6 rad/s = ciclo
      // ~10s, deliberadamente suave para casar con el hero.
      const baseW = 0.25 + 0.25 * Math.sin(t * 0.4)
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const ph = phases[i * rows + j]
          const breathe = 0.5 + 0.5 * Math.sin(t * 0.6 + ph)
          const visible = baseW + breathe * 0.55
          if (visible < 0.55) continue
          const r = 0.6 + breathe * 1.6
          ctx.beginPath()
          ctx.arc(i * cell + cell / 2, j * cell + cell / 2, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      rafId = requestAnimationFrame(draw)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas.parentElement!)
    if (active) rafId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
    }
  }, [active])

  return (
    <canvas
      ref={ref}
      className="absolute inset-0 pointer-events-none transition-opacity duration-700 ease-out"
      style={{ opacity: active ? 0.8 : 0 }}
      aria-hidden
    />
  )
}

export default function ProjectCard({ project }: Props) {
  const [hover, setHover] = useState(false)
  const isPlaceholder = project.status === 'wip'

  // El badge "LIVE" solo aparece si el sitio del trabajo responde. Un
  // fetch no-cors se resuelve si el dominio conecta y se rechaza ante un
  // fallo de red/DNS — suficiente para saber si sigue en linea.
  const [liveOk, setLiveOk] = useState(false)
  useEffect(() => {
    if (project.status !== 'live' || !project.url) return
    let cancelled = false
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 6000)
    fetch(project.url, { mode: 'no-cors', signal: ctrl.signal })
      .then(() => {
        if (!cancelled) setLiveOk(true)
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer))
    return () => {
      cancelled = true
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [project.status, project.url])

  // Si hay embed, el click va al preview local (con banner que enlaza al
  // sitio real). Si no, al url externo.
  const cardHref = project.embed
    ? `${import.meta.env.BASE_URL}${project.embed}`
    : project.url

  const title = isPlaceholder ? 'En construcción' : project.name

  // En móvil no hay hover: la tarjeta apila imagen + ficha siempre visible, y
  // los proyectos sin imagen se reducen a una fila compacta. Desde md vuelve
  // el formato 4:3 con la ficha superpuesta al pasar el cursor.
  const inner = (
    <article
      // Un tap también dispara mouseenter; sin este filtro el tramado quedaría
      // pegado sobre la imagen en pantallas táctiles.
      onMouseEnter={() => setHover(window.matchMedia('(hover: hover)').matches)}
      onMouseLeave={() => setHover(false)}
      className="group relative overflow-hidden rounded-3xl border border-current/10 bg-current/[0.03] transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-current/30 md:aspect-[4/3]"
      data-cursor="hover"
    >
      {project.image ? (
        <div className="relative aspect-[16/10] overflow-hidden md:absolute md:inset-0 md:aspect-auto">
          <img
            src={
              project.image.startsWith('http') || project.image.startsWith('/')
                ? project.image
                : `${import.meta.env.BASE_URL}${project.image}`
            }
            alt={project.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 md:object-center"
          />
          <DitherOverlay active={hover} />
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4 p-4 pr-20 md:hidden">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-current/30 opacity-60">
              <span className="font-display text-lg">⌗</span>
            </div>
            <div className="min-w-0">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-70">
                {title}
              </h3>
              <p className="mt-1 truncate font-mono text-[11px] opacity-50">
                {project.stack.join(' · ')}
              </p>
            </div>
          </div>

          <div className="absolute inset-0 hidden items-center justify-center md:flex">
            <div className="flex flex-col items-center gap-3 opacity-60">
              <div className="h-14 w-14 rounded-2xl border border-current/30 grid place-items-center">
                <span className="font-display text-xl">⌗</span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.3em]">{title}</span>
            </div>
          </div>
          <div className="absolute inset-0 max-md:hidden">
            <DitherOverlay active={hover} />
          </div>
        </>
      )}

      {project.image && (
        <div className="p-5 md:hidden">
          <h3 className="font-display text-lg uppercase tracking-wider">{project.name}</h3>
          <p className="mt-2 font-mono text-xs leading-relaxed text-pretty opacity-70">
            {project.description}
          </p>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-current/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider"
                >
                  {s}
                </span>
              ))}
            </div>
            {cardHref && (
              <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.2em]">
                Ver <span aria-hidden>→</span>
              </span>
            )}
          </div>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4 bg-gradient-to-t from-black/40 to-transparent text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] max-md:hidden [@media(hover:none)]:opacity-100">
        <div>
          <h3 className="font-display text-lg uppercase tracking-wider">
            {project.name}
          </h3>
          <p className="font-mono text-xs opacity-80 mt-1">{project.description}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {project.stack.map((s) => (
              <span
                key={s}
                className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 border border-white/20"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div
        className={`absolute right-4 top-4 font-mono text-[10px] uppercase tracking-[0.2em] ${
          project.image ? '' : 'max-md:top-1/2 max-md:-translate-y-1/2'
        }`}
      >
        {project.status === 'wip' && (
          <span className="px-2 py-1 rounded-full bg-current/10 border border-current/20">
            WIP
          </span>
        )}
        {project.status === 'live' && liveOk && (
          <span className="px-2 py-1 rounded-full bg-[var(--color-accent-lime)]/90 text-black border border-black/10">
            LIVE ↗
          </span>
        )}
      </div>
    </article>
  )

  if (cardHref) {
    // Embed local → misma pestaña (es parte del portfolio).
    // Url externo → pestaña nueva.
    const sameTab = !!project.embed
    return (
      <a
        href={cardHref}
        target={sameTab ? '_self' : '_blank'}
        rel={sameTab ? undefined : 'noopener noreferrer'}
        className="group block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
      >
        {inner}
      </a>
    )
  }
  return inner
}
