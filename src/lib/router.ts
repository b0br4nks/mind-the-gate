import { useEffect, useState } from 'react'
import type { Lang } from '../i18n/strings'

/**
 * Hash routes keep deep links working on GitHub Pages without server config.
 * Shape: #/<lang>/<chapterId>?/<step>?   e.g. #/fr/1-2/3
 */
export interface Route {
  lang: Lang
  chapterId: string | null
  step: number
}

export function detectLang(): Lang {
  return navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

export function parseHash(hash: string): Route {
  const [langPart, chapterPart, stepPart] = hash.replace(/^#\/?/, '').split('/')
  const lang: Lang = langPart === 'fr' || langPart === 'en' ? langPart : detectLang()
  const step = Number.parseInt(stepPart ?? '', 10)
  return {
    lang,
    chapterId: chapterPart ? chapterPart : null,
    step: Number.isFinite(step) && step > 0 ? step : 1,
  }
}

export function buildHash(route: Partial<Route> & { lang: Lang }): string {
  const parts: string[] = [route.lang]
  if (route.chapterId) {
    parts.push(route.chapterId)
    if (route.step && route.step > 1) parts.push(String(route.step))
  }
  return `#/${parts.join('/')}`
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    // Normalise a bare URL to an explicit language so shared links keep it.
    if (!/^#\/(fr|en)/.test(window.location.hash)) {
      window.history.replaceState(null, '', buildHash(parseHash(window.location.hash)))
    }
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}

export function navigate(route: Partial<Route> & { lang: Lang }) {
  window.location.hash = buildHash(route)
}
