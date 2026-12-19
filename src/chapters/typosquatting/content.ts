import type { DetailNotes } from '../../components/ui/PlainDetail'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { typo: 0, install: 1, clues: 2, defend: 3, challenge: 4 } as const

/** Component names are made up for the chapter. */
export const realName: Localized = { fr: 'paiement-facile', en: 'easy-payment' }
export const fakeName: Localized = { fr: 'paiment-facile', en: 'easy-payement' }

export const steps: ChapterStep[] = [
  {
    short: { fr: 'La faute', en: 'The slip' },
    title: { fr: 'Une lettre d’écart', en: 'One letter off' },
    text: {
      fr: 'Pour encaisser des paiements, l’équipe commande un composant tout prêt dans un magasin public. Elle tape son nom à la main. Envoyez les deux commandes et comparez.',
      en: 'To take payments, the team orders a ready-made component from a public store. They type its name by hand. Send both orders and compare.',
    },
    keyIdea: {
      fr: 'Les magasins publics de composants sont ouverts à tous : chacun peut y déposer un composant, sous n’importe quel nom encore libre. Un attaquant y dépose les fautes de frappe les plus probables.',
      en: 'Public component stores are open to everyone: anyone can drop a component there, under any name still free. An attacker drops the most likely typos.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Le vol', en: 'The theft' },
    title: { fr: 'Le vol a lieu dès l’installation', en: 'The theft happens at install time' },
    text: {
      fr: 'Un composant peut lancer un petit programme au moment où on l’installe, avant même que l’application s’en serve. Suivez la mauvaise commande jusqu’à la machine qui construit l’application.',
      en: 'A component can start a small program the moment it is installed, before the application even uses it. Follow the wrong order to the machine that builds the application.',
    },
    keyIdea: {
      fr: 'En août 2017, le magasin npm a retiré une quarantaine de composants aux noms trompeurs. Le plus connu, crossenv, imitait cross-env et envoyait les réglages de la machine, où se trouvent souvent des mots de passe, vers un serveur extérieur.',
      en: 'In August 2017, the npm store removed about 40 components with misleading names. The best known, crossenv, imitated cross-env and sent the machine’s settings, which often hold passwords, to an outside server.',
    },
    kind: 'concept',
    source: {
      label: { fr: 'npm, août 2017 : crossenv malware', en: 'npm, August 2017: crossenv malware' },
      url: 'https://blog.npmjs.org/post/163723642530/crossenv-malware-on-the-npm-registry',
    },
  },
  {
    short: { fr: 'Les indices', en: 'The clues' },
    title: { fr: 'Lire la fiche avant de commander', en: 'Reading the sheet before ordering' },
    text: {
      fr: 'Le magasin affiche une fiche par composant. Comparez les deux, puis cliquez sur la fiche du faux les quatre lignes qui devraient alerter.',
      en: 'The store shows a sheet for each component. Compare the two, then click the four lines of the fake one that should raise an alarm.',
    },
    keyIdea: {
      fr: 'La description se copie en une minute. L’ancienneté, le nombre d’utilisateurs et la réputation de l’auteur sont bien plus difficiles à imiter.',
      en: 'A description can be copied in a minute. Age, number of users and the author’s reputation are much harder to imitate.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Les barrières', en: 'The barriers' },
    title: { fr: 'Rattraper la faute de frappe', en: 'Catching the typo' },
    text: {
      fr: 'Tout le monde fait des fautes de frappe. Posez une barrière, la commande fautive repart : regardez où elle s’arrête.',
      en: 'Everyone makes typos. Set up a barrier and the wrong order leaves again: watch where it stops.',
    },
    keyIdea: {
      fr: 'Chaque barrière a une limite. Les équipes prudentes en posent plusieurs, en commençant par la liste approuvée.',
      en: 'Each barrier has a limit. Careful teams set up several, starting with the approved list.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : trouver l’intrus', en: 'Challenge: find the intruder' },
    text: {
      fr: 'Trois commandes attendent votre accord. Chacune contient un composant piégé. Cliquez-le, sur la ligne ou dans la liste.',
      en: 'Three orders are waiting for your approval. Each one contains a trapped component. Click it, on the line or in the list.',
    },
    keyIdea: {
      fr: 'Un nom étrange peut être honnête, et un nom impeccable peut être un piège. La fiche aide à trancher.',
      en: 'A strange name can be honest, and a flawless name can be a trap. The sheet helps you decide.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Comment une faute de frappe fait entrer un faux composant', en: 'How a typo lets a fake component in' }, step: STEP.typo },
  { text: { fr: 'Pourquoi l’installation suffit à voler des clés', en: 'Why installing is enough to steal keys' }, step: STEP.install },
  { text: { fr: 'Reconnaître une fiche suspecte', en: 'Recognise a suspicious sheet' }, step: STEP.clues },
  { text: { fr: 'Choisir les barrières à mettre en place', en: 'Choose which barriers to set up' }, step: STEP.defend },
]

export type Route = 'real' | 'fake'

/** What the team sees after each order: the same thing. */
export const seenByTeam: Localized[] = [
  { fr: 'Le composant est livré.', en: 'The component is delivered.' },
  { fr: 'Le paiement de test fonctionne.', en: 'The test payment works.' },
  { fr: 'Aucune alerte.', en: 'No alert.' },
]

export const whatArrived: Record<Route, Localized> = {
  real: {
    fr: 'Le composant d’origine, entretenu par son équipe depuis sept ans.',
    en: 'The original component, maintained by its team for seven years.',
  },
  fake: {
    fr: 'Une copie du vrai composant, avec un programme en plus que personne n’a demandé.',
    en: 'A copy of the real component, plus a program nobody asked for.',
  },
}

/** The theft, line by line. `at` is the station the train must have reached. */
export const story: { at: number; tone: 'ok' | 'warn' | 'fail'; text: Localized }[] = [
  { at: 1, tone: 'warn', text: { fr: 'Le magasin livre le composant demandé, faute de frappe comprise.', en: 'The store delivers the component as ordered, typo included.' } },
  { at: 2, tone: 'fail', text: { fr: 'Pendant l’installation, son programme se lance tout seul et lit les clés de la machine.', en: 'During the install, its program starts by itself and reads the machine’s keys.' } },
  { at: 2, tone: 'fail', text: { fr: 'Il les envoie au serveur de l’attaquant, en moins d’une seconde.', en: 'It sends them to the attacker’s server, in less than a second.' } },
  { at: 3, tone: 'ok', text: { fr: 'Les tests passent : le faux composant encaisse les paiements aussi bien que le vrai.', en: 'The tests pass: the fake component takes payments just as well as the real one.' } },
]

export interface SheetRow {
  key: string
  label: Localized
  real: Localized
  fake: Localized
  clue: boolean
  explain: Localized
}

export const sheet: SheetRow[] = [
  {
    key: 'age',
    label: { fr: 'Publié', en: 'Published' },
    real: { fr: 'il y a 7 ans', en: '7 years ago' },
    fake: { fr: 'il y a 3 jours', en: '3 days ago' },
    clue: true,
    explain: { fr: 'Un composant de paiement très connu ne peut pas dater de trois jours.', en: 'A well-known payment component cannot be three days old.' },
  },
  {
    key: 'users',
    label: { fr: 'Téléchargé', en: 'Downloaded' },
    real: { fr: '2 millions / semaine', en: '2 million / week' },
    fake: { fr: '41 / semaine', en: '41 / week' },
    clue: true,
    explain: { fr: 'Presque personne ne l’utilise. Les quelques téléchargements viennent souvent de robots.', en: 'Almost nobody uses it. The few downloads often come from robots.' },
  },
  {
    key: 'author',
    label: { fr: 'Auteur', en: 'Author' },
    real: { fr: 'équipe de 12 personnes', en: 'team of 12 people' },
    fake: { fr: 'compte créé lundi', en: 'account created Monday' },
    clue: true,
    explain: { fr: 'Le compte a été créé pour l’occasion.', en: 'The account was created for the occasion.' },
  },
  {
    key: 'about',
    label: { fr: 'Description', en: 'Description' },
    real: { fr: 'paiements en ligne', en: 'online payments' },
    fake: { fr: 'paiements en ligne', en: 'online payments' },
    clue: false,
    explain: { fr: 'La description est identique à celle du vrai : elle a été copiée. Elle n’apprend rien.', en: 'The description is identical to the real one: it was copied. It tells you nothing.' },
  },
  {
    key: 'script',
    label: { fr: 'À l’installation', en: 'At install' },
    real: { fr: 'rien à signaler', en: 'nothing to report' },
    fake: { fr: 'lance un programme', en: 'starts a program' },
    clue: true,
    explain: { fr: 'Certains composants honnêtes le font aussi, mais avec les autres indices, c’est un signal fort.', en: 'Some honest components do it too, but along with the other clues, it is a strong signal.' },
  },
]
export const CLUES = sheet.filter((r) => r.clue).length

export type Barrier = 'list' | 'delay' | 'noscript'
export const BARRIERS: Barrier[] = ['list', 'delay', 'noscript']

export const barriers: Record<Barrier, { name: Localized; tone: 'pass' | 'warn'; status: Localized; what: Localized; limit: Localized }> = {
  list: {
    name: { fr: 'Liste approuvée', en: 'Approved list' },
    tone: 'pass',
    status: { fr: 'arrêtée', en: 'stopped' },
    what: {
      fr: 'Seuls les composants déjà vérifiés peuvent être commandés. Le nom mal tapé n’est pas sur la liste.',
      en: 'Only components already checked can be ordered. The mistyped name is not on the list.',
    },
    limit: {
      fr: 'Quelqu’un doit tenir la liste à jour et répondre vite, sinon l’équipe la contourne.',
      en: 'Someone has to keep the list up to date and answer quickly, or the team works around it.',
    },
  },
  delay: {
    name: { fr: 'Délai de 14 jours', en: '14-day delay' },
    tone: 'pass',
    status: { fr: 'arrêtée', en: 'stopped' },
    what: {
      fr: 'Tout ce qui a été publié depuis moins de 14 jours est refusé. Le faux n’a que trois jours.',
      en: 'Anything published less than 14 days ago is refused. The fake is only three days old.',
    },
    limit: {
      fr: 'Beaucoup de faux sont repérés et retirés en quelques jours, mais un attaquant patient peut attendre.',
      en: 'Many fakes are spotted and removed within days, but a patient attacker can wait.',
    },
  },
  noscript: {
    name: { fr: 'Pas de programme à l’installation', en: 'No program at install' },
    tone: 'warn',
    status: { fr: 'passe, sans vol immédiat', en: 'goes through, no immediate theft' },
    what: {
      fr: 'Le programme ne se lance plus à l’installation : les clés de la machine restent à l’abri.',
      en: 'The program no longer starts at install: the machine’s keys stay safe.',
    },
    limit: {
      fr: 'Le faux composant part quand même en prod. Il pourra agir dès que l’application s’en servira.',
      en: 'The fake component still reaches production. It can act as soon as the application uses it.',
    },
  },
}

export interface OrderItem {
  name: Localized
  facts: Localized
  trap?: boolean
}

export interface Order {
  prompt: Localized
  items: OrderItem[]
  explain: Localized
}

export const orders: Order[] = [
  {
    prompt: { fr: 'Commande de l’équipe site web, tapée à la main.', en: 'Order from the website team, typed by hand.' },
    items: [
      { name: { fr: 'calendrier', en: 'calendar' }, facts: { fr: '5 ans, 900 000 / semaine', en: '5 years, 900,000 / week' } },
      { name: { fr: 'export-pdf', en: 'pdf-export' }, facts: { fr: '8 ans, 3 millions / semaine', en: '8 years, 3 million / week' } },
      { name: { fr: 'conexion', en: 'custmer-login' }, facts: { fr: '2 jours, 35 / semaine', en: '2 days, 35 / week' }, trap: true },
      { name: { fr: 'traduction', en: 'translation' }, facts: { fr: '4 ans, 400 000 / semaine', en: '4 years, 400,000 / week' } },
    ],
    explain: {
      fr: 'Il manque une lettre, et le composant a deux jours. L’équipe voulait « connexion ».',
      en: 'A letter is missing, and the component is two days old. The team wanted "customer-login".',
    },
  },
  {
    prompt: { fr: 'Commande de l’équipe comptable, sans faute de frappe.', en: 'Order from the accounting team, with no typo.' },
    items: [
      { name: { fr: 'kalkulz', en: 'kalkulz' }, facts: { fr: '9 ans, 4 millions / semaine', en: '9 years, 4 million / week' } },
      { name: { fr: 'taux-tva', en: 'vat-rates' }, facts: { fr: '6 ans, 250 000 / semaine', en: '6 years, 250,000 / week' } },
      { name: { fr: 'devises', en: 'currencies' }, facts: { fr: '7 ans, 1 million / semaine', en: '7 years, 1 million / week' } },
      { name: { fr: 'graphique-officiel', en: 'charts-official' }, facts: { fr: '5 jours, 60 / semaine', en: '5 days, 60 / week' }, trap: true },
    ],
    explain: {
      fr: 'Un mot rassurant ajouté au nom d’un composant connu : chacun peut écrire « officiel ». Les cinq jours d’existence le trahissent.',
      en: 'A reassuring word added to the name of a known component: anyone can write "official". Its five days of existence give it away.',
    },
  },
  {
    prompt: {
      fr: 'Liste proposée par un assistant d’intelligence artificielle, recopiée telle quelle.',
      en: 'List suggested by an artificial intelligence assistant, copied as is.',
    },
    items: [
      { name: { fr: 'panier-sync', en: 'cart-sync' }, facts: { fr: '1 jour, 12 / semaine', en: '1 day, 12 / week' }, trap: true },
      { name: { fr: 'images-web', en: 'web-images' }, facts: { fr: '6 ans, 2 millions / semaine', en: '6 years, 2 million / week' } },
      { name: { fr: 'theme-maison', en: 'house-theme' }, facts: { fr: '3 ans, 15 / semaine, votre équipe', en: '3 years, 15 / week, your own team' } },
      { name: { fr: 'recherche', en: 'search-box' }, facts: { fr: '5 ans, 700 000 / semaine', en: '5 years, 700,000 / week' } },
    ],
    explain: {
      fr: 'L’assistant a inventé ce nom, et un attaquant l’a déposé la veille. Le thème maison a peu d’utilisateurs, mais il vient de votre équipe.',
      en: 'The assistant made this name up, and an attacker registered it the day before. The house theme has few users, but it comes from your own team.',
    },
  },
]

export const roles: Record<string, { name: Localized; body: Localized }> = {
  project: {
    name: { fr: 'Projet', en: 'Project' },
    body: { fr: 'L’équipe y tient la liste des composants à commander. La faute de frappe se fait ici.', en: 'The team keeps the list of components to order here. This is where the typo happens.' },
  },
  real: {
    name: realName,
    body: { fr: 'Le composant d’origine : ancien, très utilisé, entretenu par une équipe connue.', en: 'The original component: old, widely used, maintained by a known team.' },
  },
  fake: {
    name: fakeName,
    body: { fr: 'La copie piégée. Elle fait le même travail que le vrai, avec un programme en plus.', en: 'The trapped copy. It does the same job as the real one, plus an extra program.' },
  },
  build: {
    name: { fr: 'Construction', en: 'Build' },
    body: { fr: 'La machine installe les composants et assemble l’application. Elle a souvent des clés à portée de main.', en: 'The machine installs the components and assembles the application. It often has keys within reach.' },
  },
  prod: {
    name: { fr: 'Prod', en: 'Prod' },
    body: { fr: 'L’application utilisée par les clients, avec tous ses composants.', en: 'The application customers use, with all its components.' },
  },
}

export const notes: DetailNotes = {
  hint: { fr: 'Cliquez une station pour voir son rôle.', en: 'Click a station to see its role.' },
  why: {
    fr: 'Une application moderne commande des dizaines, parfois des centaines de composants. Une seule erreur de nom peut donner les clés de l’entreprise à un inconnu.',
    en: 'A modern application orders dozens, sometimes hundreds of components. A single wrong name can hand the company’s keys to a stranger.',
  },
  ask: [
    { fr: 'Qui a le droit d’ajouter un nouveau composant, et qui le vérifie ?', en: 'Who may add a new component, and who checks it?' },
    { fr: 'Passons-nous par une liste de composants approuvés ?', en: 'Do we go through a list of approved components?' },
    { fr: 'Les composants proposés par un assistant d’IA sont-ils vérifiés avant d’être installés ?', en: 'Are components suggested by an AI assistant checked before being installed?' },
  ],
  tools: {
    fr: 'Artifactory ou Nexus pour tenir un magasin interne approuvé, Socket ou Snyk pour signaler les composants suspects.',
    en: 'Artifactory or Nexus to run an approved internal store, Socket or Snyk to flag suspicious components.',
  },
  terms: {
    fr: 'nom piégé : typosquatting|nom inventé par une IA puis piégé : slopsquatting|magasin public : registre (npm, PyPI)|programme à l’installation : script postinstall|liste approuvée : allowlist, registre privé',
    en: 'lookalike name: typosquatting|name made up by an AI then trapped: slopsquatting|public store: registry (npm, PyPI)|program at install: postinstall script|approved list: allowlist, private registry',
  },
}

export const text = {
  order: { fr: 'Nom tapé', en: 'Name typed' },
  teamSees: { fr: 'Ce que voit l’équipe', en: 'What the team sees' },
  really: { fr: 'Ce qui est vraiment arrivé', en: 'What really arrived' },
  trapped: { fr: 'piégé', en: 'trapped' },
  original: { fr: 'd’origine', en: 'original' },
  askOrder: { fr: 'Choisissez un nom au-dessus.', en: 'Pick a name above.' },
  onTheWay: { fr: 'Livraison en route.', en: 'Delivery on its way.' },
  sameView: { fr: 'Les deux commandes donnent exactement le même résultat à l’écran.', en: 'Both orders give exactly the same result on screen.' },
  story: { fr: 'Ce qui se passe', en: 'What happens' },
  server: { fr: 'Serveur inconnu', en: 'Unknown server' },
  realSheet: { fr: 'Fiche du vrai', en: 'The real one’s sheet' },
  fakeSheet: { fr: 'Fiche du faux', en: 'The fake one’s sheet' },
  askClue: { fr: 'Cliquez les lignes suspectes.', en: 'Click the suspicious lines.' },
  cluesDone: { fr: 'Les quatre indices sont là : la commande est corrigée, la rame prend la bonne voie.', en: 'All four clues found: the order is fixed, the train takes the right track.' },
  barrier: { fr: 'Barrière', en: 'Barrier' },
  noBarrier: { fr: 'Sans barrière', en: 'No barrier' },
  noBarrierText: { fr: 'La commande fautive traverse tout le pipeline et les clés partent.', en: 'The wrong order goes through the whole pipeline and the keys leave.' },
  askBarrier: { fr: 'Posez une barrière.', en: 'Set up a barrier.' },
  stolen: { fr: 'clés volées', en: 'keys stolen' },
  result: { fr: 'Commande fautive', en: 'Wrong order' },
  limit: { fr: 'Sa limite', en: 'Its limit' },
  orderN: { fr: 'Commande', en: 'Order' },
  askTrap: { fr: 'Cliquez le composant piégé.', en: 'Click the trapped component.' },
  fine: { fr: 'Rien d’anormal sur cette fiche :', en: 'Nothing wrong on this sheet:' },
  next: { fr: 'Commande suivante', en: 'Next order' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Défi réussi : les trois intrus sont écartés, les commandes peuvent partir.',
    en: 'Challenge solved: the three intruders are out, the orders can go.',
  },
  formsTitle: { fr: 'Les formes du piège', en: 'Forms of the trap' },
  forms: {
    fr: 'une lettre oubliée, doublée ou inversée|un tiret ajouté ou retiré|un mot rassurant en plus, comme « officiel »|un nom inventé par un assistant d’IA, puis déposé par un attaquant',
    en: 'a letter missing, doubled or swapped|a hyphen added or removed|an extra reassuring word, such as "official"|a name made up by an AI assistant, then registered by an attacker',
  },
  aiNote: {
    fr: 'Dans une étude sur 576 000 programmes écrits par des IA, au moins 5 % des composants cités par les modèles commerciaux n’existaient pas.',
    en: 'In a study of 576,000 programs written by AI, at least 5% of the components named by commercial models did not exist.',
  },
  aiSource: { fr: 'Spracklen et al., 2024 (arXiv)', en: 'Spracklen et al., 2024 (arXiv)' },
} as const
