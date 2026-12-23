import { useEffect, useRef } from 'react'
import { createProgram } from '@/lib/webgl'

type Props = {
  words: string[]
  intervalMs?: number
  morphMs?: number
  font?: string
  cell?: number
  dotRadius?: number
  fallDistance?: number
  className?: string
}

type Sampled = {
  x: number
  y: number
  phase: number
  seed: number
}

// Silkscreen is drawn on an 8-pixel-per-em grid and its capitals are 5 font
// pixels tall. Sizing the font so one font pixel spans a whole number of dot
// cells, and sampling at cell centres, gives every stroke the same number of
// dots instead of the ragged 1-or-2-dot edges of arbitrary sizes.
const FONT_PIXELS_PER_EM = 8
const CAP_HEIGHT_PX = 5
const MEASURE_SIZE = 800
const MIN_CELL = 3

type Layout = {
  /** Distance between dots, in CSS pixels. */
  cell: number
  /** Size of one font pixel, in CSS pixels; always a multiple of `cell`. */
  unit: number
}

/**
 * Picks one layout for every word, sized by the longest one, so the letters
 * keep the same height when the word changes.
 */
function computeLayout(
  words: string[],
  font: string,
  preferredCell: number,
  width: number,
  height: number,
): Layout {
  const ctx = document.createElement('canvas').getContext('2d')!
  ctx.font = `${MEASURE_SIZE}px ${font}`
  const unitAtMeasure = MEASURE_SIZE / FONT_PIXELS_PER_EM
  let maxW = 0
  let maxH = 0
  for (const w of words) {
    const m = ctx.measureText(w)
    maxW = Math.max(maxW, (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / unitAtMeasure)
    maxH = Math.max(maxH, (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / unitAtMeasure)
  }
  // Narrow screens use almost the full width: there the longest word decides
  // the size, and a few extra pixels are the difference between one and two
  // dots per font pixel.
  const fill = width < 480 ? 0.97 : 0.92
  const maxUnit = Math.min(
    (width * fill) / Math.max(maxW, 1),
    (height * 0.8) / Math.max(maxH, CAP_HEIGHT_PX),
  )
  // Try 1-4 dots per font pixel and keep the combination that draws the
  // largest letters. The grid may tighten to 70% of the preferred cell, not
  // more, so the dotted look survives.
  const minCell = Math.max(MIN_CELL, Math.ceil(preferredCell * 0.7))
  let best: Layout = { cell: minCell, unit: minCell }
  for (let dots = 1; dots <= 4; dots++) {
    const c = Math.min(preferredCell, Math.floor(maxUnit / dots))
    if (c < minCell) continue
    const unit = c * dots
    if (unit > best.unit || (unit === best.unit && c > best.cell)) best = { cell: c, unit }
  }
  return best
}

function sampleText(
  text: string,
  font: string,
  layout: Layout,
  width: number,
  height: number,
): Sampled[] {
  const { cell, unit } = layout
  const off = document.createElement('canvas')
  off.width = width
  off.height = height
  const ctx = off.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `${unit * FONT_PIXELS_PER_EM}px ${font}`

  // Integer origin so glyph edges land on whole pixels and on the dot grid.
  const m = ctx.measureText(text)
  const visualW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
  const originX = Math.round((width - visualW) / 2 + m.actualBoundingBoxLeft)
  const baseline = Math.round(height / 2 + (CAP_HEIGHT_PX * unit) / 2)
  ctx.fillText(text, originX, baseline)

  const img = ctx.getImageData(0, 0, width, height).data
  const points: Sampled[] = []
  const startX = ((originX % cell) + cell) % cell
  const startY = ((baseline % cell) + cell) % cell
  const probe = Math.floor(cell / 2)
  for (let y = startY; y + probe < height; y += cell) {
    for (let x = startX; x + probe < width; x += cell) {
      const i = ((y + probe) * width + (x + probe)) * 4
      if (img[i] > 128) {
        points.push({
          x: x + cell / 2,
          y: y + cell / 2,
          phase: Math.random() * Math.PI * 2,
          seed: Math.random(),
        })
      }
    }
  }
  return points
}

function easeInOutQuint(t: number): number {
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2
}

function smoothstep(t: number): number {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

// ───────── Shaders ─────────
// El jitter idle, breathe, flicker y el radio por punto se calculan en el
// vertex shader. El main thread solo sube uniforms y dispara 2 draw calls.

const VERT = /* glsl */ `#version 300 es
precision highp float;

in vec2 a_pos;
in float a_phase;
in float a_seed;

uniform vec2 u_res;
uniform float u_dpr;
uniform float u_time;
uniform float u_offsetY;
uniform float u_alphaMul;
uniform float u_dotRadius;
uniform float u_idleAmp;
uniform int u_reduced;

out float v_alpha;

void main() {
  // A soft light band sweeps left to right across the word; a small per-dot
  // component keeps it organic without making the letters look noisy.
  float wave = sin(u_time * 1.2 - a_pos.x * 0.012 + a_pos.y * 0.004) * 0.5 + 0.5;
  float grain = sin(u_time * 0.8 + a_phase) * 0.5 + 0.5;
  float glow = u_reduced == 1 ? 0.8 : mix(wave, grain, 0.2);
  float jx = u_reduced == 1 ? 0.0
    : (sin(u_time * 2.1 + a_phase * 3.1) + sin(u_time * 0.7 + a_seed * 9.0)) * u_idleAmp;
  float jy = u_reduced == 1 ? 0.0
    : (cos(u_time * 1.7 + a_phase * 2.3) + cos(u_time * 0.6 + a_seed * 11.0)) * u_idleAmp;

  float x = a_pos.x + jx;
  float y = a_pos.y + jy + u_offsetY;
  float radius = u_dotRadius * (0.82 + glow * 0.22);

  v_alpha = (0.72 + glow * 0.28) * u_alphaMul;

  vec2 ndc = vec2((x / u_res.x) * 2.0 - 1.0, 1.0 - (y / u_res.y) * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
  gl_PointSize = max(0.3, radius) * 2.0 * u_dpr;
}
`

const FRAG = /* glsl */ `#version 300 es
precision highp float;

in float v_alpha;
uniform vec3 u_color;
out vec4 outColor;

void main() {
  if (v_alpha < 0.04) discard;
  vec2 pc = gl_PointCoord - 0.5;
  float d = length(pc);
  if (d > 0.5) discard;
  float aa = smoothstep(0.5, 0.4, d);
  outColor = vec4(u_color, min(1.0, v_alpha) * aa);
}
`

export default function DotTextMorph({
  words,
  intervalMs = 3200,
  morphMs = 1500,
  font = "'Silkscreen', 'Courier New', monospace",
  cell = 7,
  dotRadius = 2.2,
  fallDistance = 50,
  className,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const wrap = wrapRef.current!
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    })
    if (!gl) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Amplitud de jitter idle reducida para mantener las letras legibles.
    const idleAmp = 0.25

    const program = createProgram(gl, VERT, FRAG)
    const loc = {
      a_pos: gl.getAttribLocation(program, 'a_pos'),
      a_phase: gl.getAttribLocation(program, 'a_phase'),
      a_seed: gl.getAttribLocation(program, 'a_seed'),
      u_res: gl.getUniformLocation(program, 'u_res'),
      u_dpr: gl.getUniformLocation(program, 'u_dpr'),
      u_time: gl.getUniformLocation(program, 'u_time'),
      u_offsetY: gl.getUniformLocation(program, 'u_offsetY'),
      u_alphaMul: gl.getUniformLocation(program, 'u_alphaMul'),
      u_dotRadius: gl.getUniformLocation(program, 'u_dotRadius'),
      u_idleAmp: gl.getUniformLocation(program, 'u_idleAmp'),
      u_reduced: gl.getUniformLocation(program, 'u_reduced'),
      u_color: gl.getUniformLocation(program, 'u_color'),
    }

    // Un VAO + buffer por set (current / outgoing). bufferData se reemplaza
    // al cambiar de palabra; los punteros del VAO siguen válidos.
    function makeSet() {
      const vao = gl!.createVertexArray()!
      const buf = gl!.createBuffer()!
      gl!.bindVertexArray(vao)
      gl!.bindBuffer(gl!.ARRAY_BUFFER, buf)
      gl!.enableVertexAttribArray(loc.a_pos)
      gl!.vertexAttribPointer(loc.a_pos, 2, gl!.FLOAT, false, 16, 0)
      gl!.enableVertexAttribArray(loc.a_phase)
      gl!.vertexAttribPointer(loc.a_phase, 1, gl!.FLOAT, false, 16, 8)
      gl!.enableVertexAttribArray(loc.a_seed)
      gl!.vertexAttribPointer(loc.a_seed, 1, gl!.FLOAT, false, 16, 12)
      gl!.bindVertexArray(null)
      return { vao, buf }
    }
    const currentSet = makeSet()
    const outgoingSet = makeSet()
    let currentCount = 0
    let outgoingCount = 0

    function upload(buf: WebGLBuffer, dots: Sampled[]) {
      const arr = new Float32Array(dots.length * 4)
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i]
        arr[i * 4] = d.x
        arr[i * 4 + 1] = d.y
        arr[i * 4 + 2] = d.phase
        arr[i * 4 + 3] = d.seed
      }
      gl!.bindBuffer(gl!.ARRAY_BUFFER, buf)
      gl!.bufferData(gl!.ARRAY_BUFFER, arr, gl!.DYNAMIC_DRAW)
      return dots.length
    }

    gl.enable(gl.BLEND)
    // Canvas transparente sobre el contenido del hero: alpha no premultiplicado.
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    // Color de tema cacheado — relee solo al cambiar data-theme.
    function readFg(): number[] {
      const fg = getComputedStyle(document.documentElement).getPropertyValue('--fg').trim() || '10 10 10'
      const p = fg.split(/\s+|,/).map((n) => parseInt(n, 10) || 0)
      return [(p[0] || 0) / 255, (p[1] || 0) / 255, (p[2] || 0) / 255]
    }
    let fgCache = readFg()
    const themeObserver = new MutationObserver(() => {
      fgCache = readFg()
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })

    let currentDots: Sampled[] = []
    let wordIndex = 0
    let morphStart = -Infinity
    let scheduled: number | null = null
    let rafId = 0
    let width = 0
    let height = 0
    let visible = true
    // Transición pendiente: nextWord() solo prepara los puntos nuevos; el
    // swap y el seteo de morphStart se hacen en draw() con el `now` del RAF.
    let pendingNew: Sampled[] | null = null
    let pendingOut: Sampled[] | null = null
    let layout: Layout = { cell, unit: cell }
    let fontReady = false
    let disposed = false

    function computeEffCell(w: number) {
      if (w < 480) return Math.max(3, Math.round(cell * 0.55))
      if (w < 768) return Math.max(4, Math.round(cell * 0.7))
      return cell
    }

    function resize() {
      if (!fontReady) return
      const r = wrap.getBoundingClientRect()
      width = Math.max(320, Math.floor(r.width))
      height = Math.max(120, Math.floor(r.height))
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      gl!.viewport(0, 0, canvas.width, canvas.height)
      layout = computeLayout(words, font, computeEffCell(width), width, height)
      currentDots = sampleText(words[wordIndex], font, layout, width, height)
      currentCount = upload(currentSet.buf, currentDots)
      outgoingCount = 0
      morphStart = -Infinity
      pendingNew = null
      pendingOut = null
    }

    function nextWord() {
      wordIndex = (wordIndex + 1) % words.length
      pendingOut = currentDots
      pendingNew = sampleText(words[wordIndex], font, layout, width, height)
    }

    function scheduleNext() {
      if (scheduled) clearTimeout(scheduled)
      scheduled = window.setTimeout(() => {
        nextWord()
        scheduleNext()
      }, intervalMs)
    }

    function drawSet(
      set: { vao: WebGLVertexArrayObject },
      n: number,
      offsetY: number,
      alphaMul: number,
    ) {
      if (n === 0) return
      gl!.uniform1f(loc.u_offsetY, offsetY)
      gl!.uniform1f(loc.u_alphaMul, alphaMul)
      gl!.bindVertexArray(set.vao)
      gl!.drawArrays(gl!.POINTS, 0, n)
    }

    function draw(now: number) {
      if (document.hidden || !visible) {
        rafId = requestAnimationFrame(draw)
        return
      }

      // Aplica la transición pendiente con el timestamp del RAF actual.
      if (pendingNew) {
        outgoingCount = upload(outgoingSet.buf, pendingOut || [])
        currentDots = pendingNew
        currentCount = upload(currentSet.buf, pendingNew)
        morphStart = now
        pendingNew = null
        pendingOut = null
      }

      const morphElapsed = (now - morphStart) / morphMs
      const morphing = morphElapsed <= 1 && morphElapsed >= 0
      const progress = Math.max(0, Math.min(1, morphElapsed))
      const time = now / 1000

      gl!.clearColor(0, 0, 0, 0)
      gl!.clear(gl!.COLOR_BUFFER_BIT)

      gl!.useProgram(program)
      gl!.uniform2f(loc.u_res, width, height)
      gl!.uniform1f(loc.u_dpr, dpr)
      gl!.uniform1f(loc.u_time, time)
      // Keep the dot-to-gap ratio constant when the grid tightens.
      gl!.uniform1f(loc.u_dotRadius, (dotRadius * layout.cell) / cell)
      gl!.uniform1f(loc.u_idleAmp, idleAmp)
      gl!.uniform1i(loc.u_reduced, reduced ? 1 : 0)
      gl!.uniform3f(loc.u_color, fgCache[0], fgCache[1], fgCache[2])

      // outgoing: deriva hacia abajo + fade out
      if (morphing && outgoingCount) {
        const eOut = easeInOutQuint(progress)
        const fall = reduced ? 0 : eOut * fallDistance
        drawSet(outgoingSet, outgoingCount, fall, smoothstep(1 - progress))
      }

      // current: entra desde arriba + fade in
      let offY = 0
      let alphaIn = 1
      if (morphing) {
        const eIn = easeInOutQuint(progress)
        offY = reduced ? 0 : -fallDistance * (1 - eIn)
        alphaIn = smoothstep(progress)
      }
      drawSet(currentSet, currentCount, offY, alphaIn)

      rafId = requestAnimationFrame(draw)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0 },
    )
    io.observe(wrap)
    rafId = requestAnimationFrame(draw)

    // Canvas text does not trigger a web font download, and sampling before
    // Silkscreen arrives would bake the fallback font into the dots. Wait for
    // it (bounded, so a failed font still shows the fallback).
    const fontTimeout = new Promise((r) => setTimeout(r, 3000))
    Promise.race([document.fonts.load(`16px ${font}`), fontTimeout])
      .catch(() => {})
      .then(() => {
        if (disposed) return
        fontReady = true
        resize()
        scheduleNext()
      })

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      if (scheduled) clearTimeout(scheduled)
      ro.disconnect()
      io.disconnect()
      themeObserver.disconnect()
      gl.deleteProgram(program)
      gl.deleteBuffer(currentSet.buf)
      gl.deleteBuffer(outgoingSet.buf)
      gl.deleteVertexArray(currentSet.vao)
      gl.deleteVertexArray(outgoingSet.vao)
    }
  }, [words, intervalMs, morphMs, font, cell, dotRadius, fallDistance])

  return (
    <div ref={wrapRef} className={className} style={{ position: 'relative' }} aria-hidden>
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
    </div>
  )
}
