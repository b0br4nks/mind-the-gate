import type { DetailNotes } from '../../components/ui/PlainDetail'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { strict: 0, tune: 1, challenge: 2 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Trop sensible', en: 'Too sensitive' },
    title: { fr: 'Un portique qui sonne tout le temps', en: 'A gate that rings all the time' },
    text: {
      fr: 'Un détecteur de fumée qui sonne à chaque tartine grillée finit sans pile. Ici, le portique arrête toutes les versions qui ont un problème, même un détail.',
      en: 'A smoke detector that rings at every slice of toast ends up without a battery. Here, the gate stops every version that has a problem, even a detail.',
    },
    keyIdea: {
      fr: 'Un contrôle qui bloque tout finit débranché, et ne protège plus de rien.',
      en: 'A check that blocks everything ends up unplugged, and no longer protects from anything.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Le réglage', en: 'The setting' },
    title: { fr: 'Régler le portique', en: 'Setting the gate' },
    text: {
      fr: 'Les cinq mêmes versions reviennent. Choisissez ce que le portique arrête, et regardez où va chaque rame. Vous pouvez changer de réglage autant que vous voulez.',
      en: 'The same five versions come back. Choose what the gate stops, and watch where each train goes. You can change the setting as often as you like.',
    },
    keyIdea: {
      fr: 'On arrête ce qui est dangereux. Le reste passe, avec une note pour le corriger.',
      en: 'Stop what is dangerous. The rest goes through, with a note to fix it.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : trois sites, trois réglages', en: 'Challenge: three sites, three settings' },
    text: {
      fr: 'Les trois mêmes versions se présentent sur trois sites différents. Réglez le portique pour chacun.',
      en: 'The same three versions show up on three different sites. Set the gate for each one.',
    },
    keyIdea: {
      fr: 'Le bon réglage dépend de ce qui arrive si le problème passe.',
      en: 'The right setting depends on what happens if the problem gets through.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Pourquoi un contrôle trop strict devient inutile', en: 'Why a check that is too strict becomes useless' }, step: STEP.strict },
  { text: { fr: 'Comment arrêter le danger sans bloquer l’équipe', en: 'How to stop the danger without blocking the team' }, step: STEP.tune },
  { text: { fr: 'Comment adapter le réglage à ce que le site risque', en: 'How to adapt the setting to what the site risks' }, step: STEP.challenge },
]

export type Severity = 1 | 2 | 3
export const severities: Record<Severity, Localized> = {
  1: { fr: 'détail', en: 'minor' },
  2: { fr: 'moyen', en: 'medium' },
  3: { fr: 'grave', en: 'severe' },
}

export type Setting = 'all' | 'medium' | 'severe' | 'none'
export const SETTINGS: Setting[] = ['all', 'medium', 'severe', 'none']

/** `from` is the lowest severity the gate stops; `gate` is written above it. */
export const settings: Record<Setting, { from: number; name: Localized; gate: Localized }> = {
  all: { from: 1, name: { fr: 'Tout', en: 'All' }, gate: { fr: 'arrête tout', en: 'stops all' } },
  medium: { from: 2, name: { fr: 'Moyen et grave', en: 'Medium and severe' }, gate: { fr: 'moyen et grave', en: 'medium and severe' } },
  severe: { from: 3, name: { fr: 'Grave', en: 'Severe' }, gate: { fr: 'arrête le grave', en: 'stops severe' } },
  none: { from: 4, name: { fr: 'Rien', en: 'Nothing' }, gate: { fr: 'laisse tout passer', en: 'stops nothing' } },
}

export interface Version {
  name: Localized
  severity: Severity
}

export interface Site {
  title: Localized
  ask: Localized
  /** The lowest severity that really hurts this site: the only right setting starts there. */
  need: Severity
  versions: Version[]
  /** Left out when the strictest setting is the right one. */
  strict?: Localized
  loose: Localized
  right: Localized
}

const typo: Version = { name: { fr: 'Texte mal écrit', en: 'Badly written text' }, severity: 1 }
const slow: Version = { name: { fr: 'Page lente', en: 'Slow page' }, severity: 2 }

export const week: Site = {
  title: { fr: 'Que doit arrêter le portique ?', en: 'What should the gate stop?' },
  ask: { fr: 'Choisissez un réglage, les rames partent aussitôt.', en: 'Choose a setting, the trains leave at once.' },
  need: 3,
  versions: [
    typo,
    slow,
    { name: { fr: 'Bouton de travers', en: 'Crooked button' }, severity: 1 },
    { name: { fr: 'Clients exposés', en: 'Exposed customers' }, severity: 3 },
    { name: { fr: 'Couleur trop pâle', en: 'Pale color' }, severity: 1 },
  ],
  strict: { fr: 'Des rames sans danger attendent. L’équipe finira par débrancher le portique.', en: 'Harmless trains are waiting. The team will end up unplugging the gate.' },
  loose: { fr: 'La version « Clients exposés » est arrivée en prod.', en: 'The "Exposed customers" version reached production.' },
  right: { fr: 'Le danger est arrêté. Le reste passe et sera corrigé plus tard.', en: 'The danger is stopped. The rest goes through and will be fixed later.' },
}

const versions: Version[] = [typo, slow, { name: { fr: 'Accès ouvert', en: 'Open access' }, severity: 3 }]

export const sites: Site[] = [
  {
    title: { fr: 'Site 1 / 3 : un blog de recettes', en: 'Site 1 / 3: a recipe blog' },
    ask: { fr: 'Ni compte, ni paiement. L’équipe publie dix fois par jour.', en: 'No accounts, no payments. The team publishes ten times a day.' },
    need: 3,
    versions,
    strict: { fr: 'Sur un blog, une page lente ou une faute ne blesse personne. L’équipe attend pour rien.', en: 'On a blog, a slow page or a typo hurts nobody. The team is waiting for nothing.' },
    loose: { fr: 'L’accès ouvert est passé : n’importe qui peut modifier les recettes.', en: 'The open access went through: anyone can change the recipes.' },
    right: { fr: 'L’accès ouvert est arrêté, et l’équipe publie à son rythme.', en: 'The open access is stopped, and the team publishes at its own pace.' },
  },
  {
    title: { fr: 'Site 2 / 3 : une boutique avec paiement', en: 'Site 2 / 3: a shop with payments' },
    ask: { fr: 'Quand la page est lente, des clients cliquent et paient deux fois.', en: 'When the page is slow, customers click and pay twice.' },
    need: 2,
    versions,
    strict: { fr: 'Une faute dans un texte n’empêche personne de payer. Cette rame attend pour rien.', en: 'A typo does not stop anyone from paying. That train is waiting for nothing.' },
    loose: { fr: 'La page lente est passée : des clients ont payé deux fois.', en: 'The slow page went through: customers paid twice.' },
    right: { fr: 'Les paiements sont protégés. La faute de texte passe et sera corrigée.', en: 'Payments are protected. The typo goes through and will be fixed.' },
  },
  {
    title: { fr: 'Site 3 / 3 : un hôpital', en: 'Site 3 / 3: a hospital' },
    ask: { fr: 'Le site affiche les doses de médicaments aux infirmiers.', en: 'The site shows medicine doses to the nurses.' },
    need: 1,
    versions,
    loose: { fr: 'Le texte mal écrit est passé, et une dose affichée est fausse.', en: 'The badly written text went through, and a dose on screen is wrong.' },
    right: { fr: 'Ici, même une faute de texte est dangereuse. Attendre vaut mieux que se tromper de dose.', en: 'Here, even a typo is dangerous. Waiting is better than getting a dose wrong.' },
  },
]

export const gate = {
  name: { fr: 'Le portique', en: 'The gate' },
  body: {
    fr: 'Il lit le résultat des contrôles, puis applique une règle écrite : arrêter la version, ou la laisser passer avec une note. Les problèmes du jeu sont des exemples simplifiés.',
    en: 'It reads the results of the checks, then applies a written rule: stop the version, or let it through with a note. The problems in the game are simplified examples.',
  },
} as const

interface Section {
  title: Localized
  body: Localized
  link?: Localized
  url?: string
}

/** Target, the flaws really used by attackers, then exceptions. */
export const sections: Section[] = [
  {
    title: { fr: 'Prévenir ne suffit pas : Target', en: 'A warning is not enough: Target' },
    body: {
      fr: 'Fin 2013, des pirates entrent chez Target, une chaîne de magasins américaine. L’outil de détection les voit et prévient, mais personne n’agit. Il savait aussi les arrêter tout seul : l’équipe avait désactivé cette option. 40 millions de numéros de cartes bancaires sont volés.',
      en: 'In late 2013, hackers get into Target, a US store chain. The detection tool sees them and warns, but nobody acts. It could also stop them by itself: the team had switched that option off. 40 million bank card numbers are stolen.',
    },
    link: { fr: 'CBS News, 13 mars 2014', en: 'CBS News, 13 March 2014' },
    url: 'https://www.cbsnews.com/news/target-ignored-systems-hacking-warnings-report-says/',
  },
  {
    title: { fr: 'La gravité ne dit pas tout', en: 'Severity does not say it all' },
    body: {
      fr: 'D’après l’agence américaine CISA, moins de 4 % des failles connues ont été utilisées dans de vraies attaques. Elle en publie la liste : ces failles passent avant les autres.',
      en: 'According to the US agency CISA, fewer than 4% of known flaws have been used in real attacks. It publishes the list: those flaws come before the others.',
    },
    link: { fr: 'CISA, directive 22-01', en: 'CISA, directive 22-01' },
    url: 'https://www.cisa.gov/news-events/directives/bod-22-01-reducing-significant-risk-known-exploited-vulnerabilities',
  },
  {
    title: { fr: 'En cas d’urgence : l’exception', en: 'In an emergency: the exception' },
    body: {
      fr: 'Parfois, une version doit partir malgré le portique. On ne change pas le réglage : on ouvre une exception, avec un nom, une raison et une date de fin. Sans date, elle devient un trou permanent.',
      en: 'Sometimes a version has to leave despite the gate. The setting stays as it is: an exception is opened, with a name, a reason and an end date. Without a date, it becomes a permanent hole.',
    },
  },
]

export const notes: DetailNotes = {
  hint: gate.body,
  why: {
    fr: 'Ce réglage est une décision d’entreprise autant que de technique : il fixe le risque que l’on accepte et le retard que l’on accepte. Il doit être discuté, écrit et revu.',
    en: 'This setting is a company decision as much as a technical one: it sets the risk you accept and the delay you accept. It has to be discussed, written down and reviewed.',
  },
  ask: [
    { fr: 'Qui a choisi le réglage de notre portique, et quand ?', en: 'Who chose the setting of our gate, and when?' },
    { fr: 'Combien de blocages le mois dernier, et combien étaient inutiles ?', en: 'How many blocks last month, and how many were useless?' },
    { fr: 'Combien d’exceptions sont ouvertes, et laquelle est la plus ancienne ?', en: 'How many exceptions are open, and which is the oldest?' },
  ],
  tools: {
    fr: 'Les outils de contrôle (Trivy, Snyk, GitHub, GitLab) ont chacun leur réglage de gravité. Open Policy Agent et Kyverno appliquent des règles écrites à toutes les mises en prod.',
    en: 'Checking tools (Trivy, Snyk, GitHub, GitLab) each have their own severity setting. Open Policy Agent and Kyverno apply written rules to every production release.',
  },
  terms: {
    fr: 'portique à règles : policy gate, quality gate|points de gravité : score CVSS|déjà utilisée par des attaquants : catalogue KEV, score EPSS|composant jamais utilisé : analyse d’atteignabilité (reachability)|exception : waiver, acceptation de risque',
    en: 'rule-based gate: policy gate, quality gate|severity: CVSS score|already used by attackers: KEV catalog, EPSS score|exception: waiver, risk acceptance',
  },
}

export const text = {
  lineLabel: { fr: 'Les versions de la semaine devant le portique', en: 'The week’s versions in front of the gate' },
  prod: { fr: 'Prod', en: 'Prod' },
  gate: { fr: 'portique', en: 'gate' },
  off: { fr: 'débranché', en: 'unplugged' },
  dial: { fr: 'Ce que le portique arrête', en: 'What the gate stops' },
  ride: { fr: 'Faire passer la semaine', en: 'Run the week' },
  unplug: { fr: 'Débrancher le portique', en: 'Unplug the gate' },
  next: { fr: 'Site suivant', en: 'Next site' },
  outcomes: {
    stopped: { fr: 'arrêté', en: 'stopped' },
    waiting: { fr: 'attend', en: 'waiting' },
    passed: { fr: 'à corriger', en: 'to fix' },
    danger: { fr: 'en prod', en: 'live' },
  },
  verdicts: {
    strict: { fr: 'Trop strict.', en: 'Too strict.' },
    loose: { fr: 'Trop souple.', en: 'Too loose.' },
    right: { fr: 'Bien réglé.', en: 'Well set.' },
  },
  strict: {
    ask: {
      title: { fr: 'Cinq versions partent cette semaine.', en: 'Five versions leave this week.' },
      body: { fr: 'Chacune a un petit ou un gros problème. Le portique arrête tout.', en: 'Each has a small or a big problem. The gate stops everything.' },
    },
    ride: {
      title: { fr: 'Les rames arrivent au portique.', en: 'The trains reach the gate.' },
      body: { fr: 'Il les contrôle une par une.', en: 'It checks them one by one.' },
    },
    held: {
      title: { fr: 'Cinq rames arrêtées sur cinq.', en: 'Five trains out of five stopped.' },
      body: { fr: 'L’équipe est bloquée pour un bouton de travers. Elle en a assez.', en: 'The team is stuck because of a crooked button. They have had enough.' },
    },
    release: {
      title: { fr: 'Le portique est débranché.', en: 'The gate is unplugged.' },
      body: { fr: 'Plus rien n’arrête les rames.', en: 'Nothing stops the trains any more.' },
    },
    end: {
      title: { fr: 'La version dangereuse est passée aussi.', en: 'The dangerous version went through too.' },
      body: { fr: '« Clients exposés » est en prod, au milieu des détails.', en: '"Exposed customers" is in production, among the details.' },
    },
  },
} as const
