import { useEffect, useState, type MouseEvent } from 'react'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { handleInPageLinkClick } from '@/lib/scroll'

const links = [
  { id: 'proyectos', label: 'Proyectos' },
  { id: 'sobre-mi', label: 'Sobre mí' },
  { id: 'contacto', label: 'Contacto' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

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

  const onMobileLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    handleInPageLinkClick(e)
    setOpen(false)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[rgb(var(--fg))] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-wider focus:text-[rgb(var(--bg))]"
      >
        Saltar al contenido
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 backdrop-blur-md">
        <a
          href="#top"
          onClick={handleInPageLinkClick}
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
            className="relative h-9 w-9 rounded-full border border-current/20 md:hidden"
          >
            <span
              aria-hidden
              className={`absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 bg-current transition-transform duration-300 ${
                open ? 'rotate-45' : '-translate-y-[4px]'
              }`}
            />
            <span
              aria-hidden
              className={`absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 bg-current transition-transform duration-300 ${
                open ? '-rotate-45' : 'translate-y-[4px]'
              }`}
            />
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Principal móvil"
        hidden={!open}
        className="border-b border-current/10 bg-[rgb(var(--bg)/0.95)] backdrop-blur-md md:hidden"
      >
        <ul className="mx-auto flex max-w-7xl flex-col px-6 pb-6">
          {links.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={onMobileLinkClick}
                className="block py-3 font-mono text-sm uppercase tracking-wider"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
