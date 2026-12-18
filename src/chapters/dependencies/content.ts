import type { LogLine } from '../../data/stacks'
import type { Localized } from '../../i18n/strings'
import type { Stack } from '../../lib/prefs'
import type { ChapterStep, Objective } from '../types'

export const STEP = { tree: 0, cve: 1, scan: 2, fix: 3, challenge: 4 } as const

/** Example packages: the names, versions and vulnerability ids of this chapter are made up. */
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
  /** Column in the tree: 0 the app, 1 direct, 2 and 3 transitive. */
  depth: number
  /** Only needed to run the tests, never shipped. */
  dev?: boolean
  role: Localized
}

export const pkgs: Pkg[] = [
  { id: 'shop', version: '1.4.3', depth: 0, role: { fr: 'votre application', en: 'your app' } },
  { id: 'web-framework', version: '5.0.2', depth: 1, role: { fr: 'serveur web', en: 'web server' } },
  { id: 'pdf-invoice', version: '3.2.0', depth: 1, role: { fr: 'factures PDF', en: 'PDF invoices' } },
  { id: 'payment-sdk', version: '2.8.1', depth: 1, role: { fr: 'paiement', en: 'payments' } },
  { id: 'test-runner', version: '9.1.0', depth: 1, dev: true, role: { fr: 'lance les tests', en: 'runs the tests' } },
  { id: 'cookie-parse', version: '0.6.0', depth: 2, role: { fr: 'lit les cookies', en: 'reads cookies' } },
  { id: 'http-utils', version: '1.8.2', depth: 2, role: { fr: 'outils HTTP', en: 'HTTP helpers' } },
  { id: 'tiny-log', version: '1.3.1', depth: 2, role: { fr: 'écrit les logs', en: 'writes logs' } },
  { id: 'font-loader', version: '2.1.0', depth: 2, role: { fr: 'charge les polices', en: 'loads fonts' } },
  { id: 'glob-match', version: '4.0.1', depth: 2, dev: true, role: { fr: 'trouve les fichiers de test', en: 'finds test files' } },
  { id: 'json-parse-fast', version: '0.9.4', depth: 3, role: { fr: 'lit le JSON', en: 'parses JSON' } },
  { id: 'zip-inflate', version: '1.0.3', depth: 3, role: { fr: 'décompresse', en: 'decompresses' } },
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

/** The package and everything that depends on it, up to the app. */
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

/** Direct dependencies through which a package reaches the app. */
export const directParents = (id: PkgId) =>
  [...ancestorsOrSelf(id)].filter((p) => pkgOf(p).depth === 1)

export const VULN = { id: 'DEMO-2026-0412', pkg: 'tiny-log' as PkgId, fixed: '1.3.2' }

export const steps: ChapterStep[] = [
  {
    short: { fr: 'L’arbre', en: 'The tree' },
    title: { fr: 'Ce que vous installez vraiment', en: 'What you really install' },
    text: {
      fr: 'Votre boutique déclare quatre dépendances. Chacune apporte les siennes, qui apportent à leur tour les leurs. Cliquez un paquet pour voir qui le fait venir.',
      en: 'Your shop declares four dependencies. Each one brings its own, which bring theirs in turn. Click a package to see who pulls it in.',
    },
    keyIdea: {
      fr: 'Vous avez choisi 4 paquets, vous en installez 11. Les 7 autres arrivent sans être écrits nulle part dans votre projet.',
      en: 'You picked 4 packages, you install 11. The other 7 arrive without being written anywhere in your project.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'La faille', en: 'The flaw' },
    title: { fr: 'Une faille tombe au fond de l’arbre', en: 'A flaw lands deep in the tree' },
    text: {
      fr: 'Une vulnérabilité critique est publiée sur tiny-log, une petite bibliothèque de logs. Vous ne l’avez jamais installée vous-même, et pourtant elle tourne dans votre boutique, par deux chemins. Les noms et l’identifiant de ce chapitre sont des exemples.',
      en: 'A critical vulnerability is published for tiny-log, a small logging library. You never installed it yourself, yet it runs in your shop, through two paths. The names and the id in this chapter are examples.',
    },
    keyIdea: {
      fr: 'En décembre 2021, Log4Shell touchait log4j, une bibliothèque de logs Java présente dans un très grand nombre d’applications, souvent comme dépendance indirecte. La première tâche des équipes a été de savoir où elle se trouvait.',
      en: 'In December 2021, Log4Shell hit log4j, a Java logging library present in a huge number of applications, often as an indirect dependency. The first job for teams was finding out where it was.',
    },
    kind: 'concept',
    source: {
      label: { fr: 'CISA : Apache Log4j, CVE-2021-44228', en: 'CISA: Apache Log4j, CVE-2021-44228' },
      url: 'https://www.cisa.gov/news-events/news/apache-log4j-vulnerability-guidance',
    },
  },
  {
    short: { fr: 'Le scanner', en: 'The scanner' },
    title: { fr: 'Le SCA lit l’arbre à votre place', en: 'SCA reads the tree for you' },
    text: {
      fr: 'Un outil d’analyse de composition (SCA) compare chaque paquet installé à une base de vulnérabilités publiées. Il donne la version corrigée et les chemins par lesquels le paquet arrive. Changez de langage pour voir npm audit, pip-audit ou govulncheck.',
      en: 'A software composition analysis (SCA) tool checks every installed package against a database of published vulnerabilities. It gives the fixed version and the paths the package comes through. Switch language to see npm audit, pip-audit or govulncheck.',
    },
    keyIdea: {
      fr: 'Le SCA ne lit pas votre code : il lit la liste de ce que vous installez et la compare aux failles publiées.',
      en: 'SCA does not read your code: it reads the list of what you install and compares it with published flaws.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Corriger', en: 'Fix' },
    title: { fr: 'Forcer la version corrigée', en: 'Forcing the fixed version' },
    text: {
      fr: 'Les éditeurs de pdf-invoice et payment-sdk n’ont pas encore publié de mise à jour. Forcez tiny-log en 1.3.2 pour tout l’arbre, puis regardez le scan.',
      en: 'The maintainers of pdf-invoice and payment-sdk have not released an update yet. Force tiny-log to 1.3.2 for the whole tree, then watch the scan.',
    },
    keyIdea: {
      fr: 'Quand le parent publie une version corrigée, on met à jour le parent. En attendant, on force la version du paquet vulnérable, avec la raison écrite à côté.',
      en: 'When the parent releases a fixed version, update the parent. Until then, force the version of the vulnerable package, with the reason written next to it.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : remonter les chemins', en: 'Challenge: trace the paths' },
    text: {
      fr: 'Trois alertes arrivent. Pour chacune, cliquez dans l’arbre les dépendances directes par lesquelles le paquet vulnérable arrive : c’est chez elles que vous chercherez une mise à jour.',
      en: 'Three alerts come in. For each one, click in the tree the direct dependencies through which the vulnerable package arrives: that is where you will look for an update.',
    },
    keyIdea: {
      fr: 'Vous ne mettez à jour que ce que vous déclarez : il faut remonter de la faille jusqu’à vos dépendances directes.',
      en: 'You only update what you declare: you have to trace back from the flaw to your direct dependencies.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Distinguer dépendances directes et transitives', en: 'Tell direct and transitive dependencies apart' }, step: STEP.tree },
  { text: { fr: 'Voir une faille se propager par plusieurs chemins', en: 'See a flaw spread through several paths' }, step: STEP.cve },
  { text: { fr: 'Lire le rapport d’un outil SCA', en: 'Read the report of an SCA tool' }, step: STEP.scan },
  { text: { fr: 'Corriger une dépendance transitive', en: 'Fix a transitive dependency' }, step: STEP.fix },
]

/** Module path of a package in the Go example. */
export const goPath = (id: PkgId) => `example.com/${id.replace(/-/g, '')}`

/** The manifest, where only direct dependencies are written. */
export function manifest(stack: Stack, forced: boolean): { file: string; lines: { text: string; add?: boolean }[] } {
  if (stack === 'node')
    return {
      file: 'package.json',
      lines: [
        { text: '{' },
        { text: '  "dependencies": {' },
        { text: '    "web-framework": "^5.0.2",' },
        { text: '    "pdf-invoice": "^3.2.0",' },
        { text: '    "payment-sdk": "^2.8.1"' },
        { text: '  },' },
        { text: '  "devDependencies": {' },
        { text: `    "test-runner": "^9.1.0"` },
        { text: forced ? '  },' : '  }' },
        ...(forced
          ? [
              { text: '  "overrides": {', add: true },
              { text: '    "tiny-log": "1.3.2"', add: true },
              { text: '  }', add: true },
            ]
          : []),
        { text: '}' },
      ],
    }
  if (stack === 'python')
    return {
      file: 'requirements.txt',
      lines: [
        { text: 'web-framework==5.0.2' },
        { text: 'pdf-invoice==3.2.0' },
        { text: 'payment-sdk==2.8.1' },
        ...(forced
          ? [
              { text: '# DEMO-2026-0412: pulled by pdf-invoice and payment-sdk', add: true },
              { text: 'tiny-log==1.3.2', add: true },
            ]
          : []),
        { text: '' },
        { text: '# requirements-dev.txt' },
        { text: 'test-runner==9.1.0' },
      ],
    }
  return {
    file: 'go.mod',
    lines: [
      { text: 'module example.com/shop' },
      { text: '' },
      { text: 'go 1.26' },
      { text: '' },
      { text: 'require (' },
      { text: '\texample.com/paymentsdk/v2 v2.8.1' },
      { text: '\texample.com/pdfinvoice/v3 v3.2.0' },
      { text: '\texample.com/testrunner/v9 v9.1.0' },
      { text: '\texample.com/webframework/v5 v5.0.2' },
      { text: ')' },
      { text: '' },
      { text: 'require (' },
      { text: '\texample.com/httputils v1.8.2 // indirect' },
      forced ? { text: '\texample.com/tinylog v1.3.2 // indirect', add: true } : { text: '\texample.com/tinylog v1.3.1 // indirect' },
      { text: '\t// ... 5 more indirect modules' },
      { text: ')' },
    ],
  }
}

/** The command that forces the fixed version. */
export const forceCommand: Record<Stack, string> = {
  node: 'npm install',
  python: 'pip install -r requirements.txt',
  go: 'go get example.com/tinylog@v1.3.2',
}

/** What the SCA tool prints, per stack, before and after the fix. */
export function scanOutput(stack: Stack, fixed: boolean): LogLine[] {
  if (stack === 'node')
    return fixed
      ? [
          { text: '$ npm audit', tone: 'cmd' },
          { text: 'found 0 vulnerabilities', tone: 'ok' },
        ]
      : [
          { text: '$ npm audit', tone: 'cmd' },
          { text: '# npm audit report', tone: 'muted' },
          { text: 'tiny-log  <1.3.2', tone: 'fail' },
          { text: 'Severity: critical', tone: 'fail' },
          { text: 'Remote code execution through a crafted log message - DEMO-2026-0412', tone: 'muted' },
          { text: 'node_modules/tiny-log', tone: 'muted' },
          { text: '  pdf-invoice  >=3.0.0', tone: 'warn' },
          { text: '  Depends on vulnerable versions of tiny-log', tone: 'muted' },
          { text: '  payment-sdk  >=2.5.0', tone: 'warn' },
          { text: '  Depends on vulnerable versions of tiny-log', tone: 'muted' },
          { text: '3 critical severity vulnerabilities', tone: 'fail' },
        ]
  if (stack === 'python')
    return fixed
      ? [
          { text: '$ pip-audit -r requirements.txt', tone: 'cmd' },
          { text: 'No known vulnerabilities found', tone: 'ok' },
        ]
      : [
          { text: '$ pip-audit -r requirements.txt', tone: 'cmd' },
          { text: 'Found 1 known vulnerability in 1 package', tone: 'fail' },
          { text: 'Name     Version ID             Fix Versions', tone: 'muted' },
          { text: '-------- ------- -------------- ------------', tone: 'muted' },
          { text: 'tiny-log 1.3.1   DEMO-2026-0412 1.3.2', tone: 'fail' },
        ]
  return fixed
    ? [
        { text: '$ govulncheck ./...', tone: 'cmd' },
        { text: 'No vulnerabilities found.', tone: 'ok' },
      ]
    : [
        { text: '$ govulncheck ./...', tone: 'cmd' },
        { text: 'Vulnerability #1: DEMO-2026-0412', tone: 'fail' },
        { text: '    Remote code execution through a crafted log message', tone: 'muted' },
        { text: '  Module: example.com/tinylog', tone: 'muted' },
        { text: '    Found in: example.com/tinylog@v1.3.1', tone: 'fail' },
        { text: '    Fixed in: example.com/tinylog@v1.3.2', tone: 'ok' },
        { text: '    Example traces found:', tone: 'muted' },
        { text: '      #1: invoice.go:42:15: shop.renderInvoice calls tinylog.Info', tone: 'warn' },
        { text: 'Your code is affected by 1 vulnerability from 1 module.', tone: 'fail' },
      ]
}

/** End challenge: an alert on a package, solved by clicking every direct dependency that brings it. */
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
    summary: { fr: 'json-parse-fast < 0.9.5 : un JSON piégé fait planter le serveur.', en: 'json-parse-fast < 0.9.5: a crafted JSON crashes the server.' },
    done: {
      fr: 'Deux chemins, tous deux via http-utils : web-framework et payment-sdk. Il faudra une mise à jour de chacun, ou un forçage.',
      en: 'Two paths, both through http-utils: web-framework and payment-sdk. Each needs an update, or a forced version.',
    },
  },
  {
    pkg: 'zip-inflate',
    id: 'DEMO-2026-0533',
    summary: { fr: 'zip-inflate < 1.0.4 : une archive piégée écrit hors du dossier prévu.', en: 'zip-inflate < 1.0.4: a crafted archive writes outside the target folder.' },
    done: {
      fr: 'Trois niveaux de profondeur, un seul chemin : pdf-invoice, via font-loader.',
      en: 'Three levels deep, a single path: pdf-invoice, through font-loader.',
    },
  },
  {
    pkg: 'glob-match',
    id: 'DEMO-2026-0571',
    summary: { fr: 'glob-match < 4.0.2 : un motif piégé bloque le processeur.', en: 'glob-match < 4.0.2: a crafted pattern hogs the CPU.' },
    done: {
      fr: 'Seul test-runner l’amène, et il ne sert qu’aux tests : glob-match ne part pas en prod. On met à jour quand même, avec moins d’urgence.',
      en: 'Only test-runner brings it, and it is only used for tests: glob-match does not ship to production. Update it anyway, with less urgency.',
    },
  },
]

export const text = {
  direct: { fr: 'directe', en: 'direct' },
  transitive: { fr: 'transitive', en: 'transitive' },
  devOnly: { fr: 'tests seulement', en: 'tests only' },
  chosen: { fr: 'choisies', en: 'chosen' },
  installed: { fr: 'installées', en: 'installed' },
  manifestNote: {
    fr: 'Le manifeste ne liste que vos dépendances directes. Les autres sont résolues à l’installation et figées dans le fichier de verrouillage.',
    en: 'The manifest only lists your direct dependencies. The others are resolved at install time and pinned in the lock file.',
  },
  lockFile: { fr: 'Fichier de verrouillage', en: 'Lock file' },
  bulletin: { fr: 'Bulletin de sécurité', en: 'Security advisory' },
  bulletinText: {
    fr: 'tiny-log < 1.3.2 · critique · un message de log piégé permet d’exécuter du code sur le serveur. Corrigé en 1.3.2.',
    en: 'tiny-log < 1.3.2 · critical · a crafted log message lets an attacker run code on the server. Fixed in 1.3.2.',
  },
  paths: { fr: 'chemins jusqu’à votre application', en: 'paths up to your app' },
  scanner: { fr: 'Scanner SCA', en: 'SCA scanner' },
  vulnerable: { fr: 'vulnérable', en: 'vulnerable' },
  clean: { fr: 'aucune faille connue', en: 'no known flaw' },
  force: { fr: 'Forcer tiny-log 1.3.2', en: 'Force tiny-log 1.3.2' },
  undo: { fr: 'Annuler', en: 'Undo' },
  alert: { fr: 'Alerte', en: 'Alert' },
  pickDirect: {
    fr: 'Cliquez les dépendances directes concernées.',
    en: 'Click the direct dependencies involved.',
  },
  notDirect: {
    fr: 'C’est une dépendance transitive : vous ne la déclarez pas. Remontez jusqu’à la colonne des dépendances directes.',
    en: 'That is a transitive dependency: you do not declare it. Go up to the column of direct dependencies.',
  },
  notThisOne: {
    fr: 'ne fait pas venir ce paquet. Suivez les lignes rouges.',
    en: 'does not pull in this package. Follow the red lines.',
  },
  goodOne: { fr: 'Oui, par ce chemin.', en: 'Yes, through this path.' },
  nextAlert: { fr: 'Alerte suivante', en: 'Next alert' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Trois alertes remontées jusqu’à vos dépendances directes.',
    en: 'Three alerts traced back to your direct dependencies.',
  },
  restart: { fr: 'Recommencer', en: 'Start over' },
  inspectHint: { fr: 'Cliquez un paquet dans l’arbre.', en: 'Click a package in the tree.' },
  pulledBy: { fr: 'Amené par', en: 'Pulled in by' },
  youDeclare: { fr: 'Vous le déclarez vous-même dans le manifeste.', en: 'You declare it yourself in the manifest.' },
  reach: { fr: 'Accessible depuis votre code', en: 'Reachable from your code' },
  reachText: {
    fr: 'govulncheck va plus loin : il ne signale une faille que si votre code appelle vraiment la fonction vulnérable. npm audit et pip-audit signalent toute version vulnérable installée.',
    en: 'govulncheck goes further: it only reports a flaw if your code actually calls the vulnerable function. npm audit and pip-audit report any vulnerable version installed.',
  },
  inThePipeline: { fr: 'Dans le pipeline', en: 'In the pipeline' },
  tools: { fr: 'Outils', en: 'Tools' },
  toolsText: {
    fr: 'Tous gratuits. npm audit lit la GitHub Advisory Database, pip-audit la base de vulnérabilités de PyPI, govulncheck celle de Go (vuln.go.dev). Dependabot et Renovate ouvrent en plus les demandes de mise à jour à votre place.',
    en: 'All free. npm audit reads the GitHub Advisory Database, pip-audit the PyPI vulnerability database, govulncheck the Go one (vuln.go.dev). Dependabot and Renovate also open the update requests for you.',
  },
} satisfies Record<string, Localized>
