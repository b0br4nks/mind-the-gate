import type { Lang, Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { commit: 0, remove: 1, logs: 2, fix: 3, challenge: 4 } as const

export const PASSWORD = 'pr0d-S3cret!'
const ENCODED = 'cHIwZC1TM2NyZXQh'
const URL_ENCODED = 'pr0d-S3cret%21'

export type RowKind = 'add' | 'del' | 'plain'

/** One line of a saved file, written as a plain setting. */
export interface SheetRow {
  kind: RowKind
  label: Localized
  value: Localized | string
  /** The password can be read on this row. */
  leaks?: boolean
}

/** One saved version of the project: a station on the history line. */
export interface Save {
  id: string
  name: Localized
  message: Localized
  file: Localized
  rows: SheetRow[]
  /** The password can be read in this version. */
  leaks: boolean
}

export const loc = (v: Localized | string, lang: Lang) => (typeof v === 'string' ? v : v[lang])

const dbFile: Localized = { fr: 'Réglages de la base', en: 'Database settings' }
const hostRow = (kind: RowKind): SheetRow => ({
  kind,
  label: { fr: 'Adresse de la base', en: 'Database address' },
  value: 'base-clients.interne',
})
const passwordRow = (kind: RowKind): SheetRow => ({
  kind,
  label: { fr: 'Mot de passe', en: 'Password' },
  value: PASSWORD,
  leaks: true,
})

/** The project history, as a metro line of saved versions. */
export const history: Save[] = [
  {
    id: 'start',
    name: { fr: 'Départ', en: 'Start' },
    message: { fr: 'création du projet', en: 'project created' },
    file: { fr: 'Présentation du projet', en: 'Project overview' },
    rows: [
      { kind: 'add', label: { fr: 'Nom', en: 'Name' }, value: { fr: 'boutique en ligne', en: 'online shop' } },
      { kind: 'add', label: { fr: 'Mode d’emploi', en: 'How to run it' }, value: { fr: 'voir le dossier docs', en: 'see the docs folder' } },
    ],
    leaks: false,
  },
  {
    id: 'db',
    name: { fr: 'Accès base', en: 'DB access' },
    message: { fr: 'ajout de l’accès à la base', en: 'database access added' },
    file: dbFile,
    rows: [hostRow('add'), passwordRow('add')],
    leaks: true,
  },
  {
    id: 'removal',
    name: { fr: 'Retrait', en: 'Removal' },
    message: { fr: 'retrait du mot de passe', en: 'password removed' },
    file: dbFile,
    rows: [
      hostRow('plain'),
      passwordRow('del'),
      {
        kind: 'add',
        label: { fr: 'Mot de passe', en: 'Password' },
        value: { fr: 'lu dans le coffre du pipeline', en: 'read from the pipeline vault' },
      },
    ],
    leaks: true,
  },
  {
    id: 'search',
    name: { fr: 'Recherche', en: 'Search' },
    message: { fr: 'ajout de la recherche', en: 'search added' },
    file: { fr: 'Recherche de produits', en: 'Product search' },
    rows: [{ kind: 'add', label: { fr: 'Recherche', en: 'Search' }, value: { fr: 'par nom de produit', en: 'by product name' } }],
    leaks: false,
  },
]

/** The save the detector stops on the fix step. */
export const blockedSave: { file: Localized; rows: SheetRow[] } = {
  file: { fr: 'Réglages de paiement', en: 'Payment settings' },
  rows: [
    { kind: 'add', label: { fr: 'Prestataire', en: 'Provider' }, value: { fr: 'banque en ligne', en: 'online bank' } },
    { kind: 'add', label: { fr: 'Clé de paiement', en: 'Payment key' }, value: 'pay-9Fq2-LIVE-7Kd1', leaks: true },
  ],
}

export type Echo = 'plain' | 'encoded' | 'error'
export const ECHOES: Echo[] = ['plain', 'encoded', 'error']

export interface EchoRun {
  label: Localized
  action: Localized
  output: Localized | string
  leaks: boolean
  explain: Localized
}

export const echoes: Record<Echo, EchoRun> = {
  plain: {
    label: { fr: 'Tel quel', en: 'As is' },
    action: {
      fr: 'Afficher le mot de passe pour vérifier qu’il arrive bien.',
      en: 'Print the password to check that it arrives.',
    },
    output: { fr: 'mot de passe : ***', en: 'password: ***' },
    leaks: false,
    explain: {
      fr: 'Masqué. Le pipeline remplace la valeur exacte d’un mot de passe rangé dans son coffre par des étoiles.',
      en: 'Masked. The pipeline replaces the exact value of a password kept in its vault with stars.',
    },
  },
  encoded: {
    label: { fr: 'Encodé', en: 'Encoded' },
    action: {
      fr: 'Afficher le mot de passe transformé en suite de lettres et de chiffres (un encodage courant).',
      en: 'Print the password turned into a string of letters and digits (a common encoding).',
    },
    output: ENCODED,
    leaks: true,
    explain: {
      fr: 'Le masquage cherche la valeur exacte. Transformé, le mot de passe passe tel quel : n’importe qui ayant accès au journal peut le retraduire en un clic.',
      en: 'Masking looks for the exact value. Transformed, the password goes straight through: anyone with access to the log can translate it back in one click.',
    },
  },
  error: {
    label: { fr: 'Message d’erreur', en: 'Error message' },
    action: {
      fr: 'Lancer la mise à jour de la base, qui échoue et écrit son message d’erreur.',
      en: 'Run the database update, which fails and writes its error message.',
    },
    output: {
      fr: `Échec de connexion à base-clients.interne avec shop:${URL_ENCODED}`,
      en: `Could not connect to base-clients.interne with shop:${URL_ENCODED}`,
    },
    leaks: true,
    explain: {
      fr: 'Le message d’erreur recopie l’adresse de connexion, mot de passe compris. Le « ! » y est écrit %21 : ce n’est plus la valeur exacte, donc rien n’est masqué.',
      en: 'The error message copies the connection address, password included. The "!" is written %21 there: it is no longer the exact value, so nothing is masked.',
    },
  },
}

/** Where the change goes once it is saved, line by line. */
export interface TripLine {
  text: Localized
  tone: 'ok' | 'fail' | 'warn'
}

export const tripLines: TripLine[] = [
  {
    text: { fr: 'Le changement est enregistré dans l’historique du projet.', en: 'The change is saved in the project history.' },
    tone: 'ok',
  },
  { text: { fr: 'Il est envoyé sur le serveur de code partagé.', en: 'It is sent to the shared code server.' }, tone: 'ok' },
  {
    text: {
      fr: 'Il est copié chez chaque collègue, sur la machine de build et dans les sauvegardes.',
      en: 'It is copied to every colleague, to the build machine and to the backups.',
    },
    tone: 'warn',
  },
]

export const removalLines: TripLine[] = [
  {
    text: { fr: 'Une nouvelle version retire le mot de passe du fichier actuel.', en: 'A new version removes the password from the current file.' },
    tone: 'ok',
  },
  {
    text: { fr: 'L’ancienne version reste dans l’historique, et dans chaque copie.', en: 'The old version stays in the history, and in every copy.' },
    tone: 'fail',
  },
]

/** The pipeline log of the challenge: two leaks hidden among ordinary lines. */
export interface LogEntry {
  text: Localized | string
  tone: 'cmd' | 'ok' | 'muted' | 'fail'
  leaks: boolean
  /** The value was replaced with stars. */
  masked?: boolean
}

export const challengeLog: LogEntry[] = [
  { text: { fr: 'Installation des composants : 214 ajoutés', en: 'Installing components: 214 added' }, tone: 'muted', leaks: false },
  { text: { fr: 'Vérification du mot de passe : ***', en: 'Checking the password: ***' }, tone: 'muted', leaks: false, masked: true },
  { text: { fr: `Préparation du fichier d’accès : ${ENCODED}`, en: `Preparing the access file: ${ENCODED}` }, tone: 'muted', leaks: true },
  { text: { fr: 'Mise à jour de la base lancée', en: 'Database update started' }, tone: 'cmd', leaks: false },
  {
    text: {
      fr: `Échec de connexion à base-clients.interne avec shop:${URL_ENCODED}`,
      en: `Could not connect to base-clients.interne with shop:${URL_ENCODED}`,
    },
    tone: 'fail',
    leaks: true,
  },
  { text: { fr: 'Le pipeline s’arrête en erreur.', en: 'The pipeline stops with an error.' }, tone: 'fail', leaks: false },
]

export const TOTAL_LEAKS = 4

export const steps: ChapterStep[] = [
  {
    short: { fr: 'L’envoi', en: 'The save' },
    title: { fr: 'Un mot de passe dans le code', en: 'A password in the code' },
    text: {
      fr: 'Pour tester vite, un développeur écrit le mot de passe de la base des clients dans un fichier du projet, puis l’enregistre et l’envoie à l’équipe. La ligne du haut représente l’historique du projet, où chaque station est une version enregistrée. Cliquez-les pour voir leur contenu.',
      en: 'To test quickly, a developer writes the customer database password in a project file, then saves it and sends it to the team. The line at the top shows the project history, where each station is a saved version. Click them to see what they contain.',
    },
    keyIdea: {
      fr: 'Le projet est copié sur les postes des collègues, la machine de build et les sauvegardes. Un mot de passe envoyé avec le projet doit donc être changé.',
      en: 'The project is copied to colleagues’ laptops, the build machine and the backups. A password sent with the project therefore has to be changed.',
    },
    kind: 'concept',
    source: {
      label: {
        fr: 'TechCrunch : une clé d’accès Toyota publique sur GitHub pendant près de cinq ans (2022)',
        en: 'TechCrunch: a Toyota access key public on GitHub for almost five years (2022)',
      },
      url: 'https://techcrunch.com/2022/10/12/toyota-customer-email-addresses-exposed/',
    },
  },
  {
    short: { fr: 'Retirer', en: 'Remove' },
    title: { fr: 'Le mot de passe reste dans l’historique', en: 'The password stays in the history' },
    text: {
      fr: 'Cliquez « Retirer le mot de passe » : une nouvelle version l’enlève du fichier. Puis cliquez l’ancienne version « Accès base » sur la ligne. Le mot de passe y est toujours, et la version qui le retire l’affiche aussi, barré.',
      en: 'Click "Remove the password": a new version takes it out of the file. Then click the old "DB access" version on the line. The password is still there, and the version that removes it shows it too, crossed out.',
    },
    keyIdea: {
      fr: 'L’historique garde chaque version de chaque fichier. Effacer un mot de passe de l’historique demande de le réécrire, et les copies déjà faites le gardent quand même.',
      en: 'The history keeps every version of every file. Erasing a password from the history means rewriting it, and copies already made keep it anyway.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Le journal', en: 'The log' },
    title: { fr: 'Le journal du pipeline peut aussi le montrer', en: 'The pipeline log can show it too' },
    text: {
      fr: 'Le mot de passe est maintenant rangé dans le coffre du pipeline, qui le cache dans son journal. Pour chercher une panne, quelqu’un l’affiche quand même. Essayez les trois façons et regardez ce que le masquage laisse passer.',
      en: 'The password is now kept in the pipeline vault, which hides it in its log. To track down a problem, someone prints it anyway. Try the three ways and see what masking lets through.',
    },
    keyIdea: {
      fr: 'Le masquage cache uniquement la valeur exacte du mot de passe. S’il est transformé, découpé ou glissé dans une adresse, il apparaît en clair.',
      en: 'Masking only hides the exact value of the password. If it is transformed, split or tucked into an address, it shows in clear text.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Les réflexes', en: 'What to do' },
    title: { fr: 'Les bons réflexes', en: 'The right moves' },
    text: {
      fr: 'Un détecteur de mots de passe tourne avant chaque enregistrement et arrête la rame avant qu’elle entre dans l’historique. Si un mot de passe a déjà fuité, il faut d’abord le changer, puis nettoyer l’historique.',
      en: 'A password detector runs before every save and stops the train before it enters the history. If a password has already leaked, change it first, then clean the history.',
    },
    keyIdea: {
      fr: 'Quand un mot de passe a fuité, il faut d’abord le désactiver et en créer un nouveau. Si on nettoie seulement l’historique, le mot de passe volé fonctionne encore.',
      en: 'When a password has leaked, first disable it and create a new one. If you only clean the history, the stolen password still works.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : trouvez les quatre fuites', en: 'Challenge: find the four leaks' },
    text: {
      fr: 'Le mot de passe se lit encore à quatre endroits : dans des versions de l’historique et dans des lignes du journal du pipeline. Cliquez les versions sur la ligne et les lignes du journal pour les trouver.',
      en: 'The password can still be read in four places: in versions of the history and in lines of the pipeline log. Click versions on the line and lines of the log to find them.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Pourquoi il faut changer un mot de passe dès qu’il a été envoyé', en: 'Why a password has to be changed as soon as it has been sent' }, step: STEP.commit },
  { text: { fr: 'Pourquoi l’historique du projet garde tout', en: 'Why the project history keeps everything' }, step: STEP.remove },
  { text: { fr: 'Ce que le masquage du journal laisse passer', en: 'What log masking lets through' }, step: STEP.logs },
  {
    text: { fr: 'Bloquer un mot de passe avant l’enregistrement, et réagir dans le bon ordre', en: 'Block a password before the save, and react in the right order' },
    step: STEP.fix,
  },
]

export const ask: Localized[] = [
  {
    fr: 'Un détecteur de mots de passe tourne-t-il avant chaque enregistrement et dans le pipeline ?',
    en: 'Does a password detector run before every save and in the pipeline?',
  },
  {
    fr: 'Où sont rangés les mots de passe du pipeline, et qui peut les lire ?',
    en: 'Where are the pipeline’s passwords kept, and who can read them?',
  },
  {
    fr: 'Si un mot de passe fuite, qui le change, et en combien de temps ?',
    en: 'If a password leaks, who changes it, and how fast?',
  },
]

export const text = {
  history: { fr: 'historique', en: 'history' },
  content: { fr: 'Contenu', en: 'Content' },
  trip: { fr: 'Où va ce changement', en: 'Where this change goes' },
  log: { fr: 'Journal du pipeline', en: 'Pipeline log' },
  logShort: { fr: 'Journal', en: 'Log' },
  views: { fr: 'Vue', en: 'View' },
  latest: { fr: 'actuel', en: 'latest' },
  newSave: { fr: 'nouveau', en: 'new' },
  added: { fr: 'ajouté', en: 'added' },
  removed: { fr: 'retiré', en: 'removed' },
  remove: { fr: 'Retirer le mot de passe', en: 'Remove the password' },
  clickOld: {
    fr: 'Cliquez maintenant l’ancienne version « Accès base » sur la ligne.',
    en: 'Now click the old "DB access" version on the line.',
  },
  stillThere: {
    fr: 'Le mot de passe est toujours lisible dans cette version. Toute copie du projet la contient.',
    en: 'The password can still be read in this version. Every copy of the project contains it.',
  },
  noLeakHere: { fr: 'Rien de sensible dans cette version.', en: 'Nothing sensitive in this version.' },
  pickCommand: { fr: 'Façon d’afficher', en: 'Way to print it' },
  whatHappened: { fr: 'Ce qui a été fait', en: 'What was done' },
  inTheLog: { fr: 'Dans le journal', en: 'In the log' },
  leaked: { fr: 'fuite', en: 'leak' },
  masked: { fr: 'masqué', en: 'masked' },
  blocked: { fr: 'refusé', en: 'refused' },
  detector: { fr: 'Détecteur de mots de passe', en: 'Password detector' },
  foundLabel: { fr: 'Trouvé', en: 'Found' },
  foundValue: { fr: 'une clé de paiement', en: 'a payment key' },
  whereLabel: { fr: 'Où', en: 'Where' },
  whereValue: { fr: 'réglages de paiement, ligne 2', en: 'payment settings, line 2' },
  resultLabel: { fr: 'Résultat', en: 'Result' },
  resultValue: { fr: 'enregistrement refusé', en: 'save refused' },
  blockedLine: {
    fr: 'Rien n’est entré dans l’historique : il suffit de retirer la clé et de recommencer.',
    en: 'Nothing entered the history: remove the key and try again.',
  },
  checking: { fr: 'Vérification en cours…', en: 'Checking…' },
  found: { fr: 'fuites trouvées', en: 'leaks found' },
  rightCommit: {
    fr: 'Oui : cette version montre le mot de passe.',
    en: 'Yes: this version shows the password.',
  },
  rightLog: {
    fr: 'Oui : cette ligne contient le mot de passe sous une forme que le masquage ne reconnaît pas.',
    en: 'Yes: this line contains the password in a form that masking does not recognise.',
  },
  wrongCommit: { fr: 'Cette version ne contient pas le mot de passe.', en: 'This version does not contain the password.' },
  wrongLog: {
    fr: 'Rien de sensible ici. Les étoiles signifient que la valeur a bien été masquée.',
    en: 'Nothing sensitive here. Stars mean the value was properly masked.',
  },
  wrongLogPlain: { fr: 'Rien de sensible sur cette ligne.', en: 'Nothing sensitive on this line.' },
  huntHint: {
    fr: 'Cliquez les versions sur la ligne et les lignes du journal.',
    en: 'Click the versions on the line and the lines of the log.',
  },
  solved: {
    fr: 'Défi réussi, vous avez trouvé les quatre fuites. En situation réelle, il faudrait commencer par changer ce mot de passe.',
    en: 'Challenge solved, you found all four leaks. In a real situation, the first thing to do would be to change this password.',
  },
  inspectHint: {
    fr: 'Cliquez une version sur la ligne pour voir son contenu.',
    en: 'Click a version on the line to see what it contains.',
  },
  reflexes: { fr: 'Si un mot de passe a fuité, dans l’ordre', en: 'If a password leaked, in this order' },
  reflexList: {
    fr: 'Désactiver le mot de passe et en créer un nouveau|Vérifier dans les journaux d’accès s’il a servi depuis la fuite|Retirer le mot de passe de l’historique et des fichiers|Ajouter un détecteur avant chaque enregistrement et dans le pipeline',
    en: 'Disable the password and create a new one|Check the access logs for any use since the leak|Remove the password from the history and the files|Add a detector before every save and in the pipeline',
  },
  whereTitle: { fr: 'Où ranger un mot de passe', en: 'Where to keep a password' },
  whereText: {
    fr: 'Dans le coffre du pipeline ou dans un coffre dédié. Le pipeline le donne au programme au moment où il en a besoin, sans qu’il soit jamais écrit dans les fichiers du projet.',
    en: 'In the pipeline vault or a dedicated vault. The pipeline hands it to the program when it needs it, without it ever being written in the project files.',
  },
  whyText: {
    fr: 'Un mot de passe oublié dans le code ou dans un journal finit tôt ou tard chez quelqu’un qui ne devrait pas l’avoir. Chez Toyota, une clé d’accès est restée publique près de cinq ans.',
    en: 'A password left in the code or in a log sooner or later reaches someone who should not have it. At Toyota, an access key stayed public for almost five years.',
  },
  toolsText: {
    fr: 'Gitleaks, TruffleHog ou les alertes intégrées de GitHub et GitLab pour détecter. Les coffres de GitHub et GitLab, HashiCorp Vault ou ceux des hébergeurs pour ranger.',
    en: 'Gitleaks, TruffleHog or the built-in GitHub and GitLab alerts to detect. The GitHub and GitLab vaults, HashiCorp Vault or the cloud providers’ vaults to store.',
  },
  techTerms: {
    fr: 'version enregistrée : commit|historique du projet : historique Git|coffre du pipeline : secrets de CI|détecteur de mots de passe : secret scanning, hook pre-commit',
    en: 'saved version: commit|project history: Git history|pipeline vault: CI secrets|password detector: secret scanning, pre-commit hook',
  },
} satisfies Record<string, Localized>
