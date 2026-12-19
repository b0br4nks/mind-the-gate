import type { StationKey } from '../../data/stations'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { overview: 0, trigger: 1, jobs: 2, order: 3, challenge: 4 } as const

export const STATIONS: StationKey[] = ['trigger', 'build', 'test', 'artifact', 'deploy']

export const stationName: Record<StationKey, Localized> = {
  trigger: { fr: 'Déclencheur', en: 'Trigger' },
  build: { fr: 'Construction', en: 'Build' },
  test: { fr: 'Tests', en: 'Tests' },
  artifact: { fr: 'Paquet', en: 'Package' },
  deploy: { fr: 'Livraison', en: 'Delivery' },
}

/** One line of the recipe: plain words in place of the real file's syntax. */
export interface RecipeLine {
  /** "Key: value", or a title. Empty for a blank line. */
  text: Localized
  /** Indentation level: 1 means the line belongs to the block above. */
  indent?: number
  station?: StationKey
  /** The concept step that points at this line. */
  focus?: 'trigger' | 'jobs' | 'order'
  explain?: Localized
  /** Index of the challenge question this line answers. */
  answers?: number
}

const blank: RecipeLine = { text: { fr: '', en: '' } }
const freshMachine: Localized = {
  fr: 'La machine qui fait le travail. Elle part de zéro à chaque fois, puis elle est effacée : rien ne traîne d’une fois sur l’autre.',
  en: 'The machine that does the work. It starts from scratch every time, then it is wiped: nothing lingers from one run to the next.',
}
const jobStart: Localized = {
  fr: 'Début d’une tâche. Tout ce qui est en retrait dessous lui appartient. Chaque tâche tourne sur sa propre machine.',
  en: 'Start of a job. Everything indented below belongs to it. Each job runs on its own machine.',
}

/**
 * The pipeline of the shop, written as a recipe. Real files say the same things in a stricter
 * syntax (YAML for GitHub Actions and GitLab CI); the Detail tab names them.
 */
export const recipe: RecipeLine[] = [
  {
    text: { fr: 'Recette : mise en production de la boutique', en: 'Recipe: shipping the shop' },
    explain: {
      fr: 'Le nom de la recette, affiché dans l’historique des exécutions.',
      en: 'The recipe’s name, shown in the run history.',
    },
  },
  {
    text: { fr: 'Quand : à chaque changement enregistré', en: 'When: on every saved change' },
    station: 'trigger',
    focus: 'trigger',
    explain: {
      fr: 'L’événement qui lance le pipeline. On pourrait aussi choisir : à chaque demande de relecture, ou chaque nuit.',
      en: 'The event that starts the pipeline. It could also be: on every review request, or every night.',
    },
  },
  {
    text: { fr: 'Seulement : sur la version principale', en: 'Only: on the main version' },
    indent: 1,
    station: 'trigger',
    focus: 'trigger',
    answers: 0,
    explain: {
      fr: 'Un filtre : un changement sur une version de travail ne lance rien. Seule la version principale part vers la production.',
      en: 'A filter: a change on a work-in-progress version starts nothing. Only the main version heads to production.',
    },
  },
  blank,
  {
    text: { fr: 'Tâche 1 : construire et tester', en: 'Job 1: build and test' },
    station: 'build',
    focus: 'jobs',
    explain: jobStart,
  },
  {
    text: { fr: 'Machine : neuve, effacée à la fin', en: 'Machine: fresh, wiped at the end' },
    indent: 1,
    station: 'build',
    focus: 'jobs',
    explain: freshMachine,
  },
  {
    text: { fr: 'Étape : récupérer le code', en: 'Step: fetch the code' },
    indent: 1,
    station: 'build',
    focus: 'jobs',
    explain: {
      fr: 'La machine est vide au départ. Sans cette étape, elle n’a rien à construire.',
      en: 'The machine starts empty. Without this step, it has nothing to build.',
    },
  },
  {
    text: { fr: 'Étape : installer les composants', en: 'Step: install the components' },
    indent: 1,
    station: 'build',
    focus: 'jobs',
    explain: {
      fr: 'Installe les composants dont l’application a besoin, aux versions exactes notées par l’équipe.',
      en: 'Installs the components the application needs, at the exact versions the team wrote down.',
    },
  },
  {
    text: { fr: 'Étape : assembler l’application', en: 'Step: assemble the application' },
    indent: 1,
    station: 'build',
    focus: 'jobs',
    explain: {
      fr: 'Assemble l’application. Une erreur ici arrête la tâche.',
      en: 'Assembles the application. An error here stops the job.',
    },
  },
  {
    text: { fr: 'Étape : lancer les tests', en: 'Step: run the tests' },
    indent: 1,
    station: 'test',
    answers: 1,
    explain: {
      fr: 'Lance les vérifications automatiques. Si une seule échoue, la tâche s’arrête : rien après cette ligne ne se fait.',
      en: 'Runs the automatic checks. If a single one fails, the job stops: nothing after this line happens.',
    },
  },
  {
    text: { fr: 'Étape : emballer le paquet', en: 'Step: pack the package' },
    indent: 1,
    station: 'artifact',
    explain: {
      fr: 'Emballe l’application dans un paquet numéroté.',
      en: 'Packs the application into a numbered package.',
    },
  },
  {
    text: { fr: 'Garder : le paquet, pour la tâche suivante', en: 'Keep: the package, for the next job' },
    indent: 1,
    station: 'artifact',
    explain: {
      fr: 'Les machines ne partagent rien. Il faut dire ce qu’on garde pour la suite, sinon tout disparaît avec la machine.',
      en: 'Machines share nothing. You have to say what to keep for later, or everything disappears with the machine.',
    },
  },
  blank,
  {
    text: { fr: 'Tâche 2 : livrer', en: 'Job 2: deliver' },
    station: 'deploy',
    explain: jobStart,
  },
  {
    text: { fr: 'Après : la tâche 1 réussie', en: 'After: job 1 succeeded' },
    indent: 1,
    station: 'deploy',
    focus: 'order',
    answers: 2,
    explain: {
      fr: 'Cette tâche attend que la tâche 1 réussisse. Si la tâche 1 échoue, la livraison ne démarre jamais.',
      en: 'This job waits for job 1 to succeed. If job 1 fails, the delivery never starts.',
    },
  },
  {
    text: { fr: 'Machine : neuve, effacée à la fin', en: 'Machine: fresh, wiped at the end' },
    indent: 1,
    station: 'deploy',
    explain: freshMachine,
  },
  {
    text: { fr: 'Où : production', en: 'Where: production' },
    indent: 1,
    station: 'deploy',
    explain: {
      fr: 'La destination. La plateforme garde l’historique des livraisons et peut exiger une approbation (chapitre 1.3).',
      en: 'The destination. The platform keeps a delivery history and can require an approval (chapter 1.3).',
    },
  },
  {
    text: { fr: 'Étape : récupérer le paquet de la tâche 1', en: 'Step: fetch the package from job 1' },
    indent: 1,
    station: 'deploy',
    explain: {
      fr: 'On livre le paquet qui a été testé, sans le refabriquer.',
      en: 'The tested package is delivered, without making it again.',
    },
  },
  {
    text: { fr: 'Étape : l’installer sur les serveurs', en: 'Step: install it on the servers' },
    indent: 1,
    station: 'deploy',
    explain: {
      fr: 'La livraison elle-même : les clients voient la nouvelle version.',
      en: 'The delivery itself: customers see the new version.',
    },
  },
]

/** Lines a concept step points at. */
export function stepFocus(stepIndex: number, line: RecipeLine): boolean {
  if (stepIndex === STEP.trigger) return line.focus === 'trigger'
  if (stepIndex === STEP.jobs) return line.focus === 'jobs'
  if (stepIndex === STEP.order) return line.focus === 'order'
  return false
}

export const steps: ChapterStep[] = [
  {
    short: { fr: 'La recette', en: 'The recipe' },
    title: { fr: 'Une recette écrite, rangée avec le code', en: 'A written recipe, kept with the code' },
    text: {
      fr: 'Un pipeline ne se règle pas dans un écran : il est décrit dans une recette écrite, rangée avec le code du produit. Le pipeline la relit à chaque changement. Survolez une ligne pour qu’elle s’explique.',
      en: 'A pipeline is not set up in a screen: it is described in a written recipe, kept with the product’s code. The pipeline reads it again on every change. Hover a line to get it explained.',
    },
    keyIdea: {
      fr: 'La recette se garde avec le code : chaque modification est datée, signée et relue comme le reste. On sait toujours qui a changé quoi.',
      en: 'The recipe is kept with the code: every change to it is dated, signed and reviewed like the rest. You always know who changed what.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Déclencheur', en: 'Trigger' },
    title: { fr: 'Quand démarrer', en: 'When to start' },
    text: {
      fr: 'Les premières lignes disent quand le pipeline démarre. Ici : à chaque changement enregistré, mais seulement sur la version principale.',
      en: 'The first lines say when the pipeline starts. Here: on every saved change, but only on the main version.',
    },
    keyIdea: {
      fr: 'Devant une recette inconnue, lisez d’abord le déclencheur : il dit ce qui lance le pipeline.',
      en: 'In an unknown recipe, read the trigger first: it says what starts the pipeline.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Tâches', en: 'Jobs' },
    title: { fr: 'Tâches et étapes', en: 'Jobs and steps' },
    text: {
      fr: 'Une tâche est une machine neuve qui suit une liste d’étapes, dans l’ordre. Ce sont les gestes qu’un humain ferait à la main, écrits une fois pour toutes.',
      en: 'A job is a fresh machine that follows a list of steps, in order. They are the gestures a human would make by hand, written down once and for all.',
    },
    keyIdea: {
      fr: 'Chaque tâche a sa propre machine. Si une étape échoue, la tâche s’arrête là.',
      en: 'Each job has its own machine. If a step fails, the job stops there.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Ordre', en: 'Order' },
    title: { fr: 'Dans quel ordre', en: 'In what order' },
    text: {
      fr: 'Par défaut, les tâches démarrent toutes en même temps. Pour que la livraison attende la fin des tests, il faut l’écrire dans la recette.',
      en: 'By default, jobs all start at the same time. For the delivery to wait for the tests, it has to be written in the recipe.',
    },
    keyIdea: {
      fr: 'Sans cette ligne, la livraison peut démarrer avant la fin des tests.',
      en: 'Without this line, the delivery can start before the tests are done.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : trouvez la ligne', en: 'Challenge: find the line' },
    text: {
      fr: 'Trois questions. Pour chacune, cliquez la bonne ligne dans la recette.',
      en: 'Three questions. For each one, click the right line in the recipe.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  {
    text: { fr: 'Où vit la recette d’un pipeline, et pourquoi on la garde avec le code', en: 'Where a pipeline’s recipe lives, and why it is kept with the code' },
    step: STEP.overview,
  },
  { text: { fr: 'Lire un déclencheur', en: 'Read a trigger' }, step: STEP.trigger },
  { text: { fr: 'Distinguer une tâche d’une étape', en: 'Tell a job from a step' }, step: STEP.jobs },
  { text: { fr: 'Repérer la ligne qui impose l’ordre', en: 'Spot the line that sets the order' }, step: STEP.order },
]

export interface LineQuestion {
  prompt: Localized
  explain: Localized
  hint: Localized
}

/** The answer to question i is the recipe line whose `answers` is i. */
export const lineQuestions: LineQuestion[] = [
  {
    prompt: {
      fr: 'Quelle ligne limite le pipeline à la version principale ?',
      en: 'Which line limits the pipeline to the main version?',
    },
    explain: {
      fr: 'C’est le filtre du déclencheur. Sans lui, chaque version de travail lancerait le pipeline.',
      en: 'That is the trigger’s filter. Without it, every work-in-progress version would start the pipeline.',
    },
    hint: { fr: 'Indice : regardez tout en haut, dans le déclencheur.', en: 'Hint: look at the very top, in the trigger.' },
  },
  {
    prompt: { fr: 'Quelle ligne lance les tests ?', en: 'Which line runs the tests?' },
    explain: {
      fr: 'Si cette étape échoue, la tâche s’arrête et rien ne part en production.',
      en: 'If this step fails, the job stops and nothing goes to production.',
    },
    hint: {
      fr: 'Indice : c’est une étape de la tâche 1.',
      en: 'Hint: it is a step of job 1.',
    },
  },
  {
    prompt: {
      fr: 'Quelle ligne empêche la livraison de démarrer avant la fin des tests ?',
      en: 'Which line stops the delivery from starting before the tests are done?',
    },
    explain: {
      fr: 'C’est elle qui fixe l’ordre. Sans elle, la livraison partirait en même temps que la construction.',
      en: 'That line sets the order. Without it, the delivery would start at the same time as the build.',
    },
    hint: {
      fr: 'Indice : cherchez dans la tâche 2 ce qu’elle attend.',
      en: 'Hint: look in job 2 for what it waits for.',
    },
  },
]

export const text = {
  recipeName: { fr: 'Recette du pipeline', en: 'Pipeline recipe' },
  hover: {
    fr: 'Survolez ou cliquez une ligne de la recette pour qu’elle s’explique.',
    en: 'Hover or click a line of the recipe to get it explained.',
  },
  blank: {
    fr: 'Ligne vide : elle sépare les blocs pour la lecture.',
    en: 'Blank line: it separates the blocks for reading.',
  },
  line: { fr: 'Ligne', en: 'Line' },
  fileLabel: { fr: 'Recette du pipeline, une ligne par réglage', en: 'Pipeline recipe, one line per setting' },
  diagram: { fr: 'Les stations décrites par la recette', en: 'The stations the recipe describes' },
  question: { fr: 'Question', en: 'Question' },
  clickLine: { fr: 'Cliquez la ligne dans la recette.', en: 'Click the line in the recipe.' },
  right: { fr: 'Exact.', en: 'Correct.' },
  wrong: { fr: 'Pas celle-ci.', en: 'Not this one.' },
  nextQuestion: { fr: 'Question suivante', en: 'Next question' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Défi réussi. Ce chapitre est terminé, la station est validée sur le plan.',
    en: 'Challenge solved. This chapter is complete and the station is checked on the map.',
  },
  inspectHint: {
    fr: 'Cliquez une station du petit schéma pour voir ses lignes dans la recette.',
    en: 'Click a station on the small diagram to see its lines in the recipe.',
  },
  itsLines: { fr: 'Ses lignes', en: 'Its lines' },
  whyText: {
    fr: 'Comme la recette est écrite et rangée avec le code, on peut la relire, voir qui l’a modifiée et revenir en arrière. Un réglage fait à la main dans un écran ne laisse pas de trace.',
    en: 'Because the recipe is written down and kept with the code, it can be reviewed, you can see who changed it and roll it back. A setting changed by hand in a screen leaves no trace.',
  },
  toolsText: {
    fr: 'Chaque outil écrit la recette à sa façon : GitHub Actions et GitLab CI dans un format appelé YAML, Jenkins dans un fichier appelé Jenkinsfile. Les idées restent les mêmes.',
    en: 'Each tool writes the recipe its own way: GitHub Actions and GitLab CI in a format called YAML, Jenkins in a file called a Jenkinsfile. The ideas stay the same.',
  },
} satisfies Record<string, Localized>

export const ask: Localized[] = [
  {
    fr: 'La recette du pipeline est-elle rangée avec le code, et qui peut la modifier ?',
    en: 'Is the pipeline recipe kept with the code, and who can change it?',
  },
  {
    fr: 'Une modification de la recette est-elle relue par une deuxième personne ?',
    en: 'Is a change to the recipe reviewed by a second person?',
  },
  {
    fr: 'La livraison attend-elle bien la fin des tests ?',
    en: 'Does the delivery really wait for the tests to finish?',
  },
]
