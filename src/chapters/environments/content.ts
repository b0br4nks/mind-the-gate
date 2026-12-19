import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { envs: 0, promote: 1, config: 2, incident: 3, rollback: 4, challenge: 5 } as const

export type EnvKey = 'dev' | 'staging' | 'prod'
export const ENVS: EnvKey[] = ['dev', 'staging', 'prod']

/** Settings each environment gives the application when it starts. */
export interface EnvConfig {
  /** Which database: test data, rehearsal data, or the customers'. */
  db: 'dev' | 'staging' | 'prod'
  logs: 'debug' | 'info' | 'warn'
  machines: number
}

export interface EnvDef {
  key: EnvKey
  name: Localized
  role: Localized
  detail: Localized
  config: EnvConfig
}

export const envs: EnvDef[] = [
  {
    key: 'dev',
    name: { fr: 'Dev', en: 'Dev' },
    role: { fr: 'l’équipe', en: 'the team' },
    detail: {
      fr: 'Le terrain d’essai de l’équipe, où chaque changement vert arrive tout de suite. Il tourne sur une seule machine, avec des données fictives et un journal très détaillé.',
      en: 'The team’s test ground, where every green change lands right away. It runs on a single machine, with made-up data and a very detailed log.',
    },
    config: { db: 'dev', logs: 'debug', machines: 1 },
  },
  {
    key: 'staging',
    name: { fr: 'Préprod', en: 'Staging' },
    role: { fr: 'répétition', en: 'rehearsal' },
    detail: {
      fr: 'La préproduction, aussi appelée staging, est une copie de la production, aussi fidèle que possible. On y fait la répétition générale avant les clients.',
      en: 'Staging, also called pre-production, is a copy of production, as faithful as possible. The team uses it for a dress rehearsal before customers.',
    },
    config: { db: 'staging', logs: 'info', machines: 2 },
  },
  {
    key: 'prod',
    name: { fr: 'Prod', en: 'Prod' },
    role: { fr: 'clients', en: 'customers' },
    detail: {
      fr: 'L’application utilisée par les vrais clients, avec leurs données. Tout ce qui arrive ici doit avoir passé les étapes précédentes.',
      en: 'The application real customers use, with their data. Everything that arrives here must have passed the earlier stops.',
    },
    config: { db: 'prod', logs: 'warn', machines: 6 },
  },
]

export const dbName: Record<EnvConfig['db'], Localized> = {
  dev: { fr: 'base d’essai', en: 'test data' },
  staging: { fr: 'base répétition', en: 'rehearsal data' },
  prod: { fr: 'base clients', en: 'customer data' },
}

export const logsName: Record<EnvConfig['logs'], Localized> = {
  debug: { fr: 'journal détaillé', en: 'detailed log' },
  info: { fr: 'journal normal', en: 'normal log' },
  warn: { fr: 'journal minimal', en: 'minimal log' },
}

/** A short fingerprint per version, computed from the package's content (examples). */
export const checksum: Record<string, string> = {
  'v1.4.2': '5d1e…c07a',
  'v1.4.3': '9f3c…4be1',
  'v1.4.4': '2a7b…e90d',
  'v1.4.5': 'b84d…17c2',
}

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Environnements', en: 'Environments' },
    title: { fr: 'Trois environnements', en: 'Three environments' },
    text: {
      fr: 'Entre la construction et les clients, la rame s’arrête dans plusieurs environnements, qui sont des copies de l’application. L’équipe fait ses essais en dev et sa répétition générale en préprod, puis les clients utilisent la prod.',
      en: 'Between the build and customers, the train stops at several environments, which are copies of the application. The team tries things out in dev and rehearses in staging, then customers use prod.',
    },
    keyIdea: {
      fr: 'Les environnements ressemblent de plus en plus au réel à l’approche de la production, et une erreur y coûte de plus en plus cher.',
      en: 'Environments look more and more like the real thing on the way to production, and mistakes there cost more and more.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Promotion', en: 'Promotion' },
    title: { fr: 'Faire avancer le même paquet', en: 'Moving the same package along' },
    text: {
      fr: 'La v1.4.3 est fabriquée une seule fois. Le même paquet passe ensuite de dev à la préprod, puis à la prod : on dit qu’on le promeut. Regardez son empreinte, une sorte de numéro de série calculé à partir de son contenu. Elle reste identique à chaque arrêt.',
      en: 'v1.4.3 is made once. That same package then moves from dev to staging to production, which is called promoting it. Watch its fingerprint, a kind of serial number computed from its content. It stays identical at every stop.',
    },
    keyIdea: {
      fr: 'Le paquet est fabriqué une fois, puis promu tel quel : la production reçoit exactement celui testé en préprod.',
      en: 'The package is made once, then promoted as is: production gets exactly the one tested in staging.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Réglages', en: 'Settings' },
    title: { fr: 'Même paquet, autres réglages', en: 'Same package, different settings' },
    text: {
      fr: 'Le paquet est identique partout, mais chaque environnement lui fournit ses propres réglages au démarrage : la base de données, le niveau de détail du journal, le nombre de machines.',
      en: 'The package is identical everywhere, but each environment gives it its own settings at startup: the database, the level of detail in the log, the number of machines.',
    },
    keyIdea: {
      fr: 'Le programme lit ses réglages au démarrage, et chaque environnement fournit les siens.',
      en: 'The program reads its settings at startup, and each environment provides its own.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Incident', en: 'Incident' },
    title: { fr: 'Incident en production', en: 'Production incident' },
    text: {
      fr: 'La v1.4.4 passe dev et préprod sans souci. En production, le taux d’erreur grimpe, car le vrai trafic révèle un problème que la répétition n’avait pas montré.',
      en: 'v1.4.4 goes through dev and staging without trouble. In production, the error rate climbs, because real traffic reveals a problem the rehearsal did not show.',
    },
    keyIdea: {
      fr: 'Aucun environnement de test ne reproduit parfaitement la production, il faut donc pouvoir revenir en arrière rapidement.',
      en: 'No test environment perfectly matches production, so you need to be able to roll back quickly.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Retour', en: 'Rollback' },
    title: { fr: 'À vous : promouvez, puis revenez en arrière', en: 'Your turn: promote, then roll back' },
    text: {
      fr: 'Promouvez la v1.4.4 environnement par environnement. Quand le taux d’erreur grimpe en production, revenez en arrière : la v1.4.3, déjà fabriquée et testée, reprend sa place. Comptez les requêtes perdues.',
      en: 'Promote v1.4.4 one environment at a time. When the error rate climbs in production, roll back: v1.4.3, already made and tested, takes its place back. Count the lost requests.',
    },
    keyIdea: {
      fr: 'Un retour arrière réutilise un paquet connu et prend quelques secondes, alors qu’un correctif en urgence prend des dizaines de minutes.',
      en: 'A rollback reuses a known package and takes seconds, while an emergency fix takes tens of minutes.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : la bonne voie', en: 'Challenge: the right track' },
    text: {
      fr: 'L’équipe rencontre trois problèmes. Pour chacun, cliquez l’environnement en cause ou choisissez la bonne réaction.',
      en: 'The team runs into three problems. For each one, click the environment at fault or pick the right reaction.',
    },
    keyIdea: {
      fr: 'Comparer les empreintes et les réglages d’un environnement à l’autre suffit souvent à trouver la cause.',
      en: 'Comparing fingerprints and settings from one environment to the next is often enough to find the cause.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'À quoi servent dev, préprod et prod', en: 'What dev, staging and prod are for' }, step: STEP.envs },
  {
    text: { fr: 'Pourquoi on promeut le même paquet', en: 'Why you promote the same package' },
    step: STEP.promote,
  },
  {
    text: {
      fr: 'Séparer le programme des réglages de chaque environnement',
      en: 'Keep the program apart from each environment’s settings',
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
  /** Fingerprint shown on a card when it differs from the version's usual one. */
  sums?: (string | null)[]
  /** Show the settings instead of fingerprints, with overrides per environment. */
  config?: Partial<Record<EnvKey, Partial<EnvConfig>>>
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

export const REBUILT_SUM = '7c41…b3f8'

export const cases: Case[] = [
  {
    prompt: {
      fr: 'Vendredi, la v1.4.4 part en production. Quelqu’un a refabriqué le paquet au lieu de reprendre celui qui avait été testé. Cliquez l’environnement qui fait tourner un paquet que personne n’a testé.',
      en: 'Friday, v1.4.4 goes to production. Someone made the package again instead of reusing the tested one. Click the environment running a package nobody tested.',
    },
    versions: ['v1.4.4', 'v1.4.4', 'v1.4.4', 'v1.4.4'],
    sums: [null, null, null, REBUILT_SUM],
    answer: 'prod',
    right: {
      fr: 'Le numéro de version est le même mais l’empreinte est différente, donc ce paquet n’est pas celui testé en préprod. Un composant a pu changer entre les deux fabrications.',
      en: 'The version number is the same but the fingerprint is different, so this package is not the one tested in staging. A component may have changed between the two builds.',
    },
    wrong: {
      fr: 'Comparez les empreintes sous chaque environnement : une seule diffère de celle de la construction.',
      en: 'Compare the fingerprints under each environment: only one differs from the build’s.',
    },
  },
  {
    prompt: {
      fr: 'Des commandes de test apparaissent dans la vraie base, au nom de vrais clients. Un environnement est mal réglé. Lequel ?',
      en: 'Test orders show up in the real database, under real customers’ names. One environment has the wrong settings. Which one?',
    },
    versions: ['v1.4.4', 'v1.4.4', 'v1.4.4', 'v1.4.4'],
    config: { staging: { db: 'prod' } },
    answer: 'staging',
    right: {
      fr: 'La préprod utilise la base des clients, donc les tests de la répétition y écrivent. Il faut corriger les réglages de la préprod, le paquet n’a pas de problème.',
      en: 'Staging uses the customers’ database, so the rehearsal tests write into it. Staging’s settings need fixing, the package is fine.',
    },
    wrong: {
      fr: 'Lisez la base de données de chaque environnement : l’une d’elles n’est pas à sa place.',
      en: 'Read the database of each environment: one of them is in the wrong place.',
    },
  },
  {
    prompt: {
      fr: 'La v1.4.5 vient d’arriver en production et le taux d’erreur grimpe. La v1.4.4 a tourné en production toute la semaine sans incident. Que faites-vous ?',
      en: 'v1.4.5 just reached production and the error rate is climbing. v1.4.4 ran in production all week without trouble. What do you do?',
    },
    versions: ['v1.4.5', 'v1.4.5', 'v1.4.5', 'v1.4.5'],
    burning: true,
    options: [
      {
        id: 'fix',
        label: { fr: 'Corriger et refaire un paquet', en: 'Fix and make a new package' },
        feedback: {
          fr: 'Construction, dev, préprod, prod : environ 25 minutes pendant lesquelles les requêtes continuent d’échouer. On revient d’abord en arrière, on corrige ensuite.',
          en: 'Build, dev, staging, prod: about 25 minutes during which requests keep failing. Roll back first, fix afterwards.',
        },
      },
      {
        id: 'v1.4.3',
        label: { fr: 'Revenir à la v1.4.3', en: 'Roll back to v1.4.3' },
        rollbackTo: 'v1.4.3',
        feedback: {
          fr: 'Les erreurs s’arrêteraient, mais vous retireriez aussi les changements de la v1.4.4, qui marchaient. On revient à la dernière version saine.',
          en: 'The errors would stop, but you would also remove the v1.4.4 changes, which worked. Go back to the last healthy version.',
        },
      },
      {
        id: 'v1.4.4',
        label: { fr: 'Revenir à la v1.4.4', en: 'Roll back to v1.4.4' },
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
  build: { fr: 'Construction', en: 'Build' },
  package: { fr: 'paquet', en: 'package' },
  fingerprint: { fr: 'empreinte', en: 'fingerprint' },
  errors: { fr: 'erreurs', en: 'errors' },
  promoteTo: { fr: 'Promouvoir vers', en: 'Promote to' },
  rollback: { fr: 'Revenir à la v1.4.3', en: 'Roll back to v1.4.3' },
  restart: { fr: 'Recommencer', en: 'Start over' },
  failedReq: { fr: 'requêtes en échec', en: 'failed requests' },
  rolledBackIn: { fr: 'Retour arrière en', en: 'Rolled back in' },
  rebuildWould: {
    fr: 'Un correctif en urgence aurait pris environ 25 min : construction, dev, préprod, prod.',
    en: 'An emergency fix would have taken about 25 min: build, dev, staging, prod.',
  },
  practiceHint: {
    fr: 'Promouvez la v1.4.4, un environnement à la fois.',
    en: 'Promote v1.4.4, one environment at a time.',
  },
  incidentLog: {
    fr: 'Le taux d’erreur grimpe en production, l’équipe est alertée.',
    en: 'The error rate is climbing in production, the team is alerted.',
  },
  rollbackNow: {
    fr: 'Revenez à la version précédente.',
    en: 'Roll back to the previous version.',
  },
  whoUses: { fr: 'Qui l’utilise', en: 'Who uses it' },
  thePackage: { fr: 'Le paquet', en: 'The package' },
  version: { fr: 'Version', en: 'Version' },
  fingerprintCap: { fr: 'Empreinte', en: 'Fingerprint' },
  fingerprintNote: {
    fr: 'Calculée à partir du contenu : si un seul détail change, l’empreinte change.',
    en: 'Computed from the content: if a single detail changes, the fingerprint changes.',
  },
  receives: { fr: 'reçoit', en: 'receives' },
  sameSum: { fr: 'même empreinte', en: 'same fingerprint' },
  settings: { fr: 'Réglages par environnement', en: 'Settings per environment' },
  database: { fr: 'Base de données', en: 'Database' },
  logs: { fr: 'Journal', en: 'Log' },
  machines: { fr: 'Machines', en: 'Machines' },
  machine1: { fr: 'machine', en: 'machine' },
  machinesN: { fr: 'machines', en: 'machines' },
  databaseWhat: { fr: 'où l’application lit et écrit ses données', en: 'where the application reads and writes its data' },
  logsWhat: { fr: 'combien de détails elle note sur ce qu’elle fait', en: 'how much detail it records about what it does' },
  machinesWhat: { fr: 'combien de copies tournent en même temps', en: 'how many copies run at the same time' },
  settingsNote: {
    fr: 'Ces réglages sont rangés à part, avec chaque environnement, et le paquet ne les contient pas.',
    en: 'These settings are kept apart, with each environment, and the package does not contain them.',
  },
  production: { fr: 'Production', en: 'Production' },
  errorRate: { fr: 'Taux d’erreur', en: 'Error rate' },
  situation: { fr: 'Situation', en: 'Situation' },
  clickEnv: { fr: 'Cliquez la station de l’environnement.', en: 'Click the environment’s station.' },
  nextCase: { fr: 'Situation suivante', en: 'Next situation' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Les trois situations se lisaient sur les cartes : l’empreinte, les réglages, puis le taux d’erreur.',
    en: 'All three situations could be read on the cards: the fingerprint, the settings, then the error rate.',
  },
  inspectHint: {
    fr: 'Cliquez un environnement pour voir son rôle et ses réglages.',
    en: 'Click an environment to see its role and settings.',
  },
  buildDetail: {
    fr: 'La construction fabrique le paquet une seule fois, avec son empreinte, et tous les environnements reçoivent ce même paquet.',
    en: 'The build makes the package once, with its fingerprint, and every environment receives that same package.',
  },
  whyText: {
    fr: 'Les environnements permettent de tester dans des conditions proches du réel sans toucher aux clients. Le retour arrière limite les dégâts quand un problème passe quand même.',
    en: 'Environments let the team test in near-real conditions without touching customers. Rolling back limits the damage when a problem gets through anyway.',
  },
} satisfies Record<string, Localized>

export const ask: Localized[] = [
  {
    fr: 'Testons-nous en préprod exactement le paquet qui partira en production ?',
    en: 'Do we test in staging exactly the package that will go to production?',
  },
  {
    fr: 'Combien de temps faut-il pour revenir à la version précédente ?',
    en: 'How long does it take to roll back to the previous version?',
  },
  {
    fr: 'La préprod peut-elle toucher aux données des vrais clients ?',
    en: 'Can staging touch real customers’ data?',
  },
]
