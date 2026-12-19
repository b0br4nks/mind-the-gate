import type { LineNumber } from '../../components/metro/plan'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { map: 0, attacks: 1, words: 2 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Le plan', en: 'The map' },
    title: { fr: 'Le plan du réseau', en: 'The network map' },
    text: {
      fr: 'Quatre lignes qui se croisent aux correspondances. Cliquez une station pour revoir son chapitre.',
      en: 'Four lines that meet at the interchanges. Click a station to see its chapter again.',
    },
    kind: 'recap',
  },
  {
    short: { fr: 'Les défenses', en: 'Defenses' },
    title: { fr: 'Les attaques et leurs défenses', en: 'Attacks and their defenses' },
    text: {
      fr: 'Pour chacun des quatre pièges, vous trouverez ce qui l’arrête et ce qui limite les dégâts s’il passe.',
      en: 'For each of the four traps, you will find what stops it and what limits the damage if it gets through.',
    },
    kind: 'recap',
  },
  {
    short: { fr: 'Lexique', en: 'Glossary' },
    title: { fr: 'Le lexique de réunion', en: 'The meeting glossary' },
    text: {
      fr: 'Douze mots que les équipes emploient souvent, traduits en une phrase.',
      en: 'Twelve words teams often use, translated into one sentence.',
    },
    kind: 'recap',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Raconter le trajet d’une version, de l’idée aux clients', en: 'Tell the journey of a version, from the idea to the customers' }, step: STEP.map },
  { text: { fr: 'Montrer où les attaques entrent et où se trouvent les contrôles', en: 'Show where attacks come in and where the checks are' }, step: STEP.map },
  { text: { fr: 'Associer une défense à chaque attaque', en: 'Match a defense to each attack' }, step: STEP.attacks },
  { text: { fr: 'Suivre une réunion technique et poser cinq questions utiles', en: 'Follow a technical meeting and ask five useful questions' }, step: STEP.words },
]

/** The points of the map: their name, and the chapter they open. */
export const points: Record<string, { name: Localized; chapterId: string }> = {
  idea: { name: { fr: 'Idée', en: 'Idea' }, chapterId: '1-1' },
  build: { name: { fr: 'Fabrication', en: 'Build' }, chapterId: '1-4' },
  tests: { name: { fr: 'Tests', en: 'Tests' }, chapterId: '1-5' },
  package: { name: { fr: 'Paquet', en: 'Package' }, chapterId: '1-6' },
  prod: { name: { fr: 'Prod', en: 'Prod' }, chapterId: '1-2' },
  secrets: { name: { fr: 'mots de passe', en: 'passwords' }, chapterId: '2-3' },
  code: { name: { fr: 'code', en: 'code' }, chapterId: '2-4' },
  components: { name: { fr: 'composants', en: 'components' }, chapterId: '2-5' },
  cloud: { name: { fr: 'cloud', en: 'cloud' }, chapterId: '2-7' },
  container: { name: { fr: 'conteneur', en: 'container' }, chapterId: '2-6' },
  'attack-test': { name: { fr: 'test d’attaque', en: 'attack test' }, chapterId: '2-8' },
  recipe: { name: { fr: 'recette réécrite', en: 'rewritten recipe' }, chapterId: '3-4' },
  lookalike: { name: { fr: 'nom piégé', en: 'lookalike' }, chapterId: '3-1' },
  twin: { name: { fr: 'faux jumeau', en: 'false twin' }, chapterId: '3-2' },
  tool: { name: { fr: 'outil piégé', en: 'trapped tool' }, chapterId: '3-3' },
  list: { name: { fr: 'ingrédients', en: 'ingredients' }, chapterId: '4-2' },
  badge: { name: { fr: 'badge', en: 'badge' }, chapterId: '4-1' },
  seal: { name: { fr: 'sceau', en: 'seal' }, chapterId: '4-3' },
  gate: { name: { fr: 'portique', en: 'gate' }, chapterId: '4-4' },
}

export const lines: { line: LineNumber; name: Localized; body: Localized }[] = [
  {
    line: 1,
    name: { fr: 'Le trajet', en: 'The journey' },
    body: { fr: 'Le chemin d’une nouvelle version, de l’idée jusqu’aux clients.', en: 'The route of a new version, from the idea to the customers.' },
  },
  {
    line: 2,
    name: { fr: 'Les contrôles', en: 'The checks' },
    body: { fr: 'Six vérifications automatiques, chacune pour un type de problème.', en: 'Six automatic checks, each for one kind of problem.' },
  },
  {
    line: 3,
    name: { fr: 'Les attaques', en: 'The attacks' },
    body: { fr: 'Quatre façons de piéger la chaîne de fabrication.', en: 'Four ways to trap the production chain.' },
  },
  {
    line: 4,
    name: { fr: 'Les défenses', en: 'The defenses' },
    body: { fr: 'Quatre protections qui arrêtent un piège ou limitent ses dégâts.', en: 'Four protections that stop a trap or limit its damage.' },
  },
]

/** Interchanges worth a look, for the Detail tab of the map. */
export const meetings: { name: Localized; body: Localized }[] = [
  {
    name: points.build.name,
    body: {
      fr: 'Les faux composants entrent ici. Le contrôle des composants les cherche, et la liste des ingrédients dit où ils sont passés.',
      en: 'Fake components come in here. The component check looks for them, and the ingredient list says where they went.',
    },
  },
  {
    name: points.tests.name,
    body: {
      fr: 'Un outil piégé y travaille tout près des clés du pipeline. Le badge limite ce que ces clés ouvrent.',
      en: 'A trapped tool works here, close to the pipeline’s keys. The badge limits what those keys open.',
    },
  },
  {
    name: points.prod.name,
    body: {
      fr: 'Au dernier arrêt avant les clients, le test d’attaque cherche les failles qui restent et le portique arrête les versions dangereuses.',
      en: 'At the last stop before the customers, the attack test looks for remaining flaws and the gate stops dangerous versions.',
    },
  },
]

interface Fiche {
  name: Localized
  body: Localized
}

export interface AttackRow {
  attack: Fiche
  defense: Fiche
  fallback: Fiche
}

const ingredients: Localized = { fr: 'Liste des ingrédients', en: 'Ingredient list' }
const badge: Localized = { fr: 'Badge limité', en: 'Limited badge' }

export const attackRows: AttackRow[] = [
  {
    attack: { name: { fr: 'Nom piégé', en: 'Lookalike name' }, body: { fr: 'Une faute de frappe fait entrer un faux composant.', en: 'A typo lets a fake component in.' } },
    defense: { name: { fr: 'Liste approuvée', en: 'Approved list' }, body: { fr: 'On installe seulement ce qui a déjà été vérifié.', en: 'Only install what has already been checked.' } },
    fallback: { name: ingredients, body: { fr: 'Elle dit quelles applications sont touchées.', en: 'It says which applications are affected.' } },
  },
  {
    attack: { name: { fr: 'Faux jumeau', en: 'False twin' }, body: { fr: 'Un inconnu publie un composant du même nom que le vôtre.', en: 'A stranger publishes a component with the same name as yours.' } },
    defense: { name: { fr: 'Un seul entrepôt', en: 'A single warehouse' }, body: { fr: 'Les noms internes se demandent à l’entrepôt interne.', en: 'Internal names are only asked for at the internal warehouse.' } },
    fallback: { name: ingredients, body: { fr: 'On retrouve le faux, puis on le retire partout.', en: 'You find the fake one, then remove it everywhere.' } },
  },
  {
    attack: { name: { fr: 'Outil piégé', en: 'Trapped tool' }, body: { fr: 'Un outil de confiance est modifié et vole les clés.', en: 'A trusted tool is altered and steals the keys.' } },
    defense: { name: { fr: 'Empreinte', en: 'Fingerprint' }, body: { fr: 'Le pipeline accepte uniquement la version vérifiée.', en: 'The pipeline only accepts the checked version.' } },
    fallback: { name: badge, body: { fr: 'Les clés volées donnent accès à très peu de choses.', en: 'The stolen keys give access to very little.' } },
  },
  {
    attack: { name: { fr: 'Recette réécrite', en: 'Rewritten recipe' }, body: { fr: 'Un inconnu propose de changer la recette du pipeline.', en: 'A stranger proposes a change to the pipeline’s recipe.' } },
    defense: { name: { fr: 'Accord avant de lancer', en: 'Approval before running' }, body: { fr: 'Une personne lit la proposition avant le départ.', en: 'A person reads the proposal before the start.' } },
    fallback: { name: badge, body: { fr: 'Le pipeline tourne sans clé importante à portée.', en: 'The pipeline runs with no important key within reach.' } },
  },
]

/** The four incidents told in line 3, with the same sources. */
export const cases: { name: Localized; body: Localized; link: Localized; url: string }[] = [
  {
    name: { fr: 'Nom piégé, 2017', en: 'Lookalike name, 2017' },
    body: { fr: 'crossenv imitait cross-env et envoyait les réglages des machines à l’extérieur.', en: 'crossenv imitated cross-env and sent the machines’ settings outside.' },
    link: { fr: 'npm, août 2017', en: 'npm, August 2017' },
    url: 'https://blog.npmjs.org/post/163723642530/crossenv-malware-on-the-npm-registry',
  },
  {
    name: { fr: 'Faux jumeau, 2021', en: 'False twin, 2021' },
    body: { fr: 'Un chercheur a fait installer ses copies inoffensives par 35 entreprises, dont Apple et Microsoft.', en: 'A researcher got his harmless copies installed by 35 companies, including Apple and Microsoft.' },
    link: { fr: 'The Register, 10 février 2021', en: 'The Register, 10 February 2021' },
    url: 'https://www.theregister.com/2021/02/10/library_dependencies_attack/',
  },
  {
    name: { fr: 'Outil piégé, 2025', en: 'Trapped tool, 2025' },
    body: { fr: 'tj-actions/changed-files, utilisé par plus de 23 000 projets, a écrit leurs clés dans les journaux.', en: 'tj-actions/changed-files, used by more than 23,000 projects, wrote their keys in the logs.' },
    link: { fr: 'GitHub, alerte CVE-2025-30066', en: 'GitHub, advisory CVE-2025-30066' },
    url: 'https://github.com/advisories/GHSA-mrrh-fwg8-r2c3',
  },
  {
    name: { fr: 'Recette détournée, 2024', en: 'Hijacked recipe, 2024' },
    body: { fr: 'Un inconnu a piégé Ultralytics, un outil d’intelligence artificielle, sans qu’aucune de ses propositions soit acceptée.', en: 'A stranger trapped Ultralytics, an artificial intelligence tool, without any of their proposals being accepted.' },
    link: { fr: 'Wiz, décembre 2024', en: 'Wiz, December 2024' },
    url: 'https://www.wiz.io/blog/ultralytics-ai-library-hacked-via-github-for-cryptomining',
  },
]

/** Meeting words, in the color of the line that teaches them. */
export const words: { line: LineNumber; word: Localized; body: Localized }[] = [
  { line: 1, word: { fr: 'Pipeline', en: 'Pipeline' }, body: { fr: 'La chaîne automatique qui mène une nouveauté jusqu’aux clients.', en: 'The automatic chain that takes a new version to the customers.' } },
  { line: 1, word: { fr: 'CI/CD', en: 'CI/CD' }, body: { fr: 'Vérifier chaque nouveauté, puis la livrer, automatiquement.', en: 'Checking every change, then delivering it, automatically.' } },
  { line: 1, word: { fr: 'Artefact', en: 'Artifact' }, body: { fr: 'Le paquet prêt à être mis en ligne.', en: 'The package that is ready to go live.' } },
  { line: 1, word: { fr: 'Rollback', en: 'Rollback' }, body: { fr: 'Remettre en ligne la version précédente.', en: 'Putting the previous version back online.' } },
  { line: 2, word: { fr: 'Secret', en: 'Secret' }, body: { fr: 'Un mot de passe ou une clé dont se sert une machine.', en: 'A password or a key used by a machine.' } },
  { line: 2, word: { fr: 'SAST', en: 'SAST' }, body: { fr: 'Relire le programme pour y trouver des failles.', en: 'Reading the program to find flaws in it.' } },
  { line: 2, word: { fr: 'SCA', en: 'SCA' }, body: { fr: 'Chercher les failles connues des composants empruntés.', en: 'Looking for known flaws in borrowed components.' } },
  { line: 2, word: { fr: 'DAST', en: 'DAST' }, body: { fr: 'Attaquer une copie du site en marche, pour voir ce qui cède.', en: 'Attacking a running copy of the site, to see what gives way.' } },
  { line: 2, word: { fr: 'IaC', en: 'IaC' }, body: { fr: 'Décrire ses serveurs dans un plan écrit, que l’on peut relire.', en: 'Describing servers in a written plan that can be reviewed.' } },
  { line: 3, word: { fr: 'Supply chain', en: 'Supply chain' }, body: { fr: 'Tout ce qui entre dans un logiciel : composants, outils, fournisseurs.', en: 'Everything that goes into software: components, tools, suppliers.' } },
  { line: 4, word: { fr: 'Moindre privilège', en: 'Least privilege' }, body: { fr: 'Donner à chacun seulement les accès dont il a besoin.', en: 'Giving everyone only the access they need.' } },
  { line: 4, word: { fr: 'SBOM', en: 'SBOM' }, body: { fr: 'La liste des ingrédients d’un logiciel.', en: 'The ingredient list of a piece of software.' } },
]

export const questions: Localized[] = [
  { fr: 'Qui donne son accord avant une mise en prod ?', en: 'Who approves a release before it goes to production?' },
  { fr: 'En combien de temps sait-on revenir à la version précédente ?', en: 'How long does it take us to go back to the previous version?' },
  { fr: 'Quels contrôles arrêtent vraiment une version, et lesquels préviennent seulement ?', en: 'Which checks really stop a version, and which ones only warn?' },
  { fr: 'Si un composant est piégé demain, comment trouve-t-on les applications touchées ?', en: 'If a component is trapped tomorrow, how do we find the affected applications?' },
  { fr: 'Que pourrait ouvrir un voleur avec le badge de nos robots ?', en: 'What could a thief open with the badge of our robots?' },
]

export const text = {
  drawing: {
    fr: 'Plan de métro : la ligne du trajet croise celles des contrôles, des attaques et des défenses à cinq correspondances, Idée, Fabrication, Tests, Paquet et Prod.',
    en: 'Metro map: the journey line meets the lines of the checks, the attacks and the defenses at five interchanges, Idea, Build, Tests, Package and Prod.',
  },
  review: { fr: 'revoir le chapitre', en: 'see chapter' },
  readMap: { fr: 'Lire le plan', en: 'Reading the map' },
  meetings: { fr: 'Trois correspondances à regarder', en: 'Three interchanges to look at' },
  simplified: {
    fr: 'Le plan est simplifié : l’ordre des contrôles change d’une équipe à l’autre.',
    en: 'The map is simplified: the order of the checks varies from team to team.',
  },
  heads: [
    { fr: 'L’attaque', en: 'The attack' },
    { fr: 'La défense', en: 'The defense' },
    { fr: 'Si ça passe quand même', en: 'If it gets through' },
  ] as Localized[],
  foot: {
    fr: 'En bout de ligne, le sceau fait refuser un paquet échangé, et le portique arrête ce qui est grave.',
    en: 'At the end of the line, the seal gets a swapped package refused, and the gate stops what is severe.',
  },
  cases: { fr: 'C’est déjà arrivé', en: 'It has already happened' },
  questions: { fr: 'Cinq questions à poser à votre équipe', en: 'Five questions to ask your team' },
}
