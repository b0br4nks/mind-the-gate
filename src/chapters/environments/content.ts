import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { envs: 0, promote: 1, config: 2, incident: 3, rollback: 4, challenge: 5 } as const

export type EnvKey = 'dev' | 'staging' | 'prod'
export const ENVS: EnvKey[] = ['dev', 'staging', 'prod']

export interface EnvDef {
  key: EnvKey
  name: Localized
  role: Localized
  detail: Localized
  config: { DATABASE_URL: string; LOG_LEVEL: string; REPLICAS: string }
}

export const envs: EnvDef[] = [
  {
    key: 'dev',
    name: { fr: 'Dev', en: 'Dev' },
    role: { fr: 'développeurs', en: 'developers' },
    detail: {
      fr: 'Le terrain de jeu de l’équipe. Chaque commit vert y arrive tout de suite. Données factices, logs très bavards, une seule machine.',
      en: 'The team’s playground. Every green commit lands here right away. Fake data, very chatty logs, a single machine.',
    },
    config: { DATABASE_URL: 'postgres://db-dev/shop', LOG_LEVEL: 'debug', REPLICAS: '1' },
  },
  {
    key: 'staging',
    name: { fr: 'Staging', en: 'Staging' },
    role: { fr: 'répétition', en: 'rehearsal' },
    detail: {
      fr: 'Une copie de la prod, aussi fidèle que possible : même infrastructure, données proches du réel. On y fait la répétition générale avant les utilisateurs.',
      en: 'A copy of production, as faithful as possible: same infrastructure, data close to real. The dress rehearsal before users.',
    },
    config: { DATABASE_URL: 'postgres://db-staging/shop', LOG_LEVEL: 'info', REPLICAS: '2' },
  },
  {
    key: 'prod',
    name: { fr: 'Prod', en: 'Prod' },
    role: { fr: 'utilisateurs', en: 'users' },
    detail: {
      fr: 'Les vrais utilisateurs, les vraies données, le vrai trafic. Tout ce qui arrive ici doit avoir passé les étapes précédentes.',
      en: 'Real users, real data, real traffic. Everything that arrives here must have passed the earlier stops.',
    },
    config: { DATABASE_URL: 'postgres://db-prod/shop', LOG_LEVEL: 'warn', REPLICAS: '6' },
  },
]

export const CONFIG_KEYS = ['DATABASE_URL', 'LOG_LEVEL', 'REPLICAS'] as const

export const checksum: Record<string, string> = {
  'v1.4.2': 'sha256:5d1e…c07a',
  'v1.4.3': 'sha256:9f3c…4be1',
  'v1.4.4': 'sha256:2a7b…e90d',
  'v1.4.5': 'sha256:b84d…17c2',
}

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Environnements', en: 'Environments' },
    title: { fr: 'Trois environnements', en: 'Three environments' },
    text: {
      fr: 'Entre le build et les utilisateurs, la rame s’arrête dans plusieurs environnements : des copies de l’application qui servent à autre chose. Dev pour l’équipe, staging pour la répétition, prod pour les vrais clients.',
      en: 'Between the build and users, the train stops at several environments: copies of the app that serve different purposes. Dev for the team, staging for the rehearsal, prod for real customers.',
    },
    keyIdea: {
      fr: 'Plus on approche de la prod, plus l’environnement ressemble au réel, et plus une erreur y coûte cher.',
      en: 'The closer you get to production, the more the environment looks like the real thing, and the more a mistake costs there.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Promotion', en: 'Promotion' },
    title: { fr: 'Promouvoir le même artefact', en: 'Promoting the same artifact' },
    text: {
      fr: 'La v1.4.3 est construite une seule fois. Le même fichier passe ensuite de dev à staging puis à la prod. Regardez son empreinte (checksum) : identique à chaque arrêt.',
      en: 'v1.4.3 is built once. That same file then moves from dev to staging to production. Watch its fingerprint (checksum): identical at every stop.',
    },
    keyIdea: {
      fr: 'L’artefact est construit une fois, puis promu tel quel : la prod reçoit exactement le fichier testé en staging.',
      en: 'The artifact is built once, then promoted as is: production gets exactly the file that was tested in staging.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Configuration', en: 'Configuration' },
    title: { fr: 'Même artefact, autre configuration', en: 'Same artifact, different settings' },
    text: {
      fr: 'Si le fichier est identique, comment parle-t-il à la bonne base de données ? Par la configuration, fournie par l’environnement au démarrage : adresse de la base, niveau de logs, nombre de machines.',
      en: 'If the file is identical, how does it talk to the right database? Through configuration, provided by the environment at startup: database address, log level, number of machines.',
    },
    keyIdea: {
      fr: 'Le code lit sa configuration au démarrage, et chaque environnement fournit la sienne.',
      en: 'The code reads its configuration at startup, and each environment provides its own.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Incident', en: 'Incident' },
    title: { fr: 'Incident en prod', en: 'Production incident' },
    text: {
      fr: 'La v1.4.4 passe dev et staging sans souci. En prod, le taux d’erreur grimpe : le vrai trafic trouve ce que staging n’avait pas vu.',
      en: 'v1.4.4 goes through dev and staging without trouble. In production, the error rate climbs: real traffic finds what staging missed.',
    },
    keyIdea: {
      fr: 'Aucun environnement de test ne reproduit parfaitement la prod. Il faut savoir revenir en arrière, vite.',
      en: 'No test environment perfectly matches production. You must be able to roll back, fast.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Rollback', en: 'Rollback' },
    title: { fr: 'À vous : promouvez, puis revenez en arrière', en: 'Your turn: promote, then roll back' },
    text: {
      fr: 'Promouvez la v1.4.4 environnement par environnement. Quand le taux d’erreur grimpe en prod, déclenchez le rollback : la v1.4.3, déjà construite et testée, reprend sa place. Comptez les requêtes perdues.',
      en: 'Promote v1.4.4 one environment at a time. When the error rate climbs in production, trigger the rollback: v1.4.3, already built and tested, takes its place back. Count the lost requests.',
    },
    keyIdea: {
      fr: 'Un rollback réutilise un artefact connu. Il prend des secondes, là où un correctif en urgence prend des dizaines de minutes.',
      en: 'A rollback reuses a known artifact. It takes seconds, where an emergency fix takes tens of minutes.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : la bonne voie', en: 'Challenge: the right track' },
    text: {
      fr: 'Trois situations d’équipe. Pour chacune, cliquez l’environnement en cause, ou choisissez la bonne réaction.',
      en: 'Three team situations. For each one, click the environment at fault, or pick the right reaction.',
    },
    keyIdea: {
      fr: 'Comparer les empreintes et les configurations d’un environnement à l’autre suffit souvent à trouver la cause.',
      en: 'Comparing fingerprints and configurations from one environment to the next is often enough to find the cause.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'À quoi servent dev, staging et prod', en: 'What dev, staging and prod are for' }, step: STEP.envs },
  {
    text: { fr: 'Pourquoi on promeut le même artefact', en: 'Why you promote the same artifact' },
    step: STEP.promote,
  },
  {
    text: {
      fr: 'Séparer le code de la configuration de chaque environnement',
      en: 'Keep code apart from each environment’s configuration',
    },
    step: STEP.config,
  },
  {
    text: { fr: 'Revenir en arrière en quelques secondes', en: 'Roll back in a few seconds' },
    step: STEP.rollback,
  },
]

/** End challenge: a situation drawn on the environment cards, solved by clicking an environment or picking a reaction. */
export interface Case {
  prompt: Localized
  /** Versions of build, dev, staging, prod. */
  versions: string[]
  /** Checksum shown on a card when it differs from the version's usual one. */
  sums?: (string | null)[]
  /** Show the configuration instead of checksums, with overrides per environment. */
  config?: Partial<Record<EnvKey, Partial<EnvDef['config']>>>
  /** Production is failing when the case opens. */
  burning?: boolean
  /** The environment to click, when the case is solved on the diagram. */
  answer?: EnvKey
  /** The reactions to choose from, when the case is solved by an action. */
  options?: { id: string; label: Localized; rollbackTo?: string; correct?: boolean; feedback: Localized }[]
  /** Feedback when an environment case is solved, or missed. */
  right?: Localized
  wrong?: Localized
}

export const REBUILT_SUM = 'sha256:7c41…b3f8'

export const cases: Case[] = [
  {
    prompt: {
      fr: 'Vendredi, la v1.4.4 part en prod. Quelqu’un l’a reconstruite depuis le code au lieu de promouvoir le fichier testé. Cliquez l’environnement qui fait tourner un fichier que personne n’a testé.',
      en: 'Friday, v1.4.4 goes to production. Someone rebuilt it from the code instead of promoting the tested file. Click the environment running a file nobody tested.',
    },
    versions: ['v1.4.4', 'v1.4.4', 'v1.4.4', 'v1.4.4'],
    sums: [null, null, null, REBUILT_SUM],
    answer: 'prod',
    right: {
      fr: 'Même numéro de version, mais une autre empreinte : ce fichier n’est pas celui testé en staging. Une dépendance a pu changer entre les deux builds.',
      en: 'Same version number, different fingerprint: this file is not the one tested in staging. A dependency may have changed between the two builds.',
    },
    wrong: {
      fr: 'Comparez les empreintes sous chaque environnement : une seule diffère de celle du build.',
      en: 'Compare the fingerprints under each environment: only one differs from the build’s.',
    },
  },
  {
    prompt: {
      fr: 'Des commandes de test apparaissent dans la vraie base, au nom de vrais clients. Un environnement est mal configuré. Lequel ?',
      en: 'Test orders show up in the real database, under real customers’ names. One environment is misconfigured. Which one?',
    },
    versions: ['v1.4.4', 'v1.4.4', 'v1.4.4', 'v1.4.4'],
    config: { staging: { DATABASE_URL: 'postgres://db-prod/shop' } },
    answer: 'staging',
    right: {
      fr: 'Staging pointe sur db-prod : les tests de la répétition écrivent dans la base des clients. L’artefact n’y est pour rien, c’est la configuration de staging qu’il faut corriger.',
      en: 'Staging points to db-prod: rehearsal tests write into the customers’ database. The artifact is not at fault, staging’s configuration is what needs fixing.',
    },
    wrong: {
      fr: 'Lisez l’adresse de la base de chaque environnement : l’une d’elles n’est pas à sa place.',
      en: 'Read the database address of each environment: one of them is in the wrong place.',
    },
  },
  {
    prompt: {
      fr: 'La v1.4.5 vient d’arriver en prod et le taux d’erreur grimpe. La v1.4.4 a tourné en prod toute la semaine sans incident. Que faites-vous ?',
      en: 'v1.4.5 just reached production and the error rate is climbing. v1.4.4 ran in production all week without trouble. What do you do?',
    },
    versions: ['v1.4.5', 'v1.4.5', 'v1.4.5', 'v1.4.5'],
    burning: true,
    options: [
      {
        id: 'fix',
        label: { fr: 'Corriger et reconstruire', en: 'Fix and rebuild' },
        feedback: {
          fr: 'Build, dev, staging, prod : environ 25 minutes pendant lesquelles les requêtes continuent d’échouer. On revient d’abord en arrière, on corrige ensuite.',
          en: 'Build, dev, staging, prod: about 25 minutes during which requests keep failing. Roll back first, fix afterwards.',
        },
      },
      {
        id: 'v1.4.3',
        label: { fr: 'Rollback vers v1.4.3', en: 'Roll back to v1.4.3' },
        rollbackTo: 'v1.4.3',
        feedback: {
          fr: 'Les erreurs s’arrêteraient, mais vous retireriez aussi les changements de la v1.4.4, qui marchaient. On revient à la dernière version saine.',
          en: 'The errors would stop, but you would also remove the v1.4.4 changes, which worked. Go back to the last healthy version.',
        },
      },
      {
        id: 'v1.4.4',
        label: { fr: 'Rollback vers v1.4.4', en: 'Roll back to v1.4.4' },
        rollbackTo: 'v1.4.4',
        correct: true,
        feedback: {
          fr: 'La dernière version saine reprend sa place en quelques secondes. Le correctif de la v1.4.5 suivra ensuite le chemin normal.',
          en: 'The last healthy version takes its place back in seconds. The v1.4.5 fix will then follow the normal path.',
        },
      },
    ],
  },
]

export const text = {
  build: { fr: 'Build', en: 'Build' },
  artifact: { fr: 'artefact', en: 'artifact' },
  errors: { fr: 'erreurs', en: 'errors' },
  sameFile: { fr: 'même fichier', en: 'same file' },
  promoteTo: { fr: 'Promouvoir vers', en: 'Promote to' },
  rollback: { fr: 'Rollback vers v1.4.3', en: 'Roll back to v1.4.3' },
  restart: { fr: 'Recommencer', en: 'Start over' },
  failedReq: { fr: 'requêtes en échec', en: 'failed requests' },
  rolledBackIn: { fr: 'Rollback en', en: 'Rolled back in' },
  rebuildWould: {
    fr: 'Un correctif en urgence aurait pris environ 25 min : build, dev, staging, prod.',
    en: 'An emergency fix would have taken about 25 min: build, dev, staging, prod.',
  },
  incident: { fr: 'incident', en: 'incident' },
  healthy: { fr: 'en bonne santé', en: 'healthy' },
  practiceHint: {
    fr: 'Promouvez la v1.4.4, un environnement à la fois.',
    en: 'Promote v1.4.4, one environment at a time.',
  },
  incidentLog: {
    fr: 'prod : le taux d’erreur grimpe, alerte envoyée à l’équipe',
    en: 'prod: error rate climbing, alert sent to the team',
  },
  situation: { fr: 'Situation', en: 'Situation' },
  clickEnv: { fr: 'Cliquez la station de l’environnement.', en: 'Click the environment’s station.' },
  nextCase: { fr: 'Situation suivante', en: 'Next situation' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Les trois situations se lisaient sur les cartes : l’empreinte, la configuration, puis le taux d’erreur.',
    en: 'All three situations could be read on the cards: the fingerprint, the configuration, then the error rate.',
  },
  inspectHint: {
    fr: 'Cliquez un environnement pour voir son rôle et sa configuration.',
    en: 'Click an environment to see its role and configuration.',
  },
  config: { fr: 'Configuration par environnement', en: 'Configuration per environment' },
  inTheFile: { fr: 'Dans le fichier de pipeline', en: 'In the pipeline file' },
  buildDetail: {
    fr: 'Le build produit l’artefact une seule fois, avec son empreinte. Les environnements ne reçoivent jamais de code source, seulement ce fichier.',
    en: 'The build produces the artifact once, with its fingerprint. Environments never receive source code, only this file.',
  },
} satisfies Record<string, Localized>
