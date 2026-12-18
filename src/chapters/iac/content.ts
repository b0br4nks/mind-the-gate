import type { LogLine } from '../../data/stacks'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { infra: 0, doors: 1, scan: 2, drift: 3, challenge: 4 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Le fichier', en: 'The file' },
    title: { fr: 'L’infrastructure décrite dans un fichier', en: 'Infrastructure written down in a file' },
    text: {
      fr: 'Le load balancer, l’application, la base et le bucket des factures ne sont pas créés à la main dans la console : ils sont décrits dans main.tf, en Terraform. Le pipeline lance terraform plan, puis terraform apply. Cliquez une ressource sur le plan pour voir son bloc dans le fichier.',
      en: 'The load balancer, the application, the database and the invoices bucket are not created by hand in the console: they are described in main.tf, in Terraform. The pipeline runs terraform plan, then terraform apply. Click a resource on the map to see its block in the file.',
    },
    keyIdea: {
      fr: 'Comme le code de l’application, l’infrastructure passe par Git, la revue et le pipeline. Une erreur de configuration se voit donc dans un fichier, avant d’être en ligne.',
      en: 'Like the application code, the infrastructure goes through Git, review and the pipeline. A configuration mistake therefore shows up in a file, before it goes live.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Les portes', en: 'The doors' },
    title: { fr: 'Une valeur suffit pour exposer une ressource', en: 'One value is enough to expose a resource' },
    text: {
      fr: 'Changez une des trois valeurs du fichier et regardez le plan : une ligne rouge descend d’Internet jusqu’à la ressource. À droite, ce qu’un attaquant obtient avec une seule commande.',
      en: 'Change one of the three values in the file and watch the map: a red line comes down from the internet to the resource. On the right, what an attacker gets with a single command.',
    },
    keyIdea: {
      fr: 'Une valeur comme 0.0.0.0/0 ou public-read rend une ressource joignable par tout Internet. En 2023, Toyota a annoncé qu’un environnement cloud réglé par erreur en public avait laissé consultables, pendant près de dix ans, des données liées à environ 2,15 millions de clients.',
      en: 'A value such as 0.0.0.0/0 or public-read makes a resource reachable from the whole internet. In 2023, Toyota announced that a cloud environment mistakenly set to public had left data tied to about 2.15 million customers viewable for almost ten years.',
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
    short: { fr: 'Le scanner', en: 'The scanner' },
    title: { fr: 'Le scanner IaC lit le fichier', en: 'The IaC scanner reads the file' },
    text: {
      fr: 'Un collègue propose une modification qui ouvre les trois portes. Avant terraform apply, Checkov lit main.tf et signale chaque règle enfreinte, avec la ressource et les lignes. Cliquez les lignes signalées pour les corriger : apply ne part que quand le scan est vert.',
      en: 'A colleague proposes a change that opens all three doors. Before terraform apply, Checkov reads main.tf and reports every broken rule, with the resource and the lines. Click the flagged lines to fix them: apply only runs once the scan is green.',
    },
    keyIdea: {
      fr: 'Le scanner IaC travaille sur le fichier, avant que la ressource existe. Corriger une ligne dans une revue coûte bien moins cher que refermer une base déjà exposée.',
      en: 'The IaC scanner works on the file, before the resource exists. Fixing a line in a review costs far less than closing a database that is already exposed.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'La dérive', en: 'Drift' },
    title: { fr: 'Quand le cloud ne correspond plus au code', en: 'When the cloud no longer matches the code' },
    text: {
      fr: 'Le fichier est propre et Checkov est vert. Pourtant, mardi soir, quelqu’un a ouvert la base depuis la console AWS pour un export urgent, puis a oublié de la refermer. Le scanner ne lit que le fichier, il ne voit rien. Lancez terraform plan pour comparer le cloud au code, puis appliquez.',
      en: 'The file is clean and Checkov is green. Yet on Tuesday evening someone opened the database from the AWS console for an urgent export, then forgot to close it. The scanner only reads the file, so it sees nothing. Run terraform plan to compare the cloud with the code, then apply.',
    },
    keyIdea: {
      fr: 'Un scan du code ne voit pas les changements faits à la main. Un terraform plan lancé chaque jour sur la prod signale la dérive, et apply remet le cloud dans l’état décrit par le fichier.',
      en: 'A code scan does not see changes made by hand. A terraform plan run every day against production reports the drift, and apply puts the cloud back in the state the file describes.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : fermer les portes sans couper le site', en: 'Challenge: close the doors without taking the site down' },
    text: {
      fr: 'Une nouvelle version de main.tf ajoute un bucket pour les images du site. Cinq ressources sont ouvertes à Internet. Cliquez une ressource sur le plan, ou sa ligne dans main.tf, pour fermer ou rouvrir sa porte. Le site doit rester joignable et ses images doivent s’afficher.',
      en: 'A new version of main.tf adds a bucket for the site’s images. Five resources are open to the internet. Click a resource on the map, or its line in main.tf, to close or reopen its door. The site must stay reachable and its images must load.',
    },
    keyIdea: {
      fr: 'Certaines ressources doivent être publiques. Pour chaque ouverture, demandez qui doit y accéder : tous les clients, l’équipe seulement, ou l’application seule.',
      en: 'Some resources have to be public. For each opening, ask who needs to reach it: every customer, only the team, or only the application.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Retrouver chaque ressource cloud dans un fichier Terraform', en: 'Find each cloud resource in a Terraform file' }, step: STEP.infra },
  { text: { fr: 'Voir comment une seule valeur expose une ressource', en: 'See how a single value exposes a resource' }, step: STEP.doors },
  { text: { fr: 'Lire une alerte Checkov et corriger la ligne', en: 'Read a Checkov alert and fix the line' }, step: STEP.scan },
  { text: { fr: 'Repérer une dérive entre le cloud et le code', en: 'Spot drift between the cloud and the code' }, step: STEP.drift },
]

/** Resources drawn on the map. */
export type ResKey = 'assets' | 'lb' | 'app' | 'db' | 'invoices'
/** The settings of main.tf that open a resource to the internet. True means open. */
export type Knob = 'web' | 'ssh' | 'db' | 'invoices' | 'assets'
export type Knobs = Record<Knob, boolean>

/** The knobs an attacker can use. `web` and `assets` are meant to be public. */
export type Risky = 'ssh' | 'db' | 'invoices'
export const RISKY: Risky[] = ['ssh', 'db', 'invoices']

export const safeKnobs: Knobs = { web: true, ssh: false, db: false, invoices: false, assets: true }
export const openKnobs: Knobs = { web: true, ssh: true, db: true, invoices: true, assets: true }

export interface Resource {
  key: ResKey
  name: Localized
  /** Terraform address of the block that controls its door. */
  address: string
  role: Localized
  knob: Knob
  /** Label of the door drawn from the internet. */
  port: string
}

export const resources: Resource[] = [
  {
    key: 'assets',
    name: { fr: 'Images', en: 'Images' },
    address: 'aws_s3_bucket_acl.assets',
    role: { fr: 'bucket S3 des photos de produits', en: 'S3 bucket for product photos' },
    knob: 'assets',
    port: 'S3',
  },
  {
    key: 'lb',
    name: { fr: 'Load balancer', en: 'Load balancer' },
    address: 'aws_security_group.lb',
    role: { fr: 'reçoit le trafic des clients', en: 'takes the customers’ traffic' },
    knob: 'web',
    port: '443',
  },
  {
    key: 'app',
    name: { fr: 'Application', en: 'Application' },
    address: 'aws_security_group.app',
    role: { fr: 'les serveurs de la boutique', en: 'the shop’s servers' },
    knob: 'ssh',
    port: '22',
  },
  {
    key: 'db',
    name: { fr: 'Base de données', en: 'Database' },
    address: 'aws_db_instance.shop',
    role: { fr: 'PostgreSQL, clients et commandes', en: 'PostgreSQL, customers and orders' },
    knob: 'db',
    port: '5432',
  },
  {
    key: 'invoices',
    name: { fr: 'Factures', en: 'Invoices' },
    address: 'aws_s3_bucket_acl.invoices',
    role: { fr: 'bucket S3 des factures PDF', en: 'S3 bucket for PDF invoices' },
    knob: 'invoices',
    port: 'S3',
  },
]

export const resourceOf = (key: ResKey) => resources.find((r) => r.key === key)!
export const resourceOfKnob = (knob: Knob) => resources.find((r) => r.knob === knob)!

/** One line of main.tf, with the block it belongs to and the setting it holds. */
export interface TfLine {
  text: string
  res?: ResKey
  knob?: Knob
  /** A line that can be folded away: neither the block's first or last line nor its setting. */
  fold?: boolean
}

/** main.tf for a set of knobs. The images bucket only exists in the challenge's version. */
export function mainTf(k: Knobs, withAssets: boolean): TfLine[] {
  const block = (res: ResKey, lines: (string | [string, Knob])[]): TfLine[] =>
    lines.map((l, i) =>
      typeof l === 'string' ? { text: l, res, fold: i > 0 && i < lines.length - 1 } : { text: l[0], res, knob: l[1] },
    )
  const assets = withAssets
    ? [
        { text: '' },
        ...block('assets', [
          'resource "aws_s3_bucket_acl" "assets" {',
          '  bucket = aws_s3_bucket.assets.id',
          [`  acl    = "${k.assets ? 'public-read' : 'private'}"`, 'assets'],
          '}',
        ]),
      ]
    : []
  return [
    ...block('lb', [
      'resource "aws_security_group" "lb" {',
      '  ingress {',
      '    from_port   = 443',
      '    to_port     = 443',
      '    protocol    = "tcp"',
      [`    cidr_blocks = ${k.web ? '["0.0.0.0/0"]' : '[]'}`, 'web'],
      '  }',
      '}',
    ]),
    { text: '' },
    ...block('app', [
      'resource "aws_security_group" "app" {',
      '  ingress {',
      '    from_port   = 22',
      '    to_port     = 22',
      '    protocol    = "tcp"',
      [`    cidr_blocks = ${k.ssh ? '["0.0.0.0/0"]' : '["10.0.0.0/16"]'}`, 'ssh'],
      '  }',
      '}',
    ]),
    { text: '' },
    ...block('db', [
      'resource "aws_db_instance" "shop" {',
      '  engine              = "postgres"',
      '  instance_class      = "db.t4g.micro"',
      [`  publicly_accessible = ${k.db}`, 'db'],
      '  storage_encrypted   = true',
      '}',
    ]),
    { text: '' },
    ...block('invoices', [
      'resource "aws_s3_bucket_acl" "invoices" {',
      '  bucket = aws_s3_bucket.invoices.id',
      [`  acl    = "${k.invoices ? 'public-read' : 'private'}"`, 'invoices'],
      '}',
    ]),
    ...assets,
  ]
}

/** The Checkov rules this chapter's file can break (ids and titles from the Checkov policy index). */
export const rules: Record<'ssh' | 'db' | 'invoices', { id: string; title: string }> = {
  ssh: { id: 'CKV_AWS_24', title: 'Ensure no security groups allow ingress from 0.0.0.0:0 to port 22' },
  db: { id: 'CKV_AWS_17', title: 'Ensure all data stored in RDS is not publicly accessible' },
  invoices: { id: 'CKV_AWS_20', title: 'S3 Bucket has an ACL defined which allows public READ access.' },
}

/** First and last line (1-based) of a resource block. */
function span(lines: TfLine[], res: ResKey): [number, number] {
  const first = lines.findIndex((l) => l.res === res)
  let last = first
  while (lines[last + 1]?.res === res) last++
  return [first + 1, last + 1]
}

/** `checkov --compact` output for the file. The passed-check count is an example. */
export function checkovOutput(k: Knobs, lines: TfLine[]): LogLine[] {
  const failed = RISKY.filter((r) => k[r]) as ('ssh' | 'db' | 'invoices')[]
  const out: LogLine[] = [
    { text: '$ checkov -d infra --framework terraform --compact', tone: 'cmd' },
    { text: 'terraform scan results:', tone: 'muted' },
    {
      text: `Passed checks: ${17 - failed.length}, Failed checks: ${failed.length}, Skipped checks: 0`,
      tone: failed.length ? 'fail' : 'ok',
    },
  ]
  for (const r of failed) {
    const res = resourceOfKnob(r)
    const [a, b] = span(lines, res.key)
    out.push(
      { text: `Check: ${rules[r].id}: "${rules[r].title}"`, tone: 'warn' },
      { text: `    FAILED for resource: ${res.address}`, tone: 'fail' },
      { text: `    File: /main.tf:${a}-${b}`, tone: 'muted' },
    )
  }
  return out
}

/** What an attacker gets in one command, for each open risky knob. */
export const attackerView: Record<'ssh' | 'db' | 'invoices', { lines: LogLine[]; explain: Localized }> = {
  ssh: {
    lines: [
      { text: '$ nmap -p 22 app.shop.example', tone: 'cmd' },
      { text: '22/tcp open  ssh', tone: 'fail' },
    ],
    explain: {
      fr: 'Le port d’administration répond à tout Internet : des robots y essaient des mots de passe en continu.',
      en: 'The admin port answers the whole internet: bots keep trying passwords on it.',
    },
  },
  db: {
    lines: [
      { text: '$ psql -h db.shop.example -U postgres', tone: 'cmd' },
      { text: 'Password for user postgres:', tone: 'fail' },
    ],
    explain: {
      fr: 'La base répond depuis Internet : il ne reste qu’un mot de passe entre l’attaquant et les données des clients.',
      en: 'The database answers from the internet: only a password stands between the attacker and the customers’ data.',
    },
  },
  invoices: {
    lines: [
      { text: '$ curl -I https://shop-invoices.s3.amazonaws.com/2026/F-1042.pdf', tone: 'cmd' },
      { text: 'HTTP/1.1 200 OK', tone: 'fail' },
      { text: 'Content-Type: application/pdf', tone: 'fail' },
    ],
    explain: {
      fr: 'Les factures se téléchargent sans compte : il suffit de deviner leur adresse.',
      en: 'Invoices download without an account: guessing their address is enough.',
    },
  },
}

export const planOutput: LogLine[] = [
  { text: '$ terraform plan', tone: 'cmd' },
  { text: '  # aws_security_group.lb will be created', tone: 'ok' },
  { text: '  # aws_security_group.app will be created', tone: 'ok' },
  { text: '  # aws_db_instance.shop will be created', tone: 'ok' },
  { text: '  # aws_s3_bucket_acl.invoices will be created', tone: 'ok' },
  { text: 'Plan: 4 to add, 0 to change, 0 to destroy.', tone: 'muted' },
  { text: '$ terraform apply', tone: 'cmd' },
  { text: 'Apply complete! Resources: 4 added, 0 changed, 0 destroyed.', tone: 'ok' },
]

export const driftPlan: LogLine[] = [
  { text: '$ terraform plan -detailed-exitcode', tone: 'cmd' },
  { text: 'aws_db_instance.shop: Refreshing state...', tone: 'muted' },
  { text: 'Note: Objects have changed outside of Terraform', tone: 'warn' },
  { text: '  # aws_db_instance.shop has changed', tone: 'warn' },
  { text: '  ~ publicly_accessible = false -> true', tone: 'fail' },
  { text: 'Terraform will perform the following actions:', tone: 'muted' },
  { text: '  # aws_db_instance.shop will be updated in-place', tone: 'muted' },
  { text: '  ~ publicly_accessible = true -> false', tone: 'ok' },
  { text: 'Plan: 0 to add, 1 to change, 0 to destroy.', tone: 'muted' },
  { text: '$ echo $?', tone: 'cmd' },
  { text: '2', tone: 'warn' },
]

export const driftApply: LogLine[] = [
  { text: '$ terraform apply', tone: 'cmd' },
  { text: 'aws_db_instance.shop: Modifying...', tone: 'muted' },
  { text: 'Apply complete! Resources: 0 added, 1 changed, 0 destroyed.', tone: 'ok' },
]

export const text = {
  internet: { fr: 'Internet', en: 'Internet' },
  cloud: { fr: 'Compte AWS · prod', en: 'AWS account · prod' },
  request: { fr: 'GET /', en: 'GET /' },
  file: { fr: 'infra/main.tf', en: 'infra/main.tf' },
  terminal: { fr: 'Terminal', en: 'Terminal' },
  attacker: { fr: 'Ce que voit un attaquant', en: 'What an attacker sees' },
  scanner: { fr: 'Scanner IaC', en: 'IaC scanner' },
  prodState: { fr: 'État de la prod', en: 'Production status' },
  clickRes: { fr: 'Cliquez une ressource sur le plan.', en: 'Click a resource on the map.' },
  allClosed: {
    fr: 'Rien n’est joignable depuis Internet, à part le load balancer sur le port 443.',
    en: 'Nothing is reachable from the internet, apart from the load balancer on port 443.',
  },
  knobLabel: {
    ssh: { fr: 'SSH ouvert à tous', en: 'SSH open to all' },
    db: { fr: 'Base publique', en: 'Public database' },
    invoices: { fr: 'Factures publiques', en: 'Public invoices' },
  } as Record<'ssh' | 'db' | 'invoices', Localized>,
  knobShort: {
    ssh: { fr: 'SSH', en: 'SSH' },
    db: { fr: 'Base', en: 'Database' },
    invoices: { fr: 'Factures', en: 'Invoices' },
  } as Record<'ssh' | 'db' | 'invoices', Localized>,
  attackerShort: { fr: 'Attaquant', en: 'Attacker' },
  prodShort: { fr: 'Prod', en: 'Prod' },
  values: { fr: 'Valeurs', en: 'Values' },
  fixAsk: {
    fr: 'Cliquez les lignes signalées pour les corriger.',
    en: 'Click the flagged lines to fix them.',
  },
  applyBlocked: { fr: 'apply bloqué', en: 'apply blocked' },
  applyDone: { fr: 'apply lancé', en: 'apply ran' },
  scanGreen: {
    fr: 'Scan vert : terraform apply crée l’infrastructure sans porte ouverte.',
    en: 'Green scan: terraform apply creates the infrastructure with no open door.',
  },
  checkovClean: { fr: 'checkov : 0 échec', en: 'checkov: 0 failed' },
  incident: {
    fr: 'Mardi, 23 h. Pour un export urgent, la base a été rendue publique depuis la console AWS. Personne ne l’a refermée.',
    en: 'Tuesday, 11 pm. For an urgent export, the database was made public from the AWS console. Nobody closed it again.',
  },
  runPlan: { fr: 'Lancez terraform plan pour comparer le cloud au code.', en: 'Run terraform plan to compare the cloud with the code.' },
  runApply: { fr: 'Appliquez pour remettre le cloud dans l’état du fichier.', en: 'Apply to bring the cloud back to the file’s state.' },
  plan: { fr: 'terraform plan', en: 'terraform plan' },
  apply: { fr: 'terraform apply', en: 'terraform apply' },
  driftFixed: {
    fr: 'La base est de nouveau privée. Le code de sortie 2 du plan aurait suffi à alerter l’équipe dès le lendemain matin.',
    en: 'The database is private again. The plan’s exit code 2 would have been enough to alert the team the next morning.',
  },
  clickLineAsk: {
    fr: 'Cliquez une ressource sur le plan pour fermer ou rouvrir sa porte.',
    en: 'Click a resource on the map to close or reopen its door.',
  },
  site: { fr: 'Site', en: 'Site' },
  images: { fr: 'Images', en: 'Images' },
  open: { fr: 'Portes ouvertes aux attaquants', en: 'Doors open to attackers' },
  online: { fr: 'en ligne', en: 'online' },
  down: { fr: 'coupé', en: 'down' },
  shown: { fr: 's’affichent', en: 'load' },
  broken: { fr: 'cassées', en: 'broken' },
  siteDown: {
    fr: 'Le site ne répond plus : le port 443 est l’entrée des clients, il doit rester ouvert à tous.',
    en: 'The site no longer answers: port 443 is how customers come in, it must stay open to everyone.',
  },
  imagesDown: {
    fr: 'Les images du site ne s’affichent plus : ce bucket est public par conception. Pour le scanner, on l’annote avec checkov:skip et la raison.',
    en: 'The site’s images no longer load: this bucket is public by design. For the scanner, you annotate it with checkov:skip and the reason.',
  },
  siteBack: { fr: 'Le site répond de nouveau.', en: 'The site answers again.' },
  imagesBack: { fr: 'Les images s’affichent de nouveau.', en: 'The images load again.' },
  reopened: {
    fr: 'Cette porte est de nouveau ouverte à tout Internet.',
    en: 'This door is open to the whole internet again.',
  },
  closedOne: {
    fr: 'Une porte de moins pour les attaquants.',
    en: 'One door fewer for attackers.',
  },
  solved: {
    fr: 'Défi réussi : le site et ses images restent publics, l’administration, la base et les factures ne le sont plus.',
    en: 'Challenge solved: the site and its images stay public, the admin port, the database and the invoices no longer are.',
  },
  inspectHint: {
    fr: 'Cliquez une ressource sur le plan pour voir sa porte et la règle du scanner.',
    en: 'Click a resource on the map to see its door and the scanner rule.',
  },
  door: { fr: 'Sa porte vers Internet', en: 'Its door to the internet' },
  rule: { fr: 'Règle du scanner', en: 'Scanner rule' },
  tools: { fr: 'Outils', en: 'Tools' },
  toolsText: {
    fr: 'Checkov et Trivy (commande trivy config) lisent Terraform, CloudFormation et les manifestes Kubernetes. GitLab propose un job de scan IaC basé sur KICS, dès l’offre gratuite.',
    en: 'Checkov and Trivy (the trivy config command) read Terraform, CloudFormation and Kubernetes manifests. GitLab offers an IaC scanning job based on KICS, even on the free tier.',
  },
  driftTitle: { fr: 'Contre la dérive', en: 'Against drift' },
  driftText: {
    fr: 'Un job planifié lance terraform plan -detailed-exitcode chaque jour. Code 0 : rien n’a bougé. Code 2 : le cloud ne correspond plus au fichier, quelqu’un doit regarder.',
    en: 'A scheduled job runs terraform plan -detailed-exitcode every day. Exit code 0: nothing moved. Exit code 2: the cloud no longer matches the file, someone needs to look.',
  },
  inThePipeline: { fr: 'Dans le pipeline', en: 'In the pipeline' },
} as const

/** Per resource: what an open door means, for the Detail tab. */
export const doorText: Record<ResKey, Localized> = {
  assets: {
    fr: 'Public par conception : les navigateurs des clients chargent les photos directement. Checkov le signale quand même (CKV_AWS_20) : on l’annote avec #checkov:skip=CKV_AWS_20 et la raison.',
    en: 'Public by design: customers’ browsers load the photos directly. Checkov still flags it (CKV_AWS_20): annotate it with #checkov:skip=CKV_AWS_20 and the reason.',
  },
  lb: {
    fr: 'Le port 443 doit rester ouvert à tout Internet : c’est par là que les clients arrivent. Le reste de l’infrastructure ne se joint qu’à travers lui.',
    en: 'Port 443 must stay open to the whole internet: that is how customers arrive. The rest of the infrastructure is only reached through it.',
  },
  app: {
    fr: 'Le port 22 (SSH) sert à l’équipe. Il doit être limité au réseau interne ou au VPN, jamais à 0.0.0.0/0.',
    en: 'Port 22 (SSH) is for the team. It must be limited to the internal network or the VPN, never 0.0.0.0/0.',
  },
  db: {
    fr: 'Seule l’application parle à la base. Avec publicly_accessible = true, la base reçoit une adresse publique et peut répondre depuis Internet.',
    en: 'Only the application talks to the database. With publicly_accessible = true, the database gets a public address and can answer from the internet.',
  },
  invoices: {
    fr: 'Les factures ne doivent être lues que par l’application. Depuis avril 2023, AWS bloque par défaut l’accès public des nouveaux buckets : pour en arriver là, quelqu’un a aussi levé ce blocage.',
    en: 'Invoices should only be read by the application. Since April 2023, AWS blocks public access on new buckets by default: to end up here, someone also lifted that block.',
  },
}
