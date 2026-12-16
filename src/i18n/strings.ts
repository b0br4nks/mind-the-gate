export type Lang = 'fr' | 'en'

export type Localized = Record<Lang, string>

const ui = {
  tagline: {
    fr: 'Un cours interactif et gratuit sur les pipelines CI/CD et le DevSecOps',
    en: 'A free, interactive course on CI/CD pipelines and DevSecOps',
  },
  heroTitle: {
    fr: 'Chaque commit est une rame. Prochain arrêt : la prod.',
    en: 'Every commit is a train. Next stop: production.',
  },
  heroText: {
    fr: "Montez à la première station et suivez votre code jusqu'en production. En chemin, vous apprendrez à construire un pipeline, à le casser, puis à le défendre contre de vraies attaques.",
    en: 'Board at the first station and ride your code all the way to production. Along the way you will build a pipeline, break it, then defend it against real attacks.',
  },
  mapTitle: { fr: 'Plan du réseau', en: 'Network map' },
  mapHint: {
    fr: 'Cliquez une station pour ouvrir le chapitre. Les stations grisées ouvrent bientôt.',
    en: 'Click a station to open its chapter. Grey stations open soon.',
  },
  start: { fr: 'Commencer le voyage', en: 'Start the journey' },
  backToMap: { fr: '← Plan du réseau', en: '← Network map' },
  line: { fr: 'Ligne', en: 'Line' },
  previous: { fr: 'Précédent', en: 'Previous' },
  next: { fr: 'Suivant', en: 'Next' },
  soonTitle: { fr: 'Station en travaux', en: 'Station under construction' },
  soonText: {
    fr: 'Ce chapitre arrive bientôt. En attendant, commencez par la ligne 1.',
    en: 'This chapter is coming soon. Meanwhile, start with line 1.',
  },
  themeToLight: { fr: 'Passer en mode clair', en: 'Switch to light mode' },
  themeToDark: { fr: 'Passer en mode sombre', en: 'Switch to dark mode' },
  language: { fr: 'Langue', en: 'Language' },
  footer: {
    fr: 'Projet éducatif open source. Aucune donnée collectée.',
    en: 'Open source educational project. No data collected.',
  },
} satisfies Record<string, Localized>

export type UiKey = keyof typeof ui

export function t(key: UiKey, lang: Lang): string {
  return ui[key][lang]
}
