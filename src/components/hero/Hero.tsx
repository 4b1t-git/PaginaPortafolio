import DotTextMorph from '@/components/hero/DotTextMorph'
import HeroDotMatrix from '@/components/hero/HeroDotMatrix'
import MagneticButton from '@/components/ui/MagneticButton'
import DotFill from '@/components/ui/DotFill'

export default function Hero() {
  return (
    <section className="relative min-h-dvh overflow-x-clip [--hero-bleed:4rem] md:[--hero-bleed:6rem] flex flex-col items-center justify-start px-6 pt-[17dvh] pb-16 md:justify-center md:pt-28">
      <HeroDotMatrix />

      <div className="relative z-10 flex flex-col items-center w-full md:-mt-28 lg:-mt-40 xl:-mt-48">
        <h1 className="sr-only">
          Ignacio R. — Diseño y desarrollo web: diseño, minimalismo, velocidad y resultados
        </h1>

        <span className="mb-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] opacity-60 max-[359px]:tracking-[0.18em] md:mb-6">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
          Disponible para proyectos web
        </span>

        <DotTextMorph
          words={['DISEÑO', 'MINIMALISMO', 'VELOCIDAD', 'RESULTADOS']}
          className="h-36 w-screen max-w-5xl md:h-[44vh] md:w-full"
        />

        <p className="mt-4 max-w-xl text-center font-mono text-sm text-pretty opacity-70 md:mt-6 md:text-base">
          Diseño y desarrollo sitios web rápidos, claros y pensados para convertir visitas en clientes.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:mt-8">
          <MagneticButton
            href="#proyectos"
            className="group inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-mono text-sm uppercase tracking-wider md:px-7 relative isolate overflow-hidden bg-[rgb(var(--cta))] text-[rgb(var(--cta-fg))] transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[filled]:text-[#0a0a0a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--fg))]"
          >
            <DotFill />
            Ver trabajos
            <span
              aria-hidden
              className="transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-1"
            >
              →
            </span>
          </MagneticButton>

          <MagneticButton
            href="#contacto"
            className="inline-flex items-center gap-2 rounded-full border border-current/30 px-6 max-md:bg-[rgb(var(--bg))] py-3.5 font-mono text-sm uppercase tracking-wider transition-colors hover:border-current/70 md:px-7"
          >
            Hablemos
          </MagneticButton>
        </div>
      </div>

    </section>
  )
}
