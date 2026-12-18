import type { LogLine } from '../../data/stacks'
import type { Localized } from '../../i18n/strings'
import type { Stack } from '../../lib/prefs'
import type { ChapterStep, Objective } from '../types'

export const STEP = { probe: 0, scan: 1, login: 2, fix: 3, challenge: 4 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Sonder', en: 'Probe' },
    title: { fr: 'Tester l’application en marche', en: 'Testing the running application' },
    text: {
      fr: 'La version 1.5.0 est déployée sur staging, un environnement de test configuré comme la prod. Le SAST a lu le code sans rien signaler. Envoyez trois requêtes à l’application en marche et lisez les réponses.',
      en: 'Version 1.5.0 is deployed to staging, a test environment set up like production. SAST read the code and reported nothing. Send three requests to the running application and read the responses.',
    },
    keyIdea: {
      fr: 'Une partie des problèmes vient de la configuration et de l’environnement : en-têtes HTTP, options des cookies, mode debug. Ils se voient en interrogeant l’application déployée. Le Top 10 OWASP 2025 place la mauvaise configuration en deuxième position.',
      en: 'Some problems come from configuration and the environment: HTTP headers, cookie options, debug mode. They show up when you query the deployed application. The OWASP Top 10 2025 ranks security misconfiguration second.',
    },
    kind: 'practice',
    source: {
      label: {
        fr: 'OWASP Top 10 2025, A02 : Security Misconfiguration',
        en: 'OWASP Top 10 2025, A02: Security Misconfiguration',
      },
      url: 'https://top10.owasp.org/2025/A02_2025-Security_Misconfiguration/',
    },
  },
  {
    short: { fr: 'Le scanner', en: 'The scanner' },
    title: { fr: 'Scan baseline ou full scan', en: 'Baseline scan or full scan' },
    text: {
      fr: 'ZAP automatise ces requêtes. Le scan baseline explore le site et lit les réponses sans rien attaquer. Le full scan envoie en plus de vraies attaques. Lancez les deux et regardez le portique : le fichier rules.tsv décide quelles alertes arrêtent le pipeline.',
      en: 'ZAP automates these requests. The baseline scan crawls the site and reads the responses without attacking anything. The full scan also sends real attacks. Run both and watch the gate: the rules.tsv file decides which alerts stop the pipeline.',
    },
    keyIdea: {
      fr: 'Un full scan remplit des formulaires et peut modifier ou casser des données : il tourne sur staging, jamais sur la prod. Le baseline, rapide et sans risque, peut tourner à chaque déploiement.',
      en: 'A full scan fills in forms and can change or break data: it runs on staging, never on production. The baseline, quick and harmless, can run on every deployment.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Connexion', en: 'Login' },
    title: { fr: 'Scanner aussi les pages derrière la connexion', en: 'Scanning the pages behind the login too' },
    text: {
      fr: 'Sans compte, ZAP ne voit que les pages publiques. Donnez-lui un compte de test et comparez les pages explorées et les alertes.',
      en: 'Without an account, ZAP only sees the public pages. Give it a test account and compare the pages crawled and the alerts.',
    },
    keyIdea: {
      fr: 'Les pages sensibles (compte, commandes, adresse) sont souvent derrière la connexion. Un compte de test dédié, sur staging, avec des données fictives, permet de les scanner sans toucher aux vrais clients.',
      en: 'Sensitive pages (account, orders, address) often sit behind the login. A dedicated test account, on staging, with fake data, lets you scan them without touching real customers.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Corriger', en: 'Fix' },
    title: { fr: 'Corriger, puis relancer le scan', en: 'Fix, then run the scan again' },
    text: {
      fr: 'Appliquez les trois corrections, puis relancez le full scan. Le portique laisse passer la version quand plus aucune règle FAIL ne se déclenche.',
      en: 'Apply the three fixes, then run the full scan again. The gate lets the version through once no FAIL rule fires any more.',
    },
    keyIdea: {
      fr: 'Le DAST indique quelle URL répond mal, pas quelle ligne corriger. Il faut retrouver la cause dans le code ou la configuration, puis relancer le scan pour vérifier.',
      en: 'DAST tells you which URL responds badly, not which line to fix. You have to trace the cause in the code or the configuration, then run the scan again to check.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : quel contrôle l’aurait arrêté ?', en: 'Challenge: which check would have stopped it?' },
    text: {
      fr: 'Tous les contrôles de la ligne 2 sont en place. Pour chaque problème, cliquez la station du pipeline qui l’aurait détecté le plus tôt.',
      en: 'Every check from line 2 is in place. For each problem, click the pipeline station that would have caught it first.',
    },
    keyIdea: {
      fr: 'Chaque contrôle lit une chose différente : l’historique Git, le code, les dépendances, l’image, l’infrastructure, l’application en marche. Ils se complètent.',
      en: 'Each check reads something different: the Git history, the code, the dependencies, the image, the infrastructure, the running application. They complement each other.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  {
    text: { fr: 'Trouver des problèmes visibles seulement sur l’application en marche', en: 'Find problems that only show on the running application' },
    step: STEP.probe,
  },
  { text: { fr: 'Choisir entre un scan baseline et un full scan', en: 'Choose between a baseline scan and a full scan' }, step: STEP.scan },
  { text: { fr: 'Scanner les pages derrière la connexion', en: 'Scan the pages behind the login' }, step: STEP.login },
  { text: { fr: 'Corriger une alerte DAST et relancer le scan', en: 'Fix a DAST alert and run the scan again' }, step: STEP.fix },
]

export const TARGET = 'https://staging.shop.example'

/** The three requests of the first step. */
export type ProbeKey = 'home' | 'cart' | 'error'
export const PROBES: ProbeKey[] = ['home', 'cart', 'error']

export interface Probe {
  label: string
  finding: Localized
  explain: Localized
}

export const probes: Record<ProbeKey, Probe> = {
  home: {
    label: 'GET /',
    finding: { fr: 'En-têtes de sécurité absents', en: 'Security headers missing' },
    explain: {
      fr: 'Sans ces en-têtes, le navigateur n’a pas de consigne : il exécute n’importe quel script de la page, accepte une connexion non chiffrée et devine le type des fichiers.',
      en: 'Without these headers the browser has no instructions: it runs any script on the page, accepts an unencrypted connection and guesses file types.',
    },
  },
  cart: {
    label: 'GET /cart',
    finding: { fr: 'Cookie de session mal protégé', en: 'Poorly protected session cookie' },
    explain: {
      fr: 'Le cookie n’a ni HttpOnly (un script de la page peut le lire), ni Secure (il peut partir en clair), ni SameSite (un autre site peut l’envoyer à votre place).',
      en: 'The cookie has no HttpOnly (a script on the page can read it), no Secure (it can travel unencrypted) and no SameSite (another site can send it on your behalf).',
    },
  },
  error: {
    label: 'GET /api/orders/abc',
    finding: { fr: 'Détails internes dans les erreurs', en: 'Internal details in errors' },
    explain: { fr: '', en: '' },
  },
}

/** Why the error page leaks, per stack. */
export const errorExplain: Record<Stack, Localized> = {
  node: {
    fr: 'NODE_ENV n’est pas à production sur staging : le gestionnaire d’erreurs d’Express renvoie la pile d’appels, avec les chemins des fichiers et la base utilisée.',
    en: 'NODE_ENV is not set to production on staging: Express’s error handler sends back the stack trace, with file paths and the database in use.',
  },
  python: {
    fr: 'Staging tourne avec flask run --debug : la page d’erreur affiche la trace complète, et le débogueur interactif de Werkzeug est exposé.',
    en: 'Staging runs with flask run --debug: the error page shows the full trace, and the Werkzeug interactive debugger is exposed.',
  },
  go: {
    fr: 'Le handler renvoie err.Error() au client : le message de PostgreSQL révèle la base et la requête qui a échoué.',
    en: 'The handler sends err.Error() back to the client: the PostgreSQL message reveals the database and the query that failed.',
  },
}

const serverHeader: Record<Stack, string[]> = {
  node: ['x-powered-by: Express'],
  python: ['server: Werkzeug/3.1.3 Python/3.14.0'],
  go: [],
}

/** What curl shows for each request, per stack. */
export function probeOutput(key: ProbeKey, stack: Stack): LogLine[] {
  if (key === 'home')
    return [
      { text: `$ curl -I ${TARGET}/`, tone: 'cmd' },
      { text: 'HTTP/2 200', tone: 'ok' },
      { text: 'content-type: text/html; charset=utf-8', tone: 'muted' },
      ...serverHeader[stack].map((text) => ({ text, tone: 'warn' as const })),
      { text: '(no content-security-policy header)', tone: 'fail' },
      { text: '(no strict-transport-security header)', tone: 'fail' },
      { text: '(no x-content-type-options header)', tone: 'fail' },
    ]
  if (key === 'cart')
    return [
      { text: `$ curl -I ${TARGET}/cart`, tone: 'cmd' },
      { text: 'HTTP/2 200', tone: 'ok' },
      { text: 'set-cookie: cart_sid=8f3a91c2e7; Path=/', tone: 'fail' },
    ]
  const trace: Record<Stack, string[]> = {
    node: [
      'error: invalid input syntax for type integer: "abc"',
      '    at Parser.parseErrorMessage (/app/node_modules/pg-protocol/dist/parser.js:283:98)',
      '    at async getOrder (/app/src/routes/orders.ts:18:17)',
    ],
    python: [
      'Traceback (most recent call last):',
      '  File "/app/shop/orders.py", line 18, in get_order',
      'psycopg.errors.InvalidTextRepresentation: invalid input syntax for type integer: "abc"',
    ],
    go: ['ERROR: invalid input syntax for type integer: "abc" (SQLSTATE 22P02)'],
  }
  return [
    { text: `$ curl ${TARGET}/api/orders/abc`, tone: 'cmd' },
    { text: 'HTTP/2 500', tone: 'warn' },
    ...trace[stack].map((text) => ({ text, tone: 'fail' as const })),
  ]
}

/** ZAP alerts the scans of this chapter can raise (ids, names and risk from the ZAP alert index). */
export type FixKey = 'headers' | 'escape' | 'errors'
export const FIXES: FixKey[] = ['headers', 'escape', 'errors']

interface Alert {
  id: number
  name: string
  level: 'WARN' | 'FAIL'
  /** Only an active (full) scan raises it. */
  active?: boolean
  /** Only raised when the scanner is logged in. */
  login?: boolean
  count: number
  fixedBy?: FixKey
}

const alerts: Alert[] = [
  { id: 10038, name: 'Content Security Policy (CSP) Header Not Set', level: 'WARN', count: 4, fixedBy: 'headers' },
  { id: 10035, name: 'Strict-Transport-Security Header Not Set', level: 'WARN', count: 6, fixedBy: 'headers' },
  { id: 10021, name: 'X-Content-Type-Options Header Missing', level: 'WARN', count: 6, fixedBy: 'headers' },
  { id: 10010, name: 'Cookie No HttpOnly Flag', level: 'WARN', count: 1, fixedBy: 'headers' },
  { id: 10202, name: 'Absence of Anti-CSRF Tokens', level: 'WARN', count: 2, login: true },
  { id: 90022, name: 'Application Error Disclosure', level: 'WARN', count: 2, active: true, fixedBy: 'errors' },
  { id: 40012, name: 'Cross Site Scripting (Reflected)', level: 'FAIL', count: 1, active: true, fixedBy: 'escape' },
]

export type ScanMode = 'baseline' | 'full'
export interface ScanResult {
  lines: LogLine[]
  exit: 0 | 1 | 2
}

/** zap-baseline.py or zap-full-scan.py output. PASS counts are examples. */
export function zapOutput(mode: ScanMode, opts: { login?: boolean; fixes?: FixKey[] } = {}): ScanResult {
  const fixes = opts.fixes ?? []
  const found = alerts.filter(
    (a) => (mode === 'full' || !a.active) && (opts.login || !a.login) && !(a.fixedBy && fixes.includes(a.fixedBy)),
  )
  const fail = found.filter((a) => a.level === 'FAIL')
  // Alerts only the logged-in scan raises come first, so the difference is easy to spot.
  const warn = found.filter((a) => a.level === 'WARN').sort((a, b) => Number(!!b.login) - Number(!!a.login))
  const passed = (mode === 'full' ? 118 : 61) + (alerts.length - found.length)
  const exit = fail.length ? 1 : warn.length ? 2 : 0
  const lines: LogLine[] = [
    {
      text: `$ docker run -v $(pwd):/zap/wrk -t ghcr.io/zaproxy/zaproxy:stable ${mode === 'full' ? 'zap-full-scan.py' : 'zap-baseline.py'} -t ${TARGET} -c rules.tsv`,
      tone: 'cmd',
    },
    { text: `Total of ${opts.login ? 11 : 6} URLs`, tone: 'muted' },
    ...warn.map((a) => ({ text: `WARN-NEW: ${a.name} [${a.id}] x ${a.count}`, tone: 'warn' as const })),
    ...fail.flatMap((a) => [
      { text: `FAIL-NEW: ${a.name} [${a.id}] x ${a.count}`, tone: 'fail' as const },
      { text: `\t${TARGET}/search?q=%3CscrIpt%3Ealert%281%29%3B%3C%2FscRipt%3E (200 OK)`, tone: 'muted' as const },
    ]),
    {
      text: `FAIL-NEW: ${fail.length}\tFAIL-INPROG: 0\tWARN-NEW: ${warn.length}\tWARN-INPROG: 0\tINFO: 0\tIGNORE: 0\tPASS: ${passed}`,
      tone: exit === 0 ? 'ok' : exit === 1 ? 'fail' : 'warn',
    },
    { text: '$ echo $?', tone: 'cmd' },
    { text: String(exit), tone: exit === 0 ? 'ok' : exit === 1 ? 'fail' : 'warn' },
  ]
  return { lines, exit }
}

/** The rules file that turns an alert into a pipeline failure. */
export const rulesFile: string[] = [
  '# rules.tsv: FAIL stops the pipeline, WARN only reports',
  '40012\tFAIL\t(Cross Site Scripting (Reflected))',
  '90022\tWARN\t(Application Error Disclosure)',
  '10038\tWARN\t(Content Security Policy (CSP) Header Not Set)',
  '10010\tWARN\t(Cookie No HttpOnly Flag)',
]

/** Pages ZAP's spider reaches, without and with the test account. */
export const publicPages = ['/', '/products', '/products/42', '/search?q=', '/cart', '/login']
export const accountPages = ['/account', '/account/orders', '/account/orders/1042', '/account/address', '/account/password']

/** The three fixes, per stack: what the code or configuration says before and after. */
export const fixCode: Record<Stack, Record<FixKey, { file: string; before: string[]; after: string[] }>> = {
  node: {
    headers: {
      file: 'src/app.ts',
      before: ["res.cookie('cart_sid', id)"],
      after: ['app.use(helmet())', "res.cookie('cart_sid', id, { httpOnly: true, secure: true, sameSite: 'lax' })"],
    },
    escape: {
      file: 'src/routes/search.ts',
      before: ['res.send(`<h1>Results for ${q}</h1>`)'],
      after: ["res.render('search', { q }) // the template escapes q"],
    },
    errors: {
      file: 'deploy/staging.env',
      before: ['NODE_ENV=development'],
      after: ['NODE_ENV=production'],
    },
  },
  python: {
    headers: {
      file: 'shop/app.py',
      before: ["resp.set_cookie('cart_sid', sid)"],
      after: [
        "resp.set_cookie('cart_sid', sid, httponly=True, secure=True, samesite='Lax')",
        "resp.headers['Content-Security-Policy'] = \"default-src 'self'\"",
        "resp.headers['Strict-Transport-Security'] = 'max-age=31536000'",
        "resp.headers['X-Content-Type-Options'] = 'nosniff'",
      ],
    },
    escape: {
      file: 'shop/search.py',
      before: ["return f'<h1>Results for {q}</h1>'"],
      after: ["return render_template('search.html', q=q)  # Jinja escapes q"],
    },
    errors: {
      file: 'deploy/staging.sh',
      before: ['flask --app shop run --debug'],
      after: ['gunicorn shop:app'],
    },
  },
  go: {
    headers: {
      file: 'cmd/shop/main.go',
      before: ['http.SetCookie(w, &http.Cookie{Name: "cart_sid", Value: id})'],
      after: [
        'w.Header().Set("Content-Security-Policy", "default-src \'self\'")',
        'w.Header().Set("Strict-Transport-Security", "max-age=31536000")',
        'w.Header().Set("X-Content-Type-Options", "nosniff")',
        'http.SetCookie(w, &http.Cookie{Name: "cart_sid", Value: id, HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode})',
      ],
    },
    escape: {
      file: 'cmd/shop/search.go',
      before: ['fmt.Fprintf(w, "<h1>Results for %s</h1>", q)'],
      after: ['searchTmpl.Execute(w, q) // html/template escapes q'],
    },
    errors: {
      file: 'cmd/shop/orders.go',
      before: ['http.Error(w, err.Error(), 500)'],
      after: ['log.Printf("get order: %v", err)', 'http.Error(w, "internal error", 500)'],
    },
  },
}

/** Challenge: the checks of line 2, in pipeline order, then production. */
export type CheckKey = 'secrets' | 'sast' | 'sca' | 'image' | 'iac' | 'dast'
export const CHECKS: CheckKey[] = ['secrets', 'sast', 'sca', 'image', 'iac', 'dast']

export const checkName: Record<CheckKey, Localized> = {
  secrets: { fr: 'Secrets', en: 'Secrets' },
  sast: { fr: 'SAST', en: 'SAST' },
  sca: { fr: 'SCA', en: 'SCA' },
  image: { fr: 'Image', en: 'Image' },
  iac: { fr: 'IaC', en: 'IaC' },
  dast: { fr: 'DAST', en: 'DAST' },
}

/** What each check reads, for wrong answers and the Detail tab. */
export const checkReads: Record<CheckKey, Localized> = {
  secrets: {
    fr: 'Le scan de secrets cherche des clés et des mots de passe dans le code et l’historique Git.',
    en: 'The secret scan looks for keys and passwords in the code and the Git history.',
  },
  sast: {
    fr: 'Le SAST lit le code source de l’application, sans l’exécuter.',
    en: 'SAST reads the application’s source code, without running it.',
  },
  sca: {
    fr: 'Le SCA compare les versions de vos dépendances, directes et transitives, aux failles connues.',
    en: 'SCA compares the versions of your dependencies, direct and transitive, with known flaws.',
  },
  image: {
    fr: 'Le scan d’image ouvre les couches de l’image : paquets du système, fichiers, utilisateur.',
    en: 'The image scan opens the image’s layers: system packages, files, user.',
  },
  iac: {
    fr: 'Le scanner IaC lit les fichiers d’infrastructure, comme main.tf, avant terraform apply.',
    en: 'The IaC scanner reads infrastructure files, such as main.tf, before terraform apply.',
  },
  dast: {
    fr: 'Le DAST interroge et attaque l’application en marche, sur staging.',
    en: 'DAST queries and attacks the running application, on staging.',
  },
}

export interface Case {
  check: CheckKey
  problem: Localized
  why: Localized
}

export const cases: Case[] = [
  {
    check: 'sast',
    problem: {
      fr: 'Le handler de recherche construit la requête SQL en collant le texte tapé par le client.',
      en: 'The search handler builds the SQL query by pasting in the text the customer typed.',
    },
    why: {
      fr: 'Le SAST suit le texte du client jusqu’à la requête, dès le commit. Le DAST pourrait aussi la trouver, mais bien plus tard.',
      en: 'SAST follows the customer’s text to the query, right at commit time. DAST could find it too, but much later.',
    },
  },
  {
    check: 'dast',
    problem: {
      fr: 'Sur staging, une commande inconnue renvoie une page d’erreur avec la pile d’appels.',
      en: 'On staging, an unknown order returns an error page with the stack trace.',
    },
    why: {
      fr: 'Le problème vient de la façon dont l’application est lancée : seule l’application en marche le montre.',
      en: 'The problem comes from how the application is started: only the running application shows it.',
    },
  },
  {
    check: 'sca',
    problem: {
      fr: 'xml-parse-lite 2.1.0, tirée par pdf-invoice, a une faille critique publiée hier.',
      en: 'xml-parse-lite 2.1.0, pulled in by pdf-invoice, has a critical flaw published yesterday.',
    },
    why: {
      fr: 'Le SCA connaît l’arbre complet des dépendances et la base des failles connues.',
      en: 'SCA knows the whole dependency tree and the database of known flaws.',
    },
  },
  {
    check: 'iac',
    problem: {
      fr: 'Dans main.tf, un security group ouvre le port 5432 à 0.0.0.0/0.',
      en: 'In main.tf, a security group opens port 5432 to 0.0.0.0/0.',
    },
    why: {
      fr: 'Le scanner IaC le signale dans le fichier, avant que la base soit exposée.',
      en: 'The IaC scanner flags it in the file, before the database is exposed.',
    },
  },
  {
    check: 'image',
    problem: {
      fr: 'L’image de base embarque une version d’OpenSSL avec une faille connue.',
      en: 'The base image ships a version of OpenSSL with a known flaw.',
    },
    why: {
      fr: 'OpenSSL est un paquet du système, pas une dépendance de votre code : c’est le scan d’image qui le voit.',
      en: 'OpenSSL is a system package, not a dependency of your code: the image scan is what sees it.',
    },
  },
]

export const text = {
  build: { fr: 'Build', en: 'Build' },
  staging: { fr: 'Staging', en: 'Staging' },
  dast: { fr: 'DAST', en: 'DAST' },
  prod: { fr: 'Prod', en: 'Prod' },
  version: { fr: 'v1.5.0', en: 'v1.5.0' },
  requests: { fr: 'Requêtes', en: 'Requests' },
  responses: { fr: 'Réponses de staging', en: 'Staging’s responses' },
  report: { fr: 'Constats', en: 'Findings' },
  sastReport: { fr: 'semgrep : 0 alerte sur ce code', en: 'semgrep: 0 findings on this code' },
  sendAsk: {
    fr: 'Envoyez une requête à staging.',
    en: 'Send a request to staging.',
  },
  noneYet: {
    fr: 'Rien pour l’instant. Chaque requête envoyée peut ajouter un constat.',
    en: 'Nothing yet. Each request you send can add a finding.',
  },
  allFound: {
    fr: 'Trois problèmes que le SAST n’a pas vus : ils viennent de la configuration et de l’environnement de staging.',
    en: 'Three problems SAST did not see: they come from staging’s configuration and environment.',
  },
  scanType: { fr: 'Type de scan', en: 'Scan type' },
  baseline: { fr: 'Baseline (passif)', en: 'Baseline (passive)' },
  full: { fr: 'Full scan (actif)', en: 'Full scan (active)' },
  baselineShort: { fr: 'Baseline', en: 'Baseline' },
  fullShort: { fr: 'Full scan', en: 'Full scan' },
  exitCodes: {
    fr: 'Code 0 : rien trouvé. Code 2 : des WARN seulement, le pipeline continue. Code 1 : au moins une règle FAIL, le pipeline s’arrête.',
    en: 'Exit 0: nothing found. Exit 2: WARN only, the pipeline goes on. Exit 1: at least one FAIL rule, the pipeline stops.',
  },
  baselineNote: {
    fr: 'Le baseline n’a fait que lire les réponses : il trouve les en-têtes et le cookie, pas la XSS ni la page d’erreur.',
    en: 'The baseline only read the responses: it finds the headers and the cookie, not the XSS or the error page.',
  },
  fullNote: {
    fr: 'ZAP a envoyé <scrIpt>alert(1);</scRipt> dans q et l’a retrouvé tel quel dans la page : la recherche renvoie le texte sans l’échapper. La règle 40012 est en FAIL, le portique se ferme.',
    en: 'ZAP sent <scrIpt>alert(1);</scRipt> in q and found it unchanged in the page: the search sends the text back without escaping it. Rule 40012 is set to FAIL, so the gate closes.',
  },
  pages: { fr: 'Pages explorées', en: 'Pages crawled' },
  account: { fr: 'Compte', en: 'Account' },
  noAccount: { fr: 'Sans compte', en: 'No account' },
  withAccount: { fr: 'Avec un compte de test', en: 'With a test account' },
  withAccountShort: { fr: 'Compte de test', en: 'Test account' },
  loginNote: {
    fr: 'Connecté, ZAP atteint le formulaire d’adresse : il n’a pas de jeton anti-CSRF, un autre site peut le soumettre à la place du client.',
    en: 'Logged in, ZAP reaches the address form: it has no anti-CSRF token, so another site can submit it on the customer’s behalf.',
  },
  loginOff: {
    fr: 'La connexion arrête l’exploration : tout ce qui est derrière reste invisible au scanner.',
    en: 'The login stops the crawl: everything behind it stays invisible to the scanner.',
  },
  fixes: { fr: 'Corrections', en: 'Fixes' },
  fixLabel: {
    headers: { fr: 'En-têtes et cookie', en: 'Headers and cookie' },
    escape: { fr: 'Échapper la recherche', en: 'Escape the search' },
    errors: { fr: 'Erreurs sans détails', en: 'Errors without details' },
  } as Record<FixKey, Localized>,
  fixShort: {
    headers: { fr: 'En-têtes', en: 'Headers' },
    escape: { fr: 'Recherche', en: 'Search' },
    errors: { fr: 'Erreurs', en: 'Errors' },
  } as Record<FixKey, Localized>,
  rerun: { fr: 'Relancer le scan', en: 'Run the scan again' },
  rerunShort: { fr: 'Relancer', en: 'Re-run' },
  lastScan: { fr: 'Dernier scan', en: 'Last scan' },
  fixedClean: {
    fr: 'Plus aucune alerte : la version 1.5.1 part en prod.',
    en: 'No alerts left: version 1.5.1 goes to production.',
  },
  fixedWarn: {
    fr: 'Plus de FAIL : le portique laisse passer, mais des WARN restent à traiter.',
    en: 'No FAIL left: the gate lets it through, but some WARN remain to handle.',
  },
  stillFail: {
    fr: 'La XSS est toujours là : le portique reste fermé.',
    en: 'The XSS is still there: the gate stays closed.',
  },
  pickStation: {
    fr: 'Cliquez la station qui l’aurait détecté le plus tôt.',
    en: 'Click the station that would have caught it first.',
  },
  problem: { fr: 'Problème', en: 'Problem' },
  notHere: { fr: 'Ce problème ne se voit pas à cet endroit.', en: 'This problem does not show up there.' },
  nextCase: { fr: 'Problème suivant', en: 'Next problem' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Défi réussi : chaque problème a son contrôle, du commit jusqu’à staging. La ligne 2 est terminée.',
    en: 'Challenge solved: every problem has its check, from the commit to staging. Line 2 is complete.',
  },
  inspectHint: {
    fr: 'Cliquez une station pour voir ce qu’elle contrôle.',
    en: 'Click a station to see what it checks.',
  },
  where: { fr: 'Où lancer le DAST', en: 'Where to run DAST' },
  whereText: {
    fr: 'Sur staging ou un environnement créé pour le test, jamais sur la prod. La documentation de GitLab l’écrit : « Do not run DAST scans against a production server. »',
    en: 'On staging or an environment created for the test, never on production. GitLab’s documentation puts it plainly: “Do not run DAST scans against a production server.”',
  },
  rulesTitle: { fr: 'Le fichier de règles', en: 'The rules file' },
  rulesText: {
    fr: 'Par défaut, ZAP classe toutes les alertes en WARN. Le fichier de règles passe en FAIL celles qui doivent arrêter le pipeline.',
    en: 'By default, ZAP treats every alert as WARN. The rules file turns the ones that must stop the pipeline into FAIL.',
  },
  inThePipeline: { fr: 'Dans le pipeline', en: 'In the pipeline' },
  stationRole: {
    build: { fr: 'compile et empaquette la version 1.5.0', en: 'compiles and packages version 1.5.0' },
    staging: { fr: 'la version tourne sur un environnement de test', en: 'the version runs on a test environment' },
    dast: { fr: 'ZAP scanne staging, le portique lit son code de sortie', en: 'ZAP scans staging, the gate reads its exit code' },
    prod: { fr: 'les vrais clients', en: 'the real customers' },
  } as Record<'build' | 'staging' | 'dast' | 'prod', Localized>,
} as const
