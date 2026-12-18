import type { LogLine } from '../../data/stacks'
import type { Localized } from '../../i18n/strings'
import type { Stack } from '../../lib/prefs'
import type { ChapterStep, Objective } from '../types'
import type { LogRole } from './stacks'

export const STEP = { red: 0, read: 1, code: 2, find: 3, fix: 4, challenge: 5 } as const

export type Fix = 'code' | 'skip' | 'rerun'
export const FIXES: Fix[] = ['code', 'skip', 'rerun']

export const fixLabel: Record<Fix, Localized> = {
  code: { fr: 'Corriger le code', en: 'Fix the code' },
  skip: { fr: 'Désactiver le test', en: 'Skip the test' },
  rerun: { fr: 'Relancer tel quel', en: 'Re-run as is' },
}

export const fixHint: Record<Fix, Localized> = {
  code: {
    fr: 'Comparer le code promo sans tenir compte des majuscules.',
    en: 'Compare the coupon code ignoring upper and lower case.',
  },
  skip: { fr: 'Le pipeline repassera au vert.', en: 'The pipeline will go green again.' },
  rerun: { fr: 'Parfois, ça passe au deuxième essai.', en: 'Sometimes it passes on the second try.' },
}

export const fixOutcome: Record<Fix, Localized> = {
  code: {
    fr: 'Vert, et pour la bonne raison : SAVE10 donne bien 81. La version part en prod avec un test qui la protège.',
    en: 'Green, for the right reason: SAVE10 now gives 81. The version ships with a test guarding it.',
  },
  skip: {
    fr: 'Le pipeline est vert, mais le bug est parti en prod : les clients qui tapent SAVE10 paient plein tarif, et plus aucun test ne le dira.',
    en: 'The pipeline is green, but the bug shipped: customers typing SAVE10 pay full price, and no test will say so anymore.',
  },
  rerun: {
    fr: 'Le code n’a pas changé, donc le test échoue encore. Relancer n’aide que pour un test instable, celui qui échoue au hasard. Ici, le bug est réel.',
    en: 'The code has not changed, so the test fails again. Re-running only helps with a flaky test, one that fails at random. Here the bug is real.',
  },
}

/** Feedback when the learner clicks a log line while hunting the cause. */
export const roleFeedback: Record<LogRole | 'noise', Localized> = {
  cause: {
    fr: 'Exact. Attendu 81, obtenu 90 : la remise ne s’est pas appliquée.',
    en: 'Correct. Expected 81, got 90: the discount was not applied.',
  },
  name: {
    fr: 'Presque : c’est le nom du test qui échoue. Il dit où chercher, pas ce qui ne va pas. Cherchez attendu et obtenu.',
    en: 'Close: that is the name of the failing test. It says where to look, not what is wrong. Look for expected and got.',
  },
  location: {
    fr: 'Utile : le fichier et la ligne du test. Mais quelle valeur était attendue, et laquelle est arrivée ?',
    en: 'Useful: the file and line of the test. But which value was expected, and which one came out?',
  },
  summary: {
    fr: 'C’est le bilan : un test a échoué. Il dit combien, pas pourquoi. Remontez un peu.',
    en: 'That is the summary: one test failed. It says how many, not why. Go up a little.',
  },
  exit: {
    fr: 'C’est la conséquence : le job s’arrête parce qu’une commande a échoué. La cause est plus haut.',
    en: 'That is the consequence: the job stops because a command failed. The cause is higher up.',
  },
  noise: {
    fr: 'Ligne normale : elle s’est bien passée. Un log est surtout du bruit, la cause est en rouge, plus bas.',
    en: 'A normal line: it went fine. A log is mostly noise, the cause is in red, further down.',
  },
}

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Rouge', en: 'Red' },
    title: { fr: 'Le pipeline est rouge', en: 'The pipeline is red' },
    text: {
      fr: 'Vous poussez la remise de 10 %, et quelques minutes plus tard : rouge. La rame s’arrête aux tests, ce qui garde le bug hors de la prod. Reste à comprendre pourquoi.',
      en: 'You push the 10% discount, and a few minutes later: red. The train stops at the tests, which keeps the bug out of production. Now to find out why.',
    },
    keyIdea: {
      fr: 'Corriger un test rouge en CI prend quelques minutes. Le même bug en prod toucherait des clients.',
      en: 'Fixing a red test in CI takes a few minutes. The same bug in production would hit customers.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Le log', en: 'The log' },
    title: { fr: 'Lire le log, de bas en haut', en: 'Read the log, bottom up' },
    text: {
      fr: 'Un log de CI est long et bavard. La méthode : partir de la fin, ignorer le message de sortie, et remonter jusqu’au premier bloc rouge. On y cherche trois choses : le test, la valeur attendue, la valeur obtenue.',
      en: 'A CI log is long and chatty. The method: start at the end, skip the exit message, and go up to the first red block. Look for three things there: the test, the expected value, the actual value.',
    },
    keyIdea: {
      fr: 'La dernière ligne dit que ça a échoué. La cause est juste au-dessus.',
      en: 'The last line says it failed. The cause sits just above it.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Le code', en: 'The code' },
    title: { fr: 'Remonter au code', en: 'Back to the code' },
    text: {
      fr: 'Le log donne le fichier et la ligne. Le test applique le code SAVE10 à un panier de 90 et attend 81. Le code compare avec save10 en minuscules : la remise ne s’applique jamais.',
      en: 'The log gives the file and line. The test applies the code SAVE10 to a cart of 90 and expects 81. The code compares with lowercase save10: the discount never applies.',
    },
    keyIdea: {
      fr: 'Comparez ce que le test attend avec ce que fait le code : le bug se trouve là où ils divergent.',
      en: 'Compare what the test expects with what the code does: the bug is where they differ.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Chercher', en: 'Hunt' },
    title: { fr: 'À vous : trouvez la cause', en: 'Your turn: find the cause' },
    text: {
      fr: 'Le log est complet, sans surlignage. Cliquez la ligne qui explique vraiment l’échec. Changez de langage : le format du log change, la méthode reste valable.',
      en: 'The log is complete, with no highlighting. Click the line that really explains the failure. Switch language: the log format changes, the method still works.',
    },
    keyIdea: {
      fr: 'Nom du test, attendu, obtenu, fichier et ligne : avec ces quatre indices, le bug se trouve vite.',
      en: 'Test name, expected, actual, file and line: with these four clues, the bug is quick to find.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Réparer', en: 'Fix' },
    title: { fr: 'À vous : réparez et relancez', en: 'Your turn: fix and re-run' },
    text: {
      fr: 'Trois réactions possibles, et deux mènent au vert. Choisissez-en une, relancez, et regardez ce qui arrive vraiment en prod. Essayez les trois.',
      en: 'Three possible reactions, and two lead to green. Pick one, re-run, and see what actually reaches production. Try all three.',
    },
    keyIdea: {
      fr: 'Un pipeline vert ne suffit pas : il faut que le code soit correct et qu’un test le vérifie.',
      en: 'A green pipeline is not enough: the code has to be correct, with a test that checks it.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : les bons réflexes', en: 'Challenge: the right reflexes' },
    text: {
      fr: 'Trois runs rouges, chacun avec son contexte et son log. Lisez, puis choisissez la réaction qui convient. La rame repart si vous avez vu juste.',
      en: 'Three red runs, each with its context and log. Read, then pick the reaction that fits. The train sets off again if you got it right.',
    },
    keyIdea: {
      fr: 'Un rouge n’appelle pas toujours la même réaction : le log et le contexte disent s’il faut corriger le code, le test, ou simplement relancer.',
      en: 'A red run does not always call for the same reaction: the log and the context tell you whether to fix the code, the test, or just re-run.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  {
    text: { fr: 'Voir un échec en CI comme une protection', en: 'See a CI failure as protection' },
    step: STEP.red,
  },
  {
    text: { fr: 'Lire un log de bas en haut et isoler la cause', en: 'Read a log bottom up and isolate the cause' },
    step: STEP.read,
  },
  {
    text: { fr: 'Passer du log au fichier et à la ligne du bug', en: 'Go from the log to the file and line of the bug' },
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
  code: { fr: 'Corriger le code', en: 'Fix the code' },
  test: { fr: 'Mettre à jour le test', en: 'Update the test' },
  rerun: { fr: 'Relancer', en: 'Re-run' },
  skip: { fr: 'Désactiver le test', en: 'Skip the test' },
}

/** End challenge: a red run, its context and log, and the reaction that fits. */
export interface RedRun {
  context: Localized
  /** Station where the train stops. */
  at: 'build' | 'test'
  commit: string
  log: Record<Stack, LogLine[]>
  answer: Reaction
  right: Localized
  /** Why each other reaction does not fit (null for the answer). */
  wrong: Record<Reaction, Localized | null>
}

export const redRuns: RedRun[] = [
  {
    context: {
      fr: 'Lundi, 9 h. Votre commit ne change qu’un texte de la page d’accueil. Le build casse pendant l’installation des dépendances.',
      en: 'Monday, 9 am. Your commit only changes a sentence on the home page. The build breaks while installing dependencies.',
    },
    at: 'build',
    commit: '3e7a9b0',
    log: {
      node: [
        { text: '$ npm ci', tone: 'cmd' },
        { text: 'npm error code ETIMEDOUT', tone: 'fail' },
        { text: 'npm error network request to https://registry.npmjs.org/stripe failed, reason: ETIMEDOUT', tone: 'fail' },
        { text: 'Error: Process completed with exit code 1.', tone: 'muted' },
      ],
      python: [
        { text: '$ pip install -r requirements.txt', tone: 'cmd' },
        { text: "ERROR: Could not install packages due to an OSError: HTTPSConnectionPool(host='files.pythonhosted.org', port=443): Read timed out.", tone: 'fail' },
        { text: 'Error: Process completed with exit code 1.', tone: 'muted' },
      ],
      go: [
        { text: '$ go mod download', tone: 'cmd' },
        { text: 'go: github.com/stripe/stripe-go/v82@v82.0.0: Get "https://proxy.golang.org/github.com/stripe/stripe-go/v82/@v/v82.0.0.zip": dial tcp: i/o timeout', tone: 'fail' },
        { text: 'Error: Process completed with exit code 1.', tone: 'muted' },
      ],
    },
    answer: 'rerun',
    right: {
      fr: 'Le registre de paquets n’a pas répondu à temps, votre code n’y est pour rien. Une relance suffit. Si ça revient souvent, un cache des dépendances en CI évite de tout retélécharger.',
      en: 'The package registry did not answer in time, your code has nothing to do with it. A re-run is enough. If it keeps happening, a dependency cache in CI avoids downloading everything again.',
    },
    wrong: {
      code: {
        fr: 'Le code n’est pas en cause : le commit ne touche qu’un texte, et l’erreur est un délai réseau.',
        en: 'The code is not to blame: the commit only touches a sentence, and the error is a network timeout.',
      },
      test: {
        fr: 'Aucun test n’a tourné : le pipeline s’est arrêté au build, avant les tests.',
        en: 'No test ran: the pipeline stopped at the build, before the tests.',
      },
      rerun: null,
      skip: {
        fr: 'Aucun test n’a échoué, il n’y a rien à désactiver. L’erreur vient du réseau.',
        en: 'No test failed, so there is nothing to skip. The error comes from the network.',
      },
    },
  },
  {
    context: {
      fr: 'Ce matin, vous avez réécrit le calcul des frais de port. La règle, elle, n’a pas changé : livraison gratuite dès 50 €.',
      en: 'This morning you rewrote the shipping fee code. The rule itself has not changed: free shipping from 50 €.',
    },
    at: 'test',
    commit: '5f2c8d4',
    log: {
      node: [
        { text: '$ npm test', tone: 'cmd' },
        { text: ' FAIL  tests/shipping.test.ts > free shipping from 50', tone: 'fail' },
        { text: 'AssertionError: expected 4.9 to be 0', tone: 'fail' },
        { text: ' ❯ tests/shipping.test.ts:12:30', tone: 'muted' },
        { text: ' Tests  1 failed | 23 passed (24)', tone: 'fail' },
      ],
      python: [
        { text: '$ pytest', tone: 'cmd' },
        { text: 'FAILED tests/test_shipping.py::test_free_shipping_from_50 - assert 4.9 == 0', tone: 'fail' },
        { text: 'tests/test_shipping.py:12: AssertionError', tone: 'muted' },
        { text: '1 failed, 23 passed in 0.41s', tone: 'fail' },
      ],
      go: [
        { text: '$ go test ./...', tone: 'cmd' },
        { text: '--- FAIL: TestFreeShippingFrom50 (0.00s)', tone: 'fail' },
        { text: '    shipping_test.go:12: shipping(50) = 4.9, want 0', tone: 'fail' },
        { text: 'FAIL\tshop/cart\t0.012s', tone: 'fail' },
      ],
    },
    answer: 'code',
    right: {
      fr: 'Le test décrit la règle, qui n’a pas changé : à 50 € pile, la livraison est gratuite. Le nouveau code se trompe sur la limite (plus grand que 50 au lieu de plus grand ou égal). On corrige le code.',
      en: 'The test describes the rule, which has not changed: at exactly 50 €, shipping is free. The new code gets the limit wrong (greater than 50 instead of greater or equal). Fix the code.',
    },
    wrong: {
      code: null,
      test: {
        fr: 'Changer le test pour accepter 4,90 € ferait payer des clients que la règle protège. La règle n’a pas changé, c’est le code qui a tort.',
        en: 'Changing the test to accept 4.90 € would charge customers the rule protects. The rule has not changed, the code is wrong.',
      },
      rerun: {
        fr: 'Le code n’a pas changé, donc le test échoue de nouveau. Le hasard n’y est pour rien.',
        en: 'The code has not changed, so the test fails again. Luck has nothing to do with it.',
      },
      skip: {
        fr: 'Le pipeline passerait au vert et le bug partirait en prod : les paniers de 50 € paieraient la livraison.',
        en: 'The pipeline would go green and the bug would ship: carts of 50 € would pay for shipping.',
      },
    },
  },
  {
    context: {
      fr: 'Décision produit d’hier (ticket SHOP-212) : la livraison devient gratuite dès 40 € au lieu de 50 €. Votre commit applique la nouvelle limite.',
      en: 'Product decision from yesterday (ticket SHOP-212): shipping becomes free from 40 € instead of 50 €. Your commit applies the new limit.',
    },
    at: 'test',
    commit: '8b1e6a2',
    log: {
      node: [
        { text: '$ npm test', tone: 'cmd' },
        { text: ' FAIL  tests/shipping.test.ts > charges shipping under 50', tone: 'fail' },
        { text: 'AssertionError: expected 0 to be 4.9', tone: 'fail' },
        { text: ' ❯ tests/shipping.test.ts:18:32', tone: 'muted' },
        { text: ' Tests  1 failed | 23 passed (24)', tone: 'fail' },
      ],
      python: [
        { text: '$ pytest', tone: 'cmd' },
        { text: 'FAILED tests/test_shipping.py::test_charges_shipping_under_50 - assert 0 == 4.9', tone: 'fail' },
        { text: 'tests/test_shipping.py:18: AssertionError', tone: 'muted' },
        { text: '1 failed, 23 passed in 0.40s', tone: 'fail' },
      ],
      go: [
        { text: '$ go test ./...', tone: 'cmd' },
        { text: '--- FAIL: TestChargesShippingUnder50 (0.00s)', tone: 'fail' },
        { text: '    shipping_test.go:18: shipping(45) = 0, want 4.9', tone: 'fail' },
        { text: 'FAIL\tshop/cart\t0.011s', tone: 'fail' },
      ],
    },
    answer: 'test',
    right: {
      fr: 'Le code applique la nouvelle règle, le test décrit encore l’ancienne : un panier de 45 € est maintenant livré gratuitement. On met le test à jour, avec la nouvelle limite, dans le même commit.',
      en: 'The code applies the new rule, the test still describes the old one: a 45 € cart now ships for free. Update the test with the new limit, in the same commit.',
    },
    wrong: {
      code: {
        fr: 'Revenir à 50 € annulerait la décision produit. Le code fait ce qui est demandé.',
        en: 'Going back to 50 € would undo the product decision. The code does what was asked.',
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
  log: { fr: 'Log du job', en: 'Job log' },
  code: { fr: 'Code', en: 'Code' },
  views: { fr: 'Vue', en: 'View' },
  rerun: { fr: 'Relancer', en: 'Re-run' },
  chooseFix: { fr: 'Choisissez une réaction', en: 'Pick a reaction' },
  failed: { fr: 'échoué', en: 'failed' },
  passed: { fr: 'réussi', en: 'passed' },
  running: { fr: 'en cours', en: 'running' },
  greenButWrong: { fr: 'vert, bug en prod', en: 'green, bug shipped' },
  findPrompt: {
    fr: 'Cliquez la ligne du log qui explique l’échec.',
    en: 'Click the log line that explains the failure.',
  },
  redRun: { fr: 'Run rouge', en: 'Red run' },
  nextRun: { fr: 'Run suivant', en: 'Next run' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Trois runs rouges, trois réactions différentes. Dans chaque cas, le log et le contexte indiquaient la bonne.',
    en: 'Three red runs, three different reactions. Each time, the log and the context pointed to the right one.',
  },
  restart: { fr: 'Recommencer', en: 'Start over' },
  inspectHint: {
    fr: 'Cliquez une station : vous verrez ce que son log contient dans ce run.',
    en: 'Click a station to see what its log holds in this run.',
  },
  method: { fr: 'La méthode, en 4 gestes', en: 'The method, in 4 moves' },
  methodSteps: {
    fr: 'Partir de la fin du log|Remonter au premier bloc rouge|Relever test, attendu, obtenu, fichier:ligne|Ouvrir le fichier, comparer avec le code',
    en: 'Start at the end of the log|Go up to the first red block|Note test, expected, actual, file:line|Open the file, compare with the code',
  },
  linesInRun: { fr: 'Lignes de cette station', en: 'Lines from this station' },
  notReached: {
    fr: 'La rame n’est jamais arrivée ici : le pipeline s’est arrêté avant. Rien ne s’est exécuté.',
    en: 'The train never got here: the pipeline stopped before. Nothing ran.',
  },
} satisfies Record<string, Localized>
