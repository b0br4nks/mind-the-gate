import { useSyncExternalStore } from 'react'

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}

export const COMPACT_QUERY = '(max-width: 899px)'

export const useCompact = () => useMediaQuery(COMPACT_QUERY)

/** The stage is narrow: phones, and small laptops or tablets where the side panels take most of the width. */
export const useNarrowStage = () => useMediaQuery('(max-width: 1180px)')

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
