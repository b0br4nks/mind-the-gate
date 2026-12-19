import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { inject: 0, scan: 1, fix: 2, noise: 3, challenge: 4 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Injection', en: 'Injection' },
    title: { fr: 'Piéger une recherche', en: 'Rigging a search' },
    text: {
      fr: 'La boutique a un champ de recherche. Le programme colle le texte tapé directement dans la question posée à la base de données. Essayez une recherche normale, puis la version piégée : la base exécute ce que l’attaquant a écrit. Les tests passent quand même, car aucun ne tape de texte piégé.',
      en: 'The shop has a search box. The program pastes the typed text straight into the question sent to the database. Try a normal search, then the rigged one: the database runs what the attacker wrote. The tests still pass, because none of them types a rigged text.',
    },
    keyIdea: {
      fr: 'Une donnée venue du visiteur ne doit jamais devenir une instruction pour la base. En 2023, une injection SQL dans le logiciel MOVEit Transfer a permis au groupe CL0P de voler les données de nombreuses organisations.',
      en: 'Data coming from a visitor must never become an instruction for the database. In 2023, an SQL injection in the MOVEit Transfer software let the CL0P group steal data from many organizations.',
    },
    kind: 'practice',
    source: {
      label: {
        fr: 'CISA, avis AA23-158A : MOVEit Transfer (CVE-2023-34362)',
        en: 'CISA, advisory AA23-158A: MOVEit Transfer (CVE-2023-34362)',
      },
      url: 'https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-158a',
    },
  },
  {
    short: { fr: 'L’analyse', en: 'The analysis' },
    title: { fr: 'L’analyse lit le code sans le lancer', en: 'The analysis reads the code without running it' },
    text: {
      fr: 'On ajoute une station d’analyse du code au pipeline. L’outil suit la donnée : elle entre par la recherche et finit dans la question posée à la base. Il signale la règle et l’endroit, et la rame s’arrête au portique.',
      en: 'A code analysis station joins the pipeline. The tool follows the data: it comes in through the search and ends up in the question sent to the database. It reports the rule and the spot, and the train stops at the gate.',
    },
    keyIdea: {
      fr: 'L’analyse du code cherche des motifs dangereux dans le code, avant même que l’application tourne.',
      en: 'Code analysis looks for dangerous patterns in the code, before the app even runs.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Corriger', en: 'Fix' },
    title: { fr: 'Corriger : envoyer le texte à part', en: 'Fixing it: send the text separately' },
    text: {
      fr: 'Changez la façon d’écrire la question : le texte du visiteur est envoyé à part, comme une simple valeur. La recherche piégée est rejouée : regardez la réponse de la base, l’analyse et la rame.',
      en: 'Change how the question is written: the visitor’s text is sent separately, as a plain value. The rigged search is replayed: watch the database answer, the analysis and the train.',
    },
    keyIdea: {
      fr: 'Quand le texte piégé est envoyé à part, la base le traite comme un simple mot à chercher et ne trouve aucun produit.',
      en: 'When the rigged text is sent separately, the database treats it as a plain word to look for and finds no product.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Fausse alerte', en: 'False alarm' },
    title: { fr: 'Quand l’analyse se trompe', en: 'When the analysis is wrong' },
    text: {
      fr: 'Un collègue ajoute le tri par prix. L’analyse signale la nouvelle étape, alors que le tri choisi vient d’une liste fixe écrite dans le programme. Choisissez quoi faire de cette alerte.',
      en: 'A colleague adds sorting by price. The analysis flags the new step, although the chosen sort comes from a fixed list written in the program. Decide what to do with this alert.',
    },
    keyIdea: {
      fr: 'Une fausse alerte se traite ligne par ligne, avec la raison écrite à côté. Si on désactive toute la règle, l’analyse ne signale plus ce type de faille dans tout le projet.',
      en: 'A false alarm is handled line by line, with the reason written next to it. If the whole rule is turned off, the analysis no longer reports this type of flaw anywhere in the project.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : trier les alertes', en: 'Challenge: triage the alerts' },
    text: {
      fr: 'L’analyse signale trois étapes dans la nouvelle page des commandes. Pour chacune, décidez : à corriger, ou fausse alerte. La rame repart quand les trois décisions sont justes.',
      en: 'The analysis flags three steps in the new orders page. For each one, decide: fix it, or false alarm. The train sets off again once all three calls are right.',
    },
    keyIdea: {
      fr: 'Pour juger une alerte, remontez d’où vient la donnée : du visiteur, ou d’une valeur écrite dans le programme.',
      en: 'To judge an alert, trace where the data comes from: from the visitor, or from a value written in the program.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Voir comment une recherche piégée détourne la base', en: 'See how a rigged search hijacks the database' }, step: STEP.inject },
  { text: { fr: 'Lire une alerte : la règle, l’entrée, le point sensible', en: 'Read an alert: the rule, the input, the sensitive spot' }, step: STEP.scan },
  { text: { fr: 'Corriger en envoyant le texte à part', en: 'Fix it by sending the text separately' }, step: STEP.fix },
  { text: { fr: 'Traiter une fausse alerte sans désactiver la règle', en: 'Handle a false alarm without turning the rule off' }, step: STEP.noise },
]

/** One step of a program, told in plain words. */
export interface ProgramStep {
  text: Localized
  /** Where the visitor's data comes in, or where it ends up. */
  role?: 'source' | 'sink'
}

/** The search page of chapters 2.1 and 2.4. */
export const searchProgram: ProgramStep[] = [
  { text: { fr: 'Lire le texte tapé dans la recherche.', en: 'Read the text typed in the search box.' }, role: 'source' },
  {
    text: { fr: 'Le coller dans la question posée à la base de données.', en: 'Paste it into the question sent to the database.' },
    role: 'sink',
  },
  { text: { fr: 'Renvoyer les produits trouvés.', en: 'Send back the products found.' } },
]
export const SINK = 1
export const fixedSink: Localized = {
  fr: 'Envoyer la question à la base, et le texte à part, comme une simple valeur.',
  en: 'Send the question to the database, and the text separately, as a plain value.',
}

/** The search page once sorting is added: the sort comes from a fixed list. */
export const noiseProgram: ProgramStep[] = [
  { text: { fr: 'Lire le texte tapé dans la recherche.', en: 'Read the text typed in the search box.' } },
  {
    text: {
      fr: 'Lire le tri demandé et le chercher dans une liste fixe écrite dans le programme : prix ou nom. Sinon, trier par nom.',
      en: 'Read the requested sort and look it up in a fixed list written in the program: price or name. Otherwise, sort by name.',
    },
  },
  {
    text: {
      fr: 'Envoyer la question et le texte à part, puis ajouter le tri trouvé dans la liste.',
      en: 'Send the question and the text separately, then add the sort found in the list.',
    },
    role: 'sink',
  },
  { text: { fr: 'Renvoyer les produits trouvés.', en: 'Send back the products found.' } },
]
export const NOISE_FLAGGED = 2
export const suppressNote: Localized = {
  fr: 'Note pour l’analyse : ce tri vient uniquement de la liste fixe.',
  en: 'Note for the analysis: this sort only comes from the fixed list.',
}

export type Payload = 'normal' | 'attack'
export const PAYLOADS: Payload[] = ['normal', 'attack']

/** What the visitor types, and what the database understands, for each search. */
export const typed: Record<Payload, Localized> = {
  normal: { fr: '« lampe »', en: '"lamp"' },
  attack: {
    fr: 'un texte piégé, écrit dans la langue de la base de données',
    en: 'a rigged text, written in the database’s own language',
  },
}

export const understood: Record<Payload | 'safe', Localized> = {
  normal: {
    fr: 'Donne le nom et le prix des produits dont le nom contient « lampe ».',
    en: 'Give the name and price of the products whose name contains "lamp".',
  },
  attack: {
    fr: 'Donne les produits dont le nom contient « », puis l’e-mail et le mot de passe de tous les clients.',
    en: 'Give the products whose name contains "", then the e-mail and password of every customer.',
  },
  safe: {
    fr: 'Donne les produits dont le nom contient tout ce texte piégé, mot pour mot.',
    en: 'Give the products whose name contains that whole rigged text, word for word.',
  },
}

/** What the database sends back for each search, with the text pasted into the question. */
export const results: Record<Payload, [string | Localized, Localized][]> = {
  normal: [
    [{ fr: 'Lampe de bureau', en: 'Desk lamp' }, { fr: '39,00 €', en: '€39.00' }],
    [{ fr: 'Lampe de chevet', en: 'Bedside lamp' }, { fr: '24,50 €', en: '€24.50' }],
  ],
  attack: [
    ['alice@example.com', { fr: 'mot de passe chiffré', en: 'hashed password' }],
    ['bob@example.com', { fr: 'mot de passe chiffré', en: 'hashed password' }],
    ['admin@shop.example', { fr: 'mot de passe chiffré', en: 'hashed password' }],
  ],
}

export type Triage = 'fp' | 'disable' | 'param'
export const TRIAGES: Triage[] = ['param', 'fp', 'disable']

export const triageLabel: Record<Triage, Localized> = {
  param: { fr: 'Envoyer aussi le tri à part', en: 'Send the sort separately too' },
  fp: { fr: 'Marquer fausse alerte, avec la raison', en: 'Mark as false alarm, with the reason' },
  disable: { fr: 'Désactiver la règle partout', en: 'Turn the rule off everywhere' },
}

export const triageOutcome: Record<Triage, Localized> = {
  param: {
    fr: 'Impossible ici : une base n’accepte d’envoyer à part que des valeurs, pas le nom d’une colonne de tri. La liste fixe est justement la bonne protection.',
    en: 'Not possible here: a database only accepts values sent separately, not the name of a sort column. The fixed list is the right protection.',
  },
  fp: {
    fr: 'Bon choix. La note ne vaut que pour cette étape, et la raison reste lisible à la relecture. La règle continue de surveiller tout le reste.',
    en: 'Good call. The note only covers this step, and the reason stays readable in review. The rule keeps watching everything else.',
  },
  disable: {
    fr: 'La rame passe, mais l’analyse ne surveille plus aucune question posée à la base, dans tout le projet. La prochaine vraie injection arrivera en prod sans alerte.',
    en: 'The train gets through, but the analysis no longer watches any question sent to the database, across the whole project. The next real injection will reach production without an alert.',
  },
}

/** End challenge: a new orders page with three alerts to triage. */
export interface Finding {
  rule: Localized
  /** The program step the alert points at. */
  step: Localized
  real: boolean
  right: Localized
  wrong: Localized
}

export const findings: Finding[] = [
  {
    rule: { fr: 'Une donnée du visiteur arrive dans une question à la base.', en: 'Visitor data reaches a database question.' },
    step: {
      fr: 'Chercher la commande dont le numéro figure dans l’adresse de la page, en collant ce numéro dans la question.',
      en: 'Find the order whose number is in the page address, by pasting that number into the question.',
    },
    real: true,
    right: {
      fr: 'Oui : le numéro vient de l’adresse de la page, l’attaquant le choisit. L’envoyer à part règle le problème.',
      en: 'Yes: the number comes from the page address, so the attacker picks it. Sending it separately fixes it.',
    },
    wrong: {
      fr: 'Le numéro vient de l’adresse de la page, donc du visiteur : c’est une vraie injection.',
      en: 'The number comes from the page address, so from the visitor: this is a real injection.',
    },
  },
  {
    rule: { fr: 'Une question à la base est construite en collant du texte.', en: 'A database question is built by pasting text.' },
    step: {
      fr: 'Compter toutes les commandes, en collant un nom fixe écrit dans le programme.',
      en: 'Count all the orders, by pasting a fixed name written in the program.',
    },
    real: false,
    right: {
      fr: 'Oui : le nom collé est fixe, écrit dans le programme, et aucun visiteur ne peut le changer. Une note avec la raison suffit.',
      en: 'Yes: the pasted name is fixed, written in the program, and no visitor can change it. A note with the reason is enough.',
    },
    wrong: {
      fr: 'Il n’y a rien à corriger, car la valeur collée est fixe et écrite dans le programme.',
      en: 'There is nothing to fix, because the pasted value is fixed and written in the program.',
    },
  },
  {
    rule: { fr: 'Une donnée du visiteur arrive dans une commande système.', en: 'Visitor data reaches a system command.' },
    step: {
      fr: 'Convertir la facture en PDF, en collant le nom de fichier envoyé par le visiteur dans une commande système.',
      en: 'Convert the invoice to PDF, by pasting the file name sent by the visitor into a system command.',
    },
    real: true,
    right: {
      fr: 'Oui : le nom de fichier vient du visiteur. Avec un nom piégé, l’ordinateur lancerait une deuxième commande choisie par l’attaquant. On passe le nom sans laisser l’ordinateur l’interpréter.',
      en: 'Yes: the file name comes from the visitor. With a rigged name, the computer would run a second command picked by the attacker. Pass the name without letting the computer interpret it.',
    },
    wrong: {
      fr: 'Le nom de fichier vient du visiteur, et la commande système prend certains signes pour des ordres. C’est une injection de commande.',
      en: 'The file name comes from the visitor, and the system command takes some characters as orders. This is a command injection.',
    },
  },
]

export const ordersProgram: ProgramStep[] = [
  ...findings.map((f) => ({ text: f.step })),
  { text: { fr: 'Renvoyer la commande et le total.', en: 'Send back the order and the total.' } },
]

export const ask: Localized[] = [
  {
    fr: 'Une analyse du code tourne-t-elle sur chaque changement, et peut-elle bloquer la livraison ?',
    en: 'Does code analysis run on every change, and can it block the release?',
  },
  {
    fr: 'Qui trie les alertes, et combien de fausses alertes l’équipe reçoit-elle par semaine ?',
    en: 'Who triages the alerts, and how many false alarms does the team get per week?',
  },
  {
    fr: 'Des règles ont-elles été désactivées, et pour quelle raison ?',
    en: 'Have any rules been turned off, and why?',
  },
]

export const text = {
  commit: { fr: 'Changement', en: 'Change' },
  sast: { fr: 'Analyse', en: 'Analysis' },
  tests: { fr: 'Tests', en: 'Tests' },
  prod: { fr: 'Prod', en: 'Prod' },
  program: { fr: 'Le programme', en: 'The program' },
  searchPage: { fr: 'Page de recherche', en: 'Search page' },
  ordersPage: { fr: 'Page des commandes', en: 'Orders page' },
  shop: { fr: 'La boutique', en: 'The shop' },
  scanner: { fr: 'Analyse du code', en: 'Code analysis' },
  views: { fr: 'Vue', en: 'View' },
  search: { fr: 'Recherche', en: 'Search' },
  normal: { fr: 'Recherche normale', en: 'Normal search' },
  attack: { fr: 'Recherche piégée', en: 'Rigged search' },
  typedLabel: { fr: 'Le visiteur tape', en: 'The visitor types' },
  understoodLabel: { fr: 'La base comprend', en: 'The database understands' },
  answer: { fr: 'Réponse de la base', en: 'Database answer' },
  noRows: { fr: 'aucun produit trouvé', en: 'no product found' },
  leakedUsers: {
    fr: 'La base renvoie les e-mails et les mots de passe chiffrés des clients.',
    en: 'The database returns the customers’ e-mails and hashed passwords.',
  },
  testsGreen: {
    fr: 'Tests verts : aucun test ne tape de texte piégé dans la recherche.',
    en: 'Tests green: no test types a rigged text into the search.',
  },
  byHand: { fr: 'Texte collé dans la question', en: 'Text pasted into the question' },
  parameterized: { fr: 'Texte envoyé à part', en: 'Text sent separately' },
  lineMode: { fr: 'Écriture de la question', en: 'How the question is written' },
  source: { fr: 'entrée', en: 'input' },
  sink: { fr: 'danger', en: 'danger' },
  note: { fr: 'note', en: 'note' },
  fixedTag: { fr: 'corrigé', en: 'fixed' },
  alertTag: { fr: 'alerte', en: 'alert' },
  added: { fr: 'ajouté', en: 'added' },
  removed: { fr: 'retiré', en: 'removed' },
  sourceSink: {
    fr: 'La donnée arrive par la recherche (l’entrée) et finit dans la question posée à la base (le danger), sans aucun contrôle entre les deux.',
    en: 'The data comes in through the search (the input) and ends up in the question sent to the database (the danger), with no check in between.',
  },
  ruleLabel: { fr: 'Règle', en: 'Rule' },
  sqlRule: {
    fr: 'une donnée du visiteur arrive dans une question à la base, écrite à la main',
    en: 'visitor data reaches a hand-written database question',
  },
  whereLabel: { fr: 'Où', en: 'Where' },
  stepN: { fr: 'étape', en: 'step' },
  resultLabel: { fr: 'Résultat', en: 'Result' },
  blockedChange: { fr: 'changement bloqué', en: 'change blocked' },
  clean: {
    fr: 'Aucun problème trouvé : 1 062 règles vérifiées sur 14 fichiers.',
    en: 'No problem found: 1,062 rules checked on 14 files.',
  },
  blocked: { fr: 'bloqué', en: 'blocked' },
  passed: { fr: 'passé', en: 'passed' },
  blind: { fr: 'passé, règle coupée', en: 'passed, rule off' },
  pickTriage: { fr: 'Que faites-vous de cette alerte ?', en: 'What do you do with this alert?' },
  fix: { fr: 'À corriger', en: 'Fix it' },
  fp: { fr: 'Fausse alerte', en: 'False alarm' },
  decided: { fr: 'triées', en: 'triaged' },
  triageHint: {
    fr: 'Pour chaque alerte, regardez d’où vient la valeur collée dans la question ou la commande.',
    en: 'For each alert, look at where the value pasted into the question or command comes from.',
  },
  solved: {
    fr: 'Vous avez corrigé deux vraies failles et annoté une fausse alerte, donc le portique laisse passer la rame.',
    en: 'You fixed two real flaws and annotated one false alarm, so the gate lets the train through.',
  },
  inspectHint: {
    fr: 'Ce que l’analyse du code voit, et ce qu’elle ne voit pas.',
    en: 'What code analysis sees, and what it misses.',
  },
  sees: { fr: 'Ce qu’elle voit bien', en: 'What it sees well' },
  seesList: {
    fr: 'Les données du visiteur collées dans une question à la base ou une commande système|Les fonctions connues pour être dangereuses|Les mots de passe et les chiffrements faibles écrits dans le code',
    en: 'Visitor data pasted into a database question or a system command|Functions known to be dangerous|Passwords and weak encryption written in the code',
  },
  misses: { fr: 'Ce qu’elle ne voit pas', en: 'What it misses' },
  missesList: {
    fr: 'Les réglages du serveur en prod (c’est le test d’attaque, chapitre 2.8)|Les failles dans les composants externes (chapitre 2.5)|Les erreurs de logique : un client qui voit la commande d’un autre',
    en: 'The production server settings (that is the attack test, chapter 2.8)|Flaws inside outside components (chapter 2.5)|Logic errors: a customer seeing someone else’s order',
  },
  whyText: {
    fr: 'Une seule question mal écrite peut ouvrir toute la base clients. L’analyse du code la repère avant la mise en ligne, en quelques minutes, sur chaque changement.',
    en: 'A single badly written question can open the whole customer database. Code analysis spots it before release, in minutes, on every change.',
  },
  toolsText: {
    fr: 'Semgrep (version libre), CodeQL (gratuit pour les projets publics), SonarQube. Bandit est spécialisé Python, gosec spécialisé Go.',
    en: 'Semgrep (free edition), CodeQL (free for public projects), SonarQube. Bandit is specialized for Python, gosec for Go.',
  },
  techTerms: {
    fr: 'analyse du code : SAST (analyse statique)|texte collé dans la question : concaténation|texte envoyé à part : requête paramétrée|entrée, danger : source, sink|note pour l’analyse : commentaire nosemgrep',
    en: 'code analysis: SAST (static analysis)|text pasted into the question: concatenation|text sent separately: parameterized query|input, danger: source, sink|note for the analysis: nosemgrep comment',
  },
} satisfies Record<string, Localized>
