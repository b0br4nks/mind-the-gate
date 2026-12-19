import type { DetailNotes } from '../../components/ui/PlainDetail'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { two: 0, highest: 1, leak: 2, defend: 3, challenge: 4 } as const

/** Where a delivery can come from. */
export type Source = 'internal' | 'public'

/** The company and its component are made up for the chapter. */
export const component: Localized = { fr: 'acme-factures', en: 'acme-invoices' }
export const INTERNAL_VERSION = '1.4'

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Deux adresses', en: 'Two addresses' },
    title: { fr: 'Deux endroits où se fournir', en: 'Two places to order from' },
    text: {
      fr: 'L’entreprise Acme fabrique certains composants pour elle-même et les garde dans un entrepôt interne. Pour le reste, elle se sert dans un magasin public. Sa machine de construction interroge les deux pour chaque nom.',
      en: 'The company Acme makes some components for itself and keeps them in an internal warehouse. For the rest, it orders from a public store. Its build machine asks both for every name.',
    },
    keyIdea: {
      fr: 'Le nom d’un composant interne n’existe pas dans le magasin public, donc n’importe qui peut y déposer un composant du même nom.',
      en: 'The name of an internal component does not exist in the public store, so anyone can register a component with that name there.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'L’enchère', en: 'The bidding' },
    title: { fr: 'Le plus grand numéro l’emporte', en: 'The highest number wins' },
    text: {
      fr: 'Un attaquant dépose dans le magasin public un composant du même nom. Choisissez le numéro de version qu’il lui donne, et regardez de quelle adresse part la rame.',
      en: 'An attacker drops a component with the same name in the public store. Choose the version number they give it, and watch which address the train leaves from.',
    },
    keyIdea: {
      fr: 'Quand deux adresses proposent le même nom, beaucoup d’outils prennent le plus grand numéro de version. L’attaquant peut choisir le numéro qu’il veut.',
      en: 'When two addresses offer the same name, many tools take the highest version number. The attacker can choose any number they want.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'La fuite', en: 'The leak' },
    title: { fr: 'Comment l’attaquant connaît le nom', en: 'How the attacker knows the name' },
    text: {
      fr: 'Il lui faut le nom exact d’un composant interne. Mettez-vous à sa place : fouillez ce qu’Acme laisse en public, et trouvez les deux endroits où le nom apparaît.',
      en: 'They need the exact name of an internal component. Put yourself in their place: search what Acme leaves in public, and find the two places where the name appears.',
    },
    keyIdea: {
      fr: 'En 2021, le chercheur Alex Birsan a trouvé de tels noms et déposé des composants inoffensifs en double. Les systèmes de 35 entreprises, dont Apple, Microsoft et PayPal, les ont installés.',
      en: 'In 2021, researcher Alex Birsan found such names and registered harmless duplicates. The systems of 35 companies, including Apple, Microsoft and PayPal, installed them.',
    },
    kind: 'practice',
    source: {
      label: { fr: 'The Register, 10 février 2021', en: 'The Register, 10 February 2021' },
      url: 'https://www.theregister.com/2021/02/10/library_dependencies_attack/',
    },
  },
  {
    short: { fr: 'Les parades', en: 'The defenses' },
    title: { fr: 'Dire à qui demander quoi', en: 'Say who to ask for what' },
    text: {
      fr: 'Le faux composant attend dans le magasin public, en version 99.0. Essayez chaque parade et regardez d’où part la livraison.',
      en: 'The fake component is waiting in the public store, as version 99.0. Try each defense and watch where the delivery leaves from.',
    },
    keyIdea: {
      fr: 'Il faut régler la machine pour qu’elle cherche les noms internes uniquement dans l’entrepôt interne.',
      en: 'The machine has to be set to look for internal names only in the internal warehouse.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : d’où partira la rame ?', en: 'Challenge: where will the train leave from?' },
    text: {
      fr: 'Quatre entreprises, quatre réglages. Lisez la règle de chacune, puis cliquez l’adresse d’où partira la livraison. La rame vérifie votre réponse.',
      en: 'Four companies, four setups. Read each one’s rule, then click the address the delivery will leave from. The train checks your answer.',
    },
    keyIdea: {
      fr: 'Lisez la règle avant de comparer les numéros, car elle suffit parfois à savoir d’où viendra le composant.',
      en: 'Read the rule before comparing the numbers, because it is sometimes enough to know where the component will come from.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Pourquoi un nom interne peut être pris par un inconnu', en: 'Why a stranger can take an internal name' }, step: STEP.two },
  { text: { fr: 'Comment un numéro de version fait gagner le faux', en: 'How a version number makes the fake win' }, step: STEP.highest },
  { text: { fr: 'Où les noms internes fuient', en: 'Where internal names leak' }, step: STEP.leak },
  { text: { fr: 'Les trois parades et leurs limites', en: 'The three defenses and their limits' }, step: STEP.defend },
]

/** Story of the first step. `at` is the station the train must have reached. */
export const story: { at: number; text: Localized }[] = [
  { at: 0, text: { fr: 'La machine demande « acme-factures » aux deux adresses.', en: 'The machine asks both addresses for "acme-invoices".' } },
  { at: 0, text: { fr: 'Le magasin public ne connaît pas ce nom. L’entrepôt interne livre sa version 1.4.', en: 'The public store does not know this name. The internal warehouse delivers its version 1.4.' } },
  { at: 2, text: { fr: 'L’application part en prod avec le bon composant.', en: 'The application goes to production with the right component.' } },
]

export type Bid = '1.0' | '1.5' | '99.0'
export const BIDS: Bid[] = ['1.0', '1.5', '99.0']

export const bids: Record<Bid, { winner: Source; text: Localized }> = {
  '1.0': {
    winner: 'internal',
    text: {
      fr: '1.4 est plus grand que 1.0, donc l’entrepôt interne livre. L’attaquant peut réessayer avec un autre numéro.',
      en: '1.4 is higher than 1.0, so the internal warehouse delivers. The attacker can try again with another number.',
    },
  },
  '1.5': {
    winner: 'public',
    text: {
      fr: '1.5 passe juste devant 1.4. Mais à la prochaine version interne, la 1.6, l’attaquant perdrait sa place.',
      en: '1.5 comes just ahead of 1.4. But with the next internal version, 1.6, the attacker would lose their place.',
    },
  },
  '99.0': {
    winner: 'public',
    text: {
      fr: 'Avec 99.0, l’attaquant restera devant pendant des années, sans que personne chez Acme ait fait d’erreur.',
      en: 'With 99.0, the attacker will stay ahead for years, even though nobody at Acme made a mistake.',
    },
  },
}

export type TraceKey = 'site' | 'job' | 'forum'
export const TRACES: TraceKey[] = ['site', 'job', 'forum']

export const traces: Record<TraceKey, { name: Localized; leaks: boolean; excerpt: Localized; explain: Localized }> = {
  site: {
    name: { fr: 'Les fichiers du site web', en: 'The website’s files' },
    leaks: true,
    excerpt: {
      fr: 'Le navigateur reçoit aussi la liste des composants du site : « calendrier, export-pdf, acme-factures ».',
      en: 'The browser also receives the list of the site’s components: "calendar, pdf-export, acme-invoices".',
    },
    explain: { fr: 'Le nom interne est lisible par tous les visiteurs.', en: 'Any visitor can read the internal name.' },
  },
  job: {
    name: { fr: 'Une offre d’emploi', en: 'A job offer' },
    leaks: false,
    excerpt: {
      fr: '« Acme cherche une personne pour son logiciel de facturation, expérience du cloud appréciée. »',
      en: '"Acme is looking for someone to work on its invoicing software, cloud experience a plus."',
    },
    explain: { fr: 'On devine le sujet, mais pas le nom exact du composant.', en: 'You can guess the topic, but not the component’s exact name.' },
  },
  forum: {
    name: { fr: 'Une question sur un forum', en: 'A question on a forum' },
    leaks: true,
    excerpt: {
      fr: '« Mon application s’arrête avec ce message : acme-factures 1.4 ne répond pas. Une idée ? »',
      en: '"My application stops with this message: acme-invoices 1.4 does not respond. Any idea?"',
    },
    explain: { fr: 'Le message d’erreur donne le nom et le numéro de version.', en: 'The error message gives the name and the version number.' },
  },
}
export const LEAKS = TRACES.filter((k) => traces[k].leaks).length

export type Defense = 'single' | 'reserve' | 'pin'
export const DEFENSES: Defense[] = ['single', 'reserve', 'pin']

export const defenses: Record<Defense, { name: Localized; what: Localized; limit: Localized }> = {
  single: {
    name: { fr: 'Guichet unique', en: 'Single counter' },
    what: {
      fr: 'La machine s’adresse seulement à l’entrepôt interne, qui va chercher lui-même les composants publics à l’extérieur. Il n’y cherche jamais un nom interne.',
      en: 'The machine only talks to the internal warehouse, which fetches public components from outside itself. It never looks outside for an internal name.',
    },
    limit: {
      fr: 'La règle doit couvrir tous les noms internes, y compris les nouveaux.',
      en: 'The rule must cover every internal name, new ones included.',
    },
  },
  reserve: {
    name: { fr: 'Réserver le nom', en: 'Reserve the name' },
    what: {
      fr: 'Acme réserve dans le magasin public tous les noms qui commencent par « acme ». L’attaquant ne peut plus rien y déposer sous ce nom.',
      en: 'In the public store, Acme reserves every name starting with "acme". The attacker can no longer register anything under that name.',
    },
    limit: {
      fr: 'Tous les magasins ne le proposent pas, et il faut le faire avant l’attaquant.',
      en: 'Not every store offers this, and you have to do it before the attacker does.',
    },
  },
  pin: {
    name: { fr: 'Figer la version', en: 'Freeze the version' },
    what: {
      fr: 'La commande précise la version 1.4 et son empreinte. La machine refuse tout ce qui n’y correspond pas.',
      en: 'The order states version 1.4 and its fingerprint. The machine refuses anything that does not match.',
    },
    limit: {
      fr: 'À la prochaine mise à jour, le faux 99.0 sera de nouveau proposé comme nouveauté.',
      en: 'At the next update, the fake 99.0 will be offered again as the new version.',
    },
  },
}

export interface Case {
  company: Localized
  internal: Localized
  public: string
  rule: Localized
  answer: Source
  explain: Localized
}

export const cases: Case[] = [
  {
    company: { fr: 'Une banque en ligne', en: 'An online bank' },
    internal: { fr: 'v3.2', en: 'v3.2' },
    public: 'v99.0',
    rule: { fr: 'Demander aux deux, prendre la version la plus haute.', en: 'Ask both, take the highest version.' },
    answer: 'public',
    explain: { fr: '99.0 est plus grand que 3.2 : la banque installe le composant de l’attaquant.', en: '99.0 is higher than 3.2: the bank installs the attacker’s component.' },
  },
  {
    company: { fr: 'Un éditeur de jeux', en: 'A game studio' },
    internal: { fr: 'v3.2', en: 'v3.2' },
    public: 'v99.0',
    rule: { fr: 'Les noms de l’entreprise se demandent seulement à l’entrepôt interne.', en: 'Company names are only asked for at the internal warehouse.' },
    answer: 'internal',
    explain: { fr: 'Le magasin public n’est pas consulté, donc son numéro ne compte pas.', en: 'The public store is not consulted, so its number does not count.' },
  },
  {
    company: { fr: 'Une chaîne de magasins', en: 'A retail chain' },
    internal: { fr: 'v5.0', en: 'v5.0' },
    public: 'v2.0',
    rule: { fr: 'Demander aux deux, prendre la version la plus haute.', en: 'Ask both, take the highest version.' },
    answer: 'internal',
    explain: { fr: 'L’entrepôt interne gagne cette fois, mais l’attaquant peut encore déposer une version 6.0.', en: 'The internal warehouse wins this time, but the attacker can still register a version 6.0.' },
  },
  {
    company: { fr: 'Une mutuelle', en: 'A health insurer' },
    internal: { fr: 'en panne ce matin', en: 'down this morning' },
    public: 'v99.0',
    rule: { fr: 'L’entrepôt interne d’abord. S’il ne répond pas, le magasin public.', en: 'The internal warehouse first. If it does not answer, the public store.' },
    answer: 'public',
    explain: { fr: 'La règle paraît prudente, mais une simple panne suffit à livrer le faux. Dans ce cas, il vaut mieux arrêter la construction.', en: 'The rule looks careful, but a simple outage is enough to deliver the fake. In that case, it is better to stop the build.' },
  },
]

export const roles: Record<string, { name: Localized; body: Localized }> = {
  internal: {
    name: { fr: 'Entrepôt interne', en: 'Internal warehouse' },
    body: { fr: 'Les composants que l’entreprise fabrique pour elle-même. Seules ses équipes peuvent y déposer quelque chose.', en: 'The components the company makes for itself. Only its teams can add anything.' },
  },
  public: {
    name: { fr: 'Magasin public', en: 'Public store' },
    body: { fr: 'Des millions de composants gratuits, déposés par des personnes du monde entier. Les noms sont au premier arrivé.', en: 'Millions of free components, added by people all over the world. Names go to whoever comes first.' },
  },
  build: {
    name: { fr: 'Construction', en: 'Build' },
    body: { fr: 'La machine qui rassemble les composants et assemble l’application. Elle choisit l’adresse selon ses réglages.', en: 'The machine that gathers the components and assembles the application. It picks the address, based on its settings.' },
  },
  prod: {
    name: { fr: 'Prod', en: 'Prod' },
    body: { fr: 'L’application utilisée par les clients, avec le composant livré, quel qu’il soit.', en: 'The application customers use, with the delivered component, whichever it is.' },
  },
}

export const notes: DetailNotes = {
  hint: { fr: 'Cliquez une station pour voir son rôle.', en: 'Click a station to see its role.' },
  why: {
    fr: 'L’attaque vise des composants que l’entreprise croit à l’abri parce qu’ils sont internes. Un réglage par défaut suffit pour qu’elle réussisse, sans erreur humaine.',
    en: 'The attack targets components the company believes are safe because they are internal. A default setting is enough for it to succeed, without any human error.',
  },
  ask: [
    { fr: 'Avons-nous des composants internes, et où sont-ils rangés ?', en: 'Do we have internal components, and where are they kept?' },
    { fr: 'Si un inconnu publie le même nom, lequel est installé ?', en: 'If a stranger publishes the same name, which one gets installed?' },
    { fr: 'Que se passe-t-il si l’entrepôt interne est en panne ?', en: 'What happens if the internal warehouse is down?' },
  ],
  tools: {
    fr: 'Artifactory, Nexus, ou les entrepôts intégrés à GitHub, GitLab, AWS et Azure. Le magasin npm permet de réserver un préfixe au nom de l’entreprise.',
    en: 'Artifactory, Nexus, or the warehouses built into GitHub, GitLab, AWS and Azure. The npm store lets a company reserve a prefix in its name.',
  },
  terms: {
    fr: 'faux jumeau : dependency confusion|entrepôt interne : registre privé|magasin public : registre public (npm, PyPI)|réserver le nom : scope, espace de noms|figer la version : fichier de verrouillage (lockfile)',
    en: 'false twin: dependency confusion|internal warehouse: private registry|public store: public registry (npm, PyPI)|reserve the name: scope, namespace|freeze the version: lockfile',
  },
}

export const text = {
  none: { fr: 'inconnu ici', en: 'unknown here' },
  reserved: { fr: 'nom réservé', en: 'name reserved' },
  asking: { fr: 'La commande', en: 'The order' },
  bidLabel: { fr: 'Version déposée par l’attaquant', en: 'Version registered by the attacker' },
  askBid: { fr: 'Choisissez le numéro du faux composant.', en: 'Choose the fake component’s number.' },
  delivery: { fr: 'Livraison', en: 'Delivery' },
  from: { internal: { fr: 'le vrai', en: 'the real one' }, public: { fr: 'le faux', en: 'the fake one' } } as Record<Source, Localized>,
  onTheWay: { fr: 'Livraison en route.', en: 'Delivery on its way.' },
  traceLabel: { fr: 'Traces publiques', en: 'Public traces' },
  askTrace: { fr: 'Ouvrez une trace.', en: 'Open a trace.' },
  nameFound: { fr: 'nom trouvé', en: 'name found' },
  noName: { fr: 'rien d’utile', en: 'nothing useful' },
  progress: { fr: 'Le plan de l’attaquant', en: 'The attacker’s plan' },
  plan: {
    fr: 'Trouver le nom exact|Déposer le même nom dans le magasin public, en 99.0|Attendre la prochaine construction',
    en: 'Find the exact name|Register the same name in the public store, as 99.0|Wait for the next build',
  },
  planDone: { fr: 'Le faux composant est dans l’application d’Acme.', en: 'The fake component is inside Acme’s application.' },
  defenseLabel: { fr: 'Parade', en: 'Defense' },
  noDefense: { fr: 'Sans parade', en: 'No defense' },
  noDefenseText: { fr: 'La machine compare les numéros, et le faux 99.0 gagne.', en: 'The machine compares the numbers, and the fake 99.0 wins.' },
  askDefense: { fr: 'Choisissez une parade.', en: 'Pick a defense.' },
  limit: { fr: 'Sa limite', en: 'Its limit' },
  case: { fr: 'Entreprise', en: 'Company' },
  rule: { fr: 'Sa règle', en: 'Its rule' },
  askSource: { fr: 'Cliquez l’adresse d’où partira la rame.', en: 'Click the address the train will leave from.' },
  wrong: {
    internal: { fr: 'Pas avec cette règle. Relisez ce que fait la machine quand elle a le choix.', en: 'Not with this rule. Read again what the machine does when it has the choice.' },
    public: { fr: 'Pas avec cette règle. Vérifiez si la machine s’adresse vraiment au magasin public.', en: 'Not with this rule. Check whether the machine really turns to the public store.' },
  } as Record<Source, Localized>,
  next: { fr: 'Entreprise suivante', en: 'Next company' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Défi réussi : une seule des quatre entreprises est vraiment protégée, celle qui ne demande jamais un nom interne à l’extérieur.',
    en: 'Challenge solved: only one of the four companies is really protected, the one that never asks for an internal name outside.',
  },
  realCase: { fr: 'C’est arrivé', en: 'It happened' },
  realCaseText: {
    fr: 'Fin décembre 2022, une version de test de PyTorch, un outil d’intelligence artificielle très utilisé, a installé pendant cinq jours un faux composant. Il portait le même nom qu’un composant du projet, mais venait du magasin public, qui était prioritaire.',
    en: 'In late December 2022, a test version of PyTorch, a widely used artificial intelligence tool, installed a fake component for five days. It had the same name as one of the project’s components, but came from the public store, which took priority.',
  },
  realCaseSource: { fr: 'PyTorch, 31 décembre 2022', en: 'PyTorch, 31 December 2022' },
} as const
