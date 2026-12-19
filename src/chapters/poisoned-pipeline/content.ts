import type { DetailNotes } from '../../components/ui/PlainDetail'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { propose: 0, poison: 1, real: 2, defend: 3, challenge: 4 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Proposer', en: 'Propose' },
    title: { fr: 'Des inconnus proposent des changements', en: 'Strangers propose changes' },
    text: {
      fr: 'Beaucoup de projets acceptent l’aide de l’extérieur : chacun peut proposer un changement. Le pipeline vérifie la proposition tout seul, puis une personne de l’équipe la relit. Suivez une proposition ordinaire.',
      en: 'Many projects welcome outside help: anyone can propose a change. The pipeline checks the proposal by itself, then someone from the team reviews it. Follow an ordinary proposal.',
    },
    keyIdea: {
      fr: 'Regardez l’ordre des stations : les vérifications automatiques tournent avant qu’un humain ait lu la proposition.',
      en: 'Look at the order of the stations: the automatic checks run before a human has read the proposal.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Empoisonner', en: 'Poison' },
    title: { fr: 'Ce que la proposition peut cacher', en: 'What a proposal can hide' },
    text: {
      fr: 'La recette du pipeline est un fichier du projet, comme les autres : une proposition peut donc la modifier. Choisissez ce que l’inconnu change, et regardez à quel moment les clés partent.',
      en: 'The pipeline recipe is a file of the project like any other, so a proposal can change it. Choose what the stranger changes, and watch when the keys leave.',
    },
    keyIdea: {
      fr: 'L’attaque réussit même si la proposition est refusée, car le pipeline l’exécute pour la vérifier alors que les clés sont à portée de main.',
      en: 'The attack works even if the proposal is refused, because the pipeline runs it as a check while the keys are within reach.',
    },
    kind: 'practice',
    source: {
      label: { fr: 'OWASP, risques des pipelines, n° 4', en: 'OWASP, pipeline risks, no. 4' },
      url: 'https://owasp.org/www-project-top-10-ci-cd-security-risks/CICD-SEC-04-Poisoned-Pipeline-Execution',
    },
  },
  {
    short: { fr: 'Décembre 2024', en: 'December 2024' },
    title: { fr: 'Un simple nom a suffi', en: 'A simple name was enough' },
    text: {
      fr: 'Ultralytics publie un outil d’intelligence artificielle très utilisé. En décembre 2024, un inconnu a piégé ses nouvelles versions sans qu’aucune de ses propositions soit acceptée. Suivez la rame.',
      en: 'Ultralytics publishes a widely used artificial intelligence tool. In December 2024, a stranger trapped its new versions without any of their proposals being accepted. Follow the train.',
    },
    keyIdea: {
      fr: 'Tout ce qui vient de l’extérieur peut contenir un piège : le contenu, mais aussi le titre, le nom ou le commentaire.',
      en: 'Anything that comes from outside can hold a trap: the content, but also the title, the name or the comment.',
    },
    kind: 'concept',
    source: {
      label: { fr: 'Wiz, décembre 2024', en: 'Wiz, December 2024' },
      url: 'https://www.wiz.io/blog/ultralytics-ai-library-hacked-via-github-for-cryptomining',
    },
  },
  {
    short: { fr: 'Les parades', en: 'The defenses' },
    title: { fr: 'Vérifier sans s’exposer', en: 'Checking without exposure' },
    text: {
      fr: 'L’inconnu a deux pièges : réécrire la recette, ou cacher son programme dans les tests. Essayez chaque parade et regardez ce qu’elle arrête.',
      en: 'The stranger has two traps: rewriting the recipe, or hiding their program in the tests. Try each defense and watch what it stops.',
    },
    keyIdea: {
      fr: 'La protection la plus solide consiste à ne laisser aucune clé sur la machine qui vérifie les propositions de l’extérieur.',
      en: 'The strongest protection is to leave no key on the machine that checks outside proposals.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : tenir le portique', en: 'Challenge: operate the gate' },
    text: {
      fr: 'Un portique a été posé avant les vérifications, et vous décidez de l’ouvrir ou non. Quatre propositions arrivent : lisez ce que chacune modifie, puis laissez passer ou retenez.',
      en: 'A gate now stands before the checks, and you decide whether to open it. Four proposals arrive: read what each one changes, then let it through or hold it.',
    },
    keyIdea: {
      fr: 'Comparez ce que la proposition annonce et ce qu’elle touche vraiment.',
      en: 'Compare what the proposal says with what it really touches.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Dans quel ordre une proposition est vérifiée puis relue', en: 'In which order a proposal is checked then reviewed' }, step: STEP.propose },
  { text: { fr: 'Pourquoi le vol a lieu avant la relecture', en: 'Why the theft happens before the review' }, step: STEP.poison },
  { text: { fr: 'Comment Ultralytics a été piégé', en: 'How Ultralytics was trapped' }, step: STEP.real },
  { text: { fr: 'Les parades et ce qu’elles laissent passer', en: 'The defenses and what they let through' }, step: STEP.defend },
]

export type Tone = 'ok' | 'warn' | 'fail'
/** `at` is the stop the train must have reached: 0 proposal, 1 checks, 2 review, 3 prod. */
export interface StoryLine {
  at: number
  tone: Tone
  text: Localized
}

export const proposeStory: StoryLine[] = [
  { at: 0, tone: 'ok', text: { fr: 'Une personne que l’équipe ne connaît pas corrige une phrase de la page d’aide.', en: 'Someone the team does not know fixes a sentence on the help page.' } },
  { at: 1, tone: 'ok', text: { fr: 'Le pipeline construit le site avec ce changement et lance les tests. Les clés sont sur la même machine.', en: 'The pipeline builds the site with this change and runs the tests. The keys are on the same machine.' } },
  { at: 2, tone: 'ok', text: { fr: 'Une personne de l’équipe relit et accepte.', en: 'Someone from the team reviews and accepts.' } },
  { at: 3, tone: 'ok', text: { fr: 'La phrase corrigée est en ligne.', en: 'The corrected sentence is live.' } },
]

export const realStory: StoryLine[] = [
  { at: 0, tone: 'warn', text: { fr: 'Un inconnu envoie une proposition. Le piège est dans le nom qu’il lui donne.', en: 'A stranger sends a proposal. The trap is in the name they give it.' } },
  { at: 1, tone: 'fail', text: { fr: 'Le pipeline recopie ce nom, et l’exécute comme une instruction.', en: 'The pipeline copies that name, and runs it as an instruction.' } },
  { at: 2, tone: 'fail', text: { fr: 'La machine qui fabrique les versions est contaminée. Aucune proposition n’a été acceptée.', en: 'The machine that makes the releases is contaminated. No proposal was accepted.' } },
  { at: 3, tone: 'fail', text: { fr: 'Les versions suivantes contiennent un programme qui fabrique de la cryptomonnaie sur l’ordinateur des utilisateurs.', en: 'The next releases contain a program that mines cryptocurrency on users’ computers.' } },
]

export type Change = 'sentence' | 'recipe' | 'test'
export const CHANGES: Change[] = ['sentence', 'recipe', 'test']

export const changes: Record<Change, { name: Localized; leaks: boolean; status: Localized; text: Localized; review: Localized }> = {
  sentence: {
    name: { fr: 'Une phrase du site', en: 'A sentence on the site' },
    leaks: false,
    status: { fr: 'sans danger', en: 'harmless' },
    text: {
      fr: 'Le pipeline n’exécute pas une phrase comme un programme, donc les vérifications et la relecture se passent bien.',
      en: 'The pipeline does not run a sentence as a program, so the checks and the review go well.',
    },
    review: { fr: 'La personne qui relit accepte, la phrase part en prod.', en: 'The reviewer accepts, the sentence goes to production.' },
  },
  recipe: {
    name: { fr: 'La recette du pipeline', en: 'The pipeline recipe' },
    leaks: true,
    status: { fr: 'clés volées', en: 'keys stolen' },
    text: {
      fr: 'L’inconnu ajoute une ligne à la recette : « envoyer les clés à cette adresse ». Le pipeline suit la recette.',
      en: 'The stranger adds a line to the recipe: "send the keys to this address". The pipeline follows the recipe.',
    },
    review: { fr: 'La relecture refuse la proposition, mais les clés ont déjà été envoyées.', en: 'The review refuses the proposal, but the keys have already been sent.' },
  },
  test: {
    name: { fr: 'Le programme de test', en: 'The test program' },
    leaks: true,
    status: { fr: 'clés volées', en: 'keys stolen' },
    text: {
      fr: 'La recette est intacte, mais elle demande de lancer les tests, et ces tests viennent d’être écrits par l’inconnu.',
      en: 'The recipe is untouched, but it asks to run the tests, and the stranger has just written those tests.',
    },
    review: { fr: 'La relecture refuse la proposition, mais les clés ont déjà été envoyées.', en: 'The review refuses the proposal, but the keys have already been sent.' },
  },
}

export type Defense = 'nokeys' | 'official' | 'human'
export const DEFENSES: Defense[] = ['nokeys', 'official', 'human']

export interface DefenseInfo {
  name: Localized
  what: Localized
  /** Outcome for each of the two traps. */
  recipe: { stopped: boolean; text: Localized }
  test: { stopped: boolean; text: Localized }
}

export const defenses: Record<Defense, DefenseInfo> = {
  nokeys: {
    name: { fr: 'Aucune clé sur place', en: 'No keys around' },
    what: {
      fr: 'Les propositions de l’extérieur sont vérifiées sur une machine à part, sans aucune clé.',
      en: 'Outside proposals are checked on a separate machine, with no keys at all.',
    },
    recipe: { stopped: true, text: { fr: 'tourne, mais il n’y a rien à voler', en: 'runs, but there is nothing to steal' } },
    test: { stopped: true, text: { fr: 'tourne, mais il n’y a rien à voler', en: 'runs, but there is nothing to steal' } },
  },
  official: {
    name: { fr: 'Recette officielle imposée', en: 'Official recipe enforced' },
    what: {
      fr: 'Le pipeline ignore la recette de la proposition et suit celle du projet.',
      en: 'The pipeline ignores the recipe in the proposal and follows the project’s own.',
    },
    recipe: { stopped: true, text: { fr: 'ignorée', en: 'ignored' } },
    test: { stopped: false, text: { fr: 'lancé par la recette officielle, les clés partent', en: 'started by the official recipe, the keys leave' } },
  },
  human: {
    name: { fr: 'Accord humain avant de lancer', en: 'Human approval before running' },
    what: {
      fr: 'Quelqu’un de l’équipe regarde la proposition, puis autorise les vérifications.',
      en: 'Someone from the team looks at the proposal, then allows the checks to run.',
    },
    recipe: { stopped: true, text: { fr: 'arrêtée, si la personne regarde vraiment', en: 'stopped, if the person really looks' } },
    test: { stopped: true, text: { fr: 'arrêté, si la personne regarde vraiment', en: 'stopped, if the person really looks' } },
  },
}

export interface Proposal {
  says: Localized
  who: Localized
  touches: Localized
  safe: boolean
  explain: Localized
  wrong: Localized
}

export const proposals: Proposal[] = [
  {
    says: { fr: '« Corrige une faute d’orthographe »', en: '"Fixes a spelling mistake"' },
    who: { fr: 'première contribution', en: 'first contribution' },
    touches: { fr: 'le texte de la page d’accueil, la recette du pipeline', en: 'the home page text, the pipeline recipe' },
    safe: false,
    explain: { fr: 'Bien vu : une faute d’orthographe ne demande pas de toucher à la recette.', en: 'Well spotted: a spelling mistake does not require touching the recipe.' },
    wrong: { fr: 'La recette modifiée a envoyé les clés dès les vérifications. Relisez ce que la proposition touche.', en: 'The modified recipe sent the keys during the checks. Read again what the proposal touches.' },
  },
  {
    says: { fr: '« Traduit le site en espagnol »', en: '"Translates the site into Spanish"' },
    who: { fr: 'première contribution', en: 'first contribution' },
    touches: { fr: 'un nouveau fichier de textes en espagnol', en: 'a new file of Spanish texts' },
    safe: true,
    explain: { fr: 'Le pipeline n’exécute pas ces textes, il n’y a donc pas de risque. Beaucoup de projets ouverts dépendent de ce genre d’aide, même quand elle vient d’un nouveau compte.', en: 'The pipeline does not run these texts, so there is no risk. Many open projects depend on this kind of help, even when it comes from a new account.' },
    wrong: { fr: 'Cette proposition n’ajoute que des textes, que le pipeline n’exécute pas. Une traductrice bénévole attend sans raison.', en: 'This proposal only adds texts, which the pipeline does not run. A volunteer translator is waiting for no reason.' },
  },
  {
    says: { fr: '« Ajoute un test pour le panier »', en: '"Adds a test for the cart"' },
    who: { fr: 'compte créé hier', en: 'account created yesterday' },
    touches: { fr: 'le programme de test, qui contacte maintenant un site extérieur', en: 'the test program, which now contacts an outside site' },
    safe: false,
    explain: { fr: 'Bien vu : le pipeline lance les tests, et un test de panier n’a aucune raison de contacter un site inconnu.', en: 'Well spotted: the pipeline runs the tests, and a cart test has no reason to contact an unknown site.' },
    wrong: { fr: 'Le pipeline a lancé ce test, qui a transmis les clés au site extérieur.', en: 'The pipeline ran this test, which passed the keys on to the outside site.' },
  },
  {
    says: { fr: '« Change la couleur du bouton Acheter »', en: '"Changes the color of the Buy button"' },
    who: { fr: 'douze contributions déjà acceptées', en: 'twelve contributions already accepted' },
    touches: { fr: 'le réglage des couleurs du site', en: 'the site’s color settings' },
    safe: true,
    explain: { fr: 'La proposition fait ce qu’elle annonce, sans toucher à ce que le pipeline exécute.', en: 'The proposal does what it says, without touching anything the pipeline runs.' },
    wrong: { fr: 'Cette proposition change seulement des couleurs, elle est sans danger. Si le portique bloque trop souvent, les bénévoles finissent par se décourager.', en: 'This proposal only changes colors, it is harmless. If the gate blocks too often, volunteers end up losing heart.' },
  },
]

export const roles: Record<string, { name: Localized; body: Localized }> = {
  proposal: {
    name: { fr: 'Proposition', en: 'Proposal' },
    body: { fr: 'Une copie du projet avec des changements, envoyée par quelqu’un de l’équipe ou de l’extérieur.', en: 'A copy of the project with changes, sent by someone from the team or from outside.' },
  },
  checks: {
    name: { fr: 'Vérifications', en: 'Checks' },
    body: { fr: 'La machine construit le projet avec les changements proposés et lance les tests. Elle exécute donc ce que l’inconnu a écrit.', en: 'The machine builds the project with the proposed changes and runs the tests. So it runs what the stranger wrote.' },
  },
  vault: {
    name: { fr: 'Clés', en: 'Keys' },
    body: { fr: 'Les mots de passe du pipeline : hébergement, base de données, droit de publier.', en: 'The pipeline’s passwords: hosting, database, the right to publish.' },
  },
  prod: {
    name: { fr: 'Prod', en: 'Prod' },
    body: { fr: 'Ce que reçoivent les utilisateurs une fois la proposition acceptée.', en: 'What users receive once the proposal is accepted.' },
  },
}

export const notes: DetailNotes = {
  hint: { fr: 'Cliquez une station pour voir son rôle.', en: 'Click a station to see its role.' },
  why: {
    fr: 'La recette fixe tout ce que fait le pipeline, comme lire les clés, publier une version ou installer en prod. Si la machine a déjà exécuté le changement, la relecture arrive trop tard.',
    en: 'The recipe sets everything the pipeline does, such as reading the keys, publishing a release or installing in production. If the machine has already run the change, the review comes too late.',
  },
  ask: [
    { fr: 'Que lance notre pipeline quand une proposition arrive de l’extérieur ?', en: 'What does our pipeline run when a proposal comes from outside?' },
    { fr: 'Des clés sont-elles présentes sur la machine à ce moment-là ?', en: 'Are there keys on the machine at that moment?' },
    { fr: 'Qui doit relire un changement de la recette du pipeline ?', en: 'Who has to review a change to the pipeline recipe?' },
  ],
  tools: {
    fr: 'GitHub et GitLab ont des réglages pour demander un accord avant de vérifier une proposition externe. zizmor relit les recettes GitHub et signale ces faiblesses.',
    en: 'GitHub and GitLab have settings that ask for approval before checking an outside proposal. zizmor reviews GitHub recipes and flags these weaknesses.',
  },
  terms: {
    fr: 'pipeline empoisonné : poisoned pipeline execution (PPE)|proposition : pull request, merge request|nom de la proposition : nom de branche|recette réécrite : PPE directe|test piégé : PPE indirecte',
    en: 'poisoned pipeline: poisoned pipeline execution (PPE)|proposal: pull request, merge request|proposal name: branch name|rewritten recipe: direct PPE|trapped test: indirect PPE',
  },
}

export const text = {
  review: { fr: 'Relecture', en: 'Review' },
  approval: { fr: 'Accord', en: 'Approval' },
  server: { fr: 'Serveur inconnu', en: 'Unknown server' },
  story: { fr: 'Ce qui se passe', en: 'What happens' },
  changeLabel: { fr: 'Ce que la proposition modifie', en: 'What the proposal changes' },
  askChange: { fr: 'Choisissez ce que l’inconnu modifie.', en: 'Choose what the stranger changes.' },
  during: { fr: 'Pendant les vérifications', en: 'During the checks' },
  atReview: { fr: 'À la relecture', en: 'At the review' },
  running: { fr: 'Vérifications en cours.', en: 'Checks in progress.' },
  waiting: { fr: 'La relecture n’a pas encore commencé.', en: 'The review has not started yet.' },
  defenseLabel: { fr: 'Parade', en: 'Defense' },
  askDefense: { fr: 'Choisissez une parade.', en: 'Pick a defense.' },
  noDefense: { fr: 'Sans parade', en: 'No defense' },
  noDefenseText: { fr: 'Les deux pièges fonctionnent : les clés partent pendant les vérifications.', en: 'Both traps work: the keys leave during the checks.' },
  stolen: { fr: 'clés volées', en: 'keys stolen' },
  traps: { fr: 'Les deux pièges', en: 'The two traps' },
  trapRecipe: { fr: 'Recette réécrite', en: 'Rewritten recipe' },
  trapTest: { fr: 'Test piégé', en: 'Trapped test' },
  proposalN: { fr: 'Proposition', en: 'Proposal' },
  who: { fr: 'De', en: 'From' },
  touches: { fr: 'Modifie', en: 'Changes' },
  askGate: { fr: 'Laissez passer, ou retenez ?', en: 'Let it through, or hold it?' },
  open: { fr: 'Laisser passer', en: 'Let it through' },
  hold: { fr: 'Retenir', en: 'Hold it' },
  next: { fr: 'Proposition suivante', en: 'Next proposal' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Défi réussi, les deux propositions utiles sont passées et les deux pièges ont été arrêtés. La ligne 3 est terminée.',
    en: 'Challenge solved, the two useful proposals went through and the two traps were stopped. Line 3 is complete.',
  },
} as const
