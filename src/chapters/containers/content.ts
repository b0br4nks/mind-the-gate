import type { Lang, Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { layers: 0, secret: 1, scan: 2, slim: 3, challenge: 4 } as const

export type Issue = 'secret' | 'base' | 'root' | 'latest' | 'env'

/** One item found inside a layer. */
export interface LayerItem {
  text: Localized
  /** A password or a key that should not be there. */
  leaks?: boolean
}

/** One step of the image recipe, and the layer it adds to the image. */
export interface Layer {
  key: string
  /** Short name, used on the station. */
  name: Localized
  /** The recipe step in plain words. */
  action: Localized
  /** Size added to the image, in MB (compressed for base images). */
  size: number
  items: LayerItem[]
  issue?: Issue
}

export interface Image {
  layers: Layer[]
  /** The program runs as administrator (root). */
  admin: boolean
}

const folder: Layer = {
  key: 'folder',
  name: { fr: 'Dossier', en: 'Folder' },
  action: { fr: 'Choisir le dossier de travail.', en: 'Pick the working folder.' },
  size: 0,
  items: [],
}

const start: Layer = {
  key: 'start',
  name: { fr: 'Démarrage', en: 'Start' },
  action: { fr: 'Indiquer comment démarrer le programme.', en: 'Say how to start the program.' },
  size: 0,
  items: [],
}

/** The first recipe: everything copied, full base image, administrator rights. */
export function naive(opts: { ignore: boolean; rm: boolean }): Image {
  return {
    admin: true,
    layers: [
      {
        key: 'base',
        name: { fr: 'Base', en: 'Base' },
        action: { fr: 'Partir d’un système complet, outils de fabrication compris.', en: 'Start from a full system, build tools included.' },
        size: 411,
        items: [
          { text: { fr: 'Un système Linux complet', en: 'A full Linux system' } },
          { text: { fr: 'Des outils de fabrication et de téléchargement', en: 'Build and download tools' } },
        ],
        issue: 'base',
      },
      folder,
      {
        key: 'copy',
        name: { fr: 'Copie', en: 'Copy' },
        action: opts.ignore
          ? { fr: 'Copier le dossier du projet, sauf la liste d’exclusion.', en: 'Copy the project folder, minus the exclusion list.' }
          : { fr: 'Copier tout le dossier du projet.', en: 'Copy the whole project folder.' },
        size: opts.ignore ? 0.6 : 19,
        items: [
          { text: { fr: 'Le code du programme', en: 'The program’s code' } },
          { text: { fr: 'La liste des composants', en: 'The list of components' } },
          ...(opts.ignore
            ? []
            : [
                { text: { fr: 'Le fichier des mots de passe', en: 'The password file' }, leaks: true },
                { text: { fr: 'Tout l’historique du projet (18 Mo)', en: 'The whole project history (18 MB)' } },
              ]),
        ],
        issue: opts.ignore ? undefined : 'secret',
      },
      {
        key: 'components',
        name: { fr: 'Composants', en: 'Components' },
        action: { fr: 'Installer tous les composants.', en: 'Install all the components.' },
        size: 186,
        items: [
          {
            text: {
              fr: 'Les composants du programme, y compris ceux qui ne servent qu’aux développeurs',
              en: 'The program’s components, including those only developers need',
            },
          },
        ],
      },
      {
        key: 'build',
        name: { fr: 'Fabrication', en: 'Build' },
        action: { fr: 'Fabriquer le programme.', en: 'Build the program.' },
        size: 1.2,
        items: [{ text: { fr: 'Le programme prêt à tourner', en: 'The program, ready to run' } }],
      },
      ...(opts.rm
        ? [
            {
              key: 'erase',
              name: { fr: 'Effacement', en: 'Erase' },
              action: { fr: 'Effacer le fichier des mots de passe.', en: 'Delete the password file.' },
              size: 0,
              items: [{ text: { fr: 'Une marque « fichier effacé »', en: 'A "file deleted" mark' } }],
            },
          ]
        : []),
      start,
    ],
  }
}

/** The two-step version: build tools stay in a workshop, the final image is small and has limited rights. */
export const slim: Image = {
  admin: false,
  layers: [
    {
      key: 'base',
      name: { fr: 'Base', en: 'Base' },
      action: { fr: 'Partir d’un système réduit au minimum.', en: 'Start from a system cut down to the minimum.' },
      size: 81,
      items: [
        { text: { fr: 'Un système Linux réduit', en: 'A cut-down Linux system' } },
        { text: { fr: 'Aucun outil de fabrication', en: 'No build tools' } },
      ],
    },
    folder,
    {
      key: 'components',
      name: { fr: 'Composants', en: 'Components' },
      action: { fr: 'Reprendre de l’atelier les composants utiles en prod.', en: 'Take from the workshop the components production needs.' },
      size: 48,
      items: [{ text: { fr: 'Uniquement les composants utiles en prod', en: 'Only the components production needs' } }],
    },
    {
      key: 'program',
      name: { fr: 'Programme', en: 'Program' },
      action: { fr: 'Reprendre de l’atelier le programme fini.', en: 'Take the finished program from the workshop.' },
      size: 1.2,
      items: [{ text: { fr: 'Le programme prêt à tourner', en: 'The program, ready to run' } }],
    },
    {
      key: 'user',
      name: { fr: 'Droits', en: 'Rights' },
      action: { fr: 'Faire tourner le programme avec des droits limités.', en: 'Run the program with limited rights.' },
      size: 0,
      items: [],
    },
    start,
  ],
}

/** The recipe to review in the end challenge, with three problems. */
export const challenge: Image = {
  admin: true,
  layers: [
    {
      key: 'base',
      name: { fr: 'Base', en: 'Base' },
      action: { fr: 'Partir de la dernière version du système, quelle qu’elle soit.', en: 'Start from the latest version of the system, whatever it is.' },
      size: 420,
      items: [{ text: { fr: 'Le système, dans sa version du jour', en: 'The system, in today’s version' } }],
      issue: 'latest',
    },
    {
      key: 'setting',
      name: { fr: 'Réglage', en: 'Setting' },
      action: { fr: 'Écrire la clé de paiement dans les réglages de l’image.', en: 'Write the payment key into the image settings.' },
      size: 0,
      items: [{ text: { fr: 'Un réglage : la clé de paiement', en: 'One setting: the payment key' } }],
      issue: 'env',
    },
    folder,
    {
      key: 'list',
      name: { fr: 'Liste', en: 'List' },
      action: { fr: 'Copier la liste des composants.', en: 'Copy the list of components.' },
      size: 0.4,
      items: [{ text: { fr: 'La liste des composants, versions comprises', en: 'The list of components, with their versions' } }],
    },
    {
      key: 'components',
      name: { fr: 'Composants', en: 'Components' },
      action: { fr: 'Installer les composants utiles en prod.', en: 'Install the components production needs.' },
      size: 48,
      items: [{ text: { fr: 'Uniquement les composants utiles en prod', en: 'Only the components production needs' } }],
    },
    {
      key: 'program',
      name: { fr: 'Programme', en: 'Program' },
      action: { fr: 'Copier le programme fini.', en: 'Copy the finished program.' },
      size: 1.2,
      items: [{ text: { fr: 'Le programme prêt à tourner', en: 'The program, ready to run' } }],
    },
    {
      key: 'user',
      name: { fr: 'Droits', en: 'Rights' },
      action: { fr: 'Faire tourner le programme en administrateur.', en: 'Run the program as administrator.' },
      size: 0,
      items: [],
      issue: 'root',
    },
    start,
  ],
}

export const TOTAL_ISSUES = 3

export const issueFound: Record<'latest' | 'env' | 'root', Localized> = {
  latest: {
    fr: 'Oui. « La dernière version » change avec le temps, donc deux fabrications du même code peuvent donner deux images différentes. On fixe une version précise, en variante allégée.',
    en: 'Yes. "The latest version" changes over time, so two builds of the same code can produce two different images. Pin an exact version, in its slim variant.',
  },
  env: {
    fr: 'Oui. Toute personne qui peut télécharger l’image peut lire ses réglages, donc la clé. Une clé se donne au démarrage, depuis un coffre.',
    en: 'Yes. Anyone who can download the image can read its settings, so the key too. A key is handed over at startup, from a vault.',
  },
  root: {
    fr: 'Oui. Le programme tourne en administrateur : un attaquant qui trouve une faille obtient tous les droits dans le conteneur. On choisit un utilisateur aux droits limités.',
    en: 'Yes. The program runs as administrator: an attacker who finds a flaw gets full rights inside the container. Pick a user with limited rights.',
  },
}

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Les couches', en: 'Layers' },
    title: { fr: 'Une image, couche par couche', en: 'An image, layer by layer' },
    text: {
      fr: 'Pour livrer un programme, on l’emballe dans une image avec tout ce qu’il lui faut pour tourner. Une fois démarrée, l’image devient un conteneur. Sa recette ajoute une couche par étape : la rame les construit une par une. Cliquez une couche pour voir ce qu’elle apporte et son poids.',
      en: 'To ship a program, you pack it into an image with everything it needs to run. Once started, the image becomes a container. Its recipe adds one layer per step: the train builds them one by one. Click a layer to see what it brings and its weight.',
    },
    keyIdea: {
      fr: 'Une image est une pile de couches, et chacune reste lisible dans l’image finale, même si une couche plus haute la masque.',
      en: 'An image is a stack of layers, and each one stays readable in the final image, even when a higher layer hides it.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'L’oubli', en: 'The slip' },
    title: { fr: 'Des mots de passe copiés par erreur', en: 'Passwords copied by mistake' },
    text: {
      fr: 'L’étape « Copie » a tout pris, y compris le fichier des mots de passe. Essayez de l’effacer dans une couche suivante, et regardez ce que trouve un attaquant qui ouvre l’image. Essayez ensuite la liste d’exclusion.',
      en: 'The "Copy" step took everything, including the password file. Try deleting it in a later layer, and see what an attacker who opens the image finds. Then try the exclusion list.',
    },
    keyIdea: {
      fr: 'Effacer un fichier dans une couche plus haute ne l’enlève pas de la couche où il a été ajouté. Il faut donc l’exclure avant la copie.',
      en: 'Deleting a file in a higher layer does not remove it from the layer where it was added. It has to be excluded before the copy.',
    },
    kind: 'practice',
    source: {
      label: {
        fr: 'Codecov, 2021 : un identifiant extrait d’une image Docker',
        en: 'Codecov, 2021: a credential extracted from a Docker image',
      },
      url: 'https://about.codecov.io/security-update/',
    },
  },
  {
    short: { fr: 'Le contrôle', en: 'The check' },
    title: { fr: 'Ce que l’image contient vraiment', en: 'What the image really contains' },
    text: {
      fr: 'Un outil contrôle le contenu de chaque couche et les réglages de l’image. La plupart des failles viennent du système de base et de ses outils de fabrication, dont le programme ne se sert pas. Le contrôle signale aussi que le programme tourne en administrateur.',
      en: 'A tool checks the content of each layer and the image settings. Most flaws come from the base system and its build tools, which the program never uses. The check also reports that the program runs as administrator.',
    },
    keyIdea: {
      fr: 'Un attaquant peut viser tout ce qui est dans l’image, y compris ce que votre application n’utilise pas.',
      en: 'An attacker can target anything inside the image, including what your app does not use.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Alléger', en: 'Slim down' },
    title: { fr: 'Fabriquer à part et livrer seulement le résultat', en: 'Build separately and ship only the result' },
    text: {
      fr: 'Passez à la fabrication en deux temps : le programme est fabriqué dans un atelier complet, puis on ne copie que le résultat dans une petite image, avec des droits limités. Comparez le poids, le contrôle et les droits.',
      en: 'Switch to a two-step build: the program is made in a fully equipped workshop, then only the result is copied into a small image, with limited rights. Compare the weight, the check and the rights.',
    },
    keyIdea: {
      fr: 'L’image finale ne contient que ce qui sert à faire tourner l’application, donc beaucoup moins de pièces dont il faut suivre les failles.',
      en: 'The final image only holds what the app needs to run, so there are far fewer parts whose flaws you have to track.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : relire une recette', en: 'Challenge: review a recipe' },
    text: {
      fr: 'Un collègue propose cette recette d’image. Trois couches posent un problème de sécurité. Cliquez-les sur la ligne.',
      en: 'A colleague proposes this image recipe. Three layers have a security problem. Click them on the line.',
    },
    keyIdea: {
      fr: 'À chaque relecture, vérifiez la version du système de base, l’absence de mot de passe et les droits du programme.',
      en: 'At every review, check the base system version, that no password is inside, and the program’s rights.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Lire une image comme une pile de couches', en: 'Read an image as a stack of layers' }, step: STEP.layers },
  { text: { fr: 'Garder les mots de passe hors de l’image', en: 'Keep passwords out of the image' }, step: STEP.secret },
  { text: { fr: 'Comprendre le contrôle d’une image', en: 'Understand an image check' }, step: STEP.scan },
  { text: { fr: 'Alléger l’image en fabriquant à part', en: 'Slim the image by building elsewhere' }, step: STEP.slim },
]

export interface StoryLine {
  text: Localized
  tone: 'ok' | 'fail' | 'muted'
}

/** What an attacker gets by opening the image. */
export function extraction(opts: { ignore: boolean; rm: boolean }): StoryLine[] {
  return [
    ...(opts.rm
      ? [
          {
            text: { fr: 'Il démarre l’image : le fichier des mots de passe n’y est pas.', en: 'They start the image: the password file is not there.' },
            tone: 'ok' as const,
          },
        ]
      : []),
    {
      text: { fr: 'Il télécharge l’image et ouvre ses couches une par une, comme une archive.', en: 'They download the image and open its layers one by one, like an archive.' },
      tone: 'muted',
    },
    opts.ignore
      ? { text: { fr: 'Aucune couche ne contient de mot de passe.', en: 'No layer contains a password.' }, tone: 'ok' }
      : {
          text: {
            fr: 'Dans la couche 3, il lit le mot de passe de la base et la clé de paiement.',
            en: 'In layer 3, they read the database password and the payment key.',
          },
          tone: 'fail',
        },
  ]
}

export const fmtSize = (mb: number, lang: Lang) => {
  const unit = lang === 'fr' ? 'Mo' : 'MB'
  const n = mb > 0 && mb < 10 ? mb.toFixed(1) : Math.round(mb).toString()
  return `${lang === 'fr' ? n.replace('.', ',') : n} ${unit}`
}

export const ask: Localized[] = [
  {
    fr: 'Nos images sont-elles contrôlées avant chaque mise en prod, et une faille grave bloque-t-elle la livraison ?',
    en: 'Are our images checked before every release, and does a serious flaw block it?',
  },
  {
    fr: 'Nos programmes tournent-ils en administrateur dans leurs conteneurs ?',
    en: 'Do our programs run as administrator inside their containers?',
  },
  {
    fr: 'Qui met à jour le système de base de nos images, et à quel rythme ?',
    en: 'Who updates the base system of our images, and how often?',
  },
]

export const text = {
  image: { fr: 'image', en: 'image' },
  admin: { fr: 'admin', en: 'admin' },
  limited: { fr: 'non admin', en: 'not admin' },
  layer: { fr: 'Couche', en: 'Layer' },
  recipe: { fr: 'La recette de l’image', en: 'The image recipe' },
  recipeShort: { fr: 'Recette', en: 'Recipe' },
  noFiles: { fr: 'Aucun fichier : cette étape ne change qu’un réglage.', en: 'No file: this step only changes a setting.' },
  attacker: { fr: 'Ce que trouve un attaquant', en: 'What an attacker finds' },
  attackerShort: { fr: 'Attaquant', en: 'Attacker' },
  leaked: { fr: 'fuite', en: 'leak' },
  safe: { fr: 'rien à voler', en: 'nothing to steal' },
  rmToggle: { fr: 'Effacer dans une couche suivante', en: 'Delete in a later layer' },
  ignoreToggle: { fr: 'Ajouter une liste d’exclusion', en: 'Add an exclusion list' },
  ignoreList: {
    fr: 'Exclus de la copie : mots de passe, historique du projet.',
    en: 'Left out of the copy: passwords, project history.',
  },
  rmNote: {
    fr: 'Le fichier a disparu du conteneur, mais la couche 3 le contient toujours.',
    en: 'The file is gone from the container, but layer 3 still holds it.',
  },
  ignoreNote: {
    fr: 'Le fichier a été exclu de la copie, il n’est donc dans aucune couche.',
    en: 'The file was left out of the copy, so it is not in any layer.',
  },
  leakNote: {
    fr: 'Le fichier des mots de passe est dans la couche 3. Il suffit d’ouvrir l’image pour le lire.',
    en: 'The password file is in layer 3. Opening the image is enough to read it.',
  },
  scanner: { fr: 'Contrôle de l’image', en: 'Image check' },
  scannerShort: { fr: 'Contrôle', en: 'Check' },
  systemFlaws: { fr: 'Système de base', en: 'Base system' },
  flawsFull: { fr: '34 failles graves, dont 4 critiques', en: '34 serious flaws, 4 of them critical' },
  flawsSlim: { fr: '2 failles graves, aucune critique', en: '2 serious flaws, none critical' },
  componentFlaws: { fr: 'Composants', en: 'Components' },
  noFlaw: { fr: 'aucune faille grave', en: 'no serious flaw' },
  rights: { fr: 'Droits', en: 'Rights' },
  runsAdmin: { fr: 'le programme tourne en administrateur', en: 'the program runs as administrator' },
  runsLimited: { fr: 'le programme a des droits limités', en: 'the program has limited rights' },
  weight: { fr: 'Poids', en: 'Weight' },
  exampleCounts: {
    fr: 'Les nombres sont un exemple : ils changent chaque semaine, au fil des failles publiées.',
    en: 'The counts are an example: they change every week, as flaws are published.',
  },
  single: { fr: 'En une fois', en: 'In one go' },
  multi: { fr: 'En deux temps', en: 'In two steps' },
  buildMode: { fr: 'Fabrication de l’image', en: 'How the image is built' },
  workshop: {
    fr: 'L’atelier fabrique le programme à part, avec tous ses outils. Il n’entre pas dans l’image finale.',
    en: 'The workshop builds the program separately, with all its tools. It does not enter the final image.',
  },
  added: { fr: 'ajouté', en: 'added' },
  problem: { fr: 'problème', en: 'problem' },
  found: { fr: 'trouvés', en: 'found' },
  huntHint: { fr: 'Cliquez les couches qui posent un problème.', en: 'Click the layers that have a problem.' },
  fine: { fr: 'Rien d’anormal dans cette couche.', en: 'Nothing wrong with this layer.' },
  solved: {
    fr: 'Vous avez trouvé les trois problèmes : une version qui change toute seule, une clé écrite dans l’image et des droits d’administrateur.',
    en: 'You found all three problems: a version that changes by itself, a key written in the image and administrator rights.',
  },
  reflexes: { fr: 'Les bons réflexes', en: 'Good habits' },
  reflexList: {
    fr: 'Une liste d’exclusion pour les mots de passe et l’historique|Un système de base à version fixée, en variante allégée|Une fabrication en deux temps : les outils restent dans l’atelier|Des droits limités pour le programme|Des mots de passe donnés au démarrage, jamais écrits dans l’image|Un contrôle de l’image dans le pipeline, avant de la stocker',
    en: 'An exclusion list for passwords and history|A base system pinned to a version, in its slim variant|A two-step build: the tools stay in the workshop|Limited rights for the program|Passwords handed over at startup, never written in the image|An image check in the pipeline, before storing it',
  },
  whyText: {
    fr: 'L’image est ce qui tourne vraiment en prod, et toute personne qui peut la télécharger peut la fouiller. En 2021, l’attaque contre Codecov a commencé par un identifiant trouvé dans une image.',
    en: 'The image is what really runs in production, and anyone who can download it can search through it. In 2021, the attack on Codecov started with a credential found in an image.',
  },
  toolsText: {
    fr: 'Trivy, Grype ou Docker Scout contrôlent le contenu d’une image. Hadolint relit la recette.',
    en: 'Trivy, Grype or Docker Scout check what an image contains. Hadolint reviews the recipe.',
  },
  techTerms: {
    fr: 'recette de l’image : Dockerfile|fichier des mots de passe : .env|liste d’exclusion : .dockerignore|fabrication en deux temps : build multi-stage|administrateur : utilisateur root|dernière version : tag latest',
    en: 'image recipe: Dockerfile|password file: .env|exclusion list: .dockerignore|two-step build: multi-stage build|administrator: root user|latest version: latest tag',
  },
} satisfies Record<string, Localized>
