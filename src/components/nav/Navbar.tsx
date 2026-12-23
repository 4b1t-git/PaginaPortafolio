import { useEffect, useLayoutEffect, useState, type MouseEvent } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { handleInPageLinkClick } from '@/lib/scroll'

const links = [
  { id: 'proyectos', label: 'Proyectos' },
  { id: 'sobre-mi', label: 'Sobre mí' },
  { id: 'contacto', label: 'Contacto' },
]

const EASE = [0.32, 0.72, 0, 1] as const
// Every element leaves on the same short fade. The overlay stays mounted until
// its slowest child finishes, so a staggered exit would keep it blocking taps.
const EXIT = { duration: 0.25, ease: EASE, delay: 0 } as const

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const desktop = window.matchMedia('(min-width: 768px)')
    const onBreakpoint = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onBreakpoint)
    return () => {
      window.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onBreakpoint)
    }
  }, [open])

  // While the menu covers the screen the page behind must not scroll or take
  // focus. Layout effect so the lock is gone before a link's scroll starts.
  useLayoutEffect(() => {
    if (!open) return
    const root = document.documentElement
    const main = document.getElementById('contenido')
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    main?.setAttribute('inert', '')
    return () => {
      root.style.overflow = previousOverflow
      main?.removeAttribute('inert')
    }
  }, [open])

  const onMobileLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    setOpen(false)
    handleInPageLinkClick(e)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[rgb(var(--fg))] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-wider focus:text-[rgb(var(--bg))]"
      >
        Saltar al contenido
      </a>

      <AnimatePresence>
        {open && (
          <m.nav
            id="mobile-menu"
            aria-label="Principal móvil"
            className="fixed inset-0 flex flex-col overflow-y-auto overscroll-contain bg-[rgb(var(--bg))] px-6 pb-10 pt-24 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: EXIT }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <ul className="flex flex-1 flex-col justify-center">
              {links.map((l, i) => (
                <m.li
                  key={l.id}
                  className="border-b border-current/10 first:border-t"
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: EXIT }}
                  transition={{ duration: 0.7, ease: EASE, delay: 0.06 + i * 0.07 }}
                >
                  <a
                    href={`#${l.id}`}
                    onClick={onMobileLinkClick}
                    className="flex items-baseline gap-4 py-6 font-display text-3xl uppercase tracking-wider active:opacity-60"
                  >
                    <span className="font-mono text-[11px] tracking-[0.3em] opacity-50">
                      0{i + 1}
                    </span>
                    {l.label}
                  </a>
                </m.li>
              ))}
            </ul>

            <m.p
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] opacity-60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0, transition: EXIT }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
              Disponible para proyectos web
            </m.p>
          </m.nav>
        )}
      </AnimatePresence>

      <div
        className={`relative mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5 backdrop-blur-md transition-colors duration-500 max-md:border-b md:py-5 ${
          scrolled && !open
            ? 'max-md:border-current/10 max-md:bg-[rgb(var(--bg)/0.86)]'
            : 'max-md:border-transparent'
        }`}
      >
        <a
          href="#top"
          onClick={open ? onMobileLinkClick : handleInPageLinkClick}
          className="font-display text-lg uppercase tracking-[0.2em] hover:opacity-70 transition-opacity"
        >
          Ignacio R.
        </a>

        <nav aria-label="Principal" className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={handleInPageLinkClick}
              className="font-mono text-xs uppercase tracking-wider px-3 py-2 rounded-full hover:bg-current/5 transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            className="relative h-10 w-10 rounded-full border border-current/20 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-90 md:hidden"
          >
            <span
              aria-hidden
              className={`absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 bg-current transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                open ? 'rotate-45' : '-translate-y-[4px]'
              }`}
            />
            <span
              aria-hidden
              className={`absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 bg-current transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                open ? '-rotate-45' : 'translate-y-[4px]'
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  )
}
