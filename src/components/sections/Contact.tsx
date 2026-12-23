import { useReveal } from '@/hooks/useReveal'
import MagneticButton from '@/components/ui/MagneticButton'
import DotFill from '@/components/ui/DotFill'

// Assembled at runtime so the address never appears as a plain string in the
// bundle, which keeps naive email scrapers away.
const email = ['4b1t2003', 'gmail.com'].join('@')

const links = [
  { label: 'GitHub', href: 'https://github.com/4b1t-git' },
  { label: 'Email', href: `mailto:${email}` },
]

export default function Contact() {
  const ref = useReveal<HTMLElement>()

  return (
    <section
      ref={ref}
      id="contacto"
      className="relative py-20 md:py-40 px-6 border-t border-current/10"
    >
      <div className="mx-auto max-w-5xl text-center">
        <span className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60" data-reveal>
          ⌗ 04 — Contacto
        </span>

        <h2
          className="mt-4 font-display text-4xl md:text-7xl uppercase tracking-wider leading-[0.95]"
          data-reveal
          data-reveal-delay="0.05"
        >
          ¿Tienes un<br />proyecto?
        </h2>

        <p
          className="mt-6 max-w-xl mx-auto font-mono text-sm md:text-base opacity-70"
          data-reveal
          data-reveal-delay="0.1"
        >
          Hablemos. Cuéntame qué necesitas y armamos el plan juntos.
        </p>

        <div
          className="mt-10 flex flex-col sm:flex-row gap-3 items-center justify-center"
          data-reveal
          data-reveal-delay="0.15"
        >
          <MagneticButton
            href={`mailto:${email}`}
            className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-mono text-sm uppercase tracking-wider max-sm:w-full max-sm:max-w-xs relative isolate overflow-hidden bg-[rgb(var(--cta))] text-[rgb(var(--cta-fg))] transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[filled]:text-[#0a0a0a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--fg))]"
          >
            <DotFill />
            Enviar email →
          </MagneticButton>

          {/* En móvil los enlaces secundarios comparten una fila bajo el CTA. */}
          <div className="flex gap-3 max-sm:w-full max-sm:max-w-xs">
            {links.map((l) => (
              <MagneticButton
                key={l.href}
                href={l.href}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-current/30 px-7 py-3.5 font-mono text-sm uppercase tracking-wider transition-colors hover:border-current/70 max-sm:flex-1 max-sm:px-4"
              >
                {l.label} ↗
              </MagneticButton>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
