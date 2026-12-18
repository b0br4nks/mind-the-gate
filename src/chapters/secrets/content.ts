import type { Localized } from '../../i18n/strings'
import type { Stack } from '../../lib/prefs'
import type { ChapterStep, Objective } from '../types'

export const STEP = { commit: 0, remove: 1, logs: 2, fix: 3, challenge: 4 } as const

export const PASSWORD = 'pr0d-S3cret!'
const BASE64 = 'cHIwZC1TM2NyZXQh'
const URL_ENCODED = 'pr0d-S3cret%21'

export type DiffKind = 'add' | 'del' | 'plain'

export interface DiffLine {
  kind: DiffKind
  text: string
}

export interface Commit {
  id: string
  message: string
  file: string
  diff: DiffLine[]
  /** The password can be read in this commit's diff. */
  leaks: boolean
}

interface StackCode {
  file: string
  host: string
  hardcoded: string
  fromEnv: string
  search: { file: string; line: string }
}

const code: Record<Stack, StackCode> = {
  node: {
    file: 'src/db.ts',
    host: "const host = 'db.prod.internal'",
    hardcoded: `const password = '${PASSWORD}'`,
    fromEnv: 'const password = process.env.DB_PASSWORD',
    search: { file: 'src/search.ts', line: 'export const search = (q: string) => db.query(SEARCH, [q])' },
  },
  python: {
    file: 'app/db.py',
    host: 'HOST = "db.prod.internal"',
    hardcoded: `PASSWORD = "${PASSWORD}"`,
    fromEnv: 'PASSWORD = os.environ["DB_PASSWORD"]',
    search: { file: 'app/search.py', line: 'def search(q): return db.execute(SEARCH, (q,))' },
  },
  go: {
    file: 'db.go',
    host: 'const host = "db.prod.internal"',
    hardcoded: `const password = "${PASSWORD}"`,
    fromEnv: 'password := os.Getenv("DB_PASSWORD")',
    search: { file: 'search.go', line: 'func Search(q string) (*sql.Rows, error) { return db.Query(search, q) }' },
  },
}

/** The repository history, as a metro line of commits. */
export function historyOf(stack: Stack): Commit[] {
  const c = code[stack]
  return [
    {
      id: 'a1f09c2',
      message: 'Initial commit',
      file: 'README.md',
      diff: [{ kind: 'add', text: '# shop' }, { kind: 'add', text: 'Online shop, see docs/ to run it locally.' }],
      leaks: false,
    },
    {
      id: 'b27e4d1',
      message: 'Add database connection',
      file: c.file,
      diff: [
        { kind: 'add', text: c.host },
        { kind: 'add', text: c.hardcoded },
      ],
      leaks: true,
    },
    {
      id: 'c3d81a7',
      message: 'Remove password',
      file: c.file,
      diff: [
        { kind: 'plain', text: c.host },
        { kind: 'del', text: c.hardcoded },
        { kind: 'add', text: c.fromEnv },
      ],
      leaks: true,
    },
    {
      id: 'd4b6e30',
      message: 'Add product search',
      file: c.search.file,
      diff: [{ kind: 'add', text: c.search.line }],
      leaks: false,
    },
  ]
}

export function sourceOf(stack: Stack, fixed: boolean): { file: string; lines: string[] } {
  const c = code[stack]
  return { file: c.file, lines: [c.host, fixed ? c.fromEnv : c.hardcoded] }
}

export type Echo = 'plain' | 'base64' | 'migrate'
export const ECHOES: Echo[] = ['plain', 'base64', 'migrate']

export interface EchoRun {
  label: string
  command: string
  output: string
  leaks: boolean
  explain: Localized
}

export const echoes: Record<Echo, EchoRun> = {
  plain: {
    label: 'echo',
    command: 'echo "password: $DB_PASSWORD"',
    output: 'password: ***',
    leaks: false,
    explain: {
      fr: 'Masqué. GitHub Actions et GitLab CI remplacent la valeur exacte d’un secret déclaré par des étoiles dans le log.',
      en: 'Masked. GitHub Actions and GitLab CI replace the exact value of a declared secret with stars in the log.',
    },
  },
  base64: {
    label: 'base64',
    command: 'echo "$DB_PASSWORD" | base64',
    output: BASE64,
    leaks: true,
    explain: {
      fr: 'Le masquage cherche la valeur exacte. Encodé en base64, le mot de passe passe tel quel : n’importe qui avec accès au log peut le décoder en une commande.',
      en: 'Masking looks for the exact value. Encoded in base64, the password goes straight through: anyone with access to the log can decode it in one command.',
    },
  },
  migrate: {
    label: 'migrate',
    command: './scripts/migrate.sh',
    output: `Error: connect ECONNREFUSED postgres://shop:${URL_ENCODED}@db.prod.internal:5432/shop`,
    leaks: true,
    explain: {
      fr: 'Le script affiche son URL de connexion dans le message d’erreur. Le « ! » y est encodé en %21 : ce n’est plus la valeur exacte, donc rien n’est masqué.',
      en: 'The script prints its connection URL in the error message. The "!" is encoded as %21 there: it is no longer the exact value, so nothing is masked.',
    },
  },
}

/** The CI log of the challenge: two leaks hidden among ordinary lines. */
export interface LogEntry {
  text: string
  tone: 'cmd' | 'ok' | 'muted' | 'fail'
  leaks: boolean
}

export const challengeLog: LogEntry[] = [
  { text: '$ npm ci', tone: 'cmd', leaks: false },
  { text: 'added 214 packages in 6s', tone: 'muted', leaks: false },
  { text: '$ echo "password: $DB_PASSWORD"', tone: 'cmd', leaks: false },
  { text: 'password: ***', tone: 'muted', leaks: false },
  { text: '$ echo "$DB_PASSWORD" | base64 > .pgpass.b64', tone: 'cmd', leaks: false },
  { text: '$ cat .pgpass.b64', tone: 'cmd', leaks: false },
  { text: BASE64, tone: 'muted', leaks: true },
  { text: '$ ./scripts/migrate.sh', tone: 'cmd', leaks: false },
  { text: `Error: connect ECONNREFUSED postgres://shop:${URL_ENCODED}@db.prod.internal:5432/shop`, tone: 'fail', leaks: true },
  { text: 'Error: Process completed with exit code 1.', tone: 'fail', leaks: false },
]

export const TOTAL_LEAKS = 4

export const gitleaksOutput = (stack: Stack): string[] => [
  `$ git commit -m "Add payment settings"`,
  'Detect hardcoded secrets.......Failed',
  `Finding:     ${code[stack].hardcoded}`,
  'RuleID:      generic-api-key',
  `File:        ${code[stack].file}`,
  'Line:        2',
]

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Le commit', en: 'The commit' },
    title: { fr: 'Un mot de passe dans le code', en: 'A password in the code' },
    text: {
      fr: 'Pour tester vite, un développeur écrit le mot de passe de la base de prod dans le code, commite et pousse. La ligne du haut, c’est l’historique du dépôt : chaque station est un commit. Cliquez-les pour voir leur contenu.',
      en: 'To test quickly, a developer writes the production database password in the code, commits and pushes. The line at the top is the repository history: each station is a commit. Click them to see what they contain.',
    },
    keyIdea: {
      fr: 'Un dépôt est copié partout : postes des collègues, forks, runners de CI, sauvegardes. Un secret poussé doit être considéré comme connu.',
      en: 'A repository is copied everywhere: colleagues’ laptops, forks, CI runners, backups. A pushed secret has to be treated as known.',
    },
    kind: 'concept',
    source: {
      label: {
        fr: 'TechCrunch : une clé d’accès Toyota publique sur GitHub pendant près de cinq ans (2022)',
        en: 'TechCrunch: a Toyota access key public on GitHub for almost five years (2022)',
      },
      url: 'https://techcrunch.com/2022/10/12/toyota-customer-email-addresses-exposed/',
    },
  },
  {
    short: { fr: 'Supprimer', en: 'Delete' },
    title: { fr: 'Supprimer la ligne ne l’efface pas', en: 'Deleting the line does not erase it' },
    text: {
      fr: 'Cliquez « Supprimer et commiter » : un nouveau commit retire le mot de passe. Puis cliquez l’ancien commit b27e4d1 sur la ligne. Le mot de passe y est toujours, et le commit de suppression l’affiche aussi, en rouge.',
      en: 'Click "Delete and commit": a new commit removes the password. Then click the old commit b27e4d1 on the line. The password is still there, and the deletion commit shows it too, in red.',
    },
    keyIdea: {
      fr: 'Git garde chaque version de chaque fichier. Retirer un secret de l’historique demande de réécrire celui-ci, et les copies déjà faites le gardent quand même.',
      en: 'Git keeps every version of every file. Removing a secret from history means rewriting it, and copies already made keep it anyway.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Les logs', en: 'The logs' },
    title: { fr: 'Les logs de CI aussi', en: 'CI logs too' },
    text: {
      fr: 'Le mot de passe est maintenant un secret de la CI. Pour déboguer, quelqu’un l’affiche dans le log. Essayez les trois commandes et regardez ce que le masquage laisse passer.',
      en: 'The password is now a CI secret. To debug, someone prints it in the log. Try the three commands and see what masking lets through.',
    },
    keyIdea: {
      fr: 'Le masquage remplace la valeur exacte du secret, rien d’autre. Encodée, découpée ou intégrée à une URL, elle apparaît en clair.',
      en: 'Masking replaces the exact value of the secret, nothing else. Encoded, split or embedded in a URL, it shows in clear text.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Les réflexes', en: 'What to do' },
    title: { fr: 'Les bons réflexes', en: 'The right moves' },
    text: {
      fr: 'Un scanner de secrets tourne avant chaque commit : la rame est arrêtée avant d’entrer dans l’historique. Et pour le mot de passe déjà fuité, l’ordre compte : on le change d’abord, on nettoie ensuite.',
      en: 'A secret scanner runs before every commit: the train is stopped before it enters the history. And for the password that already leaked, order matters: change it first, clean up after.',
    },
    keyIdea: {
      fr: 'Quand un secret a fuité, la première action est de le révoquer et d’en créer un nouveau. Nettoyer l’historique sans changer la clé laisse la porte ouverte.',
      en: 'When a secret has leaked, the first action is to revoke it and create a new one. Cleaning the history without changing the key leaves the door open.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : trouvez les quatre fuites', en: 'Challenge: find the four leaks' },
    text: {
      fr: 'Le mot de passe se lit encore à quatre endroits : dans des commits de l’historique et dans des lignes du log de CI. Cliquez les commits sur la ligne et les lignes du log pour les trouver.',
      en: 'The password can still be read in four places: in commits of the history and in lines of the CI log. Click commits on the line and lines of the log to find them.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Pourquoi un secret poussé est un secret connu', en: 'Why a pushed secret is a known secret' }, step: STEP.commit },
  { text: { fr: 'Pourquoi l’historique Git garde tout', en: 'Why the Git history keeps everything' }, step: STEP.remove },
  { text: { fr: 'Ce que le masquage des logs cache, et ce qu’il ne cache pas', en: 'What log masking hides, and what it does not' }, step: STEP.logs },
  { text: { fr: 'Bloquer un secret avant le commit, et réagir dans le bon ordre', en: 'Block a secret before the commit, and react in the right order' }, step: STEP.fix },
]

export const text = {
  history: { fr: 'historique', en: 'history' },
  code: { fr: 'Code', en: 'Code' },
  log: { fr: 'Log CI', en: 'CI log' },
  views: { fr: 'Vue', en: 'View' },
  remove: { fr: 'Supprimer et commiter', en: 'Delete and commit' },
  clickOld: {
    fr: 'Cliquez maintenant l’ancien commit b27e4d1 sur la ligne.',
    en: 'Now click the old commit b27e4d1 on the line.',
  },
  stillThere: {
    fr: 'Le mot de passe est toujours lisible dans ce commit. Tout clone du dépôt le contient.',
    en: 'The password can still be read in this commit. Every clone of the repository contains it.',
  },
  noLeakHere: { fr: 'Rien de sensible dans ce commit.', en: 'Nothing sensitive in this commit.' },
  pickCommand: { fr: 'Commande de débogage', en: 'Debug command' },
  leaked: { fr: 'fuite', en: 'leak' },
  masked: { fr: 'masqué', en: 'masked' },
  blocked: { fr: 'commit bloqué', en: 'commit blocked' },
  blockedLine: {
    fr: '✗ commit bloqué : 1 secret trouvé. Rien n’est entré dans l’historique.',
    en: '✗ commit blocked: 1 secret found. Nothing entered the history.',
  },
  pushed: { fr: 'poussé sur le dépôt', en: 'pushed to the repository' },
  found: { fr: 'fuites trouvées', en: 'leaks found' },
  rightCommit: {
    fr: 'Oui : le diff de ce commit montre le mot de passe.',
    en: 'Yes: this commit’s diff shows the password.',
  },
  rightLog: {
    fr: 'Oui : cette ligne contient le mot de passe sous une forme que le masquage ne reconnaît pas.',
    en: 'Yes: this line contains the password in a form that masking does not recognise.',
  },
  wrongCommit: { fr: 'Ce commit ne contient pas le mot de passe.', en: 'This commit does not contain the password.' },
  wrongLog: {
    fr: 'Rien de sensible ici. Les étoiles signifient que la valeur a bien été masquée.',
    en: 'Nothing sensitive here. Stars mean the value was properly masked.',
  },
  wrongLogPlain: { fr: 'Rien de sensible sur cette ligne.', en: 'Nothing sensitive on this line.' },
  huntHint: {
    fr: 'Cliquez les commits sur la ligne et les lignes du log.',
    en: 'Click the commits on the line and the lines of the log.',
  },
  solved: {
    fr: 'Défi réussi. Les quatre fuites sont trouvées : dans la vraie vie, ce mot de passe serait changé avant tout le reste.',
    en: 'Challenge solved. All four leaks found: in real life, this password would be changed before anything else.',
  },
  restart: { fr: 'Recommencer', en: 'Start over' },
  inspectHint: {
    fr: 'Cliquez un commit sur la ligne pour voir son contenu.',
    en: 'Click a commit on the line to see what it contains.',
  },
  reflexes: { fr: 'Si un secret a fuité, dans l’ordre', en: 'If a secret leaked, in this order' },
  reflexList: {
    fr: 'Révoquer le secret et en créer un nouveau|Chercher dans les journaux d’accès s’il a servi depuis la fuite|Retirer le secret de l’historique (git filter-repo) et du code|Ajouter un scan de secrets avant le commit et en CI',
    en: 'Revoke the secret and create a new one|Check the access logs for any use since the leak|Remove the secret from the history (git filter-repo) and the code|Add secret scanning before the commit and in CI',
  },
  inThePipeline: { fr: 'Le secret dans le pipeline', en: 'The secret in the pipeline' },
  commitLabel: { fr: 'Commit', en: 'Commit' },
} satisfies Record<string, Localized>
