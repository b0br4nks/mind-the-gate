import type { Localized } from '../../i18n/strings'
import type { StationKey } from '../../data/stacks'
import type { ChapterStep, Objective } from '../types'

export interface PipelineStation {
  key: StationKey
  name: Localized
  role: Localized
  detail: Localized
  keyIdea: Localized
}

export const stations: PipelineStation[] = [
  {
    key: 'trigger',
    name: { fr: 'Déclencheur', en: 'Trigger' },
    role: { fr: 'git push', en: 'git push' },
    detail: {
      fr: 'Un événement démarre le pipeline : un push, une pull request, un tag ou un horaire.',
      en: 'An event starts the pipeline: a push, a pull request, a tag or a schedule.',
    },
    keyIdea: {
      fr: 'Le déclencheur le plus courant est un push sur la branche principale.',
      en: 'The most common trigger is a push to the main branch.',
    },
  },
  {
    key: 'build',
    name: { fr: 'Build', en: 'Build' },
    role: { fr: 'construire', en: 'build' },
    detail: {
      fr: "Une machine neuve et jetable, le runner, récupère le code, installe les dépendances et construit l'application.",
      en: 'A fresh, disposable machine called a runner checks out the code, installs dependencies and builds the app.',
    },
    keyIdea: {
      fr: 'Le runner part d’une machine vide à chaque fois, donc le résultat ne dépend pas du poste d’un développeur.',
      en: 'The runner starts from an empty machine every time, so the result does not depend on a developer’s laptop.',
    },
  },
  {
    key: 'test',
    name: { fr: 'Tests', en: 'Tests' },
    role: { fr: 'vérifier', en: 'verify' },
    detail: {
      fr: "Les tests automatiques vérifient que tout marche encore. Un seul échec et le portique se ferme : la rame s'arrête ici.",
      en: 'Automated tests check that everything still works. A single failure closes the gate: the train stops here.',
    },
    keyIdea: {
      fr: 'Un test qui échoue arrête la rame avant le déploiement, et c’est voulu.',
      en: 'A failing test stops the train before deployment, on purpose.',
    },
  },
  {
    key: 'artifact',
    name: { fr: 'Artefact', en: 'Artifact' },
    role: { fr: 'emballer', en: 'package' },
    detail: {
      fr: "Le résultat du build est emballé et versionné : une archive, un paquet ou une image de conteneur. C'est lui qui voyage, pas le code source.",
      en: 'The build output is packaged and versioned: an archive, a package or a container image. That is what travels on, not the source code.',
    },
    keyIdea: {
      fr: 'On construit une fois, puis on déploie exactement le même fichier partout.',
      en: 'Build once, then deploy the exact same file everywhere.',
    },
  },
  {
    key: 'deploy',
    name: { fr: 'Déploiement', en: 'Deploy' },
    role: { fr: 'livrer', en: 'ship' },
    detail: {
      fr: "L'artefact est installé sur les serveurs. Les utilisateurs voient la nouvelle version. Terminus : la prod.",
      en: 'The artifact is installed on the servers. Users get the new version. Last stop: production.',
    },
    keyIdea: {
      fr: 'Quand toutes les stations sont automatisées, une mise en prod devient une opération ordinaire.',
      en: 'When every station is automated, a release becomes an ordinary operation.',
    },
  },
]

export const PLAYGROUND = stations.length + 1
export const CHALLENGE = stations.length + 2

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Départ', en: 'Depot' },
    title: { fr: 'Une ligne de métro pour votre code', en: 'A metro line for your code' },
    text: {
      fr: "Un pipeline est une suite d'étapes automatiques que votre code traverse, de votre ordinateur jusqu'aux utilisateurs. Votre commit est la rame. Elle attend au dépôt.",
      en: 'A pipeline is a series of automatic steps your code goes through, from your laptop to your users. Your commit is the train. It is waiting at the depot.',
    },
    keyIdea: {
      fr: 'Un pipeline exécute les mêmes étapes, dans le même ordre, à chaque commit, sans qu’un humain ait à y penser.',
      en: 'A pipeline runs the same steps, in the same order, for every commit, without a human having to remember them.',
    },
    kind: 'concept',
  },
  ...stations.map(
    (s): ChapterStep => ({ short: s.name, title: s.name, text: s.detail, keyIdea: s.keyIdea, kind: 'concept' }),
  ),
  {
    short: { fr: 'À vous', en: 'Your turn' },
    title: { fr: 'À vous de conduire', en: 'Your turn to drive' },
    text: {
      fr: 'Lancez le pipeline. Puis cassez un test et relancez : regardez où la rame s’arrête, lisez le log, et voyez pourquoi c’est une bonne nouvelle.',
      en: 'Run the pipeline. Then break a test and run it again: see where the train stops, read the log, and see why that is good news.',
    },
    keyIdea: {
      fr: 'Quand le pipeline s’arrête sur un test rouge, le bug reste hors de la prod.',
      en: 'When the pipeline stops on a red test, the bug stays out of production.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : qui arrête la rame ?', en: 'Challenge: who stops the train?' },
    text: {
      fr: 'Trois commits arrivent, chacun avec sa particularité. Pour chacun, cliquez la bonne station sur le schéma.',
      en: 'Three commits arrive, each with a twist. For each one, click the right station on the diagram.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  {
    text: {
      fr: "Ce qu'est un pipeline et pourquoi il tourne tout seul",
      en: 'What a pipeline is and why it runs on its own',
    },
    step: 0,
  },
  {
    text: {
      fr: 'Le rôle du déclencheur, du build et des tests',
      en: 'What the trigger, build and tests are for',
    },
    step: 3,
  },
  {
    text: {
      fr: 'Pourquoi on livre un artefact et pas le code source',
      en: 'Why you ship an artifact, not the source code',
    },
    step: 4,
  },
  {
    text: {
      fr: 'Les mêmes étapes en Node/TS, Python et Go, avec GitHub Actions ou GitLab CI',
      en: 'The same steps in Node/TS, Python and Go, with GitHub Actions or GitLab CI',
    },
    step: 5,
  },
  {
    text: {
      fr: 'Comment un test qui échoue protège la prod',
      en: 'How a failing test protects production',
    },
    step: PLAYGROUND,
  },
]

export interface Question {
  prompt: Localized
  answer: StationKey
  /** Does the train get stopped there (block) or just pass through (pass)? */
  tone: 'block' | 'pass'
  explain: Localized
  hint: Localized
}

export const questions: Question[] = [
  {
    prompt: {
      fr: "Commit 1 : une dépendance est introuvable, le paquet demandé n'existe pas dans le registre. Où la rame s'arrête-t-elle ?",
      en: 'Commit 1: a dependency cannot be found, the package does not exist in the registry. Where does the train stop?',
    },
    answer: 'build',
    tone: 'block',
    explain: {
      fr: "Le build installe les dépendances. Si un paquet manque, il échoue tout de suite, avant même les tests.",
      en: 'The build installs dependencies. If a package is missing, it fails right away, before the tests even run.',
    },
    hint: {
      fr: 'Indice : à quelle station installe-t-on les dépendances ?',
      en: 'Hint: at which station are dependencies installed?',
    },
  },
  {
    prompt: {
      fr: 'Commit 2 : la remise de 10 % est mal calculée, le panier affiche un mauvais total. Qui le détecte ?',
      en: 'Commit 2: the 10% discount is computed wrong and the cart shows a bad total. Who catches it?',
    },
    answer: 'test',
    tone: 'block',
    explain: {
      fr: "Le code se construit très bien : seul un test qui vérifie le total peut voir l'erreur.",
      en: 'The code builds just fine: only a test that checks the total can see the mistake.',
    },
    hint: {
      fr: 'Indice : le code est valide, c’est le résultat qui est faux.',
      en: 'Hint: the code is valid, the result is wrong.',
    },
  },
  {
    prompt: {
      fr: 'Commit 3 : tout est vert. Quelle station produit le fichier qui sera installé sur les serveurs ?',
      en: 'Commit 3: everything is green. Which station produces the file that will be installed on the servers?',
    },
    answer: 'artifact',
    tone: 'pass',
    explain: {
      fr: "L'artefact est construit une seule fois, puis c'est exactement ce fichier qui est déployé.",
      en: 'The artifact is built once, then that exact file is what gets deployed.',
    },
    hint: {
      fr: 'Indice : ce n’est pas le code source qui voyage jusqu’en prod.',
      en: 'Hint: it is not the source code that travels to production.',
    },
  },
]

export const text = {
  depot: { fr: 'dépôt', en: 'depot' },
  run: { fr: 'Lancer le pipeline', en: 'Run the pipeline' },
  breakTest: { fr: 'Casser un test', en: 'Break a test' },
  idle: {
    fr: 'Prêt. Lancez le pipeline pour voir le runner travailler.',
    en: 'Ready. Run the pipeline to watch the runner work.',
  },
  enRoute: { fr: 'en route vers', en: 'heading to' },
  passed: {
    fr: 'Arrivé en prod. Toutes les stations sont vertes, sans intervention humaine.',
    en: 'Reached production. Every station is green, with no human involved.',
  },
  blocked: {
    fr: "Arrêt à la station Tests. Le bug n'atteindra jamais les utilisateurs.",
    en: 'Stopped at Tests. The bug will never reach users.',
  },
  doneIn: { fr: 'terminé en', en: 'done in' },
  statusRunning: { fr: 'en cours', en: 'running' },
  statusPassed: { fr: 'réussi', en: 'passed' },
  statusFailed: { fr: 'échoué', en: 'failed' },
  question: { fr: 'Question', en: 'Question' },
  clickStation: { fr: 'Cliquez la station sur la ligne.', en: 'Click the station on the line.' },
  wrong: { fr: 'Pas tout à fait.', en: 'Not quite.' },
  right: { fr: 'Exact.', en: 'Correct.' },
  nextQuestion: { fr: 'Question suivante', en: 'Next question' },
  solved: {
    fr: 'Défi réussi. Ce chapitre est terminé, la station est validée sur le plan.',
    en: 'Challenge solved. This chapter is complete and the station is checked on the map.',
  },
  restart: { fr: 'Recommencer', en: 'Start over' },
  finish: { fr: 'Terminer', en: 'Finish' },
  inspectHint: {
    fr: 'Cliquez une station du schéma pour voir ce qui s’y passe.',
    en: 'Click a station on the diagram to see what happens there.',
  },
  onYourLaptop: { fr: 'Sur votre poste', en: 'On your laptop' },
  runnerRuns: { fr: 'Ce que lance le runner', en: 'What the runner runs' },
  inTheFile: { fr: 'Dans le fichier de pipeline', en: 'In the pipeline file' },
  commit: { fr: 'Ajoute une remise de 10 % sur le panier', en: 'Add a 10% cart discount' },
} satisfies Record<string, Localized>

/** Which station a concept step is about, if any. */
export function stationOfStep(stepIndex: number): PipelineStation | null {
  return stepIndex >= 1 && stepIndex <= stations.length ? stations[stepIndex - 1] : null
}
