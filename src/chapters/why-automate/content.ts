import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export type DeployStepKey = 'connect' | 'pull' | 'install' | 'build' | 'copy' | 'restart'

export interface DeployStep {
  key: DeployStepKey
  name: Localized
  /** What can go wrong when a human does this step. */
  risk: Localized
  /** Simulated duration by hand (minutes) and in a pipeline (seconds). */
  manualMinutes: number
  pipelineSeconds: number
  /** What the human actually does, in plain words. */
  gesture: Localized
}

/** The six gestures of a classic deploy to one server. */
export const deploySteps: DeployStep[] = [
  {
    key: 'connect',
    name: { fr: 'Connexion', en: 'Connect' },
    risk: {
      fr: 'Se connecter au mauvais serveur : la production au lieu du serveur de test, ou l’inverse.',
      en: 'Connecting to the wrong server: production instead of the test server, or the other way round.',
    },
    manualMinutes: 1,
    pipelineSeconds: 4,
    gesture: {
      fr: 'Ouvrir une session sur le serveur de production.',
      en: 'Open a session on the production server.',
    },
  },
  {
    key: 'pull',
    name: { fr: 'Récupérer', en: 'Pull' },
    risk: {
      fr: 'Récupérer une version de travail que personne n’a testée.',
      en: 'Pulling a work-in-progress version nobody tested.',
    },
    manualMinutes: 1,
    pipelineSeconds: 6,
    gesture: {
      fr: 'Télécharger la dernière version validée du code.',
      en: 'Download the latest approved version of the code.',
    },
  },
  {
    key: 'install',
    name: { fr: 'Installer', en: 'Install' },
    risk: {
      fr: 'Oublier un composant, ou en installer d’autres versions que celles testées.',
      en: 'Missing a component, or installing different versions than the tested ones.',
    },
    manualMinutes: 4,
    pipelineSeconds: 35,
    gesture: {
      fr: 'Installer les composants dont l’application a besoin.',
      en: 'Install the components the application needs.',
    },
  },
  {
    key: 'build',
    name: { fr: 'Construire', en: 'Build' },
    risk: {
      fr: 'Assembler avec les réglages de test au lieu de ceux de production.',
      en: 'Assembling with the test settings instead of the production ones.',
    },
    manualMinutes: 3,
    pipelineSeconds: 30,
    gesture: {
      fr: 'Assembler l’application, prête à tourner.',
      en: 'Assemble the application, ready to run.',
    },
  },
  {
    key: 'copy',
    name: { fr: 'Copier', en: 'Copy' },
    risk: {
      fr: 'Copier sur 7 serveurs sur 8. C’est exactement ce qui est arrivé à Knight Capital.',
      en: 'Copying to 7 servers out of 8. That is exactly what happened at Knight Capital.',
    },
    manualMinutes: 2,
    pipelineSeconds: 15,
    gesture: {
      fr: 'Mettre les nouveaux fichiers à la place des anciens.',
      en: 'Put the new files in place of the old ones.',
    },
  },
  {
    key: 'restart',
    name: { fr: 'Redémarrer', en: 'Restart' },
    risk: {
      fr: 'Oublier de redémarrer : les nouveaux fichiers sont là, mais l’ancienne version tourne toujours.',
      en: 'Forgetting to restart: the new files are there, but the old version keeps running.',
    },
    manualMinutes: 1,
    pipelineSeconds: 10,
    gesture: {
      fr: 'Relancer l’application pour qu’elle utilise la nouvelle version.',
      en: 'Restart the application so it uses the new version.',
    },
  },
]

export const STEP = { intro: 0, manual: 1, slip: 2, pipeline: 3, race: 4, knight: 5, game: 6, challenge: 7 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Vendredi', en: 'Friday' },
    title: { fr: 'Vendredi, 18 h : on met en production', en: 'Friday, 6 pm: time to ship' },
    text: {
      fr: "Votre correctif est prêt. Il faut maintenant l'installer sur le serveur de production, celui que voient les clients. Deux façons de faire : à la main, comme on l'a longtemps fait, ou avec un pipeline. Les deux voies partent de la même version.",
      en: 'Your fix is ready. Now it has to go onto the production server, the one customers see. Two ways to do it: by hand, the way it was done for years, or with a pipeline. Both tracks start from the same version.',
    },
    keyIdea: {
      fr: 'Déployer, c’est répéter les mêmes gestes à chaque version. À force de répéter, un humain finit par se tromper.',
      en: 'Deploying means repeating the same gestures for every release. Repeat them often enough and a human ends up making a mistake.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'À la main', en: 'By hand' },
    title: { fr: 'Déployer à la main', en: 'Deploying by hand' },
    text: {
      fr: 'Un humain se connecte au serveur et enchaîne six gestes, dans le bon ordre. Ça marche. Ça prend une douzaine de minutes, et toute son attention.',
      en: 'A human logs into the server and goes through six gestures, in the right order. It works. It takes about twelve minutes, and their full attention.',
    },
    keyIdea: {
      fr: 'Chaque étape manuelle peut être oubliée, inversée ou mal tapée.',
      en: 'Every manual step can be forgotten, swapped or mistyped.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Un oubli', en: 'A slip' },
    title: { fr: 'Un oubli suffit', en: 'One slip is enough' },
    text: {
      fr: "Même déploiement, un soir de fatigue : le dernier geste, le redémarrage, est oublié. Les nouveaux fichiers sont là, mais le site continue de tourner sur l'ancienne version. Personne ne s'en rend compte tout de suite.",
      en: 'Same deploy, on a tired evening: the last gesture, the restart, is skipped. The new files are there, but the site keeps running the old version. Nobody notices right away.',
    },
    keyIdea: {
      fr: 'Une erreur qui ne casse rien tout de suite est dangereuse, car personne ne la remarque.',
      en: 'A mistake that breaks nothing right away is dangerous, because nobody notices it.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Pipeline', en: 'Pipeline' },
    title: { fr: 'La même chose, en pipeline', en: 'The same thing, as a pipeline' },
    text: {
      fr: 'Le pipeline fait exactement les mêmes gestes, décrits une fois pour toutes. Il ne saute rien, ne se trompe pas de serveur et ne se fatigue pas.',
      en: 'The pipeline makes exactly the same gestures, described once and for all. It skips nothing, never picks the wrong server and never gets tired.',
    },
    keyIdea: {
      fr: 'Le premier gain de l’automatisation est la régularité : les mêmes étapes à chaque fois. La vitesse vient en plus.',
      en: 'The first gain from automation is consistency: the same steps every time. Speed comes on top.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'La course', en: 'The race' },
    title: { fr: 'La course', en: 'The race' },
    text: {
      fr: 'Choisissez le nombre de serveurs, puis déployez. À la main, il faut tout refaire pour chaque serveur. Le pipeline les met à jour en parallèle. Comparez les chronos et les erreurs.',
      en: 'Pick the number of servers, then deploy. By hand, everything has to be redone for each server. The pipeline updates them in parallel. Compare the timers and the errors.',
    },
    keyIdea: {
      fr: 'Plus il y a de serveurs et de déploiements, plus l’écart se creuse.',
      en: 'The more servers and deploys you have, the wider the gap.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Knight', en: 'Knight' },
    title: { fr: 'Une vraie histoire : Knight Capital', en: 'A true story: Knight Capital' },
    text: {
      fr: "Le 1er août 2012, Knight Capital installe à la main une nouvelle version de son logiciel sur ses 8 serveurs de trading. Un technicien oublie de la copier sur l'un d'eux, et personne ne relit le déploiement. Le serveur oublié fait tourner un vieux programme : en 45 minutes, 4 millions d'ordres sont exécutés par erreur. Perte : plus de 460 millions de dollars.",
      en: 'On August 1, 2012, Knight Capital installs a new version of its software by hand on its 8 trading servers. A technician fails to copy it to one of them, and nobody reviews the deploy. The forgotten server runs an old program: in 45 minutes, 4 million orders are executed by mistake. Loss: more than 460 million dollars.',
    },
    keyIdea: {
      fr: 'Un déploiement identique sur chaque serveur, vérifié par la machine, aurait évité cet oubli.',
      en: 'An identical deploy on every server, checked by a machine, would have prevented this slip.',
    },
    kind: 'concept',
    source: {
      label: {
        fr: 'SEC, ordonnance n° 34-70694 (16 octobre 2013)',
        en: 'SEC, order no. 34-70694 (October 16, 2013)',
      },
      url: 'https://www.sec.gov/litigation/admin/2013/34-70694.pdf',
    },
  },
  {
    short: { fr: 'À vous', en: 'Your turn' },
    title: { fr: 'À vous d’être l’humain', en: 'Your turn to be the human' },
    text: {
      fr: 'Déployez à la main : cliquez les six gestes dans le bon ordre, le plus vite possible. Le pipeline part en même temps que vous.',
      en: 'Deploy by hand: click the six gestures in the right order, as fast as you can. The pipeline starts at the same time as you.',
    },
    keyIdea: {
      fr: 'Même concentré, un humain reste plus lent et moins régulier qu’une machine.',
      en: 'Even when focused, a human stays slower and less consistent than a machine.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : pourquoi automatiser ?', en: 'Challenge: why automate?' },
    text: {
      fr: 'Trois tickets d’incident après des déploiements faits à la main. Pour chacun, cliquez sur la ligne « À la main » la station où l’humain s’est trompé. Le pipeline rejoue ensuite le même déploiement.',
      en: 'Three incident tickets after deploys done by hand. For each one, click the station on the "By hand" track where the human slipped. The pipeline then replays the same deploy.',
    },
    keyIdea: {
      fr: 'Chaque incident vient d’un geste manuel précis. Le pipeline fait ce geste de la même façon à chaque fois.',
      en: 'Each incident comes from one specific manual gesture. The pipeline makes that gesture the same way every time.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  {
    text: { fr: 'Ce que coûte un déploiement manuel, en temps et en attention', en: 'What a manual deploy costs, in time and attention' },
    step: STEP.manual,
  },
  {
    text: { fr: 'Pourquoi les erreurs humaines arrivent forcément quand on répète', en: 'Why human mistakes are bound to happen when you repeat' },
    step: STEP.slip,
  },
  {
    text: { fr: 'Ce qu’un pipeline garantit : les mêmes étapes, dans le même ordre', en: 'What a pipeline guarantees: the same steps, in the same order' },
    step: STEP.pipeline,
  },
  {
    text: { fr: 'Pourquoi l’écart grandit avec le nombre de serveurs', en: 'Why the gap grows with the number of servers' },
    step: STEP.race,
  },
  {
    text: { fr: 'Un incident réel causé par un déploiement manuel', en: 'A real incident caused by a manual deploy' },
    step: STEP.knight,
  },
]

export interface Ticket {
  symptom: Localized
  /** The manual gesture that went wrong. */
  answer: DeployStepKey
  /** Servers drawn at the end of the manual track, and which ones still run the old code. */
  servers: number
  stale: number[]
  explain: Localized
}

/** End challenge: incidents after a manual deploy, the learner finds the gesture that failed. */
export const tickets: Ticket[] = [
  {
    symptom: {
      fr: 'Le déploiement de 18 h est terminé. Les nouveaux fichiers sont bien sur le serveur, mais le site affiche toujours l’ancien total du panier.',
      en: 'The 6 pm deploy is finished. The new files are on the server, but the site still shows the old cart total.',
    },
    answer: 'restart',
    servers: 1,
    stale: [0],
    explain: {
      fr: 'Le redémarrage a été oublié : l’ancienne version tourne encore. Le pipeline relance l’application à chaque déploiement.',
      en: 'The restart was skipped: the old version is still running. The pipeline restarts the application on every deploy.',
    },
  },
  {
    symptom: {
      fr: 'Sur les 4 serveurs, le troisième affiche encore l’ancienne version du site. Les trois autres sont à jour.',
      en: 'Out of 4 servers, the third one still shows the old version of the site. The other three are up to date.',
    },
    answer: 'copy',
    servers: 4,
    stale: [2],
    explain: {
      fr: 'La copie a été sautée sur un serveur, comme chez Knight Capital. Le pipeline applique la même étape à tous les serveurs.',
      en: 'The copy was skipped on one server, as at Knight Capital. The pipeline applies the same step to every server.',
    },
  },
  {
    symptom: {
      fr: 'La nouvelle version tourne bien, mais sur le serveur de test. Le serveur de production n’a pas bougé.',
      en: 'The new version is running, but on the test server. The production server has not changed.',
    },
    answer: 'connect',
    servers: 1,
    stale: [0],
    explain: {
      fr: 'L’humain s’est connecté au mauvais serveur. Dans un pipeline, la cible est écrite une fois pour toutes et ne dépend pas de qui déploie ce soir-là.',
      en: 'The human logged into the wrong server. In a pipeline, the target is written down once and does not depend on who deploys that evening.',
    },
  },
]

export const text = {
  byHand: { fr: 'À la main', en: 'By hand' },
  pipeline: { fr: 'Pipeline', en: 'Pipeline' },
  error: { fr: 'erreur', en: 'error' },
  errors: { fr: 'erreurs', en: 'errors' },
  servers: { fr: 'Serveurs', en: 'Servers' },
  deploy: { fr: 'Déployer', en: 'Deploy' },
  forgot: { fr: 'oublié', en: 'skipped' },
  change: { fr: 'Le changement', en: 'The change' },
  what: { fr: 'Quoi', en: 'What' },
  whatText: { fr: 'corrige l’arrondi du total du panier', en: 'fixes the cart total rounding' },
  where: { fr: 'Où', en: 'Where' },
  whereText: { fr: 'le serveur de production, celui des clients', en: 'the production server, the one customers use' },
  how: { fr: 'Comment', en: 'How' },
  howText: { fr: 'à la main, ou avec un pipeline', en: 'by hand, or with a pipeline' },
  twoWays: {
    fr: 'Les deux voies livrent exactement le même changement. Seule la façon de faire diffère.',
    en: 'Both tracks ship exactly the same change. Only the way of doing it differs.',
  },
  checklist: { fr: 'La checklist de l’humain', en: 'The human’s checklist' },
  recipe: { fr: 'La recette du pipeline', en: 'The pipeline’s recipe' },
  recipeNote: {
    fr: 'Écrite une fois, rejouée à l’identique à chaque déploiement.',
    en: 'Written once, replayed identically on every deploy.',
  },
  time: { fr: 'Temps', en: 'Time' },
  mistakes: { fr: 'Erreurs', en: 'Mistakes' },
  site: { fr: 'Le site', en: 'The site' },
  waiting: { fr: 'en attente', en: 'waiting' },
  siteNew: { fr: 'nouvelle version en ligne', en: 'new version live' },
  siteOld: { fr: 'toujours l’ancienne version', en: 'still the old version' },
  slipNote: {
    fr: 'Tout a l’air terminé. Il faudra qu’un client se plaigne pour que quelqu’un regarde.',
    en: 'Everything looks finished. It will take a customer complaint for someone to look.',
  },
  serversUpToDate: { fr: 'Serveurs à jour', en: 'Servers up to date' },
  raceHint: {
    fr: 'Choisissez un nombre de serveurs puis cliquez Déployer.',
    en: 'Pick a number of servers, then click Deploy.',
  },
  knightTitle: { fr: 'Knight Capital, 1er août 2012', en: 'Knight Capital, August 1, 2012' },
  knightForgotten: {
    fr: 'Le 8e serveur n’a pas reçu la nouvelle version. Il exécute un vieux programme de trading.',
    en: 'The 8th server did not get the new version. It runs an old trading program.',
  },
  knightCost: { fr: 'Ce que ça a coûté', en: 'What it cost' },
  duration: { fr: 'Durée', en: 'Duration' },
  durationText: { fr: '45 minutes', en: '45 minutes' },
  orders: { fr: 'Ordres passés par erreur', en: 'Orders placed by mistake' },
  ordersText: { fr: 'environ 4 millions', en: 'about 4 million' },
  loss: { fr: 'Perte', en: 'Loss' },
  lossText: { fr: 'plus de 460 millions de dollars', en: 'more than 460 million dollars' },
  gameStart: {
    fr: 'Cliquez les gestes dans l’ordre du déploiement. Le chrono part au premier clic.',
    en: 'Click the gestures in deploy order. The timer starts on the first click.',
  },
  you: { fr: 'Vous', en: 'You' },
  retry: { fr: 'Rejouer', en: 'Play again' },
  whatCanGoWrong: { fr: 'Ce qui peut mal tourner', en: 'What can go wrong' },
  whatHumanDoes: { fr: 'Ce que fait l’humain', en: 'What the human does' },
  inPipeline: { fr: 'Dans un pipeline', en: 'In a pipeline' },
  inPipelineText: {
    fr: 'Le même geste, décrit une fois pour toutes. Il est refait à chaque déploiement, sur chaque serveur, dans le même ordre.',
    en: 'The same gesture, described once and for all. It is redone on every deploy, on every server, in the same order.',
  },
  ticket: { fr: 'Ticket', en: 'Ticket' },
  pickHint: {
    fr: 'Cliquez sur la ligne « À la main » le geste qui a raté.',
    en: 'On the “By hand” line, click the gesture that went wrong.',
  },
  wrongPick: {
    fr: 'Ce geste ne produit pas ce symptôme. L’onglet Détail montre le risque de chaque station.',
    en: 'This gesture does not cause this symptom. The Detail tab shows the risk of each station.',
  },
  nextTicket: { fr: 'Ticket suivant', en: 'Next ticket' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Trois incidents, trois gestes manuels différents. Le pipeline les a tous rejoués sans erreur.',
    en: 'Three incidents, three different manual gestures. The pipeline replayed all of them without a mistake.',
  },
  inspectHint: {
    fr: 'Cliquez une station du schéma pour voir le risque de chaque geste.',
    en: 'Click a station on the diagram to see the risk of each gesture.',
  },
  whyText: {
    fr: 'Une équipe qui livre à la main livre moins souvent, car chaque mise en ligne prend du temps et fait peur. Les corrections attendent, et les erreurs restent plus longtemps chez les clients.',
    en: 'A team that ships by hand ships less often, because every release takes time and feels risky. Fixes wait, and mistakes stay longer with customers.',
  },
  toolsText: {
    fr: 'GitHub Actions, GitLab CI, Jenkins, CircleCI ou Azure Pipelines. Ils font tous la même chose : rejouer une recette écrite à chaque changement.',
    en: 'GitHub Actions, GitLab CI, Jenkins, CircleCI or Azure Pipelines. They all do the same thing: replay a written recipe on every change.',
  },
} satisfies Record<string, Localized>

export const ask: Localized[] = [
  {
    fr: 'Combien de gestes manuels faut-il aujourd’hui pour mettre une version en production ?',
    en: 'How many manual gestures does it take today to put a release into production?',
  },
  {
    fr: 'Qui sait déployer, et que se passe-t-il quand cette personne est absente ?',
    en: 'Who knows how to deploy, and what happens when that person is away?',
  },
  {
    fr: 'Comment vérifie-t-on que tous les serveurs ont bien reçu la nouvelle version ?',
    en: 'How do we check that every server really got the new version?',
  },
]
