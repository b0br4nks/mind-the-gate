import type { Localized } from '../../i18n/strings'
import type { StationKey } from '../../data/stations'
import type { ChapterStep, Objective } from '../types'

export interface PipelineStation {
  key: StationKey
  name: Localized
  role: Localized
  detail: Localized
  keyIdea: Localized
  /** What the machine does at this station, in plain words. */
  actions: Localized[]
  /** What a failure here means for the release. */
  ifFails: Localized
  /** Typical duration of the station, in seconds (an example). */
  seconds: number
}

export const stations: PipelineStation[] = [
  {
    key: 'trigger',
    name: { fr: 'Déclencheur', en: 'Trigger' },
    role: { fr: 'démarrer', en: 'start' },
    detail: {
      fr: 'Un événement démarre le pipeline : un développeur enregistre un changement, une demande de relecture est ouverte, ou une heure fixe arrive.',
      en: 'An event starts the pipeline: a developer saves a change, a review request is opened, or a set time comes round.',
    },
    keyIdea: {
      fr: 'Le pipeline démarre tout seul dès qu’un changement arrive, sans que personne ait à le lancer.',
      en: 'The pipeline starts by itself as soon as a change arrives, without anyone having to launch it.',
    },
    actions: [
      {
        fr: 'Un développeur enregistre son changement : « Ajoute une remise de 10 % sur le panier ».',
        en: 'A developer saves their change: “Add a 10% cart discount”.',
      },
      { fr: 'Le pipeline le voit et démarre tout seul.', en: 'The pipeline sees it and starts on its own.' },
    ],
    ifFails: {
      fr: 'Rien ne démarre et le changement attend. C’est rare : en général un réglage du pipeline à corriger.',
      en: 'Nothing starts and the change waits. It is rare: usually a pipeline setting to fix.',
    },
    seconds: 1,
  },
  {
    key: 'build',
    name: { fr: 'Construction', en: 'Build' },
    role: { fr: 'assembler', en: 'assemble' },
    detail: {
      fr: 'Une machine neuve et jetable récupère le code, installe les composants dont l’application a besoin et l’assemble.',
      en: 'A fresh, disposable machine fetches the code, installs the components the application needs and assembles it.',
    },
    keyIdea: {
      fr: 'La machine part de zéro à chaque fois : le résultat ne dépend pas de l’ordinateur d’un développeur.',
      en: 'The machine starts from scratch every time: the result does not depend on a developer’s computer.',
    },
    actions: [
      { fr: 'Réserve une machine neuve.', en: 'Books a fresh machine.' },
      { fr: 'Récupère le code de cette version.', en: 'Fetches the code of this version.' },
      { fr: 'Installe les composants nécessaires.', en: 'Installs the components needed.' },
      { fr: 'Assemble l’application.', en: 'Assembles the application.' },
    ],
    ifFails: {
      fr: 'L’application ne s’assemble pas : un composant manque ou le code contient une faute. La rame s’arrête, rien n’est livré.',
      en: 'The application does not assemble: a component is missing or the code has a mistake. The train stops, nothing ships.',
    },
    seconds: 42,
  },
  {
    key: 'test',
    name: { fr: 'Tests', en: 'Tests' },
    role: { fr: 'vérifier', en: 'verify' },
    detail: {
      fr: 'Des vérifications automatiques contrôlent que tout marche encore. Si une seule échoue, le portique se ferme et la rame s’arrête ici.',
      en: 'Automatic checks make sure everything still works. If a single one fails, the gate closes and the train stops here.',
    },
    keyIdea: {
      fr: 'Un test qui échoue doit arrêter la rame avant la production.',
      en: 'A failing test has to stop the train before production.',
    },
    actions: [
      { fr: 'Lance 128 vérifications automatiques.', en: 'Runs 128 automatic checks.' },
      {
        fr: 'Par exemple : un panier de 100 € avec la remise doit coûter 90 €.',
        en: 'For example: a 100 € cart with the discount must cost 90 €.',
      },
      { fr: '128 réussies, aucun échec : le portique s’ouvre.', en: '128 passed, no failure: the gate opens.' },
    ],
    ifFails: {
      fr: 'Une vérification a trouvé un comportement faux. La rame s’arrête avant la production et l’équipe corrige.',
      en: 'A check found a wrong behavior. The train stops before production and the team fixes it.',
    },
    seconds: 18,
  },
  {
    key: 'artifact',
    name: { fr: 'Paquet', en: 'Package' },
    role: { fr: 'emballer', en: 'package' },
    detail: {
      fr: 'L’application assemblée est emballée et numérotée, comme un colis scellé. Ce paquet sera ensuite installé sur les serveurs.',
      en: 'The assembled application is packed and numbered, like a sealed parcel. This package will then be installed on the servers.',
    },
    keyIdea: {
      fr: 'On fabrique le paquet une seule fois, puis on installe exactement le même partout.',
      en: 'The package is made once, then the exact same one is installed everywhere.',
    },
    actions: [
      { fr: 'Emballe l’application dans un paquet unique.', en: 'Packs the application into a single package.' },
      { fr: 'Lui donne un numéro : v1.4.2.', en: 'Gives it a number: v1.4.2.' },
      { fr: 'Le range dans l’entrepôt des paquets.', en: 'Stores it in the package warehouse.' },
    ],
    ifFails: {
      fr: 'Le paquet n’a pas pu être fabriqué ou rangé. Rien n’est livré, on relance.',
      en: 'The package could not be made or stored. Nothing ships, the run is restarted.',
    },
    seconds: 6,
  },
  {
    key: 'deploy',
    name: { fr: 'Déploiement', en: 'Deploy' },
    role: { fr: 'livrer', en: 'ship' },
    detail: {
      fr: 'Au terminus, la production, le paquet est installé sur les serveurs et les clients voient la nouvelle version.',
      en: 'At the last stop, production, the package is installed on the servers and customers get the new version.',
    },
    keyIdea: {
      fr: 'Quand toutes les stations sont automatisées, une mise en production devient une opération ordinaire.',
      en: 'When every station is automated, a release becomes an ordinary operation.',
    },
    actions: [
      { fr: 'Installe le paquet v1.4.2 sur les serveurs.', en: 'Installs package v1.4.2 on the servers.' },
      { fr: 'Vérifie que le site répond.', en: 'Checks that the site answers.' },
      { fr: 'Les clients voient la remise.', en: 'Customers see the discount.' },
    ],
    ifFails: {
      fr: 'L’installation a échoué. La version précédente reste en ligne, ou l’équipe revient en arrière.',
      en: 'The install failed. The previous version stays live, or the team rolls back.',
    },
    seconds: 25,
  },
]

export const PLAYGROUND = stations.length + 1
export const CHALLENGE = stations.length + 2

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Départ', en: 'Depot' },
    title: { fr: 'Une ligne de métro pour votre code', en: 'A metro line for your code' },
    text: {
      fr: 'Un pipeline est une suite d’étapes automatiques qu’un changement traverse, de l’ordinateur d’un développeur jusqu’aux clients. Sur ce schéma, le changement est une rame qui attend au dépôt.',
      en: 'A pipeline is a series of automatic steps a change goes through, from a developer’s computer to customers. On this diagram, the change is a train waiting at the depot.',
    },
    keyIdea: {
      fr: 'Un pipeline fait les mêmes étapes, dans le même ordre, à chaque changement, sans qu’un humain ait à y penser.',
      en: 'A pipeline runs the same steps, in the same order, for every change, without a human having to remember them.',
    },
    kind: 'concept',
  },
  ...stations.map(
    (s): ChapterStep => ({ short: s.name, title: s.name, text: s.detail, keyIdea: s.keyIdea, kind: 'concept' }),
  ),
  {
    short: { fr: 'À vous', en: 'Your turn' },
    title: { fr: 'À vous de conduire', en: 'Your turn to drive' },
    text: {
      fr: 'Lancez le pipeline une première fois. Cassez ensuite un test, relancez, puis regardez où la rame s’arrête et ce que dit le rapport.',
      en: 'Run the pipeline a first time. Then break a test, run it again, and see where the train stops and what the report says.',
    },
    keyIdea: {
      fr: 'Quand le pipeline s’arrête sur un test rouge, le bug reste hors de la production.',
      en: 'When the pipeline stops on a red test, the bug stays out of production.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : qui arrête la rame ?', en: 'Challenge: who stops the train?' },
    text: {
      fr: 'Trois changements arrivent, chacun avec sa particularité. Pour chacun, cliquez la bonne station sur le schéma.',
      en: 'Three changes arrive, each with a twist. For each one, click the right station on the diagram.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  {
    text: {
      fr: 'Ce qu’est un pipeline et pourquoi il tourne tout seul',
      en: 'What a pipeline is and why it runs on its own',
    },
    step: 0,
  },
  {
    text: {
      fr: 'Le rôle du déclencheur, de la construction et des tests',
      en: 'What the trigger, the build and the tests are for',
    },
    step: 3,
  },
  {
    text: {
      fr: 'Pourquoi on livre un paquet numéroté',
      en: 'Why you ship a numbered package',
    },
    step: 4,
  },
  {
    text: {
      fr: 'Ce que voient les clients quand la rame arrive en production',
      en: 'What customers see when the train reaches production',
    },
    step: 5,
  },
  {
    text: {
      fr: 'Comment un test qui échoue protège la production',
      en: 'How a failing test protects production',
    },
    step: PLAYGROUND,
  },
]

export interface Question {
  prompt: Localized
  answer: StationKey
  /** Does the train get stopped there (block) or just pass through (pass)? */
  tone: 'block' | 'pass'
  explain: Localized
  hint: Localized
}

export const questions: Question[] = [
  {
    prompt: {
      fr: 'Changement 1 : un composant dont l’application a besoin est introuvable, il a été retiré d’Internet. Où la rame s’arrête-t-elle ?',
      en: 'Change 1: a component the application needs cannot be found, it was removed from the internet. Where does the train stop?',
    },
    answer: 'build',
    tone: 'block',
    explain: {
      fr: 'La construction installe les composants. S’il en manque un, elle échoue tout de suite, avant même les tests.',
      en: 'The build installs the components. If one is missing, it fails right away, before the tests even run.',
    },
    hint: {
      fr: 'Indice : à quelle station installe-t-on les composants ?',
      en: 'Hint: at which station are the components installed?',
    },
  },
  {
    prompt: {
      fr: 'Changement 2 : la remise de 10 % est mal calculée, le panier affiche un mauvais total. Qui le détecte ?',
      en: 'Change 2: the 10% discount is computed wrong and the cart shows a bad total. Who catches it?',
    },
    answer: 'test',
    tone: 'block',
    explain: {
      fr: 'L’application s’assemble très bien : seule une vérification du total peut voir l’erreur.',
      en: 'The application assembles just fine: only a check of the total can see the mistake.',
    },
    hint: {
      fr: 'Indice : l’application fonctionne, mais le résultat est faux.',
      en: 'Hint: the application runs, but the result is wrong.',
    },
  },
  {
    prompt: {
      fr: 'Changement 3 : tout est vert. Quelle station fabrique ce qui sera installé sur les serveurs ?',
      en: 'Change 3: everything is green. Which station makes what will be installed on the servers?',
    },
    answer: 'artifact',
    tone: 'pass',
    explain: {
      fr: 'Le paquet est fabriqué une seule fois, puis ce même paquet est installé partout.',
      en: 'The package is made once, then that same package is installed everywhere.',
    },
    hint: {
      fr: 'Indice : les serveurs reçoivent une application déjà emballée.',
      en: 'Hint: the servers receive an application that is already packed.',
    },
  },
]

export const text = {
  depot: { fr: 'dépôt', en: 'depot' },
  run: { fr: 'Lancer le pipeline', en: 'Run the pipeline' },
  breakTest: { fr: 'Casser un test', en: 'Break a test' },
  idle: {
    fr: 'Prêt. Lancez le pipeline pour voir chaque station travailler.',
    en: 'Ready. Run the pipeline to watch each station work.',
  },
  passed: {
    fr: 'Arrivé en production. Toutes les stations sont vertes, sans intervention humaine.',
    en: 'Reached production. Every station is green, with no human involved.',
  },
  blocked: {
    fr: 'La rame s’arrête à la station Tests et le bug n’atteint pas les clients.',
    en: 'The train stops at Tests and the bug does not reach customers.',
  },
  failDetail: {
    fr: 'Vérification échouée : un panier de 100 € avec la remise devait coûter 90 €, il coûte 100 €.',
    en: 'Check failed: a 100 € cart with the discount should cost 90 €, it costs 100 €.',
  },
  report: { fr: 'Rapport du pipeline', en: 'Pipeline report' },
  change: { fr: 'Le changement', en: 'The change' },
  what: { fr: 'Quoi', en: 'What' },
  commit: { fr: 'ajoute une remise de 10 % sur le panier', en: 'adds a 10% cart discount' },
  newVersion: { fr: 'Nouvelle version', en: 'New version' },
  inProd: { fr: 'En production', en: 'In production' },
  waiting: { fr: 'en attente', en: 'waiting' },
  statusRunning: { fr: 'en cours', en: 'running' },
  statusPassed: { fr: 'réussi', en: 'passed' },
  statusFailed: { fr: 'échoué', en: 'failed' },
  question: { fr: 'Question', en: 'Question' },
  clickStation: { fr: 'Cliquez la station sur la ligne.', en: 'Click the station on the line.' },
  wrong: { fr: 'Pas tout à fait.', en: 'Not quite.' },
  right: { fr: 'Exact.', en: 'Correct.' },
  nextQuestion: { fr: 'Question suivante', en: 'Next question' },
  solved: {
    fr: 'Défi réussi. Ce chapitre est terminé, la station est validée sur le plan.',
    en: 'Challenge solved. This chapter is complete and the station is checked on the map.',
  },
  finish: { fr: 'Terminer', en: 'Finish' },
  inspectHint: {
    fr: 'Cliquez une station du schéma pour voir ce qui s’y passe.',
    en: 'Click a station on the diagram to see what happens there.',
  },
  whatHappens: { fr: 'Ce que fait la machine', en: 'What the machine does' },
  ifFails: { fr: 'Si cette station échoue', en: 'If this station fails' },
  whyText: {
    fr: 'Le pipeline est la chaîne de fabrication du logiciel. Quand il est fiable, l’équipe peut livrer plusieurs fois par jour sans stress, et chaque livraison laisse une trace.',
    en: 'The pipeline is the software’s production line. When it is reliable, the team can ship several times a day without stress, and every release leaves a record.',
  },
} satisfies Record<string, Localized>

export const ask: Localized[] = [
  {
    fr: 'Combien de temps met un changement pour aller jusqu’en production ?',
    en: 'How long does a change take to reach production?',
  },
  {
    fr: 'Quand un test échoue, qui est prévenu, et en combien de temps ?',
    en: 'When a test fails, who is told, and how fast?',
  },
  {
    fr: 'Installe-t-on en production exactement le paquet qui a été testé ?',
    en: 'Do we install in production exactly the package that was tested?',
  },
]

/** Which station a concept step is about, if any. */
export function stationOfStep(stepIndex: number): PipelineStation | null {
  return stepIndex >= 1 && stepIndex <= stations.length ? stations[stepIndex - 1] : null
}
