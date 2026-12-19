import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { infra: 0, doors: 1, scan: 2, drift: 3, challenge: 4 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Le plan', en: 'The plan' },
    title: { fr: 'Le cloud décrit dans un plan', en: 'The cloud described in a plan' },
    text: {
      fr: 'Le load balancer, l’application, la base de données et l’espace de stockage des factures sont décrits dans un fichier, comme un plan d’architecte. Le pipeline lit ce plan et construit le cloud. Cette méthode s’appelle l’infrastructure as code. Cliquez une ressource pour voir sa ligne dans le plan.',
      en: 'The load balancer, the application, the database and the invoice storage are described in a file, like an architect’s plan. The pipeline reads this plan and builds the cloud. This method is called infrastructure as code. Click a resource to see its line in the plan.',
    },
    keyIdea: {
      fr: 'Comme le reste du projet, le plan passe par la relecture et le pipeline. Une erreur de réglage se voit donc sur le papier, avant d’être en ligne.',
      en: 'Like the rest of the project, the plan goes through review and the pipeline. A wrong setting therefore shows up on paper, before it goes live.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Les accès', en: 'The access' },
    title: { fr: 'Un réglage suffit pour exposer une ressource', en: 'One setting is enough to expose a resource' },
    text: {
      fr: 'Pour chaque ressource, le plan dit qui peut y entrer. Ouvrez un accès à tout Internet et regardez le schéma : une ligne rouge descend d’Internet jusqu’à la ressource. Vous verrez à droite ce qu’un attaquant peut en faire.',
      en: 'For each resource, the plan says who may get in. Open one to the whole internet and watch the diagram: a red line comes down from the internet to the resource. On the right, you will see what an attacker can do with it.',
    },
    keyIdea: {
      fr: 'Un seul réglage rend une ressource joignable par tout Internet. En 2023, Toyota a annoncé qu’un environnement cloud réglé par erreur en public avait laissé consultables, pendant près de dix ans, des données liées à environ 2,15 millions de clients.',
      en: 'A single setting makes a resource reachable from the whole internet. In 2023, Toyota announced that a cloud environment mistakenly set to public had left data tied to about 2.15 million customers viewable for almost ten years.',
    },
    kind: 'practice',
    source: {
      label: {
        fr: 'Toyota, avis du 12 mai 2023 (en japonais)',
        en: 'Toyota, notice of May 12, 2023 (in Japanese)',
      },
      url: 'https://global.toyota/jp/newsroom/corporate/39174380.html',
    },
  },
  {
    short: { fr: 'Le contrôle', en: 'The check' },
    title: { fr: 'Un contrôle relit le plan avant la construction', en: 'A check reviews the plan before building' },
    text: {
      fr: 'Un collègue propose une version du plan qui ouvre trois accès. Avant de construire quoi que ce soit, un scanner IaC relit le plan et signale chaque réglage dangereux. Cliquez les lignes signalées pour les corriger : la construction ne démarre que quand le contrôle est vert.',
      en: 'A colleague proposes a version of the plan that opens three accesses. Before building anything, an IaC scanner reviews the plan and flags every dangerous setting. Click the flagged lines to fix them: building only starts once the check is green.',
    },
    keyIdea: {
      fr: 'Le scanner travaille sur le plan, avant que la ressource existe. Corriger une ligne en relecture coûte bien moins cher que refermer une base déjà exposée.',
      en: 'The scanner works on the plan, before the resource exists. Fixing a line during review costs far less than closing a database that is already exposed.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'La dérive', en: 'Drift' },
    title: { fr: 'Quand le cloud ne ressemble plus au plan', en: 'When the cloud no longer matches the plan' },
    text: {
      fr: 'Le plan est correct et le scanner ne signale rien. Mardi soir, quelqu’un a pourtant ouvert la base à la main pour un export urgent, puis a oublié de la refermer. Le scanner ne lit que le plan, il ne peut donc pas voir ce changement. Comparez le cloud au plan, puis remettez-le en ordre.',
      en: 'The plan is correct and the scanner reports nothing. On Tuesday evening, however, someone opened the database by hand for an urgent export, then forgot to close it. The scanner only reads the plan, so it cannot see this change. Compare the cloud with the plan, then put it back in order.',
    },
    keyIdea: {
      fr: 'Une comparaison quotidienne entre le cloud et le plan repère les changements faits à la main. Cet écart s’appelle la dérive.',
      en: 'A daily comparison between the cloud and the plan catches changes made by hand. This gap is called drift.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : fermer les accès sans couper le site', en: 'Challenge: close the accesses without taking the site down' },
    text: {
      fr: 'Une nouvelle version du plan ajoute un espace de stockage pour les images du site. Cinq ressources sont ouvertes à tout Internet. Cliquez une ressource, sur le schéma ou dans le plan, pour fermer ou rouvrir son accès. Le site doit rester joignable et ses images doivent s’afficher.',
      en: 'A new version of the plan adds storage for the site’s images. Five resources are open to the whole internet. Click a resource, on the diagram or in the plan, to close or reopen its access. The site must stay reachable and its images must load.',
    },
    keyIdea: {
      fr: 'Certaines ressources doivent être publiques. Pour chaque accès, demandez qui doit entrer : tous les clients, l’équipe seulement, ou l’application seule.',
      en: 'Some resources have to be public. For each access, ask who needs to get in: every customer, only the team, or only the application.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Comprendre que le cloud est construit à partir d’un plan', en: 'Understand that the cloud is built from a plan' }, step: STEP.infra },
  { text: { fr: 'Voir comment un seul réglage expose une ressource', en: 'See how a single setting exposes a resource' }, step: STEP.doors },
  { text: { fr: 'Savoir ce que vérifie un scanner IaC', en: 'Know what an IaC scanner checks' }, step: STEP.scan },
  { text: { fr: 'Repérer une dérive entre le cloud et le plan', en: 'Spot drift between the cloud and the plan' }, step: STEP.drift },
]

/** Resources drawn on the map. */
export type ResKey = 'assets' | 'lb' | 'app' | 'db' | 'invoices'
/** The settings of the plan that open a resource to the internet. True means open to everyone. */
export type Knob = 'web' | 'ssh' | 'db' | 'invoices' | 'assets'
export type Knobs = Record<Knob, boolean>

/** The settings an attacker can use. `web` and `assets` are meant to be public. */
export type Risky = 'ssh' | 'db' | 'invoices'
export const RISKY: Risky[] = ['ssh', 'db', 'invoices']

export const safeKnobs: Knobs = { web: true, ssh: false, db: false, invoices: false, assets: true }
export const openKnobs: Knobs = { web: true, ssh: true, db: true, invoices: true, assets: true }

export interface Resource {
  key: ResKey
  name: Localized
  /** What the plan's line is about: the resource, or the door of it that the setting controls. */
  line: Localized
  /** Who may get in when the setting is closed. */
  closed: Localized
  /** Technical name of the block in the Terraform file, for the Detail tab. */
  address: string
  role: Localized
  knob: Knob
}

export const resources: Resource[] = [
  {
    key: 'assets',
    name: { fr: 'Images', en: 'Images' },
    line: { fr: 'Images du site', en: 'Site images' },
    closed: { fr: 'l’application seulement', en: 'the application only' },
    address: 'aws_s3_bucket_acl.assets',
    role: { fr: 'stockage des photos de produits', en: 'storage for product photos' },
    knob: 'assets',
  },
  {
    key: 'lb',
    name: { fr: 'Load balancer', en: 'Load balancer' },
    line: { fr: 'Entrée des clients', en: 'Customer entrance' },
    closed: { fr: 'personne', en: 'nobody' },
    address: 'aws_security_group.lb',
    role: { fr: 'reçoit les visiteurs du site', en: 'takes the site’s visitors' },
    knob: 'web',
  },
  {
    key: 'app',
    name: { fr: 'Application', en: 'Application' },
    line: { fr: 'Administration', en: 'Admin access' },
    closed: { fr: 'l’équipe seulement', en: 'the team only' },
    address: 'aws_security_group.app',
    role: { fr: 'les serveurs de la boutique', en: 'the shop’s servers' },
    knob: 'ssh',
  },
  {
    key: 'db',
    name: { fr: 'Base de données', en: 'Database' },
    line: { fr: 'Base de données', en: 'Database' },
    closed: { fr: 'l’application seulement', en: 'the application only' },
    address: 'aws_db_instance.shop',
    role: { fr: 'clients et commandes', en: 'customers and orders' },
    knob: 'db',
  },
  {
    key: 'invoices',
    name: { fr: 'Factures', en: 'Invoices' },
    line: { fr: 'Factures', en: 'Invoices' },
    closed: { fr: 'l’application seulement', en: 'the application only' },
    address: 'aws_s3_bucket_acl.invoices',
    role: { fr: 'stockage des factures PDF', en: 'storage for PDF invoices' },
    knob: 'invoices',
  },
]

export const resourceOf = (key: ResKey) => resources.find((r) => r.key === key)!
export const resourceOfKnob = (knob: Knob) => resources.find((r) => r.knob === knob)!

/** What the scanner reports, in plain words, for each dangerous setting. */
export const findings: Record<Risky, Localized> = {
  ssh: { fr: 'Administration ouverte à tout Internet', en: 'Admin access open to the whole internet' },
  db: { fr: 'Base de données joignable depuis Internet', en: 'Database reachable from the internet' },
  invoices: { fr: 'Factures lisibles par tout Internet', en: 'Invoices readable by the whole internet' },
}

/** What an attacker does with each open door. */
export const attackerView: Record<Risky, Localized> = {
  ssh: {
    fr: 'Des robots essaient des mots de passe en continu sur l’accès d’administration.',
    en: 'Bots keep trying passwords on the admin access.',
  },
  db: {
    fr: 'La base répond depuis Internet. Un attaquant qui trouve le mot de passe accède aux données des clients.',
    en: 'The database answers from the internet. An attacker who finds the password gets the customers’ data.',
  },
  invoices: {
    fr: 'Les factures se téléchargent sans compte : il suffit de deviner leur adresse.',
    en: 'Invoices download without an account: guessing their address is enough.',
  },
}

export const text = {
  internet: { fr: 'Internet', en: 'Internet' },
  cloud: { fr: 'Compte cloud · prod', en: 'Cloud account · prod' },
  request: { fr: 'visiteur', en: 'visitor' },
  plan: { fr: 'Le plan', en: 'The plan' },
  whoGetsIn: { fr: 'Qui peut entrer', en: 'Who may get in' },
  everyone: { fr: 'tout Internet', en: 'the whole internet' },
  pipeline: { fr: 'Ce que fait le pipeline', en: 'What the pipeline does' },
  pipelineSteps: [
    { fr: 'Il lit le plan.', en: 'It reads the plan.' },
    { fr: 'Il le compare à ce qui existe déjà dans le cloud.', en: 'It compares it with what already exists in the cloud.' },
    { fr: 'Il crée ou modifie ce qui manque.', en: 'It creates or changes what is missing.' },
  ] as Localized[],
  clickRes: { fr: 'Cliquez une ressource sur le schéma.', en: 'Click a resource on the diagram.' },
  attacker: { fr: 'Ce que fait un attaquant', en: 'What an attacker does' },
  allClosed: {
    fr: 'Rien n’est joignable depuis Internet, à part l’entrée des clients.',
    en: 'Nothing is reachable from the internet, apart from the customer entrance.',
  },
  toggleAsk: { fr: 'Ouvrez un accès dans le plan.', en: 'Open an access in the plan.' },
  scanner: { fr: 'Scanner IaC', en: 'IaC scanner' },
  fixAsk: {
    fr: 'Cliquez les lignes signalées pour les corriger.',
    en: 'Click the flagged lines to fix them.',
  },
  buildBlocked: { fr: 'construction bloquée', en: 'build blocked' },
  buildDone: { fr: 'construction lancée', en: 'build started' },
  scanGreen: {
    fr: 'Contrôle vert : le pipeline construit l’infrastructure sans accès dangereux.',
    en: 'Green check: the pipeline builds the infrastructure with no dangerous access.',
  },
  scanClean: { fr: 'scanner vert', en: 'scanner green' },
  incident: {
    fr: 'Mardi à 23 h, la base a été ouverte à la main pour un export urgent, et personne ne l’a refermée.',
    en: 'On Tuesday at 11 pm, the database was opened by hand for an urgent export, and nobody closed it again.',
  },
  compare: { fr: 'Comparaison cloud / plan', en: 'Cloud / plan comparison' },
  runCompare: { fr: 'Comparez le cloud au plan.', en: 'Compare the cloud with the plan.' },
  compareBtn: { fr: 'Comparer', en: 'Compare' },
  runRestore: { fr: 'Remettez le cloud comme le plan.', en: 'Put the cloud back as the plan says.' },
  restoreBtn: { fr: 'Remettre en ordre', en: 'Put back in order' },
  gapFound: { fr: 'Écart trouvé sur la base de données', en: 'Gap found on the database' },
  inPlan: { fr: 'Dans le plan', en: 'In the plan' },
  inCloud: { fr: 'Dans le cloud', en: 'In the cloud' },
  driftFixed: {
    fr: 'La base est de nouveau fermée. Lancée chaque matin, cette comparaison aurait alerté l’équipe dès le lendemain.',
    en: 'The database is closed again. Run every morning, this comparison would have alerted the team the next day.',
  },
  clickLineAsk: {
    fr: 'Cliquez une ressource pour fermer ou rouvrir son accès.',
    en: 'Click a resource to close or reopen its access.',
  },
  prodState: { fr: 'État de la prod', en: 'Production status' },
  site: { fr: 'Site', en: 'Site' },
  images: { fr: 'Images', en: 'Images' },
  open: { fr: 'Accès ouverts aux attaquants', en: 'Accesses open to attackers' },
  online: { fr: 'en ligne', en: 'online' },
  down: { fr: 'coupé', en: 'down' },
  shown: { fr: 's’affichent', en: 'load' },
  broken: { fr: 'cassées', en: 'broken' },
  siteDown: {
    fr: 'Le site ne répond plus : l’entrée des clients doit rester ouverte à tout Internet.',
    en: 'The site no longer answers: the customer entrance must stay open to the whole internet.',
  },
  siteBack: { fr: 'Le site répond de nouveau.', en: 'The site answers again.' },
  imagesDown: {
    fr: 'Les images du site ne s’affichent plus : ce stockage est public par choix. Pour le scanner, l’équipe note dans le plan que c’est voulu.',
    en: 'The site’s images no longer load: this storage is public by design. For the scanner, the team notes in the plan that it is intended.',
  },
  imagesBack: { fr: 'Les images s’affichent de nouveau.', en: 'The images load again.' },
  reopened: {
    fr: 'Cet accès est de nouveau ouvert à tout Internet.',
    en: 'This access is open to the whole internet again.',
  },
  closedOne: { fr: 'Les attaquants ne peuvent plus passer par cet accès.', en: 'Attackers can no longer use this access.' },
  solved: {
    fr: 'Défi réussi : le site et ses images restent publics, l’administration, la base et les factures ne le sont plus.',
    en: 'Challenge solved: the site and its images stay public, the admin access, the database and the invoices no longer are.',
  },
  inspectHint: {
    fr: 'Cliquez une ressource sur le schéma pour voir qui doit pouvoir y entrer.',
    en: 'Click a resource on the diagram to see who should be able to get in.',
  },
  door: { fr: 'Qui doit pouvoir entrer', en: 'Who should get in' },
  realName: { fr: 'Nom technique', en: 'Technical name' },
  whyTitle: { fr: 'Pourquoi c’est important', en: 'Why it matters' },
  whyText: {
    fr: 'Beaucoup de fuites de données dans le cloud viennent d’un simple réglage. Le Top 10 OWASP 2025 place la mauvaise configuration en deuxième position.',
    en: 'Many cloud data leaks come from a simple setting. The OWASP Top 10 2025 ranks misconfiguration second.',
  },
  askTitle: { fr: 'Questions à poser à l’équipe', en: 'Questions to ask the team' },
  ask: [
    {
      fr: 'Toute notre infrastructure est-elle décrite dans des fichiers relus, ou une partie est-elle créée à la main ?',
      en: 'Is all of our infrastructure described in reviewed files, or is part of it created by hand?',
    },
    {
      fr: 'Un scanner relit-il ces fichiers avant chaque construction ?',
      en: 'Does a scanner review these files before every build?',
    },
    {
      fr: 'Comparons-nous régulièrement le cloud réel à ce qui est décrit ?',
      en: 'Do we regularly compare the real cloud with what is described?',
    },
  ] as Localized[],
  toolsTitle: { fr: 'Outils courants', en: 'Common tools' },
  toolsText: {
    fr: 'Terraform ou OpenTofu pour écrire le plan. Checkov, Trivy ou KICS pour le relire. Un terraform plan programmé chaque jour pour repérer la dérive.',
    en: 'Terraform or OpenTofu to write the plan. Checkov, Trivy or KICS to review it. A terraform plan scheduled every day to catch drift.',
  },
} as const

/** Per resource: who should get in, for the Detail tab. */
export const doorText: Record<ResKey, Localized> = {
  assets: {
    fr: 'Ce stockage est public par choix, car les navigateurs des clients chargent les photos directement. Le scanner le signale quand même, alors l’équipe note dans le plan que c’est voulu, et pourquoi.',
    en: 'This storage is public by design, because customers’ browsers load the photos directly. The scanner still flags it, so the team notes in the plan that it is intended, and why.',
  },
  lb: {
    fr: 'Il doit rester ouvert à tout Internet, car les clients arrivent par là. On n’atteint le reste de l’infrastructure qu’à travers lui.',
    en: 'It must stay open to the whole internet, because customers arrive there. The rest of the infrastructure is only reached through it.',
  },
  app: {
    fr: 'L’accès d’administration sert à l’équipe, il doit donc être limité au réseau interne.',
    en: 'The admin access is for the team, so it must be limited to the internal network.',
  },
  db: {
    fr: 'Seule l’application a besoin de parler à la base. Si la base est ouverte à Internet, elle n’est plus protégée que par un mot de passe.',
    en: 'Only the application needs to talk to the database. If the database is open to the internet, a password is its only protection.',
  },
  invoices: {
    fr: 'Seule l’application doit pouvoir lire les factures. Les fournisseurs cloud bloquent par défaut l’accès public à un nouvel espace de stockage, donc quelqu’un a dû lever ce blocage.',
    en: 'Only the application should be able to read the invoices. Cloud providers block public access to new storage by default, so someone must have lifted that block.',
  },
}
