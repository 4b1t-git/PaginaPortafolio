import DotTextMorph from '@/components/hero/DotTextMorph'
import HeroDotMatrix from '@/components/hero/HeroDotMatrix'
import MagneticButton from '@/components/ui/MagneticButton'

export default function Hero() {
  return (
    <section className="relative min-h-dvh overflow-hidden flex flex-col items-center justify-center px-6 pt-28 pb-16">
      <HeroDotMatrix />

      <div className="relative z-10 flex flex-col items-center w-full md:-mt-28 lg:-mt-40 xl:-mt-48">
        <h1 className="sr-only">
          Ignacio R. — Diseño y desarrollo web: diseño, minimalismo, velocidad y resultados
        </h1>

        <span className="mb-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] opacity-60">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
          Disponible para proyectos web
        </span>

        <DotTextMorph
          words={['DISEÑO', 'MINIMALISMO', 'VELOCIDAD', 'RESULTADOS']}
          className="w-full max-w-5xl h-[34vh] md:h-[44vh]"
        />

        <p className="mt-6 max-w-xl text-center font-mono text-sm md:text-base opacity-70">
          Diseño y desarrollo sitios web rápidos, claros y pensados para convertir visitas en clientes.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
          <MagneticButton
            href="#proyectos"
            className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-mono text-sm uppercase tracking-wider text-[#0a0a0a] transition-shadow hover:shadow-[0_0_0_3px_rgba(232,255,107,0.35)]"
            style={{
              background:
                'linear-gradient(135deg, var(--color-accent-pink), var(--color-accent-lime))',
            }}
          >
            Ver trabajos
            <span aria-hidden>→</span>
          </MagneticButton>

          <MagneticButton
            href="#contacto"
            className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-mono text-sm uppercase tracking-wider border border-current/30 hover:border-current/70 transition-colors"
          >
            Hablemos
          </MagneticButton>
        </div>
      </div>

    </section>
  )
}
