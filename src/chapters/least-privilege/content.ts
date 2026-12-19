import type { DetailNotes } from '../../components/ui/PlainDetail'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { steal: 0, limit: 1, challenge: 2 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Le vol', en: 'The theft' },
    title: { fr: 'Un badge qui ouvre tout', en: 'A badge that opens everything' },
    text: {
      fr: 'Un robot travaille pour la boutique. Pour entrer, il montre un badge, comme un employé. Ce badge ouvre toute la ligne, même les endroits où le robot ne va jamais.',
      en: 'A robot works for the shop. To get in, it shows a badge, like an employee. That badge opens the whole line, even the places the robot never visits.',
    },
    keyIdea: {
      fr: 'Un voleur peut aller partout où le badge volé ouvre.',
      en: 'A thief can go everywhere the stolen badge opens.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'La limite', en: 'The limit' },
    title: { fr: 'Limiter le badge', en: 'Limiting the badge' },
    text: {
      fr: 'Un portique marque la fin du trajet autorisé. Le robot et le voleur ont le même badge, donc le portique les arrête au même endroit.',
      en: 'A gate marks the end of the allowed ride. The robot and the thief have the same badge, so the gate stops them at the same spot.',
    },
    keyIdea: {
      fr: 'Le badge doit ouvrir seulement ce dont le robot a besoin pour travailler.',
      en: 'The badge should only open what the robot needs for its work.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : les badges de trois robots', en: 'Challenge: the badges of three robots' },
    text: {
      fr: 'Posez un portique pour chaque robot, selon son travail. À la fin, le voleur essaie les trois badges.',
      en: 'Place a gate for each robot, according to its work. At the end, the thief tries the three badges.',
    },
    keyIdea: {
      fr: 'On choisit la limite d’un badge en partant du travail à faire.',
      en: 'The limit of a badge is chosen from the work to be done.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Ce qu’un voleur peut faire avec un badge qui ouvre tout', en: 'What a thief can do with a badge that opens everything' }, step: STEP.steal },
  { text: { fr: 'Où placer la limite sans bloquer le travail', en: 'Where to set the limit without blocking the work' }, step: STEP.limit },
  { text: { fr: 'Comment donner le bon badge à chaque robot', en: 'How to give each robot the right badge' }, step: STEP.challenge },
]

/** The places a badge can open, in line order. "|" marks the line break on phones. */
export const places: { key: string; name: Localized; loot: Localized }[] = [
  { key: 'code', name: { fr: 'Code du|site', en: 'Site|code' }, loot: { fr: 'copié', en: 'copied' } },
  { key: 'warehouse', name: { fr: 'Entrepôt', en: 'Warehouse' }, loot: { fr: 'faux paquet', en: 'fake package' } },
  { key: 'site', name: { fr: 'Site en|ligne', en: 'Live|site' }, loot: { fr: 'piégé', en: 'trapped' } },
  { key: 'customers', name: { fr: 'Fichier|clients', en: 'Customer|file' }, loot: { fr: 'volé', en: 'stolen' } },
]

export interface Robot {
  key: string
  name: Localized
  job: Localized
  /** Index of the place where it works, -1 if it has no work left. */
  place: number
  after: Localized
  /** What went wrong when the gate stands too far. */
  late: Localized
  /** Said when the thief tries this badge. */
  trial: Localized
}

export const robots: Robot[] = [
  {
    key: 'installer',
    name: { fr: 'L’installateur', en: 'The installer' },
    job: { fr: 'Il met la nouvelle version sur le site en ligne.', en: 'It puts the new version on the live site.' },
    place: 2,
    after: { fr: 'Le site est à jour, son travail est fait.', en: 'The site is up to date, its work is done.' },
    late: { fr: 'Le badge de l’installateur ouvrait aussi le fichier clients.', en: 'The installer’s badge also opened the customer file.' },
    trial: { fr: 'Le voleur essaie le badge de l’installateur.', en: 'The thief tries the installer’s badge.' },
  },
  {
    key: 'packer',
    name: { fr: 'Le magasinier', en: 'The storekeeper' },
    job: { fr: 'Il range les paquets dans l’entrepôt.', en: 'It stores the packages in the warehouse.' },
    place: 1,
    after: { fr: 'Les paquets sont rangés, son travail est fait.', en: 'The packages are stored, its work is done.' },
    late: { fr: 'Le badge du magasinier allait plus loin que l’entrepôt.', en: 'The storekeeper’s badge went further than the warehouse.' },
    trial: { fr: 'Le voleur essaie le badge du magasinier.', en: 'The thief tries the storekeeper’s badge.' },
  },
  {
    key: 'retired',
    name: { fr: 'L’ancien robot', en: 'The old robot' },
    job: { fr: 'Il ne travaille plus depuis un an, mais son badge marche encore.', en: 'It stopped working a year ago, but its badge still works.' },
    place: -1,
    after: { fr: 'Il n’a plus rien à faire, il reste au dépôt.', en: 'It has nothing left to do, it stays at the depot.' },
    late: { fr: 'L’ancien robot ne travaille plus, son badge ne devrait rien ouvrir.', en: 'The old robot no longer works, its badge should open nothing.' },
    trial: { fr: 'Le voleur essaie le badge de l’ancien robot.', en: 'The thief tries the old robot’s badge.' },
  },
]

export const badge = {
  name: { fr: 'Le badge', en: 'The badge' },
  body: {
    fr: 'Une longue suite de caractères que le robot présente pour entrer. Une personne qui la copie peut entrer à sa place, depuis n’importe où.',
    en: 'A long string of characters the robot shows to get in. Anyone who copies it can enter in its place, from anywhere.',
  },
} as const

export const truth = {
  title: { fr: 'Dans la réalité', en: 'In real life' },
  body: {
    fr: 'En réalité, les droits sont accordés un par un, dans une liste. Le principe reste le même, on garde seulement ceux dont le robot se sert.',
    en: 'In reality, rights are granted one by one, in a list. The principle is the same, keep only the ones the robot uses.',
  },
} as const

export const expiry = {
  title: { fr: 'Un badge doit aussi se périmer', en: 'A badge should also expire' },
  body: {
    fr: 'En avril 2022, des badges volés chez deux prestataires, Heroku et Travis CI, ont servi à copier les projets privés de dizaines d’organisations. Un badge créé pour un seul passage du pipeline ne sert plus à rien une heure plus tard, alors qu’un badge sans date de fin peut encore servir des années après le vol.',
    en: 'In April 2022, badges stolen from two service providers, Heroku and Travis CI, were used to copy the private projects of dozens of organizations. A badge made for a single pipeline run is useless an hour later, while a badge with no end date can still be used years after the theft.',
  },
  link: { fr: 'GitHub, 15 avril 2022', en: 'GitHub, 15 April 2022' },
  url: 'https://github.blog/news-insights/company-news/security-alert-stolen-oauth-user-tokens/',
} as const

export const notes: DetailNotes = {
  hint: badge.body,
  why: {
    fr: 'Aucune défense n’arrête toutes les attaques, mais un badge limité réduit les dégâts. Un voleur pourra par exemple lire du code sans pouvoir ouvrir le fichier clients.',
    en: 'No defense stops every attack, but a limited badge reduces the damage. A thief may for example read some code without being able to open the customer file.',
  },
  ask: [
    { fr: 'Que peut faire notre pipeline s’il est piégé demain ?', en: 'What can our pipeline do if it gets trapped tomorrow?' },
    { fr: 'Nos robots partagent-ils le même badge ?', en: 'Do our robots share the same badge?' },
    { fr: 'Quel est le plus vieux badge encore valable ?', en: 'What is the oldest badge still valid?' },
  ],
  tools: {
    fr: 'GitHub et GitLab permettent de régler les droits station par station. Depuis février 2023, les nouveaux projets GitHub démarrent en général avec un badge en lecture seule.',
    en: 'GitHub and GitLab let you set rights station by station. Since February 2023, new GitHub projects generally start with a read-only badge.',
  },
  terms: {
    fr: 'badge limité : moindre privilège (least privilege)|badge du robot : token, GITHUB_TOKEN, compte de service|limite : permission, scope|badge d’un seul passage : identité OIDC, jeton éphémère',
    en: 'limited badge: least privilege|robot’s badge: token, GITHUB_TOKEN, service account|limit: permission, scope|single-run badge: OIDC identity, short-lived token',
  },
}

export const text = {
  lineLabel: { fr: 'Les endroits que le badge peut ouvrir', en: 'The places the badge can open' },
  gateBefore: { fr: 'Poser le portique avant :', en: 'Place the gate before:' },
  robot: { fr: 'Robot', en: 'Robot' },
  thief: { fr: 'Voleur', en: 'Thief' },
  work: { fr: 'son travail', en: 'its work' },
  workDone: { fr: 'travail fait', en: 'work done' },

  stealTitle: { fr: 'Ce robot va seulement chercher le code.', en: 'This robot only fetches the code.' },
  stealAsk: { fr: 'Son badge ouvre pourtant toute la ligne. Regardez ce qui se passe si quelqu’un le vole.', en: 'Its badge still opens the whole line. Watch what happens if someone steals it.' },
  steal: { fr: 'Voler le badge', en: 'Steal the badge' },
  thiefTitle: { fr: 'Le voleur entre avec le badge du robot.', en: 'The thief gets in with the robot’s badge.' },
  thiefRides: { fr: 'Regardez jusqu’où il va.', en: 'Watch how far they go.' },
  stolenTitle: { fr: 'Rien ne l’a arrêté.', en: 'Nothing stopped them.' },
  stolen: { fr: 'Il est allé jusqu’au fichier clients, où le robot ne va jamais.', en: 'They went all the way to the customer file, where the robot never goes.' },

  limit: {
    ask: {
      title: { fr: 'Le robot a seulement besoin du code du site.', en: 'The robot only needs the site code.' },
      body: { fr: 'Où son badge doit-il s’arrêter ? Cliquez un des portiques en pointillé.', en: 'Where should its badge stop? Click one of the dashed gates.' },
    },
    robot: {
      title: { fr: 'Le portique est posé.', en: 'The gate is in place.' },
      body: { fr: 'Le robot part travailler.', en: 'The robot goes to work.' },
    },
    thief: {
      title: { fr: 'Le robot a pu travailler.', en: 'The robot could do its work.' },
      body: { fr: 'Le voleur essaie le même badge.', en: 'The thief tries the same badge.' },
    },
    early: {
      title: { fr: 'Trop tôt : le robot est bloqué.', en: 'Too early: the robot is stuck.' },
      body: { fr: 'Il ne peut plus aller chercher le code. Choisissez un autre portique.', en: 'It can no longer fetch the code. Choose another gate.' },
    },
    late: {
      title: { fr: 'Trop loin : le voleur en profite.', en: 'Too far: the thief takes advantage.' },
      body: { fr: 'Il est allé plus loin que le travail du robot. Choisissez un autre portique.', en: 'They went further than the robot’s work. Choose another gate.' },
    },
    done: {
      title: { fr: 'C’est la bonne limite.', en: 'That is the right limit.' },
      body: { fr: 'Le robot travaille. Le voleur voit le code, mais ne touche ni au site, ni aux clients.', en: 'The robot works. The thief sees the code, but cannot touch the site or the customers.' },
    },
  },

  placeGate: { fr: 'Où son badge doit-il s’arrêter ?', en: 'Where should its badge stop?' },
  tryAgain: { fr: 'Choisissez un autre portique.', en: 'Choose another gate.' },
  next: { fr: 'Robot suivant', en: 'Next robot' },
  launch: { fr: 'Faire passer le voleur', en: 'Let the thief try' },
  nightDone: {
    title: { fr: 'Les trois badges sont bien réglés.', en: 'All three badges are set right.' },
    body: { fr: 'Les robots travaillent, et le voleur n’a jamais pu aller plus loin qu’eux.', en: 'The robots work, and the thief never got further than they do.' },
  },
} as const
