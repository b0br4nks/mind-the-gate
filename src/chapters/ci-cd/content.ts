import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

/** How far the pipeline goes on its own before a human decides. */
export type Mode = 'ci' | 'delivery' | 'deployment'
export const MODES: Mode[] = ['ci', 'delivery', 'deployment']

export type CdStationKey = 'commit' | 'build' | 'test' | 'artifact' | 'staging' | 'prod'

export interface CdStation {
  key: CdStationKey
  name: Localized
  role: Localized
  detail: Localized
  /** Typical duration in the pipeline, in seconds (an example). */
  seconds: number
}

export const stations: CdStation[] = [
  {
    key: 'commit',
    name: { fr: 'Changement', en: 'Change' },
    role: { fr: 'enregistrer', en: 'save' },
    detail: {
      fr: 'Le développeur enregistre son travail dans la version commune. Dans les trois pratiques, c’est ce geste qui démarre tout.',
      en: 'The developer saves their work into the shared version. In all three practices, this gesture starts everything.',
    },
    seconds: 1,
  },
  {
    key: 'build',
    name: { fr: 'Construction', en: 'Build' },
    role: { fr: 'assembler', en: 'assemble' },
    detail: {
      fr: 'Toujours automatique, quelle que soit la pratique. Une construction faite à la main n’est pas de l’intégration continue.',
      en: 'Always automatic, whatever the practice. A build done by hand is not continuous integration.',
    },
    seconds: 42,
  },
  {
    key: 'test',
    name: { fr: 'Tests', en: 'Tests' },
    role: { fr: 'vérifier', en: 'verify' },
    detail: {
      fr: 'Le cœur de l’intégration continue : chaque changement est vérifié dès qu’il arrive. Un échec ici bloque la rame dans les trois pratiques.',
      en: 'The heart of continuous integration: every change is checked as soon as it lands. A failure here stops the train in all three practices.',
    },
    seconds: 18,
  },
  {
    key: 'artifact',
    name: { fr: 'Paquet', en: 'Package' },
    role: { fr: 'emballer', en: 'package' },
    detail: {
      fr: 'En intégration continue seule, l’emballage se fait souvent au moment de la sortie, à la main. Dès la livraison continue, chaque changement vert produit un paquet prêt à partir.',
      en: 'With continuous integration alone, packaging often happens at release time, by hand. From continuous delivery on, every green change produces a package ready to ship.',
    },
    seconds: 6,
  },
  {
    key: 'staging',
    name: { fr: 'Préproduction', en: 'Staging' },
    role: { fr: 'répétition', en: 'rehearsal' },
    detail: {
      fr: 'Une copie de la production où l’on vérifie la version dans des conditions réelles, avant les clients.',
      en: 'A copy of production where the version is checked in real conditions, before customers see it.',
    },
    seconds: 20,
  },
  {
    key: 'prod',
    name: { fr: 'Production', en: 'Production' },
    role: { fr: 'clients', en: 'customers' },
    detail: {
      fr: 'La dernière station. C’est ici que les trois pratiques diffèrent : qui décide d’y envoyer la version.',
      en: 'The last stop. This is where the three practices differ: who decides to send the release here.',
    },
    seconds: 25,
  },
]

/** Index of the last station the pipeline reaches on its own, per mode. */
export const autoUntil: Record<Mode, number> = { ci: 2, delivery: 4, deployment: 5 }

export type Who = 'auto' | 'click' | 'hand'

export function whoRuns(mode: Mode, stationIndex: number): Who {
  if (stationIndex <= autoUntil[mode]) return 'auto'
  return mode === 'delivery' ? 'click' : 'hand'
}

export const modeName: Record<Mode, Localized> = {
  ci: { fr: 'Intégration continue', en: 'Continuous integration' },
  delivery: { fr: 'Livraison continue', en: 'Continuous delivery' },
  deployment: { fr: 'Déploiement continu', en: 'Continuous deployment' },
}

export const modeShort: Record<Mode, Localized> = {
  ci: { fr: 'Intégration', en: 'Integration' },
  delivery: { fr: 'Livraison', en: 'Delivery' },
  deployment: { fr: 'Déploiement', en: 'Deployment' },
}

/** One line per practice: what the pipeline does alone, and what is left to a human. */
export const modeLine: Record<Mode, Localized> = {
  ci: { fr: 'construit et teste, la livraison reste à la main', en: 'builds and tests, shipping stays manual' },
  delivery: { fr: 'prépare tout, un humain donne le feu vert', en: 'prepares everything, a human gives the go' },
  deployment: { fr: 'tout part seul jusqu’aux clients', en: 'everything goes to customers on its own' },
}

export const leadTime: Record<Mode, Localized> = {
  ci: { fr: 'jours ou semaines', en: 'days or weeks' },
  delivery: { fr: 'minutes, plus l’attente du feu vert', en: 'minutes, plus the wait for the go' },
  deployment: { fr: 'quelques minutes', en: 'a few minutes' },
}

/** Where the train stops on its own, per practice. */
export const waitLine: Record<Mode, Localized> = {
  ci: {
    fr: 'Les tests sont verts. Emballer et livrer se fera à la main, à la prochaine sortie.',
    en: 'The tests are green. Packaging and shipping will be done by hand, at the next release.',
  },
  delivery: {
    fr: 'Tout est prêt en préproduction. La version attend un feu vert humain.',
    en: 'Everything is ready in staging. The release is waiting for a human go.',
  },
  deployment: {
    fr: 'Aucun humain dans la boucle : les tests ont décidé.',
    en: 'No human in the loop: the tests decided.',
  },
}

export const STEP = { intro: 0, ci: 1, delivery: 2, deployment: 3, challenge: 4 } as const

export function modeOfStep(stepIndex: number): Mode | null {
  if (stepIndex === STEP.ci) return 'ci'
  if (stepIndex === STEP.delivery) return 'delivery'
  if (stepIndex === STEP.deployment) return 'deployment'
  return null
}

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Trois noms', en: 'Three names' },
    title: { fr: 'Trois pratiques souvent confondues', en: 'Three practices often mixed up' },
    text: {
      fr: 'Intégration continue, livraison continue, déploiement continu : on les confond souvent, et « CD » désigne les deux derniers. Ce qui les distingue, c’est la distance que la rame parcourt seule avant qu’un humain décide.',
      en: 'Continuous integration, continuous delivery, continuous deployment: they are often mixed up, and "CD" means either of the last two. What sets them apart is how far the train goes on its own before a human decides.',
    },
    keyIdea: {
      fr: 'Les trois pratiques diffèrent sur un seul point : la place de la décision humaine.',
      en: 'The three practices differ on one point only: where the human decision sits.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'CI', en: 'CI' },
    title: { fr: 'Intégration continue (CI)', en: 'Continuous integration (CI)' },
    text: {
      fr: 'Chacun intègre son travail dans la version commune plusieurs fois par jour. À chaque changement, le pipeline construit et teste. La mise en production reste un travail à part, fait à la main plus tard.',
      en: 'Everyone merges their work into the shared version several times a day. On every change, the pipeline builds and tests. Shipping to production stays a separate job, done by hand later.',
    },
    keyIdea: {
      fr: 'Intégration continue : chaque changement est construit et testé automatiquement. La livraison, elle, reste manuelle.',
      en: 'Continuous integration: every change is built and tested automatically. Shipping is still manual.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Livraison', en: 'Delivery' },
    title: { fr: 'Livraison continue', en: 'Continuous delivery' },
    text: {
      fr: 'Le pipeline va plus loin : il emballe le paquet et l’installe en préproduction, une copie de la production. La version peut partir à tout moment, il ne manque qu’un clic. Cliquez sur Approuver.',
      en: 'The pipeline goes further: it packages the release and installs it in staging, a copy of production. The version can ship at any moment, all it needs is a click. Click Approve.',
    },
    keyIdea: {
      fr: 'Livraison continue : toujours prêt à livrer, mais un humain choisit le moment.',
      en: 'Continuous delivery: always ready to ship, but a human picks the moment.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Déploiement', en: 'Deployment' },
    title: { fr: 'Déploiement continu', en: 'Continuous deployment' },
    text: {
      fr: 'Plus de clic : chaque changement qui passe tous les tests part en production tout seul. Il faut des tests solides et un retour arrière rapide, car personne ne regarde avant les clients.',
      en: 'No more click: every change that passes all the tests goes to production by itself. It takes solid tests and a fast rollback, because nobody looks before customers do.',
    },
    keyIdea: {
      fr: 'Déploiement continu : les tests sont le seul portique avant les clients.',
      en: 'Continuous deployment: the tests are the only gate before customers.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : à chaque équipe sa pratique', en: 'Challenge: a practice for each team' },
    text: {
      fr: 'Trois équipes décrivent comment elles livrent. Pour chacune, cliquez le portique en pointillés où l’humain décide, ou « Aucun humain ». Puis regardez jusqu’où la rame roule seule.',
      en: 'Three teams describe how they ship. For each one, click the dashed gate where the human decides, or "No human". Then watch how far the train goes alone.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  {
    text: { fr: 'Ce que garantit l’intégration continue', en: 'What continuous integration guarantees' },
    step: STEP.ci,
  },
  {
    text: {
      fr: 'Où placer l’approbation humaine, et ce qu’elle coûte en délai',
      en: 'Where to put human approval, and what it costs in delay',
    },
    step: STEP.delivery,
  },
  {
    text: {
      fr: 'La différence entre livraison continue et déploiement continu',
      en: 'The difference between continuous delivery and continuous deployment',
    },
    step: STEP.deployment,
  },
  {
    text: { fr: 'Choisir la pratique qui convient à une équipe', en: 'Pick the practice that fits a team' },
    step: STEP.challenge,
  },
]

/** The challenge: three teams, and where each one puts its human decision. */
export interface Team {
  who: Localized
  mode: Mode
}

export const teams: Team[] = [
  {
    who: {
      fr: 'Une banque : elle peut livrer n’importe quel jour, mais un responsable valide chaque mise en production.',
      en: 'A bank: it can ship any day, but a manager signs off every production release.',
    },
    mode: 'delivery',
  },
  {
    who: {
      fr: 'Une startup : 30 changements par jour, et chaque changement vert part en production sans que personne ne clique.',
      en: 'A startup: 30 changes a day, and every green change reaches production without anyone clicking.',
    },
    mode: 'deployment',
  },
  {
    who: {
      fr: 'Une équipe produit : chaque changement est construit et testé, mais elle emballe et livre à la main une fois par mois.',
      en: 'A product team: every change is built and tested, but it packages and ships by hand once a month.',
    },
    mode: 'ci',
  },
]

/** What a placement of the human gate means, shown as feedback on every pick. */
export const placement: Record<Mode, Localized> = {
  ci: {
    fr: 'Portique après les tests : emballer et livrer se fait à la main. C’est l’intégration continue.',
    en: 'Gate after the tests: packaging and shipping are done by hand. That is continuous integration.',
  },
  delivery: {
    fr: 'Portique avant la production : tout est prêt, un humain donne le feu vert. C’est la livraison continue.',
    en: 'Gate before production: everything is ready, a human gives the go. That is continuous delivery.',
  },
  deployment: {
    fr: 'Aucun portique humain : chaque changement vert part en production. C’est le déploiement continu.',
    en: 'No human gate: every green change ships. That is continuous deployment.',
  },
}

export const slotLabel: Record<'ci' | 'delivery', Localized> = {
  ci: { fr: 'Placer l’humain après les tests', en: 'Put the human after the tests' },
  delivery: { fr: 'Placer l’humain avant la production', en: 'Put the human before production' },
}

export const text = {
  approve: { fr: 'Approuver la mise en production', en: 'Approve the release' },
  release: { fr: 'Livrer à la main', en: 'Ship by hand' },
  automatic: { fr: 'automatique', en: 'automatic' },
  human: { fr: 'décision humaine', en: 'human decision' },
  question: {
    fr: 'Jusqu’où cette rame ira-t-elle sans humain ?',
    en: 'How far will this train go without a human?',
  },
  threePractices: { fr: 'Trois pratiques', en: 'Three practices' },
  journey: { fr: 'Le trajet', en: 'The journey' },
  delay: { fr: 'Délai jusqu’aux clients', en: 'Time to customers' },
  live: { fr: 'en ligne', en: 'live' },
  waited: { fr: 'Attente humaine', en: 'Human wait' },
  realLife: { fr: 'En vrai', en: 'In real life' },
  pipelineTime: { fr: 'Pipeline', en: 'Pipeline' },
  statusWaiting: { fr: 'en attente', en: 'waiting' },
  statusRunning: { fr: 'en cours', en: 'running' },
  statusLive: { fr: 'en production', en: 'in production' },
  team: { fr: 'Équipe', en: 'Team' },
  nobody: { fr: 'Aucun humain : tout part seul jusqu’en production', en: 'No human: everything goes to production on its own' },
  pickSlot: {
    fr: 'Sur la ligne, cliquez l’emplacement où un humain valide.',
    en: 'On the line, click the spot where a human approves.',
  },
  orNobody: { fr: 'Ou, si personne ne valide :', en: 'Or, if nobody approves:' },
  approveNow: { fr: 'La rame attend votre feu vert.', en: 'The train is waiting for your approval.' },
  right: { fr: 'Exact.', en: 'Correct.' },
  wrong: { fr: 'Ce n’est pas ce que fait cette équipe.', en: 'That is not what this team does.' },
  nextTeam: { fr: 'Équipe suivante', en: 'Next team' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Défi réussi. Ce chapitre est terminé, la station est validée sur le plan.',
    en: 'Challenge solved. This chapter is complete and the station is checked on the map.',
  },
  inspectHint: {
    fr: 'Cliquez une station du schéma pour voir qui la déclenche dans chaque pratique.',
    en: 'Click a station on the diagram to see who triggers it in each practice.',
  },
  whoTable: { fr: 'Qui déclenche chaque station', en: 'Who triggers each station' },
  auto: { fr: 'auto', en: 'auto' },
  click: { fr: 'clic', en: 'click' },
  hand: { fr: 'à la main', en: 'by hand' },
  whyText: {
    fr: 'La pratique choisie fixe le délai entre une idée et sa mise en ligne, et la part de contrôle humain. Plus la décision humaine arrive tôt, plus on attend. Plus elle arrive tard, plus les tests doivent être solides.',
    en: 'The chosen practice sets the delay between an idea and its release, and how much a human controls. The earlier the human decision, the longer the wait. The later it comes, the more solid the tests must be.',
  },
} satisfies Record<string, Localized>

export const whoLabel: Record<Who, Localized> = { auto: text.auto, click: text.click, hand: text.hand }

export const ask: Localized[] = [
  {
    fr: 'Qui décide d’une mise en production aujourd’hui, et combien de temps cela prend-il ?',
    en: 'Who decides on a production release today, and how long does it take?',
  },
  {
    fr: 'Nos tests sont-ils assez solides pour se passer d’un feu vert humain ?',
    en: 'Are our tests solid enough to do without a human go?',
  },
  {
    fr: 'En cas de problème en production, combien de temps faut-il pour revenir en arrière ?',
    en: 'If something goes wrong in production, how long does it take to roll back?',
  },
]
