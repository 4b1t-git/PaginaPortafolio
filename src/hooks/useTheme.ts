import { useEffect, useLayoutEffect, useState, useCallback } from 'react'
import { flushSync } from 'react-dom'

export type Theme = 'light' | 'dark'
const STORAGE_KEY = 'pp:theme'

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  const stored = localStorage.getItem(STORAGE_KEY) as Theme | null
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// Keep in sync with --bg in global.css and the inline script in index.html.
const THEME_COLORS: Record<Theme, string> = { light: '#f0ead6', dark: '#0a0a0a' }

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

/**
 * Runs a theme change under a cross-fade of the whole page (see the
 * `::view-transition` rules in global.css) so the screen does not flash from
 * one extreme to the other. Falls back to an instant change where the View
 * Transitions API is missing or the user asked for reduced motion.
 */
function withThemeTransition(update: () => void) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced || typeof document.startViewTransition !== 'function') {
    update()
    return
  }
  // The browser snapshots the page, runs the callback, then fades to the new
  // state, so the DOM has to be up to date by the time the callback returns.
  document.startViewTransition(() => flushSync(update))
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme)

  // Layout effect: it must run inside the flushSync above, before the
  // transition captures the new state.
  useLayoutEffect(() => {
    applyTheme(theme)
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setThemeState(e.matches ? 'dark' : 'light')
      }
    }
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  const toggle = useCallback(() => {
    withThemeTransition(() => setThemeState((t) => (t === 'light' ? 'dark' : 'light')))
  }, [])

  const setTheme = useCallback((t: Theme) => {
    withThemeTransition(() => setThemeState(t))
  }, [])

  return { theme, toggle, setTheme }
}
