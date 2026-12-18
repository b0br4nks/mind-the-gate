import type { Localized } from '../../i18n/strings'
import type { Stack } from '../../lib/prefs'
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
  commands: Record<Stack, string>
}

const same = (command: string): Record<Stack, string> => ({ node: command, python: command, go: command })

/** The six gestures of a classic deploy to one server. */
export const deploySteps: DeployStep[] = [
  {
    key: 'connect',
    name: { fr: 'Connexion', en: 'Connect' },
    risk: {
      fr: 'Se connecter au mauvais serveur : la prod au lieu de la préproduction, ou l’inverse.',
      en: 'Connecting to the wrong server: production instead of staging, or the other way round.',
    },
    manualMinutes: 1,
    pipelineSeconds: 4,
    commands: same('ssh deploy@web-1'),
  },
  {
    key: 'pull',
    name: { fr: 'Récupérer', en: 'Pull' },
    risk: {
      fr: 'Récupérer la mauvaise branche, ou un commit que personne n’a testé.',
      en: 'Pulling the wrong branch, or a commit nobody tested.',
    },
    manualMinutes: 1,
    pipelineSeconds: 6,
    commands: same('cd /srv/shop && git pull origin main'),
  },
  {
    key: 'install',
    name: { fr: 'Installer', en: 'Install' },
    risk: {
      fr: 'Oublier une dépendance, ou installer d’autres versions que sur votre machine.',
      en: 'Missing a dependency, or installing different versions than on your laptop.',
    },
    manualMinutes: 4,
    pipelineSeconds: 35,
    commands: { node: 'npm ci', python: 'pip install -r requirements.txt', go: 'go mod download' },
  },
  {
    key: 'build',
    name: { fr: 'Construire', en: 'Build' },
    risk: {
      fr: 'Construire avec la configuration de développement au lieu de celle de production.',
      en: 'Building with the development settings instead of the production ones.',
    },
    manualMinutes: 3,
    pipelineSeconds: 30,
    commands: { node: 'npm run build', python: 'python -m compileall -q src', go: 'go build -o bin/shop ./cmd/shop' },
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
    commands: {
      node: 'cp -r dist/* /var/www/shop/',
      python: 'cp -r src/* /srv/shop/app/',
      go: 'sudo cp bin/shop /usr/local/bin/shop',
    },
  },
  {
    key: 'restart',
    name: { fr: 'Redémarrer', en: 'Restart' },
    risk: {
      fr: 'Oublier de redémarrer : les nouveaux fichiers sont là, mais l’ancien code tourne toujours.',
      en: 'Forgetting to restart: the new files are there, but the old code keeps running.',
    },
    manualMinutes: 1,
    pipelineSeconds: 10,
    commands: same('sudo systemctl restart shop'),
  },
]

export const STEP = { intro: 0, manual: 1, slip: 2, pipeline: 3, race: 4, knight: 5, game: 6, challenge: 7 } as const

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Vendredi', en: 'Friday' },
    title: { fr: 'Vendredi, 18 h : on met en prod', en: 'Friday, 6 pm: time to ship' },
    text: {
      fr: "Votre correctif est prêt. Il faut maintenant l'installer sur le serveur de production. Deux façons de faire : à la main, comme on l'a longtemps fait, ou avec un pipeline. Les deux voies partent du même commit.",
      en: 'Your fix is ready. Now it has to go onto the production server. Two ways to do it: by hand, the way it was done for years, or with a pipeline. Both tracks start from the same commit.',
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
      fr: 'Un humain se connecte au serveur et tape six commandes, dans le bon ordre. Ça marche. Ça prend une douzaine de minutes, et toute son attention.',
      en: 'A human logs into the server and types six commands, in the right order. It works. It takes about twelve minutes, and their full attention.',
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
      fr: "Même déploiement, un soir de fatigue : la dernière commande, le redémarrage, est oubliée. Les fichiers sont là, mais le serveur fait tourner l'ancien code. Personne ne s'en rend compte tout de suite.",
      en: 'Same deploy, on a tired evening: the last command, the restart, is skipped. The files are there, but the server keeps running the old code. Nobody notices right away.',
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
      fr: 'Le pipeline exécute exactement les mêmes commandes, écrites une fois pour toutes dans un fichier. Il ne saute rien, ne se trompe pas de serveur et ne se fatigue pas.',
      en: 'The pipeline runs exactly the same commands, written once and for all in a file. It skips nothing, never picks the wrong server and never gets tired.',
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
      fr: "Le 1er août 2012, Knight Capital déploie à la main un nouveau code sur ses 8 serveurs de trading. Un technicien oublie de le copier sur l'un d'eux, et personne ne relit le déploiement. Le serveur oublié fait tourner du vieux code : en 45 minutes, 4 millions d'ordres sont exécutés par erreur. Perte : plus de 460 millions de dollars.",
      en: 'On August 1, 2012, Knight Capital deploys new code by hand to its 8 trading servers. A technician fails to copy it to one of them, and nobody reviews the deploy. The forgotten server runs old code: in 45 minutes, 4 million orders are executed by mistake. Loss: more than 460 million dollars.',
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
      fr: 'Déployez à la main : cliquez les six commandes dans le bon ordre, le plus vite possible. Le pipeline part en même temps que vous.',
      en: 'Deploy by hand: click the six commands in the right order, as fast as you can. The pipeline starts at the same time as you.',
    },
    keyIdea: {
      fr: 'Même concentré, un humain reste plus lent et moins régulier qu’un script.',
      en: 'Even when focused, a human stays slower and less consistent than a script.',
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
      fr: 'Le déploiement de 18 h est terminé. Les nouveaux fichiers sont bien sur le serveur, mais le site affiche toujours l’ancien total du panier.',
      en: 'The 6 pm deploy is finished. The new files are on the server, but the site still shows the old cart total.',
    },
    answer: 'restart',
    servers: 1,
    stale: [0],
    explain: {
      fr: 'Le redémarrage a été oublié : l’ancien code tourne encore en mémoire. Le pipeline redémarre le service à chaque déploiement.',
      en: 'The restart was skipped: the old code is still running in memory. The pipeline restarts the service on every deploy.',
    },
  },
  {
    symptom: {
      fr: 'Sur les 4 serveurs, web-3 répond encore en v1.4.1. Les trois autres sont en v1.4.2.',
      en: 'Out of 4 servers, web-3 still answers with v1.4.1. The other three run v1.4.2.',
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
      fr: 'La v1.4.2 tourne bien, mais sur la préproduction. Le serveur de production n’a pas bougé.',
      en: 'v1.4.2 is running, but on staging. The production server has not changed.',
    },
    answer: 'connect',
    servers: 1,
    stale: [0],
    explain: {
      fr: 'L’humain s’est connecté au mauvais serveur. Dans un pipeline, la cible est écrite dans le fichier et ne dépend pas de qui déploie ce soir-là.',
      en: 'The human logged into the wrong server. In a pipeline, the target is written in the file and does not depend on who deploys that evening.',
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
  forgottenServer: { fr: 'serveur oublié, il garde l’ancien code', en: 'server forgotten, it keeps the old code' },
  oldVersion: { fr: 'v1.4.1 tourne encore (ancien code)', en: 'v1.4.1 still running (old code)' },
  upToDate: { fr: 'à jour', en: 'up to date' },
  serversUpdated: { fr: 'serveur(s) à jour, en parallèle', en: 'server(s) up to date, in parallel' },
  commit: { fr: 'Corrige l’arrondi du panier', en: 'Fix cart total rounding' },
  twoWays: { fr: '# deux façons de livrer ce commit', en: '# two ways to ship this commit' },
  raceHint: {
    fr: 'Choisissez un nombre de serveurs puis cliquez Déployer.',
    en: 'Pick a number of servers, then click Deploy.',
  },
  summary: { fr: 'Bilan', en: 'Result' },
  gameStart: {
    fr: 'Cliquez les commandes dans l’ordre du déploiement. Le chrono part au premier clic.',
    en: 'Click the commands in deploy order. The timer starts on the first click.',
  },
  you: { fr: 'Vous', en: 'You' },
  retry: { fr: 'Rejouer', en: 'Play again' },
  yourTerminal: { fr: 'votre terminal', en: 'your terminal' },
  runbook: { fr: 'La checklist de l’humain', en: 'The human’s checklist' },
  byHandCmd: { fr: 'À la main, sur chaque serveur', en: 'By hand, on every server' },
  whatCanGoWrong: { fr: 'Ce qui peut mal tourner', en: 'What can go wrong' },
  inPipeline: { fr: 'Dans un pipeline', en: 'In a pipeline' },
  inPipelineText: {
    fr: 'La même commande, écrite une fois dans le fichier du pipeline. Elle tourne à chaque déploiement, sur chaque serveur, dans le même ordre.',
    en: 'The same command, written once in the pipeline file. It runs on every deploy, on every server, in the same order.',
  },
  ticket: { fr: 'Ticket', en: 'Ticket' },
  pickHint: {
    fr: 'Cliquez sur la ligne « À la main » le geste qui a raté.',
    en: 'On the “By hand” line, click the gesture that went wrong.',
  },
  wrongPick: {
    fr: 'Cette étape ne produit pas ce symptôme. L’onglet Détail montre le risque de chaque station.',
    en: 'This step does not cause this symptom. The Detail tab shows the risk of each station.',
  },
  nextTicket: { fr: 'Ticket suivant', en: 'Next ticket' },
  finish: { fr: 'Terminer', en: 'Finish' },
  solved: {
    fr: 'Trois incidents, trois gestes manuels différents. Le pipeline les a tous rejoués sans erreur.',
    en: 'Three incidents, three different manual gestures. The pipeline replayed all of them without a mistake.',
  },
  restart: { fr: 'Recommencer', en: 'Start over' },
  inspectHint: {
    fr: 'Cliquez une station du schéma pour voir le risque à chaque étape.',
    en: 'Click a station on the diagram to see the risk at each step.',
  },
} satisfies Record<string, Localized>
