import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { probe: 0, scan: 1, login: 2, fix: 3, challenge: 4 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Visiter', en: 'Visit' },
    title: { fr: 'Tester l’application en marche', en: 'Testing the running application' },
    text: {
      fr: 'La version 1.5.0 est installée en préprod, la copie de la prod. L’analyse du code n’a rien signalé. Faites trois visites sur le site en marche et regardez ce qu’il répond.',
      en: 'Version 1.5.0 is installed on staging, the copy of production. Code analysis reported nothing. Make three visits to the running site and look at what it answers.',
    },
    keyIdea: {
      fr: 'Une partie des problèmes vient des réglages du site et de l’endroit où il tourne. Ils se voient en interrogeant le site installé. Le classement OWASP 2025 des risques web place les mauvais réglages en deuxième position.',
      en: 'Some problems come from the site’s settings and the place where it runs. They show up when you query the installed site. The OWASP 2025 ranking of web risks puts bad settings second.',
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
    short: { fr: 'L’outil', en: 'The tool' },
    title: { fr: 'Observer ou attaquer', en: 'Observe or attack' },
    text: {
      fr: 'Un outil fait ces visites tout seul. En mode observation, il parcourt le site et lit les réponses. En mode attaque, il tape aussi des textes piégés partout où il peut. Essayez les deux et regardez le portique.',
      en: 'A tool makes these visits by itself. In observe mode, it browses the site and reads the answers. In attack mode, it also types rigged texts wherever it can. Try both and watch the gate.',
    },
    keyIdea: {
      fr: 'Le mode attaque remplit des formulaires et peut abîmer des données, il faut donc le lancer en préprod. Le mode observation est rapide et sans risque, il peut tourner à chaque livraison.',
      en: 'Attack mode fills in forms and can damage data, so it has to run on staging. Observe mode is quick and harmless, and can run on every release.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Connexion', en: 'Login' },
    title: { fr: 'Tester aussi les pages derrière la connexion', en: 'Testing the pages behind the login too' },
    text: {
      fr: 'Sans compte, l’outil ne voit que les pages publiques. Donnez-lui un compte de test et comparez les pages visitées et les alertes.',
      en: 'Without an account, the tool only sees the public pages. Give it a test account and compare the pages visited and the alerts.',
    },
    keyIdea: {
      fr: 'Les pages sensibles (compte, commandes, adresse) sont souvent derrière la connexion. Un compte réservé aux tests, en préprod, avec des données inventées, permet de les vérifier sans toucher aux vrais clients.',
      en: 'Sensitive pages (account, orders, address) often sit behind the login. An account kept for tests, on staging, with made-up data, lets you check them without touching real customers.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Corriger', en: 'Fix' },
    title: { fr: 'Corriger, puis refaire le test', en: 'Fix, then run the test again' },
    text: {
      fr: 'Choisissez les corrections à appliquer, puis relancez le test. Le portique laisse passer la version quand il ne reste plus d’alerte bloquante.',
      en: 'Pick the fixes to apply, then run the test again. The gate lets the version through once no blocking alert is left.',
    },
    keyIdea: {
      fr: 'Le test d’attaque indique la page qui répond mal, mais l’équipe doit chercher elle-même la cause dans le programme ou les réglages. Elle relance ensuite le test pour vérifier sa correction.',
      en: 'The attack test points to the page that answers badly, but the team has to find the cause in the program or the settings. It then runs the test again to check the fix.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : quel contrôle l’aurait arrêté ?', en: 'Challenge: which check would have stopped it?' },
    text: {
      fr: 'Tous les contrôles de la ligne 2 sont en place. Pour chaque problème, cliquez la station qui l’aurait repéré le plus tôt.',
      en: 'Every check from line 2 is in place. For each problem, click the station that would have spotted it first.',
    },
    keyIdea: {
      fr: 'Les contrôles se complètent, car chacun examine une partie différente : l’historique, le code, les composants, l’image, le plan du cloud ou le site en marche.',
      en: 'The checks complement each other, because each one examines a different part: the history, the code, the components, the image, the cloud plan or the running site.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  {
    text: { fr: 'Trouver des problèmes visibles seulement sur le site en marche', en: 'Find problems that only show on the running site' },
    step: STEP.probe,
  },
  { text: { fr: 'Choisir entre observer et attaquer', en: 'Choose between observing and attacking' }, step: STEP.scan },
  { text: { fr: 'Tester les pages derrière la connexion', en: 'Test the pages behind the login' }, step: STEP.login },
  { text: { fr: 'Corriger une alerte et refaire le test', en: 'Fix an alert and run the test again' }, step: STEP.fix },
]

/** The three visits of the first step. */
export type ProbeKey = 'home' | 'cart' | 'error'
export const PROBES: ProbeKey[] = ['home', 'cart', 'error']

export interface Probe {
  label: Localized
  /** What the site answers. */
  answer: Localized
  finding: Localized
  /** What it means for the customers. */
  explain: Localized
}

export const probes: Record<ProbeKey, Probe> = {
  home: {
    label: { fr: 'Ouvrir l’accueil', en: 'Open the home page' },
    answer: {
      fr: 'La page s’affiche, sans aucune consigne de sécurité pour le navigateur.',
      en: 'The page shows up, with no security instructions for the browser.',
    },
    finding: { fr: 'Consignes de sécurité absentes', en: 'Security instructions missing' },
    explain: {
      fr: 'Sans consigne, le navigateur lance n’importe quel programme glissé dans la page.',
      en: 'Without instructions, the browser runs any program slipped into the page.',
    },
  },
  cart: {
    label: { fr: 'Remplir le panier', en: 'Fill the cart' },
    answer: {
      fr: 'Le site dépose un cookie qui lui sert à reconnaître le client, sans le protéger.',
      en: 'The site sets a cookie that it uses to recognise the customer, without protecting it.',
    },
    finding: { fr: 'Cookie du client mal protégé', en: 'Poorly protected customer cookie' },
    explain: {
      fr: 'Un programme glissé dans la page peut voler ce cookie et se faire passer pour le client.',
      en: 'A program slipped into the page can steal this cookie and pass itself off as the customer.',
    },
  },
  error: {
    label: { fr: 'Demander une commande inconnue', en: 'Ask for an unknown order' },
    answer: {
      fr: 'La page d’erreur affiche les noms des fichiers internes et la base de données utilisée.',
      en: 'The error page shows the names of internal files and the database in use.',
    },
    finding: { fr: 'Page d’erreur trop bavarde', en: 'Error page that says too much' },
    explain: {
      fr: 'La préprod tourne avec les réglages des développeurs. Ces détails aident un attaquant à préparer la suite.',
      en: 'Staging runs with the developers’ settings. These details help an attacker plan the next move.',
    },
  },
}

export type FixKey = 'headers' | 'escape' | 'errors'
export const FIXES: FixKey[] = ['headers', 'escape', 'errors']

/** What the attack test can report. Based on real ZAP alerts, grouped and named in plain words. */
export interface Alert {
  key: string
  name: Localized
  /** A blocking alert closes the gate, the others are only reported. */
  blocks?: boolean
  /** Only attack mode raises it. */
  active?: boolean
  /** Only raised when the tool is logged in. */
  login?: boolean
  fixedBy?: FixKey
}

const alerts: Alert[] = [
  {
    key: 'xss',
    name: { fr: 'La recherche exécute un texte piégé', en: 'The search runs a rigged text' },
    blocks: true,
    active: true,
    fixedBy: 'escape',
  },
  {
    key: 'csrf',
    name: {
      fr: 'Un autre site peut envoyer le formulaire d’adresse à la place du client',
      en: 'Another site can submit the address form on the customer’s behalf',
    },
    login: true,
  },
  { key: 'headers', name: { fr: 'Consignes de sécurité absentes', en: 'Security instructions missing' }, fixedBy: 'headers' },
  { key: 'cookie', name: { fr: 'Cookie du client mal protégé', en: 'Poorly protected customer cookie' }, fixedBy: 'headers' },
  { key: 'errors', name: { fr: 'Page d’erreur trop bavarde', en: 'Error page that says too much' }, active: true, fixedBy: 'errors' },
]

export type ScanMode = 'baseline' | 'full'
export interface ScanResult {
  found: Alert[]
  tone: 'pass' | 'warn' | 'block'
}

/** What the attack test reports for a mode, an account and a set of fixes. */
export function scanResult(mode: ScanMode, opts: { login?: boolean; fixes?: FixKey[] } = {}): ScanResult {
  const fixes = opts.fixes ?? []
  const found = alerts.filter(
    (a) => (mode === 'full' || !a.active) && (opts.login || !a.login) && !(a.fixedBy && fixes.includes(a.fixedBy)),
  )
  return { found, tone: found.some((a) => a.blocks) ? 'block' : found.length ? 'warn' : 'pass' }
}

/** Pages the tool reaches, without and with the test account. */
export const publicPages: Localized[] = [
  { fr: 'Accueil', en: 'Home' },
  { fr: 'Catalogue', en: 'Catalogue' },
  { fr: 'Fiche produit', en: 'Product page' },
  { fr: 'Recherche', en: 'Search' },
  { fr: 'Panier', en: 'Cart' },
  { fr: 'Connexion', en: 'Login' },
]
export const accountPages: Localized[] = [
  { fr: 'Mon compte', en: 'My account' },
  { fr: 'Mes commandes', en: 'My orders' },
  { fr: 'Détail d’une commande', en: 'Order details' },
  { fr: 'Mon adresse', en: 'My address' },
  { fr: 'Mon mot de passe', en: 'My password' },
]

/** The three fixes: what the site does before and after. */
export const fixText: Record<FixKey, { before: Localized; after: Localized }> = {
  headers: {
    before: {
      fr: 'Le site n’envoie aucune consigne et ne protège pas son cookie.',
      en: 'The site sends no instructions and does not protect its cookie.',
    },
    after: {
      fr: 'Le site envoie ses consignes au navigateur et protège son cookie.',
      en: 'The site sends its instructions to the browser and protects its cookie.',
    },
  },
  escape: {
    before: {
      fr: 'La recherche recopie le texte tapé dans la page, tel quel.',
      en: 'The search copies the typed text into the page, as is.',
    },
    after: {
      fr: 'La recherche affiche le texte tapé, sans jamais l’exécuter.',
      en: 'The search displays the typed text, without ever running it.',
    },
  },
  errors: {
    before: { fr: 'La page d’erreur montre les détails internes.', en: 'The error page shows internal details.' },
    after: {
      fr: 'La page d’erreur présente des excuses, les détails restent dans le journal.',
      en: 'The error page apologises, the details stay in the log.',
    },
  },
}

/** Challenge: the checks of line 2, in pipeline order, then production. */
export type CheckKey = 'secrets' | 'sast' | 'sca' | 'image' | 'iac' | 'dast'
export const CHECKS: CheckKey[] = ['secrets', 'sast', 'sca', 'image', 'iac', 'dast']

export const checkName: Record<CheckKey, Localized> = {
  secrets: { fr: 'Secrets', en: 'Secrets' },
  sast: { fr: 'Code', en: 'Code' },
  sca: { fr: 'Composants', en: 'Components' },
  image: { fr: 'Image', en: 'Image' },
  iac: { fr: 'Plan cloud', en: 'Cloud plan' },
  dast: { fr: 'Attaque', en: 'Attack' },
}

/** What each check reads, for wrong answers and the Detail tab. */
export const checkReads: Record<CheckKey, Localized> = {
  secrets: {
    fr: 'Ce contrôle cherche des mots de passe et des clés dans le code et l’historique du projet.',
    en: 'This check looks for passwords and keys in the code and the project history.',
  },
  sast: {
    fr: 'Ce contrôle lit le code écrit par l’équipe, sans le lancer.',
    en: 'This check reads the code written by the team, without running it.',
  },
  sca: {
    fr: 'Ce contrôle compare les composants de l’application aux failles déjà publiées.',
    en: 'This check compares the application’s components with flaws already published.',
  },
  image: {
    fr: 'Ce contrôle ouvre les couches de l’image : système de base, fichiers, droits.',
    en: 'This check opens the image’s layers: base system, files, rights.',
  },
  iac: {
    fr: 'Ce contrôle relit le plan du cloud avant la construction.',
    en: 'This check reviews the cloud plan before anything is built.',
  },
  dast: {
    fr: 'Ce contrôle interroge et attaque le site en marche, en préprod.',
    en: 'This check queries and attacks the running site, on staging.',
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
      fr: 'Un développeur a écrit une recherche qui colle le texte du client dans la question posée à la base.',
      en: 'A developer wrote a search that pastes the customer’s text into the question sent to the database.',
    },
    why: {
      fr: 'L’analyse du code suit le texte du client jusqu’à la base, dès que le changement est envoyé. Le test d’attaque pourrait aussi trouver la faille, mais bien plus tard.',
      en: 'Code analysis follows the customer’s text to the database, as soon as the change is sent. The attack test could find the flaw too, but much later.',
    },
  },
  {
    check: 'dast',
    problem: {
      fr: 'En préprod, demander une commande inconnue affiche une page d’erreur pleine de détails internes.',
      en: 'On staging, asking for an unknown order shows an error page full of internal details.',
    },
    why: {
      fr: 'Le problème vient de la façon dont le site est lancé, donc on ne peut le voir que sur le site en marche.',
      en: 'The problem comes from how the site is started, so it can only be seen on the running site.',
    },
  },
  {
    check: 'sca',
    problem: {
      fr: 'Le composant qui fabrique les factures PDF en embarque un autre, dont une faille critique a été publiée hier.',
      en: 'The component that produces the PDF invoices brings another one along, and a critical flaw in it was published yesterday.',
    },
    why: {
      fr: 'Le contrôle des composants connaît tout l’arbre, y compris ceux que personne n’a choisis, et la liste des failles publiées.',
      en: 'The component check knows the whole tree, including the ones nobody chose, and the list of published flaws.',
    },
  },
  {
    check: 'iac',
    problem: {
      fr: 'Une nouvelle version du plan du cloud ouvre la base de données à tout Internet.',
      en: 'A new version of the cloud plan opens the database to the whole internet.',
    },
    why: {
      fr: 'Le contrôle du plan le signale sur le papier, avant que la base soit exposée.',
      en: 'The plan check flags it on paper, before the database is exposed.',
    },
  },
  {
    check: 'image',
    problem: {
      fr: 'Le système de base emballé avec l’application contient un outil de chiffrement qui a une faille connue.',
      en: 'The base system packed with the application contains an encryption tool with a known flaw.',
    },
    why: {
      fr: 'Cet outil fait partie du système de base, que seul le contrôle de l’image examine.',
      en: 'This tool is part of the base system, which only the image check examines.',
    },
  },
]

export const ask: Localized[] = [
  {
    fr: 'Le site est-il testé en marche avant chaque mise en prod, ou seulement une fois par an ?',
    en: 'Is the running site tested before every release, or only once a year?',
  },
  {
    fr: 'Le test couvre-t-il les pages derrière la connexion ?',
    en: 'Does the test cover the pages behind the login?',
  },
  {
    fr: 'Quelles alertes bloquent la livraison, et qui en a décidé ?',
    en: 'Which alerts block the release, and who decided that?',
  },
]

export const text = {
  build: { fr: 'Construction', en: 'Build' },
  staging: { fr: 'Préprod', en: 'Staging' },
  dast: { fr: 'Test d’attaque', en: 'Attack test' },
  prod: { fr: 'Prod', en: 'Prod' },
  version: { fr: 'v1.5.0', en: 'v1.5.0' },
  requests: { fr: 'Visites', en: 'Visits' },
  responses: { fr: 'Ce que le site répond', en: 'What the site answers' },
  responsesShort: { fr: 'Réponses', en: 'Answers' },
  report: { fr: 'Constats', en: 'Findings' },
  sastReport: { fr: 'Analyse du code : aucune alerte sur cette version.', en: 'Code analysis: no alert on this version.' },
  sendAsk: { fr: 'Choisissez une visite au-dessus.', en: 'Pick a visit above.' },
  noneYet: {
    fr: 'Rien pour l’instant. Chaque visite peut ajouter un constat.',
    en: 'Nothing yet. Each visit can add a finding.',
  },
  allFound: {
    fr: 'L’analyse du code n’a pas vu ces trois problèmes, car ils viennent des réglages du site en préprod.',
    en: 'Code analysis did not see these three problems, because they come from the site’s settings on staging.',
  },
  scanType: { fr: 'Mode du test', en: 'Test mode' },
  baseline: { fr: 'Observer', en: 'Observe' },
  full: { fr: 'Attaquer', en: 'Attack' },
  results: { fr: 'Résultat du test', en: 'Test result' },
  resultsShort: { fr: 'Résultat', en: 'Result' },
  rules: { fr: 'La règle du portique', en: 'The gate’s rule' },
  rulesShort: { fr: 'Règle', en: 'Rule' },
  noAlert: { fr: 'Aucune alerte', en: 'No alert' },
  reportedOnly: { fr: 'Alertes signalées', en: 'Reported alerts' },
  blockingAlert: { fr: 'Alerte bloquante', en: 'Blocking alert' },
  noAlertDo: { fr: 'la version passe', en: 'the version goes through' },
  reportedDo: { fr: 'la version passe, l’équipe est prévenue', en: 'the version goes through, the team is told' },
  blockingDo: { fr: 'la version est arrêtée', en: 'the version is stopped' },
  rulesNote: { fr: 'L’équipe décide quelles alertes bloquent.', en: 'The team decides which alerts block.' },
  blocks: { fr: 'bloque', en: 'blocks' },
  reported: { fr: 'signalé', en: 'reported' },
  tone: {
    pass: { fr: 'passe', en: 'passes' },
    warn: { fr: 'passe, à traiter', en: 'passes, to handle' },
    block: { fr: 'arrêté', en: 'stopped' },
  } as Record<ScanResult['tone'], Localized>,
  clean: { fr: 'Aucune alerte.', en: 'No alert.' },
  baselineNote: {
    fr: 'L’outil a seulement lu les réponses, sans taper de texte piégé ni provoquer d’erreur.',
    en: 'The tool only read the answers, without typing a rigged text or triggering an error.',
  },
  fullNote: {
    fr: 'L’outil a tapé un texte piégé dans la recherche, et la page l’a exécuté. Un lien piégé suffirait à voler le compte d’un client.',
    en: 'The tool typed a rigged text into the search, and the page ran it. A rigged link would be enough to steal a customer’s account.',
  },
  pages: { fr: 'Pages visitées', en: 'Pages visited' },
  pagesShort: { fr: 'Pages', en: 'Pages' },
  account: { fr: 'Compte', en: 'Account' },
  noAccount: { fr: 'Sans compte', en: 'No account' },
  withAccount: { fr: 'Avec un compte de test', en: 'With a test account' },
  withAccountShort: { fr: 'Compte de test', en: 'Test account' },
  loginNote: {
    fr: 'Connecté, l’outil atteint cinq pages de plus, dont le formulaire d’adresse.',
    en: 'Logged in, the tool reaches five more pages, including the address form.',
  },
  loginOff: {
    fr: 'L’outil s’arrête à la connexion et ne voit pas les pages qui se trouvent derrière.',
    en: 'The tool stops at the login and does not see the pages behind it.',
  },
  fixes: { fr: 'Corrections', en: 'Fixes' },
  fixed: { fr: 'corrigé', en: 'fixed' },
  fixLabel: {
    headers: { fr: 'Consignes et cookie', en: 'Instructions and cookie' },
    escape: { fr: 'Recherche', en: 'Search' },
    errors: { fr: 'Page d’erreur', en: 'Error page' },
  } as Record<FixKey, Localized>,
  rerun: { fr: 'Relancer le test', en: 'Run the test again' },
  rerunShort: { fr: 'Relancer', en: 'Re-run' },
  lastScan: { fr: 'Dernier test', en: 'Last test' },
  verdict: {
    pass: {
      fr: 'Il n’y a plus d’alerte, la version 1.5.1 part en prod.',
      en: 'There are no alerts left, so version 1.5.1 goes to production.',
    },
    warn: {
      fr: 'Il n’y a plus d’alerte bloquante et le portique laisse passer la version, mais il reste des points à traiter.',
      en: 'There is no blocking alert left and the gate lets the version through, but some points still need work.',
    },
    block: {
      fr: 'La recherche exécute toujours le texte piégé, donc le portique reste fermé.',
      en: 'The search still runs the rigged text, so the gate stays closed.',
    },
  } as Record<ScanResult['tone'], Localized>,
  pickStation: {
    fr: 'Cliquez la station qui l’aurait repéré le plus tôt.',
    en: 'Click the station that would have spotted it first.',
  },
  problem: { fr: 'Problème', en: 'Problem' },
  notHere: { fr: 'Ce problème ne se voit pas à cet endroit.', en: 'This problem does not show up there.' },
  nextCase: { fr: 'Problème suivant', en: 'Next problem' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Défi réussi, vous avez trouvé le bon contrôle pour chaque problème. La ligne 2 est terminée.',
    en: 'Challenge solved, you found the right check for every problem. Line 2 is complete.',
  },
  inspectHint: {
    fr: 'Cliquez une station pour voir ce qu’elle contrôle.',
    en: 'Click a station to see what it checks.',
  },
  where: { fr: 'Où lancer le test d’attaque', en: 'Where to run the attack test' },
  whereText: {
    fr: 'En préprod ou sur un environnement créé pour le test, car il remplit des formulaires et peut modifier des données. La documentation de GitLab interdit de le lancer sur un serveur de production.',
    en: 'On staging or an environment created for the test, because it fills in forms and can change data. GitLab’s documentation rules out running it on a production server.',
  },
  whyText: {
    fr: 'Un site peut avoir un code sans défaut et rester fragile à cause d’un réglage. Le test d’attaque le regarde comme le ferait un visiteur malveillant, avant la mise en ligne.',
    en: 'A site can have flawless code and still be fragile because of a setting. The attack test looks at it the way a malicious visitor would, before release.',
  },
  toolsText: {
    fr: 'ZAP (libre et gratuit), Burp Suite, ou le test intégré à GitLab dans son offre Ultimate.',
    en: 'ZAP (free and open source), Burp Suite, or the test built into GitLab in its Ultimate tier.',
  },
  techTerms: {
    fr: 'test d’attaque : DAST (test dynamique)|observer : scan passif ou baseline|attaquer : scan actif ou full scan|consignes de sécurité : en-têtes HTTP (CSP, HSTS)|texte piégé exécuté par la page : XSS|formulaire envoyé par un autre site : CSRF',
    en: 'attack test: DAST (dynamic testing)|observe: passive or baseline scan|attack: active or full scan|security instructions: HTTP headers (CSP, HSTS)|rigged text run by the page: XSS|form submitted by another site: CSRF',
  },
  stationRole: {
    build: { fr: 'La version 1.5.0 y est fabriquée.', en: 'Version 1.5.0 is built here.' },
    staging: {
      fr: 'La version tourne dans une copie de la prod, sans vrais clients.',
      en: 'The version runs in a copy of production, without real customers.',
    },
    dast: {
      fr: 'Un outil visite et attaque la préprod, puis le portique applique la règle de l’équipe.',
      en: 'A tool visits and attacks staging, then the gate applies the team’s rule.',
    },
    prod: { fr: 'Le site qu’utilisent les vrais clients.', en: 'The site real customers use.' },
  } as Record<'build' | 'staging' | 'dast' | 'prod', Localized>,
} as const
