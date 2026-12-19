import type { StationKey } from '../../data/stations'
import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { red: 0, read: 1, code: 2, find: 3, fix: 4, challenge: 5 } as const

/** What a report line is to someone hunting the failure. Unmarked lines are noise. */
export type LogRole = 'name' | 'cause' | 'location' | 'summary' | 'exit'

/** One line of the pipeline's report, in plain words. */
export interface ReportLine {
  text: Localized
  station: StationKey
  tone?: 'ok' | 'fail' | 'warn' | 'muted'
  role?: LogRole
}

const R = (station: StationKey, fr: string, en: string, tone?: ReportLine['tone'], role?: LogRole): ReportLine => ({
  text: { fr, en },
  station,
  tone,
  role,
})

/** The red run: everything goes fine until one check fails. */
export const failingReport: ReportLine[] = [
  R('trigger', 'Changement reçu : « Ajoute une remise de 10 % sur le panier »', 'Change received: “Add a 10% cart discount”'),
  R('build', 'Machine neuve prête', 'Fresh machine ready'),
  R('build', '214 composants installés', '214 components installed', 'ok'),
  R('build', 'Application assemblée', 'Application assembled', 'ok'),
  R('test', '24 vérifications lancées', '24 checks started'),
  R('test', '✗ Échec : « le code SAVE10 donne 10 % de remise »', '✗ Failed: “the SAVE10 code gives a 10% discount”', 'fail', 'name'),
  R('test', '   Attendu : 81 €   Obtenu : 90 €', '   Expected: 81 €   Got: 90 €', 'fail', 'cause'),
  R('test', '   Où : vérifications du panier, ligne 14', '   Where: cart checks, line 14', 'muted', 'location'),
  R('test', 'Bilan : 1 échec, 23 réussies', 'Summary: 1 failed, 23 passed', 'fail', 'summary'),
  R('test', 'Arrêt : une vérification a échoué, rien ne part en production', 'Stopped: a check failed, nothing goes to production', 'fail', 'exit'),
]

export const greenTests: ReportLine[] = [
  R('test', '24 vérifications lancées', '24 checks started'),
  R('test', '✓ 24 vérifications réussies', '✓ 24 checks passed', 'ok'),
]

export const skippedTests: ReportLine[] = [
  R('test', '23 vérifications lancées, 1 désactivée', '23 checks started, 1 switched off', 'warn'),
  R('test', '✓ 23 vérifications réussies', '✓ 23 checks passed', 'ok'),
]

export const afterTests: ReportLine[] = [
  R('artifact', 'Paquet v1.4.2 emballé', 'Package v1.4.2 packed', 'ok'),
  R('deploy', 'Installé sur les serveurs : les clients voient la nouvelle version', 'Installed on the servers: customers see the new version', 'ok'),
]

export type Fix = 'code' | 'skip' | 'rerun'
export const FIXES: Fix[] = ['code', 'skip', 'rerun']

export const fixLabel: Record<Fix, Localized> = {
  code: { fr: 'Corriger le programme', en: 'Fix the program' },
  skip: { fr: 'Désactiver le test', en: 'Switch the test off' },
  rerun: { fr: 'Relancer tel quel', en: 'Re-run as is' },
}

export const fixHint: Record<Fix, Localized> = {
  code: {
    fr: 'Accepter le code promo en majuscules comme en minuscules.',
    en: 'Accept the coupon code in upper or lower case.',
  },
  skip: { fr: 'Le pipeline repassera au vert.', en: 'The pipeline will go green again.' },
  rerun: { fr: 'Parfois, ça passe au deuxième essai.', en: 'Sometimes it passes on the second try.' },
}

export const fixOutcome: Record<Fix, Localized> = {
  code: {
    fr: 'Vert, et pour la bonne raison : SAVE10 donne bien 81 €. La version part en production avec un test qui la protège.',
    en: 'Green, for the right reason: SAVE10 now gives 81 €. The version ships with a test guarding it.',
  },
  skip: {
    fr: 'Le pipeline est vert, mais le bug est parti en production : les clients qui tapent SAVE10 paient plein tarif, et plus aucun test ne le dira.',
    en: 'The pipeline is green, but the bug shipped: customers typing SAVE10 pay full price, and no test will say so anymore.',
  },
  rerun: {
    fr: 'Rien n’a changé, donc le test échoue encore. Relancer n’aide que pour un test instable, celui qui échoue au hasard. Ici, le bug est réel.',
    en: 'Nothing has changed, so the test fails again. Re-running only helps with a flaky test, one that fails at random. Here the bug is real.',
  },
}

/** Feedback when the learner clicks a report line while hunting the cause. */
export const roleFeedback: Record<LogRole | 'noise', Localized> = {
  cause: {
    fr: 'Exact. Attendu 81 €, obtenu 90 € : la remise ne s’est pas appliquée.',
    en: 'Correct. Expected 81 €, got 90 €: the discount was not applied.',
  },
  name: {
    fr: 'Presque : c’est le nom de la vérification qui échoue. Il dit où chercher, pas ce qui ne va pas. Cherchez attendu et obtenu.',
    en: 'Close: that is the name of the failing check. It says where to look, not what is wrong. Look for expected and got.',
  },
  location: {
    fr: 'Utile : l’endroit où se trouve la vérification. Mais quelle valeur était attendue, et laquelle est arrivée ?',
    en: 'Useful: where the check lives. But which value was expected, and which one came out?',
  },
  summary: {
    fr: 'C’est le bilan : une vérification a échoué. Il dit combien, pas pourquoi. Remontez un peu.',
    en: 'That is the summary: one check failed. It says how many, not why. Go up a little.',
  },
  exit: {
    fr: 'C’est la conséquence : tout s’arrête parce qu’une vérification a échoué. La cause est plus haut.',
    en: 'That is the consequence: everything stops because a check failed. The cause is higher up.',
  },
  noise: {
    fr: 'Ligne normale : elle s’est bien passée. Un rapport est surtout fait de lignes normales, la cause est en rouge, plus bas.',
    en: 'A normal line: it went fine. A report is mostly normal lines, the cause is in red, further down.',
  },
}

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Rouge', en: 'Red' },
    title: { fr: 'Le pipeline est rouge', en: 'The pipeline is red' },
    text: {
      fr: 'L’équipe envoie la remise de 10 %, et quelques minutes plus tard : rouge. La rame s’arrête aux tests, ce qui garde le bug hors de la production. Reste à comprendre pourquoi.',
      en: 'The team sends the 10% discount, and a few minutes later: red. The train stops at the tests, which keeps the bug out of production. Now to find out why.',
    },
    keyIdea: {
      fr: 'Corriger un test rouge prend quelques minutes. Le même bug en production toucherait des clients.',
      en: 'Fixing a red test takes a few minutes. The same bug in production would hit customers.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Le rapport', en: 'The report' },
    title: { fr: 'Lire le rapport, de bas en haut', en: 'Read the report, bottom up' },
    text: {
      fr: 'Le rapport d’un pipeline est long et bavard. La méthode : partir de la fin, ignorer le message d’arrêt, et remonter jusqu’au premier bloc rouge. On y cherche trois choses : la vérification, la valeur attendue, la valeur obtenue.',
      en: 'A pipeline report is long and chatty. The method: start at the end, skip the stop message, and go up to the first red block. Look for three things there: the check, the expected value, the actual value.',
    },
    keyIdea: {
      fr: 'La dernière ligne dit que ça a échoué. La cause est juste au-dessus.',
      en: 'The last line says it failed. The cause sits just above it.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'La règle', en: 'The rule' },
    title: { fr: 'Comparer la règle et le programme', en: 'Compare the rule and the program' },
    text: {
      fr: 'La vérification applique le code SAVE10 à un panier de 90 € et attend 81 €. Le programme, lui, ne reconnaît le code que s’il est tapé en minuscules : la remise ne s’applique jamais.',
      en: 'The check applies the SAVE10 code to a 90 € cart and expects 81 €. The program only recognizes the code when it is typed in lower case: the discount never applies.',
    },
    keyIdea: {
      fr: 'Comparez ce que la vérification attend avec ce que fait le programme : le bug se trouve là où ils divergent.',
      en: 'Compare what the check expects with what the program does: the bug is where they differ.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Chercher', en: 'Hunt' },
    title: { fr: 'À vous : trouvez la cause', en: 'Your turn: find the cause' },
    text: {
      fr: 'Le rapport est complet, sans surlignage. Cliquez la ligne qui explique vraiment l’échec.',
      en: 'The report is complete, with no highlighting. Click the line that really explains the failure.',
    },
    keyIdea: {
      fr: 'Nom de la vérification, attendu, obtenu, endroit : avec ces quatre indices, le bug se trouve vite.',
      en: 'Name of the check, expected, actual, location: with these four clues, the bug is quick to find.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Réparer', en: 'Fix' },
    title: { fr: 'À vous : réparez et relancez', en: 'Your turn: fix and re-run' },
    text: {
      fr: 'Trois réactions possibles, et deux mènent au vert. Choisissez-en une, relancez, et regardez ce qui arrive vraiment en production. Essayez les trois.',
      en: 'Three possible reactions, and two lead to green. Pick one, re-run, and see what actually reaches production. Try all three.',
    },
    keyIdea: {
      fr: 'Un pipeline vert ne suffit pas : il faut que le programme soit correct et qu’un test le vérifie.',
      en: 'A green pipeline is not enough: the program has to be correct, with a test that checks it.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : les bons réflexes', en: 'Challenge: the right reflexes' },
    text: {
      fr: 'Trois pipelines rouges, chacun avec son contexte et son rapport. Lisez, puis choisissez la réaction qui convient. La rame repart si vous avez vu juste.',
      en: 'Three red pipelines, each with its context and report. Read, then pick the reaction that fits. The train sets off again if you got it right.',
    },
    keyIdea: {
      fr: 'Un rouge n’appelle pas toujours la même réaction : le rapport et le contexte disent s’il faut corriger le programme, le test, ou simplement relancer.',
      en: 'A red run does not always call for the same reaction: the report and the context tell you whether to fix the program, the test, or just re-run.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  {
    text: { fr: 'Voir un pipeline rouge comme une protection', en: 'See a red pipeline as protection' },
    step: STEP.red,
  },
  {
    text: { fr: 'Lire un rapport d’échec de bas en haut et isoler la cause', en: 'Read a failure report bottom up and isolate the cause' },
    step: STEP.read,
  },
  {
    text: { fr: 'Comparer ce que le test attend avec ce que fait le programme', en: 'Compare what the test expects with what the program does' },
    step: STEP.code,
  },
  {
    text: {
      fr: 'Corriger la cause plutôt que masquer le symptôme',
      en: 'Fix the cause rather than hide the symptom',
    },
    step: STEP.fix,
  },
]

export type Reaction = 'code' | 'test' | 'rerun' | 'skip'
export const REACTIONS: Reaction[] = ['code', 'test', 'rerun', 'skip']

export const reactionLabel: Record<Reaction, Localized> = {
  code: { fr: 'Corriger le programme', en: 'Fix the program' },
  test: { fr: 'Mettre à jour le test', en: 'Update the test' },
  rerun: { fr: 'Relancer', en: 'Re-run' },
  skip: { fr: 'Désactiver le test', en: 'Switch the test off' },
}

/** End challenge: a red run, its context and report, and the reaction that fits. */
export interface RedRun {
  context: Localized
  /** Station where the train stops. */
  at: 'build' | 'test'
  version: string
  report: ReportLine[]
  answer: Reaction
  right: Localized
  /** Why each other reaction does not fit (null for the answer). */
  wrong: Record<Reaction, Localized | null>
}

export const redRuns: RedRun[] = [
  {
    context: {
      fr: 'Lundi, 9 h. Le changement ne touche qu’une phrase de la page d’accueil. La construction casse pendant l’installation des composants.',
      en: 'Monday, 9 am. The change only touches a sentence on the home page. The build breaks while installing components.',
    },
    at: 'build',
    version: 'v1.4.3',
    report: [
      R('build', 'Installation des composants…', 'Installing components…'),
      R('build', '✗ Le serveur qui fournit les composants n’a pas répondu à temps', '✗ The server that provides the components did not answer in time', 'fail'),
      R('build', 'Arrêt : la construction a échoué', 'Stopped: the build failed', 'fail'),
    ],
    answer: 'rerun',
    right: {
      fr: 'Le serveur des composants a mis trop de temps à répondre, le changement n’y est pour rien. Une relance suffit. Si ça revient souvent, l’équipe peut garder une copie des composants pour ne pas tout retélécharger.',
      en: 'The component server took too long to answer, the change has nothing to do with it. A re-run is enough. If it keeps happening, the team can keep a copy of the components so it does not download everything again.',
    },
    wrong: {
      code: {
        fr: 'Le programme n’est pas en cause : le changement ne touche qu’une phrase, et l’erreur vient du réseau.',
        en: 'The program is not to blame: the change only touches a sentence, and the error comes from the network.',
      },
      test: {
        fr: 'Aucun test n’a tourné : le pipeline s’est arrêté à la construction, avant les tests.',
        en: 'No test ran: the pipeline stopped at the build, before the tests.',
      },
      rerun: null,
      skip: {
        fr: 'Aucun test n’a échoué, il n’y a rien à désactiver. L’erreur vient du réseau.',
        en: 'No test failed, so there is nothing to switch off. The error comes from the network.',
      },
    },
  },
  {
    context: {
      fr: 'Ce matin, un développeur a réécrit le calcul des frais de port. La règle, elle, n’a pas changé : livraison gratuite dès 50 €.',
      en: 'This morning a developer rewrote the shipping fee calculation. The rule itself has not changed: free shipping from 50 €.',
    },
    at: 'test',
    version: 'v1.5.0',
    report: [
      R('test', '✗ Échec : « livraison gratuite dès 50 € »', '✗ Failed: “free shipping from 50 €”', 'fail'),
      R('test', '   Panier de 50 €. Attendu : 0 €   Obtenu : 4,90 €', '   50 € cart. Expected: 0 €   Got: 4.90 €', 'fail'),
      R('test', 'Bilan : 1 échec, 23 réussies', 'Summary: 1 failed, 23 passed', 'fail'),
    ],
    answer: 'code',
    right: {
      fr: 'Le test décrit la règle, qui n’a pas changé : à 50 € pile, la livraison est gratuite. Le nouveau calcul se trompe sur la limite (au-dessus de 50 au lieu de 50 et plus). On corrige le programme.',
      en: 'The test describes the rule, which has not changed: at exactly 50 €, shipping is free. The new calculation gets the limit wrong (above 50 instead of 50 and above). Fix the program.',
    },
    wrong: {
      code: null,
      test: {
        fr: 'Changer le test pour accepter 4,90 € ferait payer des clients que la règle protège. La règle n’a pas changé, c’est le programme qui a tort.',
        en: 'Changing the test to accept 4.90 € would charge customers the rule protects. The rule has not changed, the program is wrong.',
      },
      rerun: {
        fr: 'Rien n’a changé, donc le test échoue de nouveau. Le hasard n’y est pour rien.',
        en: 'Nothing has changed, so the test fails again. Luck has nothing to do with it.',
      },
      skip: {
        fr: 'Le pipeline passerait au vert et le bug partirait en production : les paniers de 50 € paieraient la livraison.',
        en: 'The pipeline would go green and the bug would ship: 50 € carts would pay for shipping.',
      },
    },
  },
  {
    context: {
      fr: 'Décision produit d’hier : la livraison devient gratuite dès 40 € au lieu de 50 €. Le changement applique la nouvelle limite.',
      en: 'Product decision from yesterday: shipping becomes free from 40 € instead of 50 €. The change applies the new limit.',
    },
    at: 'test',
    version: 'v1.5.1',
    report: [
      R('test', '✗ Échec : « livraison payante sous 50 € »', '✗ Failed: “paid shipping under 50 €”', 'fail'),
      R('test', '   Panier de 45 €. Attendu : 4,90 €   Obtenu : 0 €', '   45 € cart. Expected: 4.90 €   Got: 0 €', 'fail'),
      R('test', 'Bilan : 1 échec, 23 réussies', 'Summary: 1 failed, 23 passed', 'fail'),
    ],
    answer: 'test',
    right: {
      fr: 'Le programme applique la nouvelle règle, le test décrit encore l’ancienne : un panier de 45 € est maintenant livré gratuitement. On met le test à jour avec la nouvelle limite, dans le même changement.',
      en: 'The program applies the new rule, the test still describes the old one: a 45 € cart now ships for free. Update the test with the new limit, in the same change.',
    },
    wrong: {
      code: {
        fr: 'Revenir à 50 € annulerait la décision produit. Le programme fait ce qui est demandé.',
        en: 'Going back to 50 € would undo the product decision. The program does what was asked.',
      },
      test: null,
      rerun: {
        fr: 'Le test échoue de nouveau : il vérifie toujours l’ancienne règle.',
        en: 'The test fails again: it still checks the old rule.',
      },
      skip: {
        fr: 'Le pipeline serait vert, mais plus aucun test ne vérifierait la limite de livraison. Mieux vaut adapter le test que le couper.',
        en: 'The pipeline would be green, but no test would check the shipping limit anymore. Better to update the test than switch it off.',
      },
    },
  },
]

export const text = {
  report: { fr: 'Rapport du pipeline', en: 'Pipeline report' },
  ruleSide: { fr: 'Règle et programme', en: 'Rule and program' },
  views: { fr: 'Vue', en: 'View' },
  rerun: { fr: 'Relancer', en: 'Re-run' },
  chooseFix: { fr: 'Choisissez une réaction', en: 'Pick a reaction' },
  failed: { fr: 'échoué', en: 'failed' },
  passed: { fr: 'réussi', en: 'passed' },
  running: { fr: 'en cours', en: 'running' },
  greenButWrong: { fr: 'vert, bug livré', en: 'green, bug shipped' },
  findPrompt: {
    fr: 'Cliquez la ligne du rapport qui explique l’échec.',
    en: 'Click the report line that explains the failure.',
  },
  testTitle: { fr: 'Ce que vérifie le test', en: 'What the test checks' },
  testRule: {
    fr: 'Un panier de 90 € avec le code SAVE10 doit coûter 81 €.',
    en: 'A 90 € cart with the SAVE10 code must cost 81 €.',
  },
  testOff: { fr: 'désactivé', en: 'switched off' },
  programTitle: { fr: 'Ce que fait le programme', en: 'What the program does' },
  programBug: {
    fr: 'Il applique 10 % de remise seulement si le code tapé est exactement « save10 », en minuscules.',
    en: 'It applies the 10% discount only if the code typed is exactly “save10”, in lower case.',
  },
  programFixed: {
    fr: 'Il applique 10 % de remise si le code tapé est SAVE10, en majuscules ou en minuscules.',
    en: 'It applies the 10% discount if the code typed is SAVE10, in upper or lower case.',
  },
  fixed: { fr: 'corrigé', en: 'fixed' },
  gap: {
    fr: 'Le client tape SAVE10 en majuscules : le programme ne reconnaît pas le code, pas de remise.',
    en: 'The customer types SAVE10 in capitals: the program does not recognize the code, no discount.',
  },
  redRun: { fr: 'Pipeline rouge', en: 'Red pipeline' },
  nextRun: { fr: 'Pipeline suivant', en: 'Next pipeline' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Trois pipelines rouges, trois réactions différentes. Dans chaque cas, le rapport et le contexte indiquaient la bonne.',
    en: 'Three red pipelines, three different reactions. Each time, the report and the context pointed to the right one.',
  },
  inspectHint: {
    fr: 'Cliquez une station : vous verrez ce que le rapport en dit dans ce run.',
    en: 'Click a station to see what the report says about it in this run.',
  },
  method: { fr: 'La méthode, en 4 gestes', en: 'The method, in 4 moves' },
  methodSteps: [
    { fr: 'Partir de la fin du rapport', en: 'Start at the end of the report' },
    { fr: 'Remonter au premier bloc rouge', en: 'Go up to the first red block' },
    { fr: 'Relever la vérification, l’attendu et l’obtenu', en: 'Note the check, the expected and the actual value' },
    { fr: 'Comparer avec ce que fait le programme', en: 'Compare with what the program does' },
  ] as Localized[],
  linesInRun: { fr: 'Ce que dit le rapport', en: 'What the report says' },
  notReached: {
    fr: 'La rame n’est jamais arrivée ici : le pipeline s’est arrêté avant. Rien ne s’est exécuté.',
    en: 'The train never got here: the pipeline stopped before. Nothing ran.',
  },
  whyText: {
    fr: 'Un pipeline rouge n’est pas une panne : c’est le système qui a empêché un défaut d’arriver chez les clients. Ce qui compte, c’est de réagir vite, et pour la bonne raison.',
    en: 'A red pipeline is not an outage: it is the system stopping a defect before it reaches customers. What matters is reacting fast, and for the right reason.',
  },
}

export const ask: Localized[] = [
  {
    fr: 'Quand le pipeline est rouge, qui s’en occupe, et en combien de temps ?',
    en: 'When the pipeline is red, who takes care of it, and how fast?',
  },
  {
    fr: 'Arrive-t-il que l’on désactive un test pour livrer plus vite ?',
    en: 'Do we ever switch a test off to ship faster?',
  },
  {
    fr: 'Combien de nos échecs viennent de tests instables, qui échouent au hasard ?',
    en: 'How many of our failures come from flaky tests that fail at random?',
  },
]
