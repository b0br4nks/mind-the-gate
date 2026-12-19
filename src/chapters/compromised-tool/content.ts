import type { DetailNotes } from '../../components/ui/PlainDetail'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { borrow: 0, label: 1, print: 2, update: 3, challenge: 4 } as const

/** The tool is made up for the chapter. */
export const tool: Localized = { fr: 'rapport-tests', en: 'test-report' }

export const steps: ChapterStep[] = [
  {
    short: { fr: 'L’emprunt', en: 'The loan' },
    title: { fr: 'Un outil emprunté à d’autres', en: 'A tool borrowed from others' },
    text: {
      fr: 'Un pipeline utilise des outils écrits par des inconnus : mettre un rapport en forme, envoyer un message, préparer une machine. Ici, « rapport-tests » est appelé à chaque passage, à la station Tests.',
      en: 'A pipeline uses tools written by strangers: formatting a report, sending a message, preparing a machine. Here, "test-report" is called on every run, at the Tests station.',
    },
    keyIdea: {
      fr: 'L’outil est téléchargé à chaque passage et travaille avec les clés du pipeline à portée de main. L’équipe dépend donc de ses auteurs et de la façon dont ils protègent leur compte.',
      en: 'The tool is downloaded on every run and works with the pipeline’s keys within reach. The team therefore depends on its authors and on how well they protect their account.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'L’étiquette', en: 'The label' },
    title: { fr: 'L’étiquette change de place', en: 'The label moves' },
    text: {
      fr: 'Un attaquant a volé l’accès au compte de l’outil. Il ajoute une version piégée, puis y déplace l’étiquette « v2 ». Faites le geste à sa place et regardez le passage suivant.',
      en: 'An attacker has stolen access to the tool’s account. They add a trapped version, then move the "v2" label onto it. Make the move yourself and watch the next run.',
    },
    keyIdea: {
      fr: 'En mars 2025, c’est arrivé à tj-actions/changed-files, un outil utilisé par plus de 23 000 projets. Les clés des pipelines se sont retrouvées écrites dans leurs journaux, parfois publics.',
      en: 'In March 2025, this happened to tj-actions/changed-files, a tool used by more than 23,000 projects. The pipelines’ keys ended up written in their logs, some of them public.',
    },
    kind: 'practice',
    source: {
      label: { fr: 'GitHub, alerte CVE-2025-30066', en: 'GitHub, advisory CVE-2025-30066' },
      url: 'https://github.com/advisories/GHSA-mrrh-fwg8-r2c3',
    },
  },
  {
    short: { fr: 'L’empreinte', en: 'The fingerprint' },
    title: { fr: 'Désigner l’outil sans se tromper', en: 'Naming the tool without doubt' },
    text: {
      fr: 'La version piégée est en place. La recette peut désigner un outil de trois façons : essayez chacune et regardez quelle version le pipeline reçoit.',
      en: 'The trapped version is in place. The recipe can name a tool in three ways: try each one and watch which version the pipeline receives.',
    },
    keyIdea: {
      fr: 'Une empreinte est calculée à partir du contenu de l’outil. Si un seul caractère change, l’empreinte change aussi, donc un attaquant ne peut pas la réutiliser pour une version piégée.',
      en: 'A fingerprint is computed from the tool’s content. If a single character changes, the fingerprint changes too, so an attacker cannot reuse it for a trapped version.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Le bon rythme', en: 'The right pace' },
    title: { fr: 'Rester à jour sans se précipiter', en: 'Staying current without rushing' },
    text: {
      fr: 'Une empreinte figée ne suit plus les nouvelles versions, même quand elles corrigent une faille. Un robot peut les proposer, une personne les accepte. Choisissez quand elle accepte.',
      en: 'A frozen fingerprint no longer follows new versions, even when they fix a flaw. A robot can propose them, a person accepts them. Choose when they accept.',
    },
    keyIdea: {
      fr: 'Une version piégée est souvent découverte en quelques heures ou quelques jours, donc attendre un peu évite de l’installer. Une correction de sécurité urgente doit en revanche être vérifiée et installée tout de suite.',
      en: 'A trapped version is often discovered within hours or days, so waiting a little avoids installing it. An urgent security fix, however, has to be checked and installed right away.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : qui doit changer ses clés ?', en: 'Challenge: who has to change their keys?' },
    text: {
      fr: 'Une alerte vient d’arriver et votre entreprise a cinq projets. Cliquez uniquement ceux dont les clés ont pu être volées.',
      en: 'An alert has just come in and your company has five projects. Click only the ones whose keys may have been stolen.',
    },
    keyIdea: {
      fr: 'Pour faire le tri, demandez-vous si le projet utilise cet outil, comment il le désigne et s’il a tourné pendant l’attaque.',
      en: 'To sort them, ask whether the project uses this tool, how it names it, and whether it ran during the attack.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Ce qu’un outil emprunté peut voir', en: 'What a borrowed tool can see' }, step: STEP.borrow },
  { text: { fr: 'Comment une étiquette déplacée piège des milliers de projets', en: 'How a moved label traps thousands of projects' }, step: STEP.label },
  { text: { fr: 'La différence entre étiquette, numéro et empreinte', en: 'The difference between label, number and fingerprint' }, step: STEP.print },
  { text: { fr: 'À quel rythme accepter les nouvelles versions', en: 'How fast to accept new versions' }, step: STEP.update },
]

/** The versions of the tool, drawn as a small line of its own. */
export interface ToolVersion {
  key: string
  name: Localized
  trapped?: boolean
}
export const toolVersions: ToolVersion[] = [
  { key: 'jan', name: { fr: 'janvier', en: 'January' } },
  { key: 'march', name: { fr: 'mars', en: 'March' } },
  { key: 'trap', name: { fr: 'piégée', en: 'trapped' }, trapped: true },
]
/** Same line, a few days later: the trapped version was found and replaced. */
export const updateVersions: ToolVersion[] = [
  { key: 'march', name: { fr: '3 mars', en: '3 March' } },
  { key: 'trap', name: { fr: '10 avril', en: '10 April' }, trapped: true },
  { key: 'fixed', name: { fr: '12 avril', en: '12 April' } },
]

export type Tone = 'ok' | 'warn' | 'fail'
/** `at` is the station the train must have reached (0 start, 1 code, 2 build, 3 tests, 4 package, 5 prod). */
export interface StoryLine {
  at: number
  tone: Tone
  text: Localized
}

export const borrowStory: StoryLine[] = [
  { at: 0, tone: 'ok', text: { fr: 'La recette du pipeline dit : « utiliser rapport-tests, étiquette v2 ».', en: 'The pipeline recipe says: "use test-report, label v2".' } },
  { at: 3, tone: 'ok', text: { fr: 'Aujourd’hui, l’étiquette v2 est posée sur la version de mars. Le pipeline la télécharge et la lance.', en: 'Today, the v2 label sits on the March version. The pipeline downloads it and runs it.' } },
  { at: 3, tone: 'warn', text: { fr: 'Pendant ce temps, les clés de l’hébergement et de la base sont sur la même machine.', en: 'Meanwhile, the hosting and database keys are on the same machine.' } },
  { at: 5, tone: 'ok', text: { fr: 'Le rapport est prêt, la version part en prod.', en: 'The report is ready, the release goes to production.' } },
]

export const labelStory: StoryLine[] = [
  { at: 0, tone: 'ok', text: { fr: 'Votre projet n’a pas changé, ni son code ni sa recette.', en: 'Your project has not changed, neither its code nor its recipe.' } },
  { at: 3, tone: 'fail', text: { fr: 'Le pipeline demande « v2 » et reçoit la version piégée.', en: 'The pipeline asks for "v2" and receives the trapped version.' } },
  { at: 3, tone: 'fail', text: { fr: 'L’outil copie les clés et les livre à l’attaquant.', en: 'The tool copies the keys and hands them to the attacker.' } },
  { at: 5, tone: 'ok', text: { fr: 'Le rapport s’affiche normalement, tout est vert.', en: 'The report shows up as usual, everything is green.' } },
]

export type Ref = 'label' | 'number' | 'print'
export const REFS: Ref[] = ['label', 'number', 'print']

export const refs: Record<Ref, { name: Localized; flag: string; target: string; text: Localized }> = {
  label: {
    name: { fr: 'L’étiquette v2', en: 'The v2 label' },
    flag: 'v2',
    target: 'trap',
    text: {
      fr: 'L’étiquette se déplace d’un geste, par toute personne qui tient le compte de l’outil. Le pipeline reçoit la version piégée.',
      en: 'The label moves in one gesture, by anyone who holds the tool’s account. The pipeline receives the trapped version.',
    },
  },
  number: {
    name: { fr: 'Le numéro exact v2.1.0', en: 'The exact number v2.1.0' },
    flag: 'v2.1.0',
    target: 'trap',
    text: {
      fr: 'Le numéro paraît précis, mais c’est aussi une étiquette. En mars 2025, l’attaquant a déplacé les anciens numéros en même temps que les autres.',
      en: 'The number looks precise, but it is a label too. In March 2025, the attacker moved the old numbers along with the rest.',
    },
  },
  print: {
    name: { fr: 'L’empreinte', en: 'The fingerprint' },
    flag: '7c1e…',
    target: 'march',
    text: {
      fr: 'L’empreinte 7c1e… ne peut désigner que la version de mars. Même si l’attaquant déplace toutes les étiquettes, le pipeline reçoit toujours le même outil.',
      en: 'Fingerprint 7c1e… can only mean the March version. Even if the attacker moves every label, the pipeline still receives the same tool.',
    },
  },
}

export type Pace = 'never' | 'now' | 'week'
export const PACES: Pace[] = ['never', 'now', 'week']

export const paces: Record<Pace, { name: Localized; target: string; tone: 'pass' | 'warn' | 'block'; status: Localized; text: Localized }> = {
  never: {
    name: { fr: 'Jamais', en: 'Never' },
    target: 'march',
    tone: 'warn',
    status: { fr: 'vieillit', en: 'getting old' },
    text: {
      fr: 'Le pipeline garde la version du 3 mars. Elle a depuis une faille connue, que la version du 12 avril corrige.',
      en: 'The pipeline keeps the 3 March version. It now has a known flaw, which the 12 April version fixes.',
    },
  },
  now: {
    name: { fr: 'Dès la sortie', en: 'On release day' },
    target: 'trap',
    tone: 'block',
    status: { fr: 'clés volées', en: 'keys stolen' },
    text: {
      fr: 'Le robot propose la version du 10 avril, quelqu’un clique « accepter » dans l’heure. Elle était piégée, et personne ne le savait encore.',
      en: 'The robot proposes the 10 April version, someone clicks "accept" within the hour. It was trapped, and nobody knew yet.',
    },
  },
  week: {
    name: { fr: 'Après une semaine', en: 'After a week' },
    target: 'fixed',
    tone: 'pass',
    status: { fr: 'à jour et propre', en: 'current and clean' },
    text: {
      fr: 'Entre-temps, la version du 10 avril a été signalée et retirée. Le robot propose celle du 12 avril, propre et à jour.',
      en: 'In the meantime, the 10 April version was reported and removed. The robot proposes the 12 April one, clean and current.',
    },
  },
}

export interface Project {
  key: string
  name: Localized
  uses: Localized
  run: Localized
  hit: boolean
  explain: Localized
}

export const projects: Project[] = [
  {
    key: 'shop',
    name: { fr: 'Boutique', en: 'Shop' },
    uses: { fr: 'rapport-tests, étiquette v2', en: 'test-report, label v2' },
    run: { fr: 'mardi 14 h', en: 'Tuesday 2 pm' },
    hit: true,
    explain: { fr: 'L’étiquette pointait vers la version piégée à 14 h : les clés de la boutique sont à changer.', en: 'At 2 pm the label pointed to the trapped version: the shop’s keys must be changed.' },
  },
  {
    key: 'site',
    name: { fr: 'Site vitrine', en: 'Website' },
    uses: { fr: 'rapport-tests, par empreinte', en: 'test-report, by fingerprint' },
    run: { fr: 'mardi 11 h', en: 'Tuesday 11 am' },
    hit: false,
    explain: { fr: 'Il a tourné pendant l’attaque, mais son empreinte désigne toujours la version saine.', en: 'It ran during the attack, but its fingerprint still means the healthy version.' },
  },
  {
    key: 'app',
    name: { fr: 'Appli mobile', en: 'Mobile app' },
    uses: { fr: 'rapport-tests, étiquette v2', en: 'test-report, label v2' },
    run: { fr: 'lundi 18 h', en: 'Monday 6 pm' },
    hit: false,
    explain: { fr: 'Son dernier passage date de la veille de l’attaque : elle a reçu la version saine.', en: 'Its last run was the day before the attack: it received the healthy version.' },
  },
  {
    key: 'billing',
    name: { fr: 'Factures', en: 'Invoices' },
    uses: { fr: 'rapport-tests, numéro v2.1.0', en: 'test-report, number v2.1.0' },
    run: { fr: 'mardi 15 h', en: 'Tuesday 3 pm' },
    hit: true,
    explain: { fr: 'Le numéro exact a été déplacé lui aussi : les clés de la facturation sont à changer.', en: 'The exact number was moved too: the invoicing keys must be changed.' },
  },
  {
    key: 'intranet',
    name: { fr: 'Intranet', en: 'Intranet' },
    uses: { fr: 'envoi-message, étiquette v3', en: 'send-message, label v3' },
    run: { fr: 'mardi 12 h', en: 'Tuesday noon' },
    hit: false,
    explain: { fr: 'Il utilise un autre outil, que l’alerte ne concerne pas.', en: 'It uses another tool, which the alert does not mention.' },
  },
]
export const HITS = projects.filter((p) => p.hit).length

export const roles: Record<string, { name: Localized; body: Localized }> = {
  code: {
    name: { fr: 'Code', en: 'Code' },
    body: { fr: 'Le code du projet et la recette de son pipeline. La recette nomme les outils à emprunter.', en: 'The project’s code and its pipeline recipe. The recipe names the tools to borrow.' },
  },
  build: {
    name: { fr: 'Construction', en: 'Build' },
    body: { fr: 'La machine assemble l’application.', en: 'The machine assembles the application.' },
  },
  tests: {
    name: { fr: 'Tests', en: 'Tests' },
    body: { fr: 'C’est ici que l’outil emprunté est téléchargé et lancé, sur la machine qui détient les clés.', en: 'This is where the borrowed tool is downloaded and run, on the machine that holds the keys.' },
  },
  package: {
    name: { fr: 'Paquet', en: 'Package' },
    body: { fr: 'L’application est emballée, prête à être installée.', en: 'The application is packed, ready to be installed.' },
  },
  prod: {
    name: { fr: 'Prod', en: 'Prod' },
    body: { fr: 'L’application utilisée par les clients.', en: 'The application customers use.' },
  },
  tool: {
    name: tool,
    body: { fr: 'Un outil gratuit entretenu par quelques bénévoles. Chaque station de sa ligne est une version de son contenu.', en: 'A free tool maintained by a few volunteers. Each station on its line is a version of its content.' },
  },
}

export const notes: DetailNotes = {
  hint: { fr: 'Cliquez une station pour voir son rôle.', en: 'Click a station to see its role.' },
  why: {
    fr: 'Une seule attaque sur un outil populaire atteint des milliers d’entreprises à la fois, sans toucher à leur code. Leur pipeline reste vert, donc elles ne remarquent rien.',
    en: 'A single attack on a popular tool reaches thousands of companies at once, without touching their code. Their pipeline stays green, so they do not notice anything.',
  },
  ask: [
    { fr: 'Combien d’outils externes nos pipelines utilisent-ils ?', en: 'How many outside tools do our pipelines use?' },
    { fr: 'Sont-ils désignés par une empreinte, ou par une étiquette ?', en: 'Are they named by fingerprint, or by label?' },
    { fr: 'En cas d’alerte, en combien de temps savons-nous quels projets sont touchés ?', en: 'If an alert comes in, how long do we need to know which projects are affected?' },
  ],
  tools: {
    fr: 'Dependabot et Renovate proposent les nouvelles versions avec leur empreinte, après un délai réglable. GitHub peut imposer les empreintes à toute une organisation.',
    en: 'Dependabot and Renovate propose new versions with their fingerprint, after a delay you can set. GitHub can require fingerprints across a whole organisation.',
  },
  terms: {
    fr: 'outil emprunté : action GitHub, composant GitLab CI|étiquette : tag Git|empreinte : SHA de commit|robot de mise à jour : Dependabot, Renovate|délai d’attente : cooldown',
    en: 'borrowed tool: GitHub action, GitLab CI component|label: Git tag|fingerprint: commit SHA|update robot: Dependabot, Renovate|waiting period: cooldown',
  },
}

export const text = {
  story: { fr: 'Ce qui se passe', en: 'What happens' },
  attacker: { fr: 'Chez l’attaquant', en: 'On the attacker’s side' },
  attackerText: {
    fr: 'La version piégée est prête. Il reste à y poser l’étiquette que tout le monde utilise.',
    en: 'The trapped version is ready. All that is left is to put the label everyone uses on it.',
  },
  moveLabel: { fr: 'Déplacer l’étiquette v2', en: 'Move the v2 label' },
  server: { fr: 'Serveur inconnu', en: 'Unknown server' },
  refLabel: { fr: 'Façon de désigner l’outil', en: 'How the tool is named' },
  askRef: { fr: 'Choisissez comment la recette désigne l’outil.', en: 'Choose how the recipe names the tool.' },
  received: { fr: 'Version reçue', en: 'Version received' },
  trapped: { fr: 'piégée', en: 'trapped' },
  healthy: { fr: 'saine', en: 'healthy' },
  running: { fr: 'Passage en cours.', en: 'Run in progress.' },
  paceLabel: { fr: 'Accepter les nouvelles versions', en: 'Accept new versions' },
  askPace: { fr: 'Choisissez quand accepter les nouvelles versions.', en: 'Choose when to accept new versions.' },
  result: { fr: 'Un mois plus tard', en: 'A month later' },
  alert: { fr: 'Alerte', en: 'Alert' },
  alertText: {
    fr: '« rapport-tests » a été piégé mardi, de 10 h à 16 h. Toutes ses étiquettes et tous ses numéros ont été déplacés.',
    en: '"test-report" was trapped on Tuesday, from 10 am to 4 pm. All its labels and all its numbers were moved.',
  },
  askProjects: { fr: 'Cliquez les projets touchés.', en: 'Click the affected projects.' },
  solved: {
    fr: 'Défi réussi : deux projets changent leurs clés, les trois autres peuvent continuer. Le tri a pris une minute parce que la liste des outils existait déjà.',
    en: 'Challenge solved: two projects change their keys, the other three can carry on. Sorting took a minute because the list of tools already existed.',
  },
} as const
