import { useMemo, useSyncExternalStore } from 'react'

// Keep this breakpoint aligned with the compact layout in index.css.
export const MEDIA = {
  isCompact: '(max-width: 1023px)',
  isTouch: '(hover: none), (pointer: coarse)',
  prefersReducedMotion: '(prefers-reduced-motion: reduce)',
} as const

function subscribe(query: string) {
  return (onChange: () => void) => {
    const mql = window.matchMedia(query)
    // Safari < 14 only supports the deprecated addListener signature.
    if (mql.addEventListener) {
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    }
    mql.addListener(onChange)
    return () => mql.removeListener(onChange)
  }
}

/**
 * Reactive `matchMedia`. Returns `false` during SSR / the first server snapshot so
 * the desktop layout is the pessimistic default, then corrects on hydration.
 */
function useMediaQuery(query: string): boolean {
  const sub = useMemo(() => subscribe(query), [query])
  return useSyncExternalStore(
    sub,
    () => window.matchMedia(query).matches,
    () => false
  )
}

export const useIsCompact = () => useMediaQuery(MEDIA.isCompact)
export const useIsTouch = () => useMediaQuery(MEDIA.isTouch)
export const useReducedMotion = () => useMediaQuery(MEDIA.prefersReducedMotion)

/**
 * Non-hook equivalents, for imperative code (GSAP setup, Lenis config) that runs
 * outside of render.
 */
export const matches = (query: string) =>
  typeof window !== 'undefined' && window.matchMedia(query).matches
