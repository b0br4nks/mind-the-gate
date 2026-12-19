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
    fr: 'Le pipeline est vert parce que le bug est corrigé, SAVE10 donne bien 81 €. Le test reste en place et vérifiera aussi les prochaines versions.',
    en: 'The pipeline is green because the bug is fixed, SAVE10 now gives 81 €. The test stays in place and will check the next versions too.',
  },
  skip: {
    fr: 'Le pipeline est vert, mais le bug est parti en production. Les clients qui tapent SAVE10 paient plein tarif, et aucun test ne le signale.',
    en: 'The pipeline is green, but the bug shipped. Customers typing SAVE10 pay full price, and no test reports it.',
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
    fr: 'Presque. Cette ligne donne le nom de la vérification qui échoue, mais elle n’explique pas le problème. Cherchez la valeur attendue et la valeur obtenue.',
    en: 'Close. This line gives the name of the failing check, but it does not explain the problem. Look for the expected value and the actual value.',
  },
  location: {
    fr: 'Cette ligne indique où se trouve la vérification, ce qui est utile. Cherchez maintenant la valeur attendue et la valeur obtenue.',
    en: 'This line shows where the check lives, which is useful. Now look for the expected value and the actual value.',
  },
  summary: {
    fr: 'Cette ligne compte les vérifications échouées sans en donner la cause. Remontez un peu.',
    en: 'This line counts the failed checks without giving the cause. Go up a little.',
  },
  exit: {
    fr: 'Cette ligne annonce la conséquence, l’arrêt du pipeline. La cause est plus haut.',
    en: 'This line reports the consequence, the pipeline stopping. The cause is higher up.',
  },
  noise: {
    fr: 'Cette étape s’est bien passée, comme la plupart des lignes d’un rapport. La cause est en rouge, plus bas.',
    en: 'This step went fine, like most lines in a report. The cause is in red, further down.',
  },
}

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Rouge', en: 'Red' },
    title: { fr: 'Le pipeline est rouge', en: 'The pipeline is red' },
    text: {
      fr: 'L’équipe envoie la remise de 10 % et le pipeline passe au rouge quelques minutes plus tard. La rame s’arrête aux tests, donc le bug n’arrive pas en production. Il faut maintenant comprendre d’où il vient.',
      en: 'The team sends the 10% discount and the pipeline turns red a few minutes later. The train stops at the tests, so the bug does not reach production. The team now has to find where it comes from.',
    },
    keyIdea: {
      fr: 'À ce stade, corriger le bug prend quelques minutes et aucun client n’est touché.',
      en: 'At this stage, fixing the bug takes a few minutes and no customer is affected.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Le rapport', en: 'The report' },
    title: { fr: 'Lire le rapport, de bas en haut', en: 'Read the report, bottom up' },
    text: {
      fr: 'Le rapport d’un pipeline est souvent long. Partez de la fin, ignorez le message d’arrêt et remontez jusqu’au premier bloc rouge. Cherchez-y la vérification, la valeur attendue et la valeur obtenue.',
      en: 'A pipeline report is often long. Start at the end, skip the stop message and go up to the first red block. Look there for the check, the expected value and the actual value.',
    },
    keyIdea: {
      fr: 'La dernière ligne annonce l’échec, et la cause se trouve juste au-dessus.',
      en: 'The last line reports the failure, and the cause is just above it.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'La règle', en: 'The rule' },
    title: { fr: 'Comparer la règle et le programme', en: 'Compare the rule and the program' },
    text: {
      fr: 'La vérification applique le code SAVE10 à un panier de 90 € et attend 81 €. Le programme ne reconnaît le code que s’il est tapé en minuscules, donc la remise ne s’applique pas.',
      en: 'The check applies the SAVE10 code to a 90 € cart and expects 81 €. The program only recognizes the code when it is typed in lower case, so the discount does not apply.',
    },
    keyIdea: {
      fr: 'Comparez ce que la vérification attend avec ce que fait le programme, le bug se trouve à l’endroit où ils diffèrent.',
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
      fr: 'Le nom de la vérification, la valeur attendue, la valeur obtenue et l’endroit permettent de trouver rapidement le bug.',
      en: 'The name of the check, the expected value, the actual value and the location help you find the bug quickly.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Réparer', en: 'Fix' },
    title: { fr: 'À vous : réparez et relancez', en: 'Your turn: fix and re-run' },
    text: {
      fr: 'Vous avez trois réactions possibles, et deux font passer le pipeline au vert. Essayez-les et regardez à chaque fois ce qui arrive en production.',
      en: 'You have three possible reactions, and two of them turn the pipeline green. Try them and see what reaches production each time.',
    },
    keyIdea: {
      fr: 'Avant de livrer, il faut que le programme soit correct et qu’un test le vérifie. La couleur verte seule ne le garantit pas.',
      en: 'Before shipping, the program has to be correct, with a test that checks it. The green color alone does not guarantee that.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : les bons réflexes', en: 'Challenge: the right reflexes' },
    text: {
      fr: 'Trois pipelines sont au rouge, chacun avec son contexte et son rapport. Lisez-les, puis choisissez la réaction qui convient pour faire repartir la rame.',
      en: 'Three pipelines are red, each with its context and report. Read them, then pick the reaction that fits to get the train moving again.',
    },
    keyIdea: {
      fr: 'La bonne réaction dépend du cas. Le rapport et le contexte disent s’il faut corriger le programme, corriger le test ou simplement relancer.',
      en: 'The right reaction depends on the case. The report and the context tell you whether to fix the program, fix the test or just re-run.',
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
      fr: 'Corriger la cause de l’échec',
      en: 'Fix the cause of the failure',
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
        fr: 'L’erreur vient du réseau. Le changement ne touche qu’une phrase, il n’y a rien à corriger dans le programme.',
        en: 'The error comes from the network. The change only touches a sentence, so there is nothing to fix in the program.',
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
      fr: 'Ce matin, un développeur a réécrit le calcul des frais de port, mais la règle reste la même : la livraison est gratuite dès 50 €.',
      en: 'This morning a developer rewrote the shipping fee calculation, but the rule is still the same: free shipping from 50 €.',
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
        fr: 'Changer le test pour accepter 4,90 € ferait payer des clients qui ont droit à la livraison gratuite. La règle n’a pas changé, il faut donc corriger le programme.',
        en: 'Changing the test to accept 4.90 € would charge customers who are entitled to free shipping. The rule has not changed, so the program has to be fixed.',
      },
      rerun: {
        fr: 'Rien n’a changé, donc le test échoue de nouveau.',
        en: 'Nothing has changed, so the test fails again.',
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
        fr: 'Le pipeline serait vert, mais plus aucun test ne vérifierait la limite de livraison. Il vaut mieux mettre le test à jour.',
        en: 'The pipeline would be green, but no test would check the shipping limit anymore. It is better to update the test.',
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
    fr: 'Le client tape SAVE10 en majuscules, donc le programme ne reconnaît pas le code et n’applique pas la remise.',
    en: 'The customer types SAVE10 in capitals, so the program does not recognize the code and does not apply the discount.',
  },
  redRun: { fr: 'Pipeline rouge', en: 'Red pipeline' },
  nextRun: { fr: 'Pipeline suivant', en: 'Next pipeline' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Les trois pipelines demandaient des réactions différentes. Le rapport et le contexte permettaient à chaque fois de trouver la bonne.',
    en: 'The three pipelines called for different reactions. Each time, the report and the context pointed to the right one.',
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
    fr: 'Le pipeline s’est arrêté avant cette station, donc rien ne s’y est exécuté.',
    en: 'The pipeline stopped before this station, so nothing ran here.',
  },
  whyText: {
    fr: 'Quand un pipeline passe au rouge, il a trouvé un défaut avant les clients. L’équipe doit en chercher la cause rapidement.',
    en: 'When a pipeline turns red, it has found a defect before customers did. The team should look for the cause quickly.',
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
