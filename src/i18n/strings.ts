export type Lang = 'fr' | 'en'

export type Localized = Record<Lang, string>

const ui = {
  brand: { fr: 'Prochain arrêt : Prod', en: 'Next Stop: Prod' },
  tagline: {
    fr: 'Un cours interactif et gratuit sur les pipelines CI/CD et le DevSecOps',
    en: 'A free, interactive course on CI/CD pipelines and DevSecOps',
  },
  heroTitle: {
    fr: 'Suivez un commit comme une rame de métro, de votre clavier jusqu’à la prod.',
    en: 'Follow a commit like a metro train, from your keyboard to production.',
  },
  heroText: {
    fr: "Suivez votre code jusqu'en production. En chemin, vous apprendrez à construire un pipeline, à le casser, puis à le défendre contre de vraies attaques.",
    en: 'Ride your code all the way to production. Along the way you will build a pipeline, break it, then defend it against real attacks.',
  },
  mapTitle: { fr: 'Plan du réseau', en: 'Network map' },
  interchange: { fr: 'Correspondance', en: 'Interchange' },
  mapHint: {
    fr: 'Survolez une station pour un aperçu, cliquez pour ouvrir le chapitre.',
    en: 'Hover a station for a preview, click to open its chapter.',
  },
  start: { fr: 'Commencer le voyage', en: 'Start the journey' },
  open: { fr: 'Ouvrir', en: 'Open' },
  soon: { fr: 'Bientôt', en: 'Soon' },
  line: { fr: 'Ligne', en: 'Line' },
  station: { fr: 'Station', en: 'Station' },
  stations: { fr: 'stations', en: 'stations' },
  lines: { fr: 'lignes', en: 'lines' },
  openNow: { fr: 'ouverte', en: 'open' },
  previous: { fr: 'Retour', en: 'Back' },
  next: { fr: 'Suivant', en: 'Next' },
  step: { fr: 'Étape', en: 'Step' },
  of: { fr: 'sur', en: 'of' },
  steps: { fr: 'étapes', en: 'steps' },
  inThisChapter: { fr: 'Dans ce chapitre', en: 'In this chapter' },
  kindConcept: { fr: 'Concept', en: 'Concept' },
  kindPractice: { fr: 'Pratique', en: 'Practice' },
  kindChallenge: { fr: 'Défi', en: 'Challenge' },
  keyIdea: { fr: 'Idée clé', en: 'Key idea' },
  source: { fr: 'Source', en: 'Source' },
  replay: { fr: 'Rejouer', en: 'Replay' },
  pause: { fr: 'Pause', en: 'Pause' },
  play: { fr: 'Lecture', en: 'Play' },
  detail: { fr: 'Détail', en: 'Detail' },
  objectives: { fr: 'Objectifs', en: 'Objectives' },
  youWillLearn: { fr: 'Vous allez apprendre', en: 'You will learn' },
  seen: { fr: 'Vu', en: 'Seen' },
  project: { fr: 'Projet', en: 'Project' },
  ciSyntax: { fr: 'Syntaxe CI', en: 'CI syntax' },
  progress: { fr: 'Progression', en: 'Progress' },
  minutes: { fr: 'min', en: 'min' },
  beginner: { fr: 'Débutant', en: 'Beginner' },
  keysStep: { fr: 'étape', en: 'step' },
  keysReplay: { fr: 'rejouer', en: 'replay' },
  keysPause: { fr: 'pause', en: 'pause' },
  openMenu: { fr: 'Ouvrir le plan des lignes', en: 'Open the line map' },
  closeMenu: { fr: 'Fermer le plan des lignes', en: 'Close the line map' },
  soonTitle: { fr: 'Station en travaux', en: 'Station under construction' },
  soonText: {
    fr: 'Ce chapitre arrive bientôt. En attendant, continuez sur la ligne 1.',
    en: 'This chapter is coming soon. Meanwhile, keep riding line 1.',
  },
  backToMap: { fr: 'Plan du réseau', en: 'Network map' },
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
