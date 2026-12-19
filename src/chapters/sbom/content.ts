import type { DetailNotes } from '../../components/ui/PlainDetail'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { search: 0, read: 1, challenge: 2 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Sans étiquette', en: 'No label' },
    title: { fr: 'Des paquets sans étiquette', en: 'Packages without a label' },
    text: {
      fr: 'Une application est faite d’ingrédients, comme un plat. Ici, aucune des quatre applications de la boutique n’a d’étiquette. Quand un ingrédient devient dangereux, il faut toutes les ouvrir. Les durées sont un exemple.',
      en: 'An application is made of ingredients, like a dish. Here, none of the shop’s four applications has a label. When an ingredient becomes dangerous, all of them must be opened. The durations are an example.',
    },
    keyIdea: {
      fr: 'Sans étiquette, l’équipe passe du temps à chercher et l’attaquant peut arriver avant elle.',
      en: 'Without a label, the team spends time searching and the attacker can get there first.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Avec étiquette', en: 'With a label' },
    title: { fr: 'Lire au lieu d’ouvrir', en: 'Reading instead of opening' },
    text: {
      fr: 'La même alerte arrive, mais chaque application porte maintenant la liste de ses ingrédients. Le pipeline l’écrit tout seul à chaque nouvelle version.',
      en: 'The same alert comes in, but each application now carries the list of its ingredients. The pipeline writes it by itself for each new version.',
    },
    keyIdea: {
      fr: 'Les étiquettes indiquent tout de suite quelles applications réparer.',
      en: 'The labels show right away which applications to repair.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : trois alertes', en: 'Challenge: three alerts' },
    text: {
      fr: 'Trois alertes arrivent l’une après l’autre. Lisez bien les étiquettes, car chaque alerte contient un piège.',
      en: 'Three alerts come in one after the other. Read the labels carefully, because each alert has a catch.',
    },
    keyIdea: {
      fr: 'Une étiquette utile dit le nom et la version de chaque ingrédient.',
      en: 'A useful label gives the name and the version of each ingredient.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Pourquoi une alerte prend des jours sans liste d’ingrédients', en: 'Why an alert takes days without an ingredient list' }, step: STEP.search },
  { text: { fr: 'Comment trouver les applications touchées avec la liste', en: 'How to find the affected applications with the list' }, step: STEP.read },
  { text: { fr: 'Que faire d’une ancienne version ou d’un paquet sans étiquette', en: 'What to do with an old version or a package without a label' }, step: STEP.challenge },
]

export const apps: { key: string; name: Localized }[] = [
  { key: 'shop', name: { fr: 'Boutique', en: 'Shop' } },
  { key: 'payment', name: { fr: 'Paiement', en: 'Payment' } },
  { key: 'delivery', name: { fr: 'Livraison', en: 'Delivery' } },
  { key: 'blog', name: { fr: 'Blog', en: 'Blog' } },
]

export interface Label {
  items: Localized[]
  /** Index of the dangerous ingredient, if there is one. */
  bad?: number
  /** The package came without its label. */
  isMissing?: boolean
}

export interface Alert {
  title: Localized
  ask: Localized
  done: Localized
  /** One label per application, in the order of `apps`. */
  labels: Label[]
  /** The applications the team must visit, in line order. */
  need: number[]
}

const item = (fr: string, en: string): Localized => ({ fr, en })

export const firstAlert: Alert = {
  title: { fr: 'Alerte : « Journal » est dangereux.', en: 'Alert: "Log" is dangerous.' },
  ask: { fr: 'Cliquez les applications qui en contiennent.', en: 'Click the applications that contain it.' },
  done: {
    fr: 'L’équipe est allée droit aux deux bons endroits. L’attaquant ne peut pas entrer.',
    en: 'The team went straight to the two right places. The attacker cannot get in.',
  },
  labels: [
    { items: [item('Panier', 'Cart'), item('Journal', 'Log'), item('Photos', 'Photos')], bad: 1 },
    { items: [item('Monnaie', 'Currency'), item('Facture', 'Invoice'), item('Courriel', 'Email')] },
    { items: [item('Adresse', 'Address'), item('Courriel', 'Email'), item('Journal', 'Log')], bad: 2 },
    { items: [item('Photos', 'Photos'), item('Texte', 'Text'), item('Recherche', 'Search')] },
  ],
  need: [0, 2],
}

export const alerts: Alert[] = [
  {
    title: { fr: 'Alerte 1 / 3 : « Courriel » est dangereux.', en: 'Alert 1 / 3: "Email" is dangerous.' },
    ask: { fr: 'Cliquez les applications à réparer.', en: 'Click the applications to repair.' },
    done: { fr: 'Les deux applications sont réparées à temps.', en: 'Both applications are repaired in time.' },
    labels: [
      { items: [item('Panier', 'Cart'), item('Journal', 'Log'), item('Photos', 'Photos')] },
      { items: [item('Monnaie', 'Currency'), item('Facture', 'Invoice'), item('Courriel', 'Email')], bad: 2 },
      { items: [item('Adresse', 'Address'), item('Courriel', 'Email'), item('Journal', 'Log')], bad: 1 },
      { items: [item('Photos', 'Photos'), item('Texte', 'Text'), item('Recherche', 'Search')] },
    ],
    need: [1, 2],
  },
  {
    title: { fr: 'Alerte 2 / 3 : « Photos 1 » est dangereux.', en: 'Alert 2 / 3: "Photos 1" is dangerous.' },
    ask: { fr: 'La version 2 est déjà corrigée. Cliquez les applications à réparer.', en: 'Version 2 is already fixed. Click the applications to repair.' },
    done: {
      fr: 'Boutique avait déjà la version corrigée. Sans le numéro, l’équipe se serait déplacée pour rien.',
      en: 'Shop already had the fixed version. Without the number, the team would have gone for nothing.',
    },
    labels: [
      { items: [item('Panier 3', 'Cart 3'), item('Journal 2', 'Log 2'), item('Photos 2', 'Photos 2')] },
      { items: [item('Monnaie 1', 'Currency 1'), item('Facture 4', 'Invoice 4'), item('Courriel 2', 'Email 2')] },
      { items: [item('Adresse 1', 'Address 1'), item('Photos 1', 'Photos 1'), item('Journal 2', 'Log 2')], bad: 1 },
      { items: [item('Photos 1', 'Photos 1'), item('Texte 5', 'Text 5'), item('Recherche 2', 'Search 2')], bad: 0 },
    ],
    need: [2, 3],
  },
  {
    title: { fr: 'Alerte 3 / 3 : « Facture » est dangereux.', en: 'Alert 3 / 3: "Invoice" is dangerous.' },
    ask: { fr: 'Cliquez les applications où l’équipe doit aller voir.', en: 'Click the applications the team must go and check.' },
    done: {
      fr: 'Livraison vient d’un fournisseur, sans étiquette. L’équipe l’a ouverte, et « Facture » était dedans. Demandez toujours la liste.',
      en: 'Delivery comes from a supplier, without a label. The team opened it, and "Invoice" was inside. Always ask for the list.',
    },
    labels: [
      { items: [item('Panier 3', 'Cart 3'), item('Journal 2', 'Log 2'), item('Photos 2', 'Photos 2')] },
      { items: [item('Monnaie 1', 'Currency 1'), item('Facture 4', 'Invoice 4'), item('Courriel 2', 'Email 2')], bad: 1 },
      { items: [item('Adresse 1', 'Address 1'), item('Facture 4', 'Invoice 4'), item('Journal 2', 'Log 2')], bad: 1, isMissing: true },
      { items: [item('Photos 2', 'Photos 2'), item('Texte 5', 'Text 5'), item('Recherche 2', 'Search 2')] },
    ],
    need: [1, 2],
  },
]

export const label = {
  name: { fr: 'L’étiquette', en: 'The label' },
  body: {
    fr: 'La liste de tous les composants d’une application, avec leur version. Les noms du jeu sont inventés. Une vraie liste compte souvent des centaines de lignes, c’est donc un outil qui la lit.',
    en: 'The list of all the components of an application, with their version. The names in the game are made up. A real list often has hundreds of lines, so a tool reads it.',
  },
} as const

export const real = {
  title: { fr: 'Dans la réalité', en: 'In real life' },
  body: {
    fr: 'En décembre 2021, la faille Log4Shell a touché un composant présent dans des applications du monde entier. Un seul ministère américain a passé 33 000 heures à y répondre.',
    en: 'In December 2021, the Log4Shell flaw hit a component found in applications all over the world. A single US federal department spent 33,000 hours responding to it.',
  },
  link: { fr: 'Rapport du CSRB, juillet 2022 (PDF)', en: 'CSRB report, July 2022 (PDF)' },
  url: 'https://www.cisa.gov/sites/default/files/publications/CSRB-Report-on-Log4-July-11-2022_508.pdf',
} as const

export const law = {
  title: { fr: 'Ce que dit la loi', en: 'What the law says' },
  body: {
    fr: 'Dans l’Union européenne, le règlement sur la cyberrésilience obligera les fabricants de logiciels à établir cette liste à partir du 11 décembre 2027, au moins pour les composants qu’ils ont choisis. Il ne les oblige pas à la remettre à leurs clients : demandez-la dans le contrat.',
    en: 'In the European Union, the Cyber Resilience Act will require software makers to write this list from 11 December 2027, at least for the components they chose. It does not require them to hand it to customers: ask for it in the contract.',
  },
  link: { fr: 'Règlement (UE) 2024/2847', en: 'Regulation (EU) 2024/2847' },
  url: 'https://eur-lex.europa.eu/eli/reg/2024/2847/oj',
} as const

export const notes: DetailNotes = {
  hint: label.body,
  why: {
    fr: 'Le jour d’une alerte, vos clients et votre direction posent la même question : « sommes-nous concernés ? » La liste permet de répondre en quelques minutes, et de le prouver.',
    en: 'On the day of an alert, your customers and your management ask the same question: "are we affected?" The list gives an answer in minutes, with proof.',
  },
  ask: [
    { fr: 'Combien de temps nous a pris la dernière alerte, de l’annonce à la réponse ?', en: 'How long did the last alert take us, from the announcement to the answer?' },
    { fr: 'La liste est-elle refaite à chaque version, par le pipeline ?', en: 'Is the list redone for every release, by the pipeline?' },
    { fr: 'Nos contrats demandent-ils leur liste aux fournisseurs ?', en: 'Do our contracts ask suppliers for their list?' },
  ],
  tools: {
    fr: 'Syft et Trivy écrivent la liste pendant la construction. Dependency-Track garde les listes de toutes les applications et prévient à chaque nouvelle alerte.',
    en: 'Syft and Trivy write the list during the build. Dependency-Track keeps the lists of every application and warns at each new alert.',
  },
  terms: {
    fr: 'liste d’ingrédients : SBOM (software bill of materials), nomenclature logicielle|formats courants : CycloneDX, SPDX|alerte : avis de vulnérabilité, CVE|composant venu avec un autre : dépendance transitive',
    en: 'ingredient list: SBOM (software bill of materials)|common formats: CycloneDX, SPDX|alert: vulnerability advisory, CVE|component brought by another: transitive dependency',
  },
}

export const text = {
  lineLabel: { fr: 'Les quatre applications et leurs ingrédients', en: 'The four applications and their ingredients' },
  team: { fr: 'Équipe', en: 'Team' },
  thief: { fr: 'Attaquant', en: 'Attacker' },
  noLabel: { fr: 'Pas d’étiquette', en: 'No label' },
  noLabelLines: { fr: 'pas|d’étiquette', en: 'no|label' },
  picked: { fr: 'à visiter', en: 'to visit' },
  status: {
    fixed: { fr: 'réparé', en: 'repaired' },
    hit: { fr: 'attaqué', en: 'attacked' },
    nothing: { fr: 'rien trouvé', en: 'nothing' },
  },

  searchTitle: { fr: 'Alerte : « Journal » est dangereux.', en: 'Alert: "Log" is dangerous.' },
  searchAsk: { fr: 'Quelles applications contiennent cet ingrédient ? Sans étiquette, il faut toutes les ouvrir.', en: 'Which applications contain this ingredient? Without a label, all of them must be opened.' },
  search: { fr: 'Lancer la recherche', en: 'Start the search' },
  day: { fr: 'Jour', en: 'Day' },
  /** By number of packages already opened. */
  searching: [
    { fr: 'L’équipe ouvre Boutique et cherche.', en: 'The team opens Shop and searches.' },
    { fr: 'Boutique en contenait, c’est réparé. Au tour de Paiement.', en: 'Shop contained it, now repaired. Payment is next.' },
    { fr: 'Rien dans Paiement. Il reste deux paquets à ouvrir.', en: 'Nothing in Payment. Two packages left to open.' },
  ],
  race: { fr: 'Pendant ce temps, l’attaquant arrive.', en: 'Meanwhile, the attacker arrives.' },
  lateTitle: { fr: 'L’attaquant est entré dans Livraison.', en: 'The attacker got into Delivery.' },
  late: { fr: 'Elle contenait « Journal », mais l’équipe ne l’avait pas encore ouverte.', en: 'It contained "Log", but the team had not opened it yet.' },

  send: { fr: 'Envoyer l’équipe', en: 'Send the team' },
  next: { fr: 'Alerte suivante', en: 'Next alert' },
  teamTitle: { fr: 'L’équipe part réparer.', en: 'The team goes to repair.' },
  teamBody: { fr: 'Elle ne s’arrête qu’aux applications choisies.', en: 'It only stops at the chosen applications.' },
  thiefTitle: { fr: 'L’attaquant arrive.', en: 'The attacker arrives.' },
  thiefBody: { fr: 'Il cherche une application oubliée.', en: 'They look for a forgotten application.' },
  missed: { fr: 'L’attaquant est entré dans', en: 'The attacker got into' },
  missedBody: { fr: 'L’ingrédient dangereux était sur son étiquette. Ajoutez cette application.', en: 'The dangerous ingredient was on its label. Add this application.' },
  missedNoLabel: { fr: 'Sans étiquette, on ne peut pas savoir : il faut aller voir. Ajoutez cette application.', en: 'Without a label, there is no way to know: go and check. Add this application.' },
  extra: { fr: 'Déplacement inutile à', en: 'Useless trip to' },
  extraBody: { fr: 'Son étiquette ne porte pas l’ingrédient dangereux. Retirez cette application.', en: 'Its label does not show the dangerous ingredient. Remove this application.' },
  doneTitle: { fr: 'L’attaquant repart sans rien.', en: 'The attacker leaves with nothing.' },
} as const
