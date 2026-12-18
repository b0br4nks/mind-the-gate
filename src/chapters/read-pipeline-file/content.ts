import type { FileLine, StationKey } from '../../data/stacks'
import type { Localized } from '../../i18n/strings'
import type { CiSystem } from '../../lib/prefs'
import type { ChapterStep, Objective } from '../types'

export const STEP = { overview: 0, trigger: 1, jobs: 2, order: 3, challenge: 4 } as const

export const STATIONS: StationKey[] = ['trigger', 'build', 'test', 'artifact', 'deploy']

export const stationName: Record<StationKey, Localized> = {
  trigger: { fr: 'Déclencheur', en: 'Trigger' },
  build: { fr: 'Build', en: 'Build' },
  test: { fr: 'Tests', en: 'Tests' },
  artifact: { fr: 'Artefact', en: 'Artifact' },
  deploy: { fr: 'Déploiement', en: 'Deploy' },
}

const ORDER = /^\s*(needs:|stages:|stage:)/

/** Lines a concept step points at. */
export function stepFocus(stepIndex: number, line: FileLine): boolean {
  if (stepIndex === STEP.trigger) return line.station === 'trigger'
  if (stepIndex === STEP.jobs) return line.station === 'build'
  if (stepIndex === STEP.order) return ORDER.test(line.text)
  return false
}

type Rule = { re: RegExp; ci?: CiSystem; say: (m: RegExpExecArray) => Localized }

const job = (m: RegExpExecArray): Localized => ({
  fr: `Début du job « ${m[1]} ». Tout ce qui est indenté dessous lui appartient. Chaque job tourne sur sa propre machine, neuve et jetable.`,
  en: `Start of the "${m[1]}" job. Everything indented below belongs to it. Each job runs on its own fresh, disposable machine.`,
})

function command(cmd: string): Localized {
  if (/deploy\.sh/.test(cmd))
    return {
      fr: 'Le déploiement lui-même : le script envoie l’artefact sur les serveurs de prod.',
      en: 'The deploy itself: the script sends the artifact to the production servers.',
    }
  if (/npm test|pytest|go test/.test(cmd))
    return {
      fr: 'Lance les tests. Si un seul échoue, la commande renvoie une erreur et le job s’arrête : rien après cette ligne ne s’exécute.',
      en: 'Runs the tests. If a single one fails, the command returns an error and the job stops: nothing after this line runs.',
    }
  if (/npm ci|pip install -r/.test(cmd))
    return {
      fr: 'Installe les dépendances du projet, aux versions exactes du fichier de verrouillage.',
      en: 'Installs the project dependencies, at the exact versions of the lock file.',
    }
  if (/^tar /.test(cmd))
    return {
      fr: 'Emballe le résultat du build dans une archive : c’est l’artefact.',
      en: 'Packs the build output into an archive: that is the artifact.',
    }
  if (/pip install build/.test(cmd))
    return {
      fr: 'Installe l’outil qui fabrique le paquet Python.',
      en: 'Installs the tool that makes the Python package.',
    }
  if (/build/.test(cmd))
    return {
      fr: 'Construit l’application. Une erreur de compilation arrête le job ici.',
      en: 'Builds the app. A compile error stops the job here.',
    }
  return { fr: 'Une commande shell, comme dans votre terminal.', en: 'A shell command, as in your terminal.' }
}

const RULES: Rule[] = [
  // GitHub Actions
  {
    re: /^name: (.+)$/,
    ci: 'github',
    say: () => ({
      fr: 'Le nom du workflow, affiché dans l’onglet Actions du dépôt.',
      en: 'The workflow name, shown in the repository’s Actions tab.',
    }),
  },
  {
    re: /^on:$/,
    say: () => ({
      fr: 'Quand lancer le workflow. Les lignes indentées dessous listent les événements.',
      en: 'When to run the workflow. The indented lines below list the events.',
    }),
  },
  {
    re: /^\s+push:$/,
    say: () => ({
      fr: 'L’événement : un push de commits. On pourrait aussi écouter pull_request, un tag ou un horaire.',
      en: 'The event: a push of commits. It could also listen to pull_request, a tag or a schedule.',
    }),
  },
  {
    re: /branches: \[(.+)\]/,
    say: (m) => ({
      fr: `Seulement pour la branche ${m[1]}. Un push sur une autre branche ne déclenche rien.`,
      en: `Only for the ${m[1]} branch. A push to any other branch triggers nothing.`,
    }),
  },
  {
    re: /^jobs:$/,
    say: () => ({
      fr: 'La liste des jobs. Sans indication, ils démarrent tous en même temps.',
      en: 'The list of jobs. Unless told otherwise, they all start at the same time.',
    }),
  },
  { re: /^ {2}([\w-]+):$/, ci: 'github', say: job },
  {
    re: /runs-on: (.+)$/,
    say: (m) => ({
      fr: `La machine qui exécute le job (le runner) : ici ${m[1]}, une VM fournie par GitHub.`,
      en: `The machine that runs the job (the runner): here ${m[1]}, a VM provided by GitHub.`,
    }),
  },
  {
    re: /^\s+steps:$/,
    say: () => ({
      fr: 'Les étapes du job, exécutées dans l’ordre sur la même machine. Une étape en échec arrête le job.',
      en: 'The job’s steps, run in order on the same machine. A failing step stops the job.',
    }),
  },
  {
    re: /uses: actions\/checkout/,
    say: () => ({
      fr: 'Une action toute faite qui récupère le code du dépôt. Sans elle, la machine est vide.',
      en: 'A ready-made action that fetches the repository code. Without it, the machine is empty.',
    }),
  },
  {
    re: /uses: actions\/setup-(\w+)/,
    say: (m) => ({
      fr: `Installe le langage (${m[1]}) dans la version demandée juste dessous.`,
      en: `Installs the language (${m[1]}) at the version given just below.`,
    }),
  },
  {
    re: /uses: actions\/upload-artifact/,
    say: () => ({
      fr: 'Range l’artefact pour que d’autres jobs puissent le récupérer : les machines ne partagent rien.',
      en: 'Stores the artifact so other jobs can fetch it: machines share nothing.',
    }),
  },
  {
    re: /uses: actions\/download-artifact/,
    say: () => ({
      fr: 'Récupère l’artefact rangé par le job build. On déploie ce fichier-là, sans reconstruire.',
      en: 'Fetches the artifact stored by the build job. That file gets deployed, without rebuilding.',
    }),
  },
  {
    re: /^\s+with:$/,
    say: () => ({ fr: 'Les paramètres de l’action juste au-dessus.', en: 'The settings of the action just above.' }),
  },
  {
    re: /-version: (.+)$/,
    say: (m) => ({
      fr: `La version du langage : ${m[1]}. La fixer évite les surprises le jour où une nouvelle version sort.`,
      en: `The language version: ${m[1]}. Pinning it avoids surprises the day a new version ships.`,
    }),
  },
  {
    re: /^\s+name: (.+)$/,
    say: (m) => ({
      fr: `Le nom sous lequel l’artefact est rangé (« ${m[1]} »), pour le retrouver plus tard.`,
      en: `The name the artifact is stored under ("${m[1]}"), to find it later.`,
    }),
  },
  {
    re: /^\s+path: (.+)$/,
    say: (m) => ({ fr: `Le fichier à ranger : ${m[1]}.`, en: `The file to store: ${m[1]}.` }),
  },
  {
    re: /needs: (\w+)/,
    say: (m) => ({
      fr: `Ce job attend que « ${m[1]} » réussisse. Si ${m[1]} échoue, il ne démarre jamais.`,
      en: `This job waits for "${m[1]}" to succeed. If ${m[1]} fails, it never starts.`,
    }),
  },
  {
    re: /^\s+- run: (.+)$/,
    say: (m) => command(m[1]),
  },
  // GitLab CI
  {
    re: /^stages: \[(.+)\]$/,
    say: (m) => ({
      fr: `L’ordre des étapes : ${m[1]}. Une étape ne démarre que si tous les jobs de la précédente ont réussi.`,
      en: `The order of the stages: ${m[1]}. A stage only starts once every job of the previous one has passed.`,
    }),
  },
  {
    re: /^workflow:$/,
    say: () => ({
      fr: 'Les règles qui décident si un pipeline est créé pour ce commit.',
      en: 'The rules that decide whether a pipeline is created for this commit.',
    }),
  },
  {
    re: /^\s+rules:$/,
    say: () => ({ fr: 'La liste des conditions, testées dans l’ordre.', en: 'The list of conditions, checked in order.' }),
  },
  {
    re: /if: \$CI_COMMIT_BRANCH == "(.+)"/,
    say: (m) => ({
      fr: `Seulement pour les commits sur la branche ${m[1]}. Ailleurs, aucun pipeline.`,
      en: `Only for commits on the ${m[1]} branch. Anywhere else, no pipeline.`,
    }),
  },
  {
    re: /^default:$/,
    say: () => ({ fr: 'Les réglages communs à tous les jobs.', en: 'Settings shared by every job.' }),
  },
  {
    re: /image: (.+)$/,
    say: (m) => ({
      fr: `L’image de conteneur où tournent les jobs (${m[1]}) : le langage y est déjà installé.`,
      en: `The container image the jobs run in (${m[1]}): the language is already installed there.`,
    }),
  },
  { re: /^([\w-]+):$/, ci: 'gitlab', say: job },
  {
    re: /^\s+stage: (\w+)$/,
    say: (m) => ({
      fr: `Ce job appartient à l’étape « ${m[1]} », qui fixe sa place dans l’ordre.`,
      en: `This job belongs to the "${m[1]}" stage, which sets its place in the order.`,
    }),
  },
  {
    re: /^\s+script:$/,
    say: () => ({
      fr: 'Les commandes du job, exécutées dans l’ordre. Une commande en échec arrête le job.',
      en: 'The job’s commands, run in order. A failing command stops the job.',
    }),
  },
  {
    re: /^\s+artifacts:$/,
    say: () => ({
      fr: 'Les fichiers à garder après le job, pour les jobs suivants. Chaque job démarre sur une machine vide.',
      en: 'Files to keep after the job, for the next jobs. Every job starts on an empty machine.',
    }),
  },
  {
    re: /paths: \[(.+)\]/,
    say: (m) => ({ fr: `Ce qu’il faut garder : ${m[1]}.`, en: `What to keep: ${m[1]}.` }),
  },
  {
    re: /^\s+- (?!if:)(.+)$/,
    ci: 'gitlab',
    say: (m) => command(m[1]),
  },
  // Both
  {
    re: /environment: (\w+)/,
    say: (m) => ({
      fr: `Ce job déploie dans l’environnement « ${m[1]} ». La plateforme garde l’historique des déploiements et peut exiger une approbation (chapitre 1.3).`,
      en: `This job deploys to the "${m[1]}" environment. The platform keeps a deploy history and can require an approval (chapter 1.3).`,
    }),
  },
]

/** Plain-language explanation of one line of the pipeline file, or null for blank lines. */
export function explain(text: string, ci: CiSystem): Localized | null {
  if (!text.trim()) return null
  for (const rule of RULES) {
    if (rule.ci && rule.ci !== ci) continue
    const m = rule.re.exec(text)
    if (m) return rule.say(m)
  }
  return null
}

/** The YAML key a line sets, shown as a label next to its explanation. */
export function keyOf(text: string, ci: CiSystem): string {
  const m = /^\s*(?:- )?([\w$.-]+):/.exec(text)
  if (m && !/^\s*- (?!run:|uses:|if:)/.test(text)) return m[1]
  return ci === 'github' ? 'run' : 'script'
}

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Le fichier', en: 'The file' },
    title: { fr: 'Un fichier dans le dépôt', en: 'A file in the repository' },
    text: {
      fr: 'Le pipeline ne se règle pas dans une interface : c’est un fichier texte en YAML, rangé dans le dépôt avec le code. Le serveur CI le relit à chaque push. Survolez une ligne pour qu’elle s’explique.',
      en: 'A pipeline is not set up in a web form: it is a YAML text file stored in the repository next to the code. The CI server reads it again on every push. Hover a line to get it explained.',
    },
    keyIdea: {
      fr: 'Le pipeline est du code : il se versionne, se relit en pull request et se corrige comme le reste.',
      en: 'The pipeline is code: it is versioned, reviewed in pull requests and fixed like everything else.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Déclencheur', en: 'Trigger' },
    title: { fr: 'Quand démarrer', en: 'When to start' },
    text: {
      fr: 'Les premières lignes disent quand le pipeline démarre. Ici : à chaque push sur main. GitHub l’écrit avec on:, GitLab avec des règles.',
      en: 'The first lines say when the pipeline starts. Here: on every push to main. GitHub writes it with on:, GitLab with rules.',
    },
    keyIdea: {
      fr: 'Dans un fichier inconnu, lisez d’abord le déclencheur : il dit quels événements lancent le pipeline.',
      en: 'In an unknown file, read the trigger first: it says which events start the pipeline.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Jobs', en: 'Jobs' },
    title: { fr: 'Jobs et étapes', en: 'Jobs and steps' },
    text: {
      fr: 'Un job est une machine neuve qui exécute une liste de commandes, dans l’ordre. Ce sont les commandes que vous taperiez à la main, écrites une fois pour toutes.',
      en: 'A job is a fresh machine that runs a list of commands, in order. They are the commands you would type by hand, written down once and for all.',
    },
    keyIdea: {
      fr: 'Chaque job tourne sur sa propre machine, et ses étapes sont les commandes qu’elle exécute dans l’ordre.',
      en: 'Each job runs on its own machine, and its steps are the commands that machine runs in order.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Ordre', en: 'Order' },
    title: { fr: 'Dans quel ordre', en: 'In what order' },
    text: {
      fr: 'Par défaut, les jobs démarrent tous en même temps. Pour qu’un déploiement attende la fin du build, il faut l’écrire : needs côté GitHub, stages côté GitLab.',
      en: 'By default, jobs all start at the same time. For a deploy to wait for the build, you have to write it: needs on GitHub, stages on GitLab.',
    },
    keyIdea: {
      fr: 'Sans needs ou stages, le déploiement peut démarrer avant la fin des tests.',
      en: 'Without needs or stages, the deploy can start before the tests are done.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : trouvez la ligne', en: 'Challenge: find the line' },
    text: {
      fr: 'Trois questions. Pour chacune, cliquez la bonne ligne dans le fichier.',
      en: 'Three questions. For each one, click the right line in the file.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  {
    text: { fr: 'Où vit un fichier de pipeline, et pourquoi c’est du code', en: 'Where a pipeline file lives, and why it is code' },
    step: STEP.overview,
  },
  { text: { fr: 'Lire un déclencheur', en: 'Read a trigger' }, step: STEP.trigger },
  { text: { fr: 'Distinguer un job d’une étape', en: 'Tell a job from a step' }, step: STEP.jobs },
  { text: { fr: 'Imposer un ordre avec needs ou stages', en: 'Set the order with needs or stages' }, step: STEP.order },
  {
    text: {
      fr: 'Lire le même pipeline en GitHub Actions et en GitLab CI',
      en: 'Read the same pipeline in GitHub Actions and GitLab CI',
    },
    step: STEP.overview,
  },
]

export interface LineQuestion {
  prompt: Localized
  /** Does this line answer the question? `test` is the stack's test command. */
  match: (line: FileLine, ci: CiSystem, test: string) => boolean
  explain: Localized
  hint: Localized
}

export const lineQuestions: LineQuestion[] = [
  {
    prompt: {
      fr: 'Quelle ligne limite le pipeline à la branche main ?',
      en: 'Which line limits the pipeline to the main branch?',
    },
    match: (l, ci) => (ci === 'github' ? /branches:/ : /CI_COMMIT_BRANCH/).test(l.text),
    explain: {
      fr: 'C’est le filtre du déclencheur. Sans lui, chaque branche lancerait le pipeline.',
      en: 'That is the trigger’s filter. Without it, every branch would start the pipeline.',
    },
    hint: { fr: 'Indice : regardez tout en haut, dans le déclencheur.', en: 'Hint: look at the very top, in the trigger.' },
  },
  {
    prompt: { fr: 'Quelle ligne lance les tests ?', en: 'Which line runs the tests?' },
    match: (l, _ci, test) => l.station === 'test' && l.text.includes(test),
    explain: {
      fr: 'Si cette commande échoue, le job s’arrête et rien ne part en prod.',
      en: 'If this command fails, the job stops and nothing goes to production.',
    },
    hint: {
      fr: 'Indice : c’est une commande, celle que vous lanceriez pour tester sur votre poste.',
      en: 'Hint: it is a command, the one you would run to test on your laptop.',
    },
  },
  {
    prompt: {
      fr: 'Quelle ligne empêche le déploiement de démarrer avant la fin du build ?',
      en: 'Which line stops the deploy from starting before the build is done?',
    },
    match: (l, ci) => (ci === 'github' ? /needs:/.test(l.text) : /^stages:|stage: deploy/.test(l.text)),
    explain: {
      fr: 'C’est elle qui fixe l’ordre. Sans elle, le déploiement partirait en même temps que le build.',
      en: 'That line sets the order. Without it, the deploy would start at the same time as the build.',
    },
    hint: {
      fr: 'Indice : cherchez needs côté GitHub, stages côté GitLab.',
      en: 'Hint: look for needs on GitHub, stages on GitLab.',
    },
  },
]

export const text = {
  hover: {
    fr: 'Survolez ou cliquez une ligne du fichier pour qu’elle s’explique.',
    en: 'Hover or click a line of the file to get it explained.',
  },
  blank: {
    fr: 'Ligne vide : elle sépare les blocs pour la lecture, la machine l’ignore.',
    en: 'Blank line: it separates blocks for humans, the machine ignores it.',
  },
  line: { fr: 'ligne', en: 'line' },
  fileLabel: { fr: 'Fichier de pipeline, une ligne par option', en: 'Pipeline file, one line per option' },
  diagram: { fr: 'Les stations décrites par le fichier', en: 'The stations the file describes' },
  question: { fr: 'Question', en: 'Question' },
  clickLine: { fr: 'Cliquez la ligne dans le fichier.', en: 'Click the line in the file.' },
  right: { fr: 'Exact.', en: 'Correct.' },
  wrong: { fr: 'Pas celle-ci.', en: 'Not this one.' },
  nextQuestion: { fr: 'Question suivante', en: 'Next question' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Défi réussi. Ce chapitre est terminé, la station est validée sur le plan.',
    en: 'Challenge solved. This chapter is complete and the station is checked on the map.',
  },
  restart: { fr: 'Recommencer', en: 'Start over' },
  inspectHint: {
    fr: 'Cliquez une station du petit schéma pour voir ses lignes dans les deux syntaxes.',
    en: 'Click a station on the small diagram to see its lines in both syntaxes.',
  },
  rosetta: { fr: 'Même idée, deux syntaxes', en: 'Same idea, two syntaxes' },
  idea: { fr: 'Idée', en: 'Idea' },
  itsLines: { fr: 'Ses lignes', en: 'Its lines' },
} satisfies Record<string, Localized>

export interface RosettaRow {
  idea: Localized
  github: string
  gitlab: string
  stations: StationKey[]
}

export const rosetta: RosettaRow[] = [
  { idea: { fr: 'Quand démarrer', en: 'When to start' }, github: 'on:', gitlab: 'workflow: rules:', stations: ['trigger'] },
  { idea: { fr: 'Sur quelle machine', en: 'On which machine' }, github: 'runs-on:', gitlab: 'image:', stations: ['build'] },
  { idea: { fr: 'Les commandes', en: 'The commands' }, github: 'steps: - run:', gitlab: 'script:', stations: ['build', 'test'] },
  { idea: { fr: 'Dans quel ordre', en: 'In what order' }, github: 'needs:', gitlab: 'stages:', stations: ['deploy'] },
  {
    idea: { fr: 'Passer des fichiers', en: 'Pass files along' },
    github: 'upload-artifact',
    gitlab: 'artifacts: paths:',
    stations: ['artifact'],
  },
  { idea: { fr: 'Où déployer', en: 'Where to deploy' }, github: 'environment:', gitlab: 'environment:', stations: ['deploy'] },
]
