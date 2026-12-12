import type { MouseEvent } from 'react'

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Scrolls to a section by id without changing the URL. */
export function scrollToSection(id: string) {
  const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth'
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior })
    return
  }
  document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
}

/**
 * Click handler for in-page anchors (`href="#id"`). Keeps the real href so the
 * link stays crawlable and opens in a new tab, but scrolls via JS on a plain
 * left click so the URL hash does not change.
 */
export function handleInPageLinkClick(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const hash = event.currentTarget.getAttribute('href')
  if (!hash?.startsWith('#') || hash.length < 2) return
  event.preventDefault()
  scrollToSection(hash.slice(1))
}
