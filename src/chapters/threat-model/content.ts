import type { LogLine } from '../../data/stacks'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { intro: 0, code: 1, tooling: 2, secrets: 3, challenge: 4 } as const

export type PieceKey = 'repo' | 'deps' | 'tools' | 'runner' | 'secrets' | 'registry' | 'prod'

export interface Piece {
  key: PieceKey
  name: Localized
  threat: Localized
  incident?: { text: Localized; label: Localized; url: string }
  defense: Localized
}

const SOURCES = {
  php: 'https://www.welivesecurity.com/2021/03/30/backdoor-php-source-code-git-server-breach/',
  eventStream: 'https://blog.npmjs.org/post/180565383195/details-about-the-event-stream-incident',
  codecov: 'https://about.codecov.io/security-update/',
  sunspot: 'https://www.crowdstrike.com/blog/sunspot-malware-technical-analysis/',
  circleci: 'https://circleci.com/blog/jan-4-2023-incident-report/',
}

export const pieces: Piece[] = [
  {
    key: 'repo',
    name: { fr: 'Dépôt', en: 'Repository' },
    threat: {
      fr: 'Pousser du code malveillant avec un compte volé ou un serveur Git compromis. Si la branche principale n’exige pas de revue, ce code part en prod comme n’importe quel commit.',
      en: 'Push malicious code with a stolen account or a compromised Git server. If the main branch requires no review, that code ships like any other commit.',
    },
    incident: {
      text: {
        fr: 'En mars 2021, deux commits contenant une porte dérobée sont apparus dans le dépôt de PHP, sous les noms de deux mainteneurs. Ils ont été repérés et retirés avant toute version publiée.',
        en: 'In March 2021, two commits containing a backdoor appeared in the PHP repository, under the names of two maintainers. They were spotted and reverted before any release.',
      },
      label: { fr: 'ESET, 30 mars 2021', en: 'ESET, 30 March 2021' },
      url: SOURCES.php,
    },
    defense: {
      fr: 'Revue obligatoire sur la branche principale, double authentification, commits signés. Lignes 3 et 4.',
      en: 'Required review on the main branch, two-factor authentication, signed commits. Lines 3 and 4.',
    },
  },
  {
    key: 'deps',
    name: { fr: 'Dépendances', en: 'Dependencies' },
    threat: {
      fr: 'Publier une version piégée d’un paquet que vous utilisez, ou d’un paquet au nom très proche. Le code entre à l’installation, sans passer par votre revue.',
      en: 'Publish a trapped version of a package you use, or of one with a very similar name. The code comes in at install time, without going through your review.',
    },
    incident: {
      text: {
        fr: 'En 2018, le nouveau mainteneur du paquet npm event-stream lui a ajouté une dépendance qui cherchait à voler les portefeuilles bitcoin d’une application précise, Copay.',
        en: 'In 2018, the new maintainer of the npm package event-stream added a dependency that tried to steal the bitcoin wallets of one specific application, Copay.',
      },
      label: { fr: 'npm, novembre 2018', en: 'npm, November 2018' },
      url: SOURCES.eventStream,
    },
    defense: {
      fr: 'Fichier de verrouillage, scan des dépendances, vérification des noms de paquets. Chapitres 2.5, 3.1 et 3.2.',
      en: 'Lock file, dependency scanning, checking package names. Chapters 2.5, 3.1 and 3.2.',
    },
  },
  {
    key: 'tools',
    name: { fr: 'Outils tiers', en: 'Third-party tools' },
    threat: {
      fr: 'Modifier un outil que le pipeline télécharge à chaque exécution : une action, un script d’installation, un plugin. Il tourne avec tous les droits du job.',
      en: 'Tamper with a tool the pipeline downloads on every run: an action, an install script, a plugin. It runs with all the rights of the job.',
    },
    incident: {
      text: {
        fr: 'De janvier à avril 2021, le script d’upload de Codecov, utilisé dans des milliers de pipelines, a été modifié pour envoyer leurs variables d’environnement vers un serveur de l’attaquant.',
        en: 'From January to April 2021, the Codecov upload script, used in thousands of pipelines, was modified to send their environment variables to an attacker’s server.',
      },
      label: { fr: 'Codecov, 15 avril 2021', en: 'Codecov, 15 April 2021' },
      url: SOURCES.codecov,
    },
    defense: {
      fr: 'Épingler les outils sur une version exacte et vérifier leur empreinte. Chapitre 3.3.',
      en: 'Pin tools to an exact version and check their checksum. Chapter 3.3.',
    },
  },
  {
    key: 'runner',
    name: { fr: 'Runner', en: 'Runner' },
    threat: {
      fr: 'Prendre la main sur la machine qui construit et modifier le code au moment de la compilation. Le dépôt reste propre, la relecture ne voit rien.',
      en: 'Take over the machine that builds and change the code at compile time. The repository stays clean, and the review sees nothing.',
    },
    incident: {
      text: {
        fr: 'En 2020, un programme caché sur un serveur de build de SolarWinds remplaçait un fichier source pendant la compilation du logiciel Orion. Les mises à jour, signées par l’éditeur, contenaient une porte dérobée installée par des milliers de clients.',
        en: 'In 2020, a hidden program on a SolarWinds build server swapped a source file while the Orion software was being compiled. The updates, signed by the vendor, contained a backdoor installed by thousands of customers.',
      },
      label: { fr: 'CrowdStrike, janvier 2021', en: 'CrowdStrike, January 2021' },
      url: SOURCES.sunspot,
    },
    defense: {
      fr: 'Runners éphémères recréés à chaque job, et provenance du build vérifiable. Chapitre 4.3.',
      en: 'Ephemeral runners recreated for every job, and verifiable build provenance. Chapter 4.3.',
    },
  },
  {
    key: 'secrets',
    name: { fr: 'Secrets', en: 'Secrets' },
    threat: {
      fr: 'Lire les clés que le pipeline utilise : accès au cloud, à la base de données, jetons de déploiement. L’attaquant n’a pas besoin de modifier le code, il se sert directement.',
      en: 'Read the keys the pipeline uses: cloud access, database access, deploy tokens. The attacker does not need to change any code, they help themselves.',
    },
    incident: {
      text: {
        fr: 'En janvier 2023, CircleCI a demandé à tous ses clients de changer tous les secrets stockés sur sa plateforme, après qu’un attaquant a volé la session d’un employé.',
        en: 'In January 2023, CircleCI asked all its customers to rotate every secret stored on its platform, after an attacker stole an employee’s session.',
      },
      label: { fr: 'CircleCI, 13 janvier 2023', en: 'CircleCI, 13 January 2023' },
      url: SOURCES.circleci,
    },
    defense: {
      fr: 'Secrets à durée de vie courte et limités au strict nécessaire. Chapitres 2.3 et 4.1.',
      en: 'Short-lived secrets limited to what is strictly needed. Chapters 2.3 and 4.1.',
    },
  },
  {
    key: 'registry',
    name: { fr: 'Registre', en: 'Registry' },
    threat: {
      fr: 'Remplacer un artefact déjà testé par une version modifiée, entre le build et le déploiement. Le déploiement installe ce qu’il trouve sous ce nom.',
      en: 'Replace an already tested artifact with a modified one, between the build and the deploy. The deploy installs whatever it finds under that name.',
    },
    defense: {
      fr: 'Signer l’artefact au build et vérifier la signature avant de déployer. Chapitre 4.3.',
      en: 'Sign the artifact at build time and check the signature before deploying. Chapter 4.3.',
    },
  },
  {
    key: 'prod',
    name: { fr: 'Prod', en: 'Prod' },
    threat: {
      fr: 'La cible finale : les données et l’argent des clients. Elle est atteinte dès que l’attaquant peut faire déployer son code ou utiliser les droits de déploiement du pipeline.',
      en: 'The final target: customer data and money. It is reached as soon as the attacker can get their code deployed or use the pipeline’s deploy rights.',
    },
    defense: {
      fr: 'Donner au pipeline le moins de droits possible sur la prod. Chapitre 4.1.',
      en: 'Give the pipeline as few rights on production as possible. Chapter 4.1.',
    },
  },
]

/** What the attacker touches at each step, and which way the arrow goes. */
export const attacksOfStep: Record<number, { piece: PieceKey; exfil?: boolean }[]> = {
  [STEP.code]: [{ piece: 'repo' }, { piece: 'deps' }],
  [STEP.tooling]: [{ piece: 'tools' }, { piece: 'runner' }],
  [STEP.secrets]: [{ piece: 'secrets', exfil: true }],
}

/** Console story of each step. */
export const storyOfStep: Record<number, { fr: LogLine[]; en: LogLine[] }> = {
  [STEP.intro]: {
    fr: [
      { text: 'pipeline : accès au code, aux secrets et aux droits de déploiement', tone: 'cmd' },
      { text: 'attaquant : veut faire tourner son code en prod, ou repartir avec les secrets', tone: 'warn' },
    ],
    en: [
      { text: 'pipeline: access to the code, the secrets and the deploy rights', tone: 'cmd' },
      { text: 'attacker: wants their code running in prod, or to leave with the secrets', tone: 'warn' },
    ],
  },
  [STEP.code]: {
    fr: [
      { text: 'attaquant → main : commit 9f3e1c2 « fix typo » (compte volé, pas de revue exigée)', tone: 'fail' },
      { text: 'pipeline  : build ✓  tests ✓', tone: 'ok' },
      { text: 'prod      : le code de l’attaquant est en ligne', tone: 'fail' },
    ],
    en: [
      { text: 'attacker → main: commit 9f3e1c2 "fix typo" (stolen account, no review required)', tone: 'fail' },
      { text: 'pipeline : build ✓  tests ✓', tone: 'ok' },
      { text: 'prod     : the attacker’s code is live', tone: 'fail' },
    ],
  },
  [STEP.tooling]: {
    fr: [
      { text: 'dépôt     : code relu, propre', tone: 'ok' },
      { text: 'runner    : un fichier source est remplacé pendant la compilation, puis restauré', tone: 'fail' },
      { text: 'prod      : l’artefact signé contient une porte dérobée', tone: 'fail' },
    ],
    en: [
      { text: 'repo     : reviewed code, clean', tone: 'ok' },
      { text: 'runner   : a source file is swapped during the build, then restored', tone: 'fail' },
      { text: 'prod     : the signed artifact contains a backdoor', tone: 'fail' },
    ],
  },
  [STEP.secrets]: {
    fr: [
      { text: 'secrets   : AWS_ACCESS_KEY_ID, DATABASE_URL envoyés vers un serveur inconnu', tone: 'fail' },
      { text: 'pipeline  : build ✓  tests ✓  déploiement ✓', tone: 'ok' },
      { text: 'prod      : rien n’a changé, mais l’attaquant a les clés', tone: 'warn' },
    ],
    en: [
      { text: 'secrets  : AWS_ACCESS_KEY_ID, DATABASE_URL sent to an unknown server', tone: 'fail' },
      { text: 'pipeline : build ✓  tests ✓  deploy ✓', tone: 'ok' },
      { text: 'prod     : nothing changed, but the attacker has the keys', tone: 'warn' },
    ],
  },
}

export interface Scenario {
  text: Localized
  answer: PieceKey
  explain: Localized
}

export const scenarios: Scenario[] = [
  {
    text: {
      fr: 'Un paquet très utilisé change de mainteneur. Sa nouvelle version ajoute du code qui s’exécute à l’installation, dans votre build.',
      en: 'A widely used package gets a new maintainer. Its new version adds code that runs at install time, inside your build.',
    },
    answer: 'deps',
    explain: {
      fr: 'L’attaquant est entré par une dépendance : votre code n’a pas changé, mais ce que vous installez, si.',
      en: 'The attacker came in through a dependency: your code did not change, but what you install did.',
    },
  },
  {
    text: {
      fr: 'Après les tests, quelqu’un remplace l’image validée par une image modifiée, en gardant exactement le même nom et le même tag.',
      en: 'After the tests, someone replaces the validated image with a modified one, keeping exactly the same name and tag.',
    },
    answer: 'registry',
    explain: {
      fr: 'Le registre : le déploiement récupère l’image par son nom, sans vérifier que c’est bien celle qui a été testée.',
      en: 'The registry: the deploy fetches the image by name, without checking it is the one that was tested.',
    },
  },
  {
    text: {
      fr: 'Un runner auto-hébergé est partagé entre plusieurs projets et n’est jamais nettoyé. Un job laisse un programme qui modifie les builds suivants.',
      en: 'A self-hosted runner is shared between several projects and never cleaned. One job leaves a program behind that alters the next builds.',
    },
    answer: 'runner',
    explain: {
      fr: 'Le runner : la machine de build garde un état d’un job à l’autre. Un runner recréé à chaque job aurait effacé le programme.',
      en: 'The runner: the build machine keeps state from one job to the next. A runner recreated for every job would have wiped the program.',
    },
  },
]

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Les pièces', en: 'The parts' },
    title: { fr: 'Le pipeline vu par un attaquant', en: 'The pipeline as an attacker sees it' },
    text: {
      fr: 'Un pipeline a accès au code, aux secrets et aux droits de déploiement. Pour un attaquant, c’est un chemin vers la prod. Le modèle de menace consiste à passer chaque pièce en revue et à se demander ce qu’on pourrait en faire. Cliquez les pièces pour le voir.',
      en: 'A pipeline has access to the code, the secrets and the deploy rights. For an attacker, it is a road to production. A threat model means going through each part and asking what could be done with it. Click the parts to see.',
    },
    keyIdea: {
      fr: 'Un attaquant vise deux choses : faire tourner son code en prod, ou repartir avec les secrets.',
      en: 'An attacker is after two things: getting their code to run in production, or leaving with the secrets.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Par le code', en: 'Via the code' },
    title: { fr: 'Entrer par le code', en: 'Getting in through the code' },
    text: {
      fr: 'Première porte : ce qui entre dans le build. Un commit poussé avec un compte volé, ou une dépendance piégée. Le pipeline fait son travail normalement et livre le code de l’attaquant.',
      en: 'First door: what goes into the build. A commit pushed with a stolen account, or a trapped dependency. The pipeline does its job as usual and ships the attacker’s code.',
    },
    keyIdea: {
      fr: 'Le pipeline ne sait pas qui a écrit le code. Il construit et déploie ce qu’on lui donne.',
      en: 'The pipeline does not know who wrote the code. It builds and deploys whatever it is given.',
    },
    kind: 'concept',
    source: {
      label: { fr: 'ESET : porte dérobée dans le dépôt de PHP (2021)', en: 'ESET: backdoor in the PHP repository (2021)' },
      url: SOURCES.php,
    },
  },
  {
    short: { fr: 'Par l’outillage', en: 'Via the tooling' },
    title: { fr: 'Entrer par l’outillage', en: 'Getting in through the tooling' },
    text: {
      fr: 'Deuxième porte : les outils qui fabriquent l’artefact. Si le runner ou un outil téléchargé pendant le build est compromis, le code relu peut être propre et l’artefact modifié quand même.',
      en: 'Second door: the tools that make the artifact. If the runner or a tool downloaded during the build is compromised, the reviewed code can be clean and the artifact still be modified.',
    },
    keyIdea: {
      fr: 'Relire le code ne suffit pas à garantir l’artefact : il faut aussi pouvoir faire confiance à la machine qui le construit.',
      en: 'Reviewing the code does not guarantee the artifact: you also need to trust the machine that builds it.',
    },
    kind: 'concept',
    source: {
      label: { fr: 'CrowdStrike : SUNSPOT, l’implant du build SolarWinds', en: 'CrowdStrike: SUNSPOT, the SolarWinds build implant' },
      url: SOURCES.sunspot,
    },
  },
  {
    short: { fr: 'Les secrets', en: 'The secrets' },
    title: { fr: 'Repartir avec les secrets', en: 'Leaving with the secrets' },
    text: {
      fr: 'Troisième porte : le pipeline détient des clés. Ici, la rame arrive en prod sans problème, tout est vert. Mais pendant le build, un outil a envoyé les variables d’environnement ailleurs.',
      en: 'Third door: the pipeline holds keys. Here the train reaches production without trouble, everything is green. But during the build, a tool sent the environment variables somewhere else.',
    },
    keyIdea: {
      fr: 'Un pipeline tout vert peut quand même avoir fuité ses secrets. Il faut les limiter, et savoir les changer vite.',
      en: 'An all-green pipeline can still have leaked its secrets. Keep them limited, and be ready to change them quickly.',
    },
    kind: 'concept',
    source: {
      label: { fr: 'Codecov : avis de sécurité (avril 2021)', en: 'Codecov: security notice (April 2021)' },
      url: SOURCES.codecov,
    },
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : par où est-il entré ?', en: 'Challenge: where did they get in?' },
    text: {
      fr: 'Trois attaques sont décrites. Pour chacune, cliquez sur le schéma la pièce par laquelle l’attaquant est entré.',
      en: 'Three attacks are described. For each one, click on the diagram the part the attacker got in through.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Les pièces d’un pipeline et ce qu’elles détiennent', en: 'The parts of a pipeline and what they hold' }, step: STEP.intro },
  {
    text: { fr: 'Comment du code malveillant arrive jusqu’en prod', en: 'How malicious code makes it to production' },
    step: STEP.code,
  },
  {
    text: { fr: 'Pourquoi le build lui-même doit être protégé', en: 'Why the build itself must be protected' },
    step: STEP.tooling,
  },
  {
    text: { fr: 'Pourquoi un pipeline vert peut avoir fuité ses secrets', en: 'Why a green pipeline can still have leaked its secrets' },
    step: STEP.secrets,
  },
]

export const text = {
  attacker: { fr: 'attaquant', en: 'attacker' },
  unknownServer: { fr: 'serveur inconnu', en: 'unknown server' },
  story: { fr: 'déroulé', en: 'timeline' },
  attack: { fr: 'Attaque', en: 'Attack' },
  pickPiece: {
    fr: 'Cliquez sur le schéma la pièce par laquelle l’attaquant est entré.',
    en: 'Click on the diagram the part the attacker got in through.',
  },
  wrongPiece: {
    fr: 'Ce n’est pas par là qu’il est entré. Demandez-vous où le code ou le fichier a été modifié en premier.',
    en: 'That is not where they got in. Ask yourself where the code or the file was changed first.',
  },
  next: { fr: 'Attaque suivante', en: 'Next attack' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Défi réussi. Ce chapitre est terminé, la station est validée sur le plan.',
    en: 'Challenge solved. This chapter is complete and the station is checked on the map.',
  },
  restart: { fr: 'Recommencer', en: 'Start over' },
  inspectHint: {
    fr: 'Cliquez une pièce du schéma pour voir ce qu’un attaquant pourrait en faire.',
    en: 'Click a part of the diagram to see what an attacker could do with it.',
  },
  threat: { fr: 'Ce qu’un attaquant peut faire', en: 'What an attacker can do' },
  incident: { fr: 'C’est arrivé', en: 'It happened' },
  defense: { fr: 'Comment s’en protéger', en: 'How to protect it' },
} satisfies Record<string, Localized>
