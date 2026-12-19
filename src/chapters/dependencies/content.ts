import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { tree: 0, cve: 1, scan: 2, fix: 3, challenge: 4 } as const

/** Example components: the names, versions and vulnerability ids of this chapter are made up. */
export type PkgId =
  | 'shop'
  | 'web-framework'
  | 'pdf-invoice'
  | 'payment-sdk'
  | 'test-runner'
  | 'cookie-parse'
  | 'http-utils'
  | 'tiny-log'
  | 'font-loader'
  | 'glob-match'
  | 'json-parse-fast'
  | 'zip-inflate'

export interface Pkg {
  id: PkgId
  version: string
  /** Column in the tree: 0 the app, 1 chosen by the team, 2 and 3 brought in by others. */
  depth: number
  /** Only needed to run the tests, never shipped. */
  dev?: boolean
  /** Short name drawn on the map. */
  label: Localized
  role: Localized
}

export const pkgs: Pkg[] = [
  {
    id: 'shop',
    version: '1.4.3',
    depth: 0,
    label: { fr: 'Boutique', en: 'Shop' },
    role: { fr: 'votre application', en: 'your application' },
  },
  {
    id: 'web-framework',
    version: '5.0.2',
    depth: 1,
    label: { fr: 'Serveur web', en: 'Web server' },
    role: { fr: 'répond aux visiteurs du site', en: 'answers the site’s visitors' },
  },
  {
    id: 'pdf-invoice',
    version: '3.2.0',
    depth: 1,
    label: { fr: 'Factures PDF', en: 'PDF invoices' },
    role: { fr: 'fabrique les factures', en: 'produces the invoices' },
  },
  {
    id: 'payment-sdk',
    version: '2.8.1',
    depth: 1,
    label: { fr: 'Paiement', en: 'Payments' },
    role: { fr: 'parle au prestataire de paiement', en: 'talks to the payment provider' },
  },
  {
    id: 'test-runner',
    version: '9.1.0',
    depth: 1,
    dev: true,
    label: { fr: 'Tests', en: 'Tests' },
    role: { fr: 'vérifie la boutique avant chaque mise en ligne', en: 'checks the shop before each release' },
  },
  {
    id: 'cookie-parse',
    version: '0.6.0',
    depth: 2,
    label: { fr: 'Cookies', en: 'Cookies' },
    role: { fr: 'lit les cookies des visiteurs', en: 'reads visitors’ cookies' },
  },
  {
    id: 'http-utils',
    version: '1.8.2',
    depth: 2,
    label: { fr: 'Réseau', en: 'Networking' },
    role: { fr: 'envoie et reçoit les requêtes', en: 'sends and receives requests' },
  },
  {
    id: 'tiny-log',
    version: '1.3.1',
    depth: 2,
    label: { fr: 'Journal', en: 'Logging' },
    role: { fr: 'note ce qui se passe sur le serveur', en: 'records what happens on the server' },
  },
  {
    id: 'font-loader',
    version: '2.1.0',
    depth: 2,
    label: { fr: 'Polices', en: 'Fonts' },
    role: { fr: 'charge les polices des factures', en: 'loads the invoices’ fonts' },
  },
  {
    id: 'glob-match',
    version: '4.0.1',
    depth: 2,
    dev: true,
    label: { fr: 'Fichiers de test', en: 'Test files' },
    role: { fr: 'retrouve les fichiers de test', en: 'finds the test files' },
  },
  {
    id: 'json-parse-fast',
    version: '0.9.4',
    depth: 3,
    label: { fr: 'Lecture de données', en: 'Data reader' },
    role: { fr: 'lit les données échangées', en: 'reads the data exchanged' },
  },
  {
    id: 'zip-inflate',
    version: '1.0.3',
    depth: 3,
    label: { fr: 'Décompression', en: 'Unzipping' },
    role: { fr: 'ouvre les fichiers compressés', en: 'opens compressed files' },
  },
]

export const pkgOf = (id: PkgId) => pkgs.find((p) => p.id === id)!

/** Who depends on whom: [parent, child]. */
export const edges: [PkgId, PkgId][] = [
  ['shop', 'web-framework'],
  ['shop', 'pdf-invoice'],
  ['shop', 'payment-sdk'],
  ['shop', 'test-runner'],
  ['web-framework', 'cookie-parse'],
  ['web-framework', 'http-utils'],
  ['pdf-invoice', 'tiny-log'],
  ['pdf-invoice', 'font-loader'],
  ['payment-sdk', 'http-utils'],
  ['payment-sdk', 'tiny-log'],
  ['test-runner', 'glob-match'],
  ['http-utils', 'json-parse-fast'],
  ['font-loader', 'zip-inflate'],
]

export const parentsOf = (id: PkgId) => edges.filter(([, c]) => c === id).map(([p]) => p)

/** The component and everything that depends on it, up to the app. */
export function ancestorsOrSelf(id: PkgId): Set<PkgId> {
  const out = new Set<PkgId>([id])
  const queue = [id]
  while (queue.length) {
    for (const p of parentsOf(queue.shift()!)) {
      if (!out.has(p)) {
        out.add(p)
        queue.push(p)
      }
    }
  }
  return out
}

/** Components chosen by the team through which a component reaches the app. */
export const directParents = (id: PkgId) => [...ancestorsOrSelf(id)].filter((p) => pkgOf(p).depth === 1)

export const VULN = { id: 'DEMO-2026-0412', pkg: 'tiny-log' as PkgId, fixed: '1.3.2' }

export const steps: ChapterStep[] = [
  {
    short: { fr: 'L’arbre', en: 'The tree' },
    title: { fr: 'Ce qui part vraiment en production', en: 'What really goes to production' },
    text: {
      fr: 'Une boutique en ligne n’est pas écrite entièrement par son équipe. Elle s’appuie sur des composants prêts à l’emploi, appelés dépendances : un pour le paiement, un pour les factures… Chacun en utilise d’autres à son tour. Cliquez un composant pour voir qui l’a fait venir.',
      en: 'An online shop is not entirely written by its team. It relies on ready-made components, called dependencies: one for payments, one for invoices… Each one uses others in turn. Click a component to see who brought it in.',
    },
    keyIdea: {
      fr: 'L’équipe a choisi 4 composants, mais 11 partent en production : les 7 autres sont arrivés avec les premiers, sans que personne les choisisse.',
      en: 'The team chose 4 components, but 11 go to production: the other 7 came along with the first ones, without anyone choosing them.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'La faille', en: 'The flaw' },
    title: { fr: 'Une faille dans un composant indirect', en: 'A flaw in an indirect component' },
    text: {
      fr: 'Une faille critique est publiée sur Journal, un petit composant qui note ce qui se passe sur le serveur. Personne chez vous ne l’a choisi, mais il est arrivé dans la boutique par deux chemins. Les noms de ce chapitre sont des exemples.',
      en: 'A critical flaw is published for Logging, a small component that records what happens on the server. Nobody on your side chose it, but it came into the shop through two paths. The names in this chapter are examples.',
    },
    keyIdea: {
      fr: 'En décembre 2021, la faille Log4Shell touchait log4j, un composant de ce type présent dans un très grand nombre d’applications, souvent sans que les équipes le sachent. Leur premier travail a été de savoir où il se trouvait.',
      en: 'In December 2021, the Log4Shell flaw hit log4j, a component of this kind present in a huge number of applications, often without the teams knowing. Their first job was finding out where it was.',
    },
    kind: 'concept',
    source: {
      label: { fr: 'CISA : Apache Log4j, CVE-2021-44228', en: 'CISA: Apache Log4j, CVE-2021-44228' },
      url: 'https://www.cisa.gov/news-events/news/apache-log4j-vulnerability-guidance',
    },
  },
  {
    short: { fr: 'Le contrôle', en: 'The check' },
    title: { fr: 'Un contrôle automatique fait l’inventaire', en: 'An automatic check takes stock' },
    text: {
      fr: 'À chaque modification, le pipeline passe en revue tous les composants embarqués et les compare à la liste publique des failles connues. Ce contrôle s’appelle SCA, pour analyse de composition logicielle. Regardez-le parcourir l’arbre.',
      en: 'On every change, the pipeline goes through every component on board and compares it with the public list of known flaws. This check is called SCA, for software composition analysis. Watch it go through the tree.',
    },
    keyIdea: {
      fr: 'Le contrôle compare la liste des composants aux failles déjà publiées. Il ne trouve donc que les failles connues, et il ne relit pas le code de l’équipe.',
      en: 'The check compares the list of components with flaws already published. It therefore only finds known flaws, and it does not review the team’s own code.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Corriger', en: 'Fix' },
    title: { fr: 'Corriger sans attendre les autres', en: 'Fixing without waiting for others' },
    text: {
      fr: 'Une version corrigée de Journal existe déjà. Mais les éditeurs de Factures PDF et de Paiement ne l’ont pas encore adoptée. Que fait l’équipe ?',
      en: 'A fixed version of Logging already exists. But the makers of PDF invoices and Payments have not adopted it yet. What does the team do?',
    },
    keyIdea: {
      fr: 'Le plus propre est d’attendre que le composant parent se mette à jour. Quand il tarde, l’équipe peut imposer la version corrigée partout, en notant pourquoi, et retirer ce forçage plus tard.',
      en: 'The cleanest way is for the parent component to update. When it is slow, the team can enforce the fixed version everywhere, noting why, and remove that override later.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : remonter les chemins', en: 'Challenge: trace the paths' },
    text: {
      fr: 'Trois alertes arrivent. Pour chacune, cliquez dans l’arbre les composants choisis par l’équipe qui font venir le composant en faille : c’est chez eux qu’il faudra chercher une mise à jour.',
      en: 'Three alerts come in. For each one, click in the tree the components chosen by the team that bring in the flawed component: that is where you will look for an update.',
    },
    keyIdea: {
      fr: 'L’équipe ne met à jour que ce qu’elle a choisi, il faut donc remonter de la faille jusqu’aux composants du premier niveau.',
      en: 'The team only updates what it chose, so you have to trace back from the flaw to the first-level components.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  {
    text: {
      fr: 'Comprendre qu’une application embarque des composants que personne n’a choisis',
      en: 'Understand that an application ships components nobody chose',
    },
    step: STEP.tree,
  },
  { text: { fr: 'Voir une faille se propager par plusieurs chemins', en: 'See a flaw spread through several paths' }, step: STEP.cve },
  { text: { fr: 'Savoir ce que vérifie un contrôle SCA', en: 'Know what an SCA check looks at' }, step: STEP.scan },
  {
    text: { fr: 'Choisir comment corriger une faille dans un composant indirect', en: 'Choose how to fix a flaw in an indirect component' },
    step: STEP.fix,
  },
]

/** End challenge: an alert on a component, solved by clicking every chosen component that brings it. */
export interface Alert {
  pkg: PkgId
  id: string
  summary: Localized
  done: Localized
}

export const alerts: Alert[] = [
  {
    pkg: 'json-parse-fast',
    id: 'DEMO-2026-0519',
    summary: {
      fr: 'Faille dans Lecture de données : un fichier piégé fait planter le serveur.',
      en: 'Flaw in Data reader: a crafted file crashes the server.',
    },
    done: {
      fr: 'Il arrive par Serveur web et par Paiement, qui passent tous les deux par Réseau. Il faudra une mise à jour de chacun, ou imposer la version corrigée.',
      en: 'It comes in through Web server and Payments, which both go through Networking. Each needs an update, or the fixed version has to be enforced.',
    },
  },
  {
    pkg: 'zip-inflate',
    id: 'DEMO-2026-0533',
    summary: {
      fr: 'Faille dans Décompression : une archive piégée écrit des fichiers là où elle ne devrait pas.',
      en: 'Flaw in Unzipping: a crafted archive writes files where it should not.',
    },
    done: {
      fr: 'Il se trouve trois niveaux plus bas et n’arrive que par Factures PDF, via Polices.',
      en: 'It sits three levels down and only comes in through PDF invoices, via Fonts.',
    },
  },
  {
    pkg: 'glob-match',
    id: 'DEMO-2026-0571',
    summary: {
      fr: 'Faille dans Fichiers de test : un motif piégé bloque le processeur.',
      en: 'Flaw in Test files: a crafted pattern hogs the processor.',
    },
    done: {
      fr: 'Seul l’outil de Tests le fait venir, et il ne part pas en production. On met à jour quand même, avec moins d’urgence.',
      en: 'Only the Tests tool brings it in, and it does not go to production. Update it anyway, with less urgency.',
    },
  },
]

export type Reaction = 'wait' | 'force'

export const text = {
  chosenCol: { fr: 'Choisis par l’équipe', en: 'Chosen by the team' },
  broughtCol: { fr: 'Arrivés avec eux', en: 'Brought in by them' },
  testsOnly: { fr: 'tests seulement, ne part pas en production', en: 'tests only, does not go to production' },
  chosenTitle: { fr: 'Choisis par l’équipe', en: 'Chosen by the team' },
  shippedTitle: { fr: 'Arrivés sans être choisis', en: 'Came without being chosen' },
  inventoryNote: {
    fr: 'Cliquez un nom pour le retrouver dans l’arbre.',
    en: 'Click a name to find it in the tree.',
  },
  bulletin: { fr: 'Bulletin de sécurité', en: 'Security advisory' },
  component: { fr: 'Composant', en: 'Component' },
  severity: { fr: 'Gravité', en: 'Severity' },
  critical: { fr: 'critique', en: 'critical' },
  risk: { fr: 'Risque', en: 'Risk' },
  riskText: {
    fr: 'un message piégé permet de prendre la main sur le serveur',
    en: 'a crafted message lets an attacker take over the server',
  },
  fixedIn: { fr: 'Corrigé dans', en: 'Fixed in' },
  version: { fr: 'version', en: 'version' },
  atHome: { fr: 'Chez vous', en: 'In your shop' },
  paths: { fr: 'chemins mènent jusqu’à la boutique', en: 'paths lead up to the shop' },
  check: { fr: 'Contrôle des dépendances', en: 'Dependency check' },
  checked: { fr: 'composants vérifiés', en: 'components checked' },
  scanning: { fr: 'en cours', en: 'running' },
  blocked: { fr: 'bloqué', en: 'blocked' },
  passed: { fr: 'vert', en: 'green' },
  scanVerdict: {
    fr: '1 faille critique connue, dans Journal. Le pipeline s’arrête avant la production.',
    en: '1 known critical flaw, in Logging. The pipeline stops before production.',
  },
  scanAdvice: {
    fr: 'Le rapport donne la version corrigée et les deux chemins par lesquels Journal arrive : Factures PDF et Paiement.',
    en: 'The report gives the fixed version and the two paths Logging comes through: PDF invoices and Payments.',
  },
  scanLimit: {
    fr: 'Le contrôle ne voit pas les failles que personne n’a encore découvertes ou publiées.',
    en: 'The check does not see flaws that nobody has found or published yet.',
  },
  react: { fr: 'Choisissez une réaction.', en: 'Choose a reaction.' },
  reactTitle: { fr: 'Réaction de l’équipe', en: 'The team’s reaction' },
  wait: { fr: 'Attendre les éditeurs', en: 'Wait for the makers' },
  force: { fr: 'Imposer la version corrigée', en: 'Enforce the fixed version' },
  waitOutcome: {
    fr: 'Les éditeurs n’ont encore rien publié. En attendant, la faille reste exploitable en production et le contrôle reste rouge.',
    en: 'The makers have not released anything yet. In the meantime, the flaw stays exploitable in production and the check stays red.',
  },
  forceOutcome: {
    fr: 'L’équipe impose la version 1.3.2 de Journal partout, avec une note pour retirer ce forçage quand les éditeurs auront suivi. Le contrôle repasse au vert.',
    en: 'The team enforces version 1.3.2 of Logging everywhere, with a note to remove the override once the makers catch up. The check turns green again.',
  },
  alert: { fr: 'Alerte', en: 'Alert' },
  pickDirect: {
    fr: 'Cliquez les composants choisis par l’équipe qui sont concernés.',
    en: 'Click the components chosen by the team that are involved.',
  },
  notDirect: {
    fr: 'Celui-ci n’a pas été choisi par l’équipe : il est arrivé avec un autre. Remontez jusqu’à la colonne « Choisis par l’équipe ».',
    en: 'This one was not chosen by the team: it came with another. Go up to the “Chosen by the team” column.',
  },
  notThisOne: {
    fr: 'ne fait pas venir ce composant. Suivez les lignes rouges.',
    en: 'does not bring in this component. Follow the red lines.',
  },
  goodOne: { fr: 'Oui, par ce chemin.', en: 'Yes, through this path.' },
  nextAlert: { fr: 'Alerte suivante', en: 'Next alert' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Vous avez remonté les trois alertes jusqu’aux composants choisis par l’équipe.',
    en: 'You traced all three alerts back to the components chosen by the team.',
  },
  inspectHint: { fr: 'Cliquez un composant dans l’arbre.', en: 'Click a component in the tree.' },
  chosenByTeam: { fr: 'Choisi par l’équipe.', en: 'Chosen by the team.' },
  broughtBy: { fr: 'Arrivé avec', en: 'Brought in by' },
  realName: { fr: 'Nom technique', en: 'Technical name' },
  whyTitle: { fr: 'Pourquoi c’est important', en: 'Why it matters' },
  whyText: {
    fr: 'Une application est faite en grande partie de composants écrits par d’autres. Si l’un d’eux a une faille, votre produit l’a aussi, même si personne chez vous n’a choisi ce composant.',
    en: 'An application is largely made of components written by others. If one of them has a flaw, your product has it too, even if nobody on your side chose that component.',
  },
  askTitle: { fr: 'Questions à poser à l’équipe', en: 'Questions to ask the team' },
  ask: [
    {
      fr: 'Avons-nous la liste complète des composants embarqués, y compris ceux que personne n’a choisis ?',
      en: 'Do we have the full list of components on board, including the ones nobody chose?',
    },
    {
      fr: 'Le pipeline bloque-t-il une faille critique connue avant la production ?',
      en: 'Does the pipeline block a known critical flaw before production?',
    },
    {
      fr: 'Combien de temps nous faut-il pour corriger une faille critique dans un composant ?',
      en: 'How long does it take us to fix a critical flaw in a component?',
    },
  ] as Localized[],
  toolsTitle: { fr: 'Outils courants', en: 'Common tools' },
  toolsText: {
    fr: 'Dependabot, Renovate, Snyk, ou les commandes intégrées comme npm audit. La plupart sont gratuits et proposent aussi les mises à jour automatiquement.',
    en: 'Dependabot, Renovate, Snyk, or built-in commands such as npm audit. Most are free and also propose the updates automatically.',
  },
} as const
