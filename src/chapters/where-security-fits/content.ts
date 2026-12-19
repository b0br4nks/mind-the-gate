import type { Localized } from '../../i18n/strings'
import type { ChapterStep, Objective } from '../types'

export const STEP = { intro: 0, catch: 1, visible: 2, challenge: 3 } as const

export type SpotKey = 'laptop' | 'review' | 'ci' | 'staging' | 'prod'

export interface Spot {
  key: SpotKey
  name: Localized
  role: Localized
  detail: Localized
  /** What it takes to fix the bug when it is caught here. */
  cost: { time: Localized; who: Localized; story: Localized; impact: Localized; level: number }
}

/** Five places where the same flaw can be caught, from the developer's laptop to production. */
export const spots: Spot[] = [
  {
    key: 'laptop',
    name: { fr: 'Poste', en: 'Laptop' },
    role: { fr: 'écrire', en: 'write' },
    detail: {
      fr: 'L’ordinateur du développeur, où le changement est écrit et essayé. Des vérifications peuvent y tourner avant même que le changement soit enregistré.',
      en: 'The developer’s computer, where the change is written and tried out. Checks can run there before the change is even saved to the project.',
    },
    cost: {
      time: { fr: '5 min', en: '5 min' },
      who: { fr: 'le développeur seul', en: 'the developer alone' },
      story: {
        fr: 'L’éditeur ou une vérification automatique signale le problème. Le développeur corrige avant même d’enregistrer son changement.',
        en: 'The editor or an automatic check flags the problem. The developer fixes it before even saving the change.',
      },
      impact: { fr: 'personne d’autre n’est touché', en: 'nobody else is affected' },
      level: 1,
    },
  },
  {
    key: 'review',
    name: { fr: 'Relecture', en: 'Review' },
    role: { fr: 'relire', en: 'review' },
    detail: {
      fr: 'Avant d’être accepté, le changement est relu par un collègue, et des outils commentent automatiquement les passages suspects.',
      en: 'Before it is accepted, the change is read by a colleague, and tools comment on suspicious parts automatically.',
    },
    cost: {
      time: { fr: '30 min', en: '30 min' },
      who: { fr: 'le développeur et un relecteur', en: 'the developer and a reviewer' },
      story: {
        fr: 'Un relecteur ou un outil signale le problème. Le développeur reprend un travail qu’il pensait fini, puis la relecture recommence.',
        en: 'A reviewer or a tool flags the problem. The developer goes back to work they thought was done, then the review starts again.',
      },
      impact: { fr: 'un collègue relit deux fois', en: 'a colleague reviews twice' },
      level: 2,
    },
  },
  {
    key: 'ci',
    name: { fr: 'CI', en: 'CI' },
    role: { fr: 'construire, tester', en: 'build, test' },
    detail: {
      fr: 'Le pipeline qui tourne une fois le changement accepté : construction, tests et contrôles automatiques.',
      en: 'The pipeline that runs once the change is accepted: build, tests and automatic checks.',
    },
    cost: {
      time: { fr: '1 à 2 h', en: '1 to 2 h' },
      who: { fr: 'le développeur et l’équipe qui attend', en: 'the developer and the team waiting' },
      story: {
        fr: 'Le pipeline échoue après l’acceptation du changement. Tant que ce n’est pas corrigé, les autres ne peuvent plus livrer.',
        en: 'The pipeline fails after the change was accepted. Until it is fixed, nobody else can ship.',
      },
      impact: { fr: 'l’équipe est bloquée', en: 'the team is blocked' },
      level: 3,
    },
  },
  {
    key: 'staging',
    name: { fr: 'Préprod', en: 'Staging' },
    role: { fr: 'répéter', en: 'rehearse' },
    detail: {
      fr: 'La copie de la production qui sert de répétition générale. L’application y tourne vraiment, donc on peut l’attaquer comme le ferait un visiteur, sans toucher aux clients.',
      en: 'The copy of production used as a dress rehearsal. The application really runs there, so it can be attacked the way a visitor would, without touching customers.',
    },
    cost: {
      time: { fr: '1 jour', en: '1 day' },
      who: { fr: 'développeurs, testeurs, responsable de la livraison', en: 'developers, testers, release manager' },
      story: {
        fr: 'Un test d’attaque trouve la faille en préprod. La livraison est suspendue : il faut corriger, reconstruire, redéployer et tout retester.',
        en: 'An attack test finds the flaw in staging. The release is on hold: fix, rebuild, redeploy and test everything again.',
      },
      impact: { fr: 'la livraison prend du retard', en: 'the release is delayed' },
      level: 4,
    },
  },
  {
    key: 'prod',
    name: { fr: 'Prod', en: 'Prod' },
    role: { fr: 'utilisateurs', en: 'users' },
    detail: {
      fr: 'Les vrais utilisateurs et les vraies données. Un problème trouvé ici a pu être exploité avant d’être vu.',
      en: 'Real users and real data. A problem found here may have been exploited before anyone saw it.',
    },
    cost: {
      time: { fr: 'plusieurs jours', en: 'several days' },
      who: { fr: 'astreinte, sécurité, juridique, support', en: 'on-call, security, legal, support' },
      story: {
        fr: 'Quelqu’un exploite la faille avant que vous la trouviez. Il faut corriger en urgence, chercher quelles données ont été lues et, si des données personnelles ont fuité, prévenir la CNIL, en général sous 72 h (RGPD).',
        en: 'Someone exploits the flaw before you find it. The team has to fix it urgently, find out what data was read and, if personal data leaked, notify the data protection authority, usually within 72 hours (GDPR).',
      },
      impact: { fr: 'des clients sont exposés', en: 'customers are exposed' },
      level: 5,
    },
  },
]

export type ToolKey = 'alert' | 'reviewer' | 'secretScan' | 'editor' | 'codeScan' | 'attack' | 'inventory' | 'watch'

/** What can notice a problem at a station: a short tag for the diagram, a plain description, and the technical name. */
export const tools: Record<ToolKey, { tag: Localized; name: Localized; tech?: string }> = {
  alert: {
    tag: { fr: 'alerte', en: 'alert' },
    name: { fr: 'une alerte avant l’enregistrement du changement', en: 'an alert before the change is saved' },
    tech: 'pre-commit hook',
  },
  reviewer: {
    tag: { fr: 'relecteur', en: 'reviewer' },
    name: { fr: 'le collègue qui relit', en: 'the colleague who reviews' },
  },
  secretScan: {
    tag: { fr: 'détecteur', en: 'detector' },
    name: { fr: 'le détecteur de mots de passe', en: 'the password detector' },
    tech: 'secret scanning',
  },
  editor: {
    tag: { fr: 'éditeur', en: 'editor' },
    name: { fr: 'l’éditeur, qui souligne le passage', en: 'the editor, which underlines the part' },
  },
  codeScan: {
    tag: { fr: 'analyse', en: 'analysis' },
    name: { fr: 'l’analyse automatique du code', en: 'the automatic code analysis' },
    tech: 'SAST',
  },
  attack: {
    tag: { fr: 'attaque', en: 'attack' },
    name: { fr: 'le test d’attaque sur l’application qui tourne', en: 'the attack test on the running application' },
    tech: 'DAST',
  },
  inventory: {
    tag: { fr: 'inventaire', en: 'inventory' },
    name: { fr: 'le contrôle des composants', en: 'the component check' },
    tech: 'SCA',
  },
  watch: {
    tag: { fr: 'veille', en: 'watch' },
    name: { fr: 'la veille sur ce qui tourne en ligne', en: 'ongoing watch on what runs live' },
  },
}

export type ProblemKey = 'secret' | 'sqli' | 'dependency' | 'header'
export const PROBLEMS: ProblemKey[] = ['secret', 'sqli', 'dependency', 'header']

export interface Problem {
  key: ProblemKey
  name: Localized
  short: Localized
  /** What can see it, station by station. Missing stations cannot. */
  seenBy: Partial<Record<SpotKey, ToolKey>>
  explain: Localized
}

export const problems: Problem[] = [
  {
    key: 'secret',
    name: { fr: 'Mot de passe dans le code', en: 'Password in the code' },
    short: { fr: 'Secret', en: 'Secret' },
    seenBy: { laptop: 'alert', review: 'reviewer', ci: 'secretScan' },
    explain: {
      fr: 'Il se voit dans le code dès qu’il est écrit. Il faut l’arrêter avant l’enregistrement, car il reste ensuite dans l’historique du projet, même une fois effacé (chapitre 2.3).',
      en: 'It shows in the code as soon as it is written. It has to be stopped before the save, because it then stays in the project history, even once deleted (chapter 2.3).',
    },
  },
  {
    key: 'sqli',
    name: { fr: 'Injection SQL', en: 'SQL injection' },
    short: { fr: 'Injection', en: 'Injection' },
    seenBy: { laptop: 'editor', review: 'reviewer', ci: 'codeScan', staging: 'attack' },
    explain: {
      fr: 'Elle se lit dans le code (chapitre 2.4) et se voit aussi en attaquant l’application qui tourne (chapitre 2.8), donc on peut l’arrêter à deux moments avant la prod.',
      en: 'It can be read in the code (chapter 2.4) and also seen by attacking the running application (chapter 2.8), so it can be stopped at two points before production.',
    },
  },
  {
    key: 'dependency',
    name: { fr: 'Composant vulnérable', en: 'Vulnerable component' },
    short: { fr: 'Composant', en: 'Component' },
    seenBy: { ci: 'inventory', prod: 'watch' },
    explain: {
      fr: 'Le contrôle des composants le trouve dans le pipeline si la faille est déjà connue. Si elle est découverte après la mise en ligne, seule une veille sur ce qui tourne la verra (chapitre 2.5).',
      en: 'The component check finds it in the pipeline if the flaw is already known. If it is discovered after release, only ongoing watch on what runs will see it (chapter 2.5).',
    },
  },
  {
    key: 'header',
    name: { fr: 'Protection du navigateur absente', en: 'Missing browser protection' },
    short: { fr: 'Navigateur', en: 'Browser' },
    seenBy: { staging: 'attack', prod: 'watch' },
    explain: {
      fr: 'Le site doit envoyer au navigateur des consignes de sécurité. Comme elles sont souvent réglées sur le serveur, on ne peut les vérifier qu’en interrogeant l’application qui tourne.',
      en: 'The site has to send the browser some security instructions. Because they are often set on the server, they can only be checked by querying the running application.',
    },
  },
]

export type CheckKey = 'secrets' | 'sast' | 'dast'
export const CHECKS: CheckKey[] = ['secrets', 'sast', 'dast']

export interface Check {
  key: CheckKey
  name: Localized
  /** Label drawn on the diagram once placed. */
  short: Localized
  tech: string
  /** Stations where this check belongs, and what placing it elsewhere would mean. */
  right: SpotKey[]
  right_why: Localized
  wrong: Partial<Record<SpotKey, Localized>>
}

const tooLateSecret: Localized = {
  fr: 'C’est trop tard, le mot de passe est déjà dans le projet, dans les journaux du pipeline et peut-être dans le paquet livré.',
  en: 'This is too late, the password is already in the project, in the pipeline logs and maybe in the shipped package.',
}

const needsRunningApp: Localized = {
  fr: 'Le test d’attaque a besoin d’une application installée qui répond, comme un vrai site.',
  en: 'The attack test needs an installed application that answers, like a real site.',
}

const sastEarlier: Localized = {
  fr: 'L’analyse lit le code sans avoir besoin que l’application tourne. Placez-la plus tôt, la correction coûtera moins cher.',
  en: 'The analysis reads the code and does not need the application to run. Place it earlier and the fix will cost less.',
}

export const checks: Check[] = [
  {
    key: 'secrets',
    name: { fr: 'Détecteur de mots de passe', en: 'Password detector' },
    short: { fr: 'secrets', en: 'secrets' },
    tech: 'secret scanning',
    right: ['laptop'],
    right_why: {
      fr: 'Sur le poste, il arrête le mot de passe avant qu’il entre dans l’historique du projet. On le relance aussi dans le pipeline, au cas où quelqu’un l’a désactivé chez lui.',
      en: 'On the laptop, it stops the password before it enters the project history. You also run it again in the pipeline, in case someone turned it off on their machine.',
    },
    wrong: {
      review: {
        fr: 'Utile, mais le changement est déjà enregistré : le mot de passe est dans l’historique et doit être changé.',
        en: 'Useful, but the change is already saved: the password is in the history and has to be changed.',
      },
      ci: {
        fr: 'Utile en filet de sécurité, mais à ce stade le mot de passe est déjà partagé avec l’équipe et doit être changé.',
        en: 'Useful as a safety net, but by then the password is already shared with the team and has to be changed.',
      },
      staging: tooLateSecret,
      prod: tooLateSecret,
    },
  },
  {
    key: 'sast',
    name: { fr: 'Analyse du code', en: 'Code analysis' },
    short: { fr: 'analyse', en: 'analysis' },
    tech: 'SAST',
    right: ['review', 'ci'],
    right_why: {
      fr: 'Lancée à chaque relecture et dans le pipeline, elle analyse le code de tout le monde, sans dépendre de ce que chacun a installé.',
      en: 'Run at every review and in the pipeline, it analyses everyone’s code without depending on what each person installed.',
    },
    wrong: {
      laptop: {
        fr: 'Possible avec un module de l’éditeur, mais rien n’oblige chacun à l’installer. Placez-la là où elle tourne pour tout le monde.',
        en: 'Possible with an editor add-on, but nothing forces everyone to install it. Put it where it runs for everyone.',
      },
      staging: sastEarlier,
      prod: sastEarlier,
    },
  },
  {
    key: 'dast',
    name: { fr: 'Test d’attaque', en: 'Attack test' },
    short: { fr: 'attaque', en: 'attack' },
    tech: 'DAST',
    right: ['staging'],
    right_why: {
      fr: 'Le test d’attaque envoie de vraies requêtes à une application qui tourne. La préprod convient, car elle a les mêmes réglages que la prod, sans vrais clients.',
      en: 'The attack test sends real requests to a running application. Staging suits it, because it has the same settings as production, without real customers.',
    },
    wrong: {
      laptop: needsRunningApp,
      review: needsRunningApp,
      ci: {
        fr: 'Il faudrait démarrer l’application dans le pipeline. Ça se fait, mais les vrais réglages du site n’existent qu’en préprod.',
        en: 'You would have to start the application in the pipeline. It can be done, but the site’s real settings only exist in staging.',
      },
      prod: {
        fr: 'En prod, le test toucherait de vrais clients et leurs données. Lancez-le en préprod.',
        en: 'In production, the test would affect real customers and their data. Run it on staging.',
      },
    },
  },
]

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Cinq stations', en: 'Five stations' },
    title: { fr: 'Cinq endroits pour attraper un bug', en: 'Five places to catch a bug' },
    text: {
      fr: 'Une développeuse écrit une recherche de produits qui laisse passer une attaque. Entre son clavier et les clients, le bug passe par cinq stations : son poste, la relecture, le pipeline (CI), la préprod et la prod. Chacune peut l’arrêter.',
      en: 'A developer writes a product search that lets an attack through. Between her keyboard and the customers, the bug goes through five stations: her laptop, the review, the pipeline (CI), staging and production. Each one can stop it.',
    },
    keyIdea: {
      fr: 'La sécurité d’un pipeline consiste à choisir où placer les contrôles le long de la ligne.',
      en: 'Pipeline security is about choosing where to put the checks along the line.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Attrapez-le', en: 'Catch it' },
    title: { fr: 'Attrapez le bug à chaque station', en: 'Catch the bug at each station' },
    text: {
      fr: 'Cliquez une station : la rame emmène le bug jusque-là, où il est arrêté. Regardez qui doit intervenir et combien de temps la correction prend. Essayez les cinq.',
      en: 'Click a station: the train carries the bug there, where it is stopped. See who has to step in and how long the fix takes. Try all five.',
    },
    keyIdea: {
      fr: 'Un bug trouvé tard mobilise plus de personnes, demande plus de travail et présente plus de risques pour les clients. Les durées sont des ordres de grandeur pour une petite équipe.',
      en: 'A bug found late involves more people, takes more work and puts customers at greater risk. The durations are rough figures for a small team.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Qui voit quoi', en: 'Who sees what' },
    title: { fr: 'Chaque station voit des problèmes différents', en: 'Each station sees different problems' },
    text: {
      fr: 'Tout ne se voit pas sur le poste du développeur. Choisissez un type de problème : les stations capables de le détecter s’allument, avec ce qui le repère.',
      en: 'Not everything shows on the developer’s laptop. Pick a type of problem: the stations able to detect it light up, with what spots it.',
    },
    keyIdea: {
      fr: 'On place des contrôles tôt pour ce qui se lit dans le code, et d’autres plus loin pour ce qui n’apparaît que quand l’application tourne.',
      en: 'Put checks early for what can be read in the code, and further along for what only shows once the application runs.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : placez trois contrôles', en: 'Challenge: place three checks' },
    text: {
      fr: 'Choisissez un contrôle, puis cliquez la station où il doit tourner. Un retour vous dit pourquoi l’emplacement convient ou non.',
      en: 'Pick a check, then click the station where it should run. Feedback tells you why the spot works or not.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Les cinq endroits où un bug peut être arrêté', en: 'The five places where a bug can be stopped' }, step: STEP.intro },
  {
    text: { fr: 'Pourquoi un bug coûte plus cher à mesure qu’il avance', en: 'Why a bug costs more the further it travels' },
    step: STEP.catch,
  },
  {
    text: {
      fr: 'Pourquoi certains problèmes ne se voient que quand l’application tourne',
      en: 'Why some problems only show once the application runs',
    },
    step: STEP.visible,
  },
  {
    text: {
      fr: 'Où placer le détecteur de mots de passe, l’analyse du code et le test d’attaque',
      en: 'Where to put the password detector, the code analysis and the attack test',
    },
    step: STEP.challenge,
  },
]

export const ask: Localized[] = [
  {
    fr: 'Quels contrôles de sécurité tournent avant la mise en production, et à quelle étape ?',
    en: 'Which security checks run before release, and at which stage?',
  },
  {
    fr: 'Quand un problème de sécurité est trouvé en prod, combien de temps faut-il pour le corriger, et qui est mobilisé ?',
    en: 'When a security problem is found in production, how long does the fix take, and who is pulled in?',
  },
  {
    fr: 'Qu’est-ce qui surveille l’application une fois en ligne ?',
    en: 'What keeps watch on the application once it is live?',
  },
]

export const text = {
  bugTitle: { fr: 'Le bug', en: 'The bug' },
  bugWhatLabel: { fr: 'Ce que fait la page', en: 'What the page does' },
  bugWhat: {
    fr: 'La recherche de produits colle le texte tapé par le visiteur dans la question envoyée à la base de données.',
    en: 'The product search pastes the text the visitor typed into the question sent to the database.',
  },
  bugRiskLabel: { fr: 'Le risque', en: 'The risk' },
  bugRisk: {
    fr: 'Un visiteur tape une phrase piégée à la place d’un nom de produit, et la base lui renvoie autre chose, comme la liste des clients.',
    en: 'A visitor types a rigged sentence instead of a product name, and the database sends back something else, such as the customer list.',
  },
  bugNameLabel: { fr: 'Son nom', en: 'Its name' },
  bugName: { fr: 'injection SQL', en: 'SQL injection' },
  trainLabel: { fr: 'bug', en: 'bug' },
  componentCheck: { fr: 'Contrôle des composants', en: 'Component check' },
  catchHint: {
    fr: 'Cliquez une station pour y arrêter le bug.',
    en: 'Click a station to stop the bug there.',
  },
  caughtAt: { fr: 'Arrêté à la station', en: 'Stopped at' },
  time: { fr: 'Correction', en: 'Fix' },
  who: { fr: 'Qui', en: 'Who' },
  impact: { fr: 'Impact', en: 'Impact' },
  allTried: {
    fr: 'Vous avez essayé les cinq stations. La correction prend de 5 minutes pour une personne à plusieurs jours pour toute l’entreprise.',
    en: 'You tried all five stations. The fix takes from 5 minutes for one person to several days for the whole company.',
  },
  problem: { fr: 'Problème', en: 'Problem' },
  notSeen: { fr: 'invisible', en: 'invisible' },
  pickCheck: { fr: 'Contrôle à placer', en: 'Check to place' },
  pickFirst: {
    fr: 'Choisissez un contrôle au-dessus du schéma.',
    en: 'Pick a check above the diagram.',
  },
  placeIt: {
    fr: 'Cliquez la station où ce contrôle doit tourner.',
    en: 'Click the station where this check should run.',
  },
  solved: {
    fr: 'Défi réussi. Ce chapitre est terminé, la station est validée sur le plan.',
    en: 'Challenge solved. This chapter is complete and the station is checked on the map.',
  },
  inspectHint: {
    fr: 'Cliquez une station du schéma pour voir ce qui peut y attraper un problème.',
    en: 'Click a station on the diagram to see what can catch a problem there.',
  },
  ifCaught: { fr: 'Si le bug est arrêté ici', en: 'If the bug is stopped here' },
  catchesHere: { fr: 'Ce qui peut détecter ici', en: 'What can detect here' },
  nothingHere: { fr: 'Aucun des quatre problèmes du chapitre.', en: 'None of the four problems in this chapter.' },
  mythTitle: { fr: 'À propos du « 100 fois plus cher »', en: 'About "100 times more expensive"' },
  myth: {
    fr: 'On lit souvent que corriger en prod coûte 100 fois plus cher qu’en conception. L’étude d’origine est difficile à retrouver et les chiffres varient beaucoup selon les équipes. L’idée générale reste juste, mais le chiffre exact n’est pas fiable.',
    en: 'It is often said that fixing in production costs 100 times more than at design time. The original study is hard to find and the numbers vary a lot between teams. The general idea holds, but the exact figure is not reliable.',
  },
  whyText: {
    fr: 'Chaque contrôle de sécurité a un endroit où il voit le plus et coûte le moins. Mal placé, il laisse passer des problèmes ou les trouve quand ils coûtent déjà cher.',
    en: 'Each security check has a place where it sees the most and costs the least. Put in the wrong place, it lets problems through or finds them when they are already expensive.',
  },
  toolsText: {
    fr: 'Gitleaks ou les alertes de GitHub et GitLab pour les mots de passe, Semgrep, SonarQube ou CodeQL pour l’analyse du code, OWASP ZAP pour le test d’attaque, Dependabot ou Snyk pour les composants.',
    en: 'Gitleaks or the GitHub and GitLab alerts for passwords, Semgrep, SonarQube or CodeQL for code analysis, OWASP ZAP for the attack test, Dependabot or Snyk for components.',
  },
} satisfies Record<string, Localized>
