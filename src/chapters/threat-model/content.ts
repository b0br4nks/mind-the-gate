import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { intro: 0, code: 1, tooling: 2, secrets: 3, challenge: 4 } as const

export type PieceKey = 'repo' | 'deps' | 'tools' | 'runner' | 'secrets' | 'registry' | 'prod'

export interface Piece {
  key: PieceKey
  name: Localized
  /** The name the team uses, shown muted in the Detail tab. */
  tech?: string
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
    name: { fr: 'Code', en: 'Code' },
    tech: 'repository (Git)',
    threat: {
      fr: 'Ajouter du code malveillant avec le compte volé d’un développeur, ou en piratant le serveur qui garde le code. Si personne n’est obligé de relire, ce code part en prod comme n’importe quel changement.',
      en: 'Add malicious code with a developer’s stolen account, or by hacking the server that holds the code. If nobody has to review it, that code ships like any other change.',
    },
    incident: {
      text: {
        fr: 'En mars 2021, deux changements contenant une porte dérobée sont apparus dans le code du langage PHP, sous les noms de deux responsables du projet. Ils ont été repérés et retirés avant toute version publiée.',
        en: 'In March 2021, two changes containing a backdoor appeared in the code of the PHP language, under the names of two project maintainers. They were spotted and removed before any release.',
      },
      label: { fr: 'ESET, 30 mars 2021', en: 'ESET, 30 March 2021' },
      url: SOURCES.php,
    },
    defense: {
      fr: 'Relecture obligatoire de chaque changement, double authentification pour les comptes, changements signés par leur auteur. Lignes 3 et 4.',
      en: 'Required review of every change, two-factor authentication on accounts, changes signed by their author. Lines 3 and 4.',
    },
  },
  {
    key: 'deps',
    name: { fr: 'Composants', en: 'Components' },
    tech: 'dependencies',
    threat: {
      fr: 'Publier une version piégée d’un composant que vous utilisez, ou d’un composant au nom très proche. Il entre dans votre produit à l’installation, sans passer par votre relecture.',
      en: 'Publish a trapped version of a component you use, or of one with a very similar name. It enters your product at install time, without going through your review.',
    },
    incident: {
      text: {
        fr: 'En 2018, le nouveau responsable d’un composant très utilisé, event-stream, y a glissé du code qui cherchait à voler les portefeuilles bitcoin d’une application précise, Copay.',
        en: 'In 2018, the new maintainer of a widely used component, event-stream, slipped in code that tried to steal the bitcoin wallets of one specific application, Copay.',
      },
      label: { fr: 'npm, novembre 2018', en: 'npm, November 2018' },
      url: SOURCES.eventStream,
    },
    defense: {
      fr: 'Figer les versions utilisées, contrôler les composants, vérifier leurs noms. Chapitres 2.5, 3.1 et 3.2.',
      en: 'Freeze the versions in use, check the components, verify their names. Chapters 2.5, 3.1 and 3.2.',
    },
  },
  {
    key: 'tools',
    name: { fr: 'Outils externes', en: 'Outside tools' },
    tech: 'CI actions, plugins, install scripts',
    threat: {
      fr: 'Modifier un outil que le pipeline télécharge à chaque passage. Il tourne avec tous les droits du pipeline, clés comprises.',
      en: 'Tamper with a tool the pipeline downloads on every run. It runs with all the pipeline’s rights, keys included.',
    },
    incident: {
      text: {
        fr: 'De janvier à avril 2021, un outil de Codecov utilisé dans des milliers de pipelines a été modifié pour envoyer leurs clés et mots de passe vers un serveur de l’attaquant.',
        en: 'From January to April 2021, a Codecov tool used in thousands of pipelines was modified to send their keys and passwords to an attacker’s server.',
      },
      label: { fr: 'Codecov, 15 avril 2021', en: 'Codecov, 15 April 2021' },
      url: SOURCES.codecov,
    },
    defense: {
      fr: 'Fixer chaque outil sur une version exacte et vérifier son empreinte. Chapitre 3.3.',
      en: 'Lock each tool to an exact version and check its fingerprint. Chapter 3.3.',
    },
  },
  {
    key: 'runner',
    name: { fr: 'Machine de build', en: 'Build machine' },
    tech: 'CI runner',
    threat: {
      fr: 'Prendre la main sur la machine qui fabrique le paquet et modifier le code pendant la fabrication. Le code relu n’est pas touché, donc la relecture ne voit rien.',
      en: 'Take over the machine that makes the package and change the code while it is being built. The reviewed code is not touched, so the review sees nothing.',
    },
    incident: {
      text: {
        fr: 'En 2020, un programme caché sur une machine de build de SolarWinds remplaçait un fichier pendant la fabrication du logiciel Orion. Les mises à jour, signées par l’éditeur, contenaient une porte dérobée installée par des milliers de clients.',
        en: 'In 2020, a hidden program on a SolarWinds build machine swapped a file while the Orion software was being built. The updates, signed by the vendor, contained a backdoor installed by thousands of customers.',
      },
      label: { fr: 'CrowdStrike, janvier 2021', en: 'CrowdStrike, January 2021' },
      url: SOURCES.sunspot,
    },
    defense: {
      fr: 'Une machine neuve pour chaque fabrication, et une preuve vérifiable de l’endroit où le paquet a été fabriqué. Chapitre 4.3.',
      en: 'A fresh machine for every build, and verifiable proof of where the package was made. Chapter 4.3.',
    },
  },
  {
    key: 'secrets',
    name: { fr: 'Secrets', en: 'Secrets' },
    threat: {
      fr: 'Lire les clés et mots de passe que le pipeline utilise : accès à l’hébergement, à la base de données, droit d’installer en prod. L’attaquant n’a pas besoin de modifier le code, il se sert directement.',
      en: 'Read the keys and passwords the pipeline uses: access to the hosting, to the database, the right to install in production. The attacker does not need to change any code, they help themselves.',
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
      fr: 'Des clés qui expirent vite et n’ouvrent que le strict nécessaire. Chapitres 2.3 et 4.1.',
      en: 'Keys that expire quickly and open only what is strictly needed. Chapters 2.3 and 4.1.',
    },
  },
  {
    key: 'registry',
    name: { fr: 'Entrepôt', en: 'Package store' },
    tech: 'artifact registry',
    threat: {
      fr: 'Remplacer un paquet déjà testé par une version modifiée, entre la fabrication et l’installation. L’installation prend ce qu’elle trouve sous ce nom.',
      en: 'Replace an already tested package with a modified one, between the build and the install. The install takes whatever it finds under that name.',
    },
    defense: {
      fr: 'Signer le paquet à sa fabrication et vérifier la signature avant de l’installer. Chapitre 4.3.',
      en: 'Sign the package when it is built and check the signature before installing it. Chapter 4.3.',
    },
  },
  {
    key: 'prod',
    name: { fr: 'Prod', en: 'Prod' },
    threat: {
      fr: 'L’attaquant vise les données et l’argent des clients. Il y arrive dès qu’il peut faire installer son code ou utiliser les droits d’installation du pipeline.',
      en: 'The attacker is after customer data and money. They reach it as soon as they can get their code installed or use the pipeline’s install rights.',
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

export interface StoryLine {
  text: Localized
  tone: 'ok' | 'fail' | 'warn' | 'muted'
}

/** What happens at each step, line by line. */
export const storyOfStep: Record<number, StoryLine[]> = {
  [STEP.intro]: [
    {
      text: { fr: 'Le pipeline a accès au code, aux clés et au droit d’installer en prod.', en: 'The pipeline has access to the code, the keys and the right to install in production.' },
      tone: 'muted',
    },
    {
      text: { fr: 'L’attaquant veut faire tourner son code en prod, ou repartir avec les clés.', en: 'The attacker wants their code running in production, or to leave with the keys.' },
      tone: 'warn',
    },
  ],
  [STEP.code]: [
    {
      text: { fr: 'Un changement « correction de faute de frappe » arrive, envoyé avec un compte volé. Personne n’est obligé de le relire.', en: 'A "typo fix" change comes in, sent with a stolen account. Nobody has to review it.' },
      tone: 'fail',
    },
    { text: { fr: 'Le pipeline construit et teste : tout est vert.', en: 'The pipeline builds and tests: all green.' }, tone: 'ok' },
    { text: { fr: 'Le code de l’attaquant est en ligne.', en: 'The attacker’s code is live.' }, tone: 'fail' },
  ],
  [STEP.tooling]: [
    { text: { fr: 'Le code a été relu, il est propre.', en: 'The code was reviewed, it is clean.' }, tone: 'ok' },
    {
      text: { fr: 'Sur la machine de build, un fichier est remplacé pendant la fabrication, puis remis en place.', en: 'On the build machine, a file is swapped during the build, then put back.' },
      tone: 'fail',
    },
    { text: { fr: 'Le paquet signé et livré contient une porte dérobée.', en: 'The signed, shipped package contains a backdoor.' }, tone: 'fail' },
  ],
  [STEP.secrets]: [
    {
      text: { fr: 'Un outil envoie la clé de l’hébergement et le mot de passe de la base vers un serveur inconnu.', en: 'A tool sends the hosting key and the database password to an unknown server.' },
      tone: 'fail',
    },
    { text: { fr: 'Le pipeline construit, teste et installe : tout est vert.', en: 'The pipeline builds, tests and installs: all green.' }, tone: 'ok' },
    { text: { fr: 'Rien n’a changé en prod, mais l’attaquant a les clés.', en: 'Nothing changed in production, but the attacker has the keys.' }, tone: 'warn' },
  ],
}

export interface Scenario {
  text: Localized
  answer: PieceKey
  explain: Localized
}

export const scenarios: Scenario[] = [
  {
    text: {
      fr: 'Un composant très utilisé change de responsable. Sa nouvelle version ajoute du code qui se lance à l’installation, pendant la fabrication de votre produit.',
      en: 'A widely used component gets a new maintainer. Its new version adds code that runs at install time, while your product is being built.',
    },
    answer: 'deps',
    explain: {
      fr: 'L’attaquant est entré par un composant. Vous n’avez pas modifié votre code, mais la fabrication installe maintenant une version piégée de ce composant.',
      en: 'The attacker came in through a component. You did not change your code, but the build now installs a trapped version of that component.',
    },
  },
  {
    text: {
      fr: 'Après les tests, quelqu’un remplace le paquet validé par un paquet modifié, en gardant exactement le même nom et le même numéro de version.',
      en: 'After the tests, someone replaces the approved package with a modified one, keeping exactly the same name and version number.',
    },
    answer: 'registry',
    explain: {
      fr: 'L’entrepôt : l’installation récupère le paquet par son nom, sans vérifier que c’est bien celui qui a été testé.',
      en: 'The package store: the install fetches the package by name, without checking it is the one that was tested.',
    },
  },
  {
    text: {
      fr: 'Une machine de build, installée par l’entreprise, sert à plusieurs projets et n’est jamais remise à zéro. Un passage y laisse un programme qui modifie les fabrications suivantes.',
      en: 'A build machine set up by the company serves several projects and is never wiped. One run leaves a program behind that alters the next builds.',
    },
    answer: 'runner',
    explain: {
      fr: 'La machine de build : elle garde des traces d’un passage à l’autre. Une machine neuve à chaque fabrication aurait effacé le programme.',
      en: 'The build machine: it keeps traces from one run to the next. A fresh machine for every build would have wiped the program.',
    },
  },
]

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Les pièces', en: 'The parts' },
    title: { fr: 'Le pipeline vu par un attaquant', en: 'The pipeline as an attacker sees it' },
    text: {
      fr: 'Un pipeline a accès au code, aux clés et au droit d’installer en prod. Pour un attaquant, c’est un chemin vers la prod. Le modèle de menace consiste à passer chaque pièce en revue et à se demander ce qu’on pourrait en faire. Cliquez les pièces pour le voir.',
      en: 'A pipeline has access to the code, the keys and the right to install in production. For an attacker, it is a road to production. A threat model means going through each part and asking what could be done with it. Click the parts to see.',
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
      fr: 'L’attaquant peut agir sur ce qui entre dans la fabrication, avec un composant piégé ou un changement envoyé depuis un compte volé. Le pipeline fait son travail normalement et livre le code de l’attaquant.',
      en: 'The attacker can act on what goes into the build, with a trapped component or a change sent from a stolen account. The pipeline does its job as usual and ships the attacker’s code.',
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
      fr: 'L’attaquant peut aussi viser ce qui fabrique le paquet. Si la machine de build ou un outil téléchargé pendant la fabrication est piraté, le paquet peut être modifié même si le code relu est propre.',
      en: 'The attacker can also target what makes the package. If the build machine or a tool downloaded during the build is hacked, the package can be modified even if the reviewed code is clean.',
    },
    keyIdea: {
      fr: 'Relire le code ne suffit pas à garantir le paquet : il faut aussi pouvoir faire confiance à la machine qui le fabrique.',
      en: 'Reviewing the code does not guarantee the package: you also need to trust the machine that builds it.',
    },
    kind: 'concept',
    source: {
      label: { fr: 'CrowdStrike : SUNSPOT, le programme caché dans le build de SolarWinds', en: 'CrowdStrike: SUNSPOT, the program hidden in the SolarWinds build' },
      url: SOURCES.sunspot,
    },
  },
  {
    short: { fr: 'Les secrets', en: 'The secrets' },
    title: { fr: 'Repartir avec les secrets', en: 'Leaving with the secrets' },
    text: {
      fr: 'Le pipeline détient aussi des clés. Ici, la rame arrive en prod sans problème et tout est vert, mais un outil a envoyé les clés ailleurs pendant la fabrication.',
      en: 'The pipeline also holds keys. Here the train reaches production without trouble and everything is green, but a tool sent the keys somewhere else during the build.',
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
    text: { fr: 'Pourquoi la fabrication elle-même doit être protégée', en: 'Why the build itself must be protected' },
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
  story: { fr: 'Ce qui se passe', en: 'What happens' },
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
  inspectHint: {
    fr: 'Cliquez une pièce du schéma pour voir ce qu’un attaquant pourrait en faire.',
    en: 'Click a part of the diagram to see what an attacker could do with it.',
  },
  threat: { fr: 'Ce qu’un attaquant peut faire', en: 'What an attacker can do' },
  incident: { fr: 'C’est arrivé', en: 'It happened' },
  defense: { fr: 'Comment s’en protéger', en: 'How to protect it' },
  whyText: {
    fr: 'Le pipeline détient les clés de la prod. Celui qui le contrôle peut livrer son propre code à vos clients, avec votre signature, sans toucher à vos serveurs.',
    en: 'The pipeline holds the keys to production. Whoever controls it can ship their own code to your customers, under your signature, without touching your servers.',
  },
  toolsText: {
    fr: 'Le cadre SLSA et l’OWASP Top 10 CI/CD Security Risks servent de liste de contrôle. GitHub, GitLab et les outils de sécurité du code proposent des réglages par défaut plus stricts.',
    en: 'The SLSA framework and the OWASP Top 10 CI/CD Security Risks serve as checklists. GitHub, GitLab and code security tools offer stricter default settings.',
  },
} satisfies Record<string, Localized>

export const ask: Localized[] = [
  {
    fr: 'Qui peut modifier le code qui part en prod, et un changement peut-il passer sans relecture ?',
    en: 'Who can change the code that goes to production, and can a change get through without review?',
  },
  {
    fr: 'Quels outils externes le pipeline télécharge-t-il, et sont-ils fixés sur une version précise ?',
    en: 'Which outside tools does the pipeline download, and are they locked to an exact version?',
  },
  {
    fr: 'Si une clé du pipeline fuit demain, combien de temps faut-il pour la changer partout ?',
    en: 'If a pipeline key leaks tomorrow, how long does it take to change it everywhere?',
  },
]
