import type { DetailNotes } from '../../components/ui/PlainDetail'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { twins: 0, seal: 1, challenge: 2 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Les jumeaux', en: 'The twins' },
    title: { fr: 'Deux paquets identiques', en: 'Two identical packages' },
    text: {
      fr: 'L’atelier fabrique le paquet, qui attend ensuite à l’entrepôt. Un attaquant y a déposé une copie piégée, avec le même nom et la même version.',
      en: 'The workshop makes the package, which then waits in the warehouse. An attacker has put a trapped copy there, with the same name and the same version.',
    },
    keyIdea: {
      fr: 'Le nom et la version ne prouvent pas d’où vient un paquet.',
      en: 'The name and the version do not prove where a package comes from.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Le sceau', en: 'The seal' },
    title: { fr: 'Le sceau de l’atelier', en: 'The workshop’s seal' },
    text: {
      fr: 'Comme sur une boîte de médicament, le sceau dit qui a fermé le paquet, et s’il a été ouvert depuis. Un portique le contrôle avant la prod.',
      en: 'As on a medicine box, the seal says who closed the package, and whether it was opened since. A gate checks it before production.',
    },
    keyIdea: {
      fr: 'On installe un paquet seulement s’il porte le bon sceau.',
      en: 'Only install a package that carries the right seal.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : trois livraisons', en: 'Challenge: three deliveries' },
    text: {
      fr: 'À chaque livraison, deux paquets se présentent et un seul est bon. Observez bien avant de cliquer.',
      en: 'For each delivery, two packages show up and only one is right. Look closely before you click.',
    },
    keyIdea: {
      fr: 'On vérifie que le sceau est intact, que c’est le bon, et d’où vient le paquet.',
      en: 'Check that the seal is intact, that it is the right one, and where the package comes from.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Pourquoi un faux paquet passe inaperçu', en: 'Why a fake package goes unnoticed' }, step: STEP.twins },
  { text: { fr: 'Ce que prouve le sceau d’un paquet', en: 'What the seal on a package proves' }, step: STEP.seal },
  { text: { fr: 'Comment repérer un sceau brisé, imité, ou posé au mauvais endroit', en: 'How to spot a seal that is broken, imitated, or applied in the wrong place' }, step: STEP.challenge },
]

export type SealKind = 'true' | 'none' | 'broken' | 'fake'

/** Read aloud in place of the drawing. */
export const sealNames: Record<SealKind, Localized> = {
  true: { fr: 'Sceau de l’atelier, intact', en: 'Workshop’s seal, intact' },
  none: { fr: 'Aucun sceau', en: 'No seal' },
  broken: { fr: 'Sceau fendu', en: 'Cracked seal' },
  fake: { fr: 'Sceau avec une étoile à six branches', en: 'Seal with a six-pointed star' },
}

export interface Pack {
  seal?: SealKind
  origin?: Localized
}

export interface Delivery {
  title: Localized
  ask: Localized
  wrong: Localized
  done: Localized
  packs: [Pack, Pack]
  good: number
}

/** First step: nothing on the packages tells them apart. */
export const twinPacks: [Pack, Pack] = [{}, {}]

export const firstDelivery: Delivery = {
  title: { fr: 'L’atelier pose maintenant son sceau.', en: 'The workshop now applies its seal.' },
  ask: { fr: 'Comparez avec le vrai sceau, puis cliquez le paquet à installer.', en: 'Compare with the real seal, then click the package to install.' },
  wrong: { fr: 'Ce paquet n’a pas de sceau, on ne sait pas qui l’a fait. Cliquez l’autre.', en: 'This package has no seal, nobody knows who made it. Click the other one.' },
  done: { fr: 'Le sceau est celui de l’atelier, et il est intact. Le paquet piégé reste à l’entrepôt.', en: 'The seal is the workshop’s, and it is intact. The trapped package stays in the warehouse.' },
  packs: [{ seal: 'none' }, { seal: 'true' }],
  good: 1,
}

export const deliveries: Delivery[] = [
  {
    title: { fr: 'Livraison 1 / 3', en: 'Delivery 1 / 3' },
    ask: { fr: 'Cliquez le paquet à installer.', en: 'Click the package to install.' },
    wrong: { fr: 'Son sceau est fendu : quelqu’un a ouvert le paquet en route. Cliquez l’autre.', en: 'Its seal is cracked: someone opened the package on the way. Click the other one.' },
    done: { fr: 'L’autre sceau était fendu : ce paquet avait été ouvert en route.', en: 'The other seal was cracked: that package had been opened on the way.' },
    packs: [{ seal: 'true' }, { seal: 'broken' }],
    good: 0,
  },
  {
    title: { fr: 'Livraison 2 / 3', en: 'Delivery 2 / 3' },
    ask: { fr: 'Les deux sceaux sont intacts. Cliquez le paquet à installer.', en: 'Both seals are intact. Click the package to install.' },
    wrong: { fr: 'C’est une imitation : l’étoile a six branches au lieu de cinq. Cliquez l’autre.', en: 'It is an imitation: the star has six points instead of five. Click the other one.' },
    done: { fr: 'L’autre sceau était une imitation : son étoile avait six branches.', en: 'The other seal was an imitation: its star had six points.' },
    packs: [{ seal: 'fake' }, { seal: 'true' }],
    good: 1,
  },
  {
    title: { fr: 'Livraison 3 / 3', en: 'Delivery 3 / 3' },
    ask: { fr: 'Les deux sceaux sont vrais. Lisez l’origine, puis cliquez le bon paquet.', en: 'Both seals are real. Read the origin, then click the right package.' },
    wrong: { fr: 'Il a été fait sur l’ordinateur d’un employé, où personne ne contrôle rien. Cliquez l’autre.', en: 'It was made on an employee’s computer, where nobody checks anything. Click the other one.' },
    done: { fr: 'Ce paquet vient de l’atelier. L’autre avait été fait sur l’ordinateur d’un employé, hors de tout contrôle.', en: 'This package comes from the workshop. The other one was made on an employee’s computer, without any check.' },
    packs: [
      { seal: 'true', origin: { fr: 'Origine : atelier', en: 'Origin: workshop' } },
      { seal: 'true', origin: { fr: 'Origine : employé', en: 'Origin: employee' } },
    ],
    good: 0,
  },
]

export const seal = {
  name: { fr: 'Le sceau', en: 'The seal' },
  body: {
    fr: 'Un calcul fait à partir du contenu du paquet et d’une clé que seul l’atelier possède. Si un seul caractère change, le sceau ne correspond plus. Un outil fait ce contrôle automatiquement.',
    en: 'A calculation made from the content of the package and a key only the workshop holds. If a single character changes, the seal no longer matches. A tool does this check automatically.',
  },
} as const

/** What the seal does not prove, then the origin record. */
export const sections = [
  {
    title: { fr: 'La limite du sceau : SolarWinds', en: 'The limit of the seal: SolarWinds' },
    body: {
      fr: 'En 2020, des attaquants sont entrés dans l’atelier même de SolarWinds. Les paquets piégés portaient donc le vrai sceau de l’entreprise, et moins de 18 000 clients les ont installés, selon elle. Le sceau garantit l’origine d’un paquet, mais son contenu peut quand même être piégé.',
      en: 'In 2020, attackers got into SolarWinds’ own workshop. The trapped packages therefore carried the company’s real seal, and fewer than 18,000 customers installed them, by its own count. The seal guarantees where a package comes from, but its content can still be trapped.',
    },
    link: { fr: 'Mandiant, décembre 2020', en: 'Mandiant, December 2020' },
    url: 'https://cloud.google.com/blog/topics/threat-intelligence/evasive-attacker-leverages-solarwinds-supply-chain-compromises-with-sunburst-backdoor',
  },
  {
    title: { fr: 'La fiche d’origine', en: 'The origin record' },
    body: {
      fr: 'Elle note quelle machine a fait le paquet, à partir de quel projet. Elle doit être difficile à falsifier pour qu’on puisse s’y fier, et le référentiel SLSA définit pour cela des niveaux, de 0 à 3.',
      en: 'It notes which machine made the package, from which project. It has to be hard to forge to be trusted, and the SLSA framework defines levels for this, from 0 to 3.',
    },
    link: { fr: 'SLSA, niveaux de construction', en: 'SLSA, build levels' },
    url: 'https://slsa.dev/spec/v1.0/levels',
  },
] as const

export const notes: DetailNotes = {
  hint: seal.body,
  why: {
    fr: 'Vos clients installent ce que vous livrez sans l’ouvrir, et vous faites de même avec vos fournisseurs. Le sceau et la fiche d’origine donnent de quoi vérifier.',
    en: 'Your customers install what you ship without opening it, and you do the same with your suppliers. The seal and the origin record give something to check.',
  },
  ask: [
    { fr: 'Nos paquets sont-ils scellés, et qui contrôle le sceau avant la prod ?', en: 'Are our packages sealed, and who checks the seal before production?' },
    { fr: 'Quelqu’un peut-il installer en prod un paquet fait sur son ordinateur ?', en: 'Can someone install in production a package made on their own computer?' },
    { fr: 'Où est rangée la clé qui sert à sceller ?', en: 'Where is the key used for sealing kept?' },
  ],
  tools: {
    fr: 'Sigstore (cosign) scelle les paquets et contrôle les sceaux. GitHub et GitLab savent produire la fiche d’origine pendant la construction.',
    en: 'Sigstore (cosign) seals packages and checks the seals. GitHub and GitLab can produce the origin record during the build.',
  },
  terms: {
    fr: 'sceau : signature numérique|fiche d’origine : provenance, attestation|niveaux : SLSA Build L0 à L3|atelier : serveur de construction (build)|entrepôt : registre (registry)|paquet : artefact',
    en: 'seal: digital signature|origin record: provenance, attestation|levels: SLSA Build L0 to L3|workshop: build server|warehouse: registry|package: artifact',
  },
}

export const text = {
  lineLabel: { fr: 'De l’atelier à la prod, avec deux paquets au choix', en: 'From the workshop to production, with two packages to choose from' },
  shop: { fr: 'Atelier', en: 'Workshop' },
  depot: { fr: 'Entrepôt', en: 'Warehouse' },
  prod: { fr: 'Prod', en: 'Prod' },
  model: { fr: 'Vrai sceau', en: 'Real seal' },
  packs: [
    { fr: 'Paquet A', en: 'Package A' },
    { fr: 'Paquet B', en: 'Package B' },
  ],
  version: { fr: 'Boutique 2.4', en: 'Shop 2.4' },
  fromShop: { fr: 'fait à l’atelier', en: 'from the workshop' },
  fromThief: { fr: 'de l’attaquant', en: 'from the attacker' },
  healthy: { fr: 'normal', en: 'normal' },
  trapped: { fr: 'piégé', en: 'trapped' },
  again: { fr: 'Recommencer', en: 'Try again' },
  next: { fr: 'Livraison suivante', en: 'Next delivery' },

  twins: {
    ask: {
      title: { fr: 'Un de ces deux paquets est piégé.', en: 'One of these two packages is trapped.' },
      body: { fr: 'Cliquez celui que vous installez sur le site.', en: 'Click the one you install on the site.' },
    },
    ride: {
      title: { fr: 'La rame emporte le paquet en prod.', en: 'The train takes the package to production.' },
      body: { fr: 'Personne ne le contrôle en route.', en: 'Nobody checks it on the way.' },
    },
    bad: {
      title: { fr: 'Le site est piégé.', en: 'The site is trapped.' },
      body: { fr: 'C’était le paquet de l’attaquant, et rien ne permettait de le voir.', en: 'It was the attacker’s package, and nothing gave it away.' },
    },
    good: {
      title: { fr: 'Le site marche, par chance.', en: 'The site works, by luck.' },
      body: { fr: 'Vous aviez une chance sur deux, car rien ne distinguait les paquets.', en: 'You had a one in two chance, because nothing told the packages apart.' },
    },
  },
  ride: {
    title: { fr: 'La rame part avec le paquet.', en: 'The train leaves with the package.' },
    body: { fr: 'Le portique le contrôle avant la prod.', en: 'The gate checks it before production.' },
  },
  stopped: { fr: 'Le portique arrête la rame.', en: 'The gate stops the train.' },
  passed: { fr: 'Le portique laisse passer la rame.', en: 'The gate lets the train through.' },
} as const
