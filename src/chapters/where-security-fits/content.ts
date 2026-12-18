import type { Localized } from '../../i18n/strings'
import type { Stack } from '../../lib/prefs'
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
      fr: 'L’ordinateur du développeur : l’éditeur, les tests locaux et les hooks Git qui tournent avant chaque commit.',
      en: 'The developer’s computer: the editor, local tests and the Git hooks that run before each commit.',
    },
    cost: {
      time: { fr: '5 min', en: '5 min' },
      who: { fr: 'vous', en: 'you' },
      story: {
        fr: 'Un plugin de l’éditeur ou un hook pre-commit signale la ligne. Vous la corrigez avant même de commiter.',
        en: 'An editor plugin or a pre-commit hook flags the line. You fix it before you even commit.',
      },
      impact: { fr: 'personne d’autre n’est touché', en: 'nobody else is affected' },
      level: 1,
    },
  },
  {
    key: 'review',
    name: { fr: 'Revue', en: 'Review' },
    role: { fr: 'relire', en: 'review' },
    detail: {
      fr: 'La pull request : un collègue relit le changement, et des outils commentent automatiquement les lignes suspectes.',
      en: 'The pull request: a colleague reads the change, and tools comment on suspicious lines automatically.',
    },
    cost: {
      time: { fr: '30 min', en: '30 min' },
      who: { fr: 'vous et un relecteur', en: 'you and a reviewer' },
      story: {
        fr: 'Un relecteur ou un scanner commente la ligne. Vous revenez sur une branche que vous pensiez terminée, puis la revue recommence.',
        en: 'A reviewer or a scanner comments on the line. You go back to a branch you thought was done, then the review starts again.',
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
      fr: 'Le pipeline qui tourne sur la branche principale après la fusion : build, tests et scanners automatiques.',
      en: 'The pipeline that runs on the main branch after the merge: build, tests and automated scanners.',
    },
    cost: {
      time: { fr: '1 à 2 h', en: '1 to 2 h' },
      who: { fr: 'vous et l’équipe qui attend main', en: 'you and the team waiting on main' },
      story: {
        fr: 'Le pipeline échoue après la fusion. La branche principale est rouge et les autres attendent votre correctif pour livrer.',
        en: 'The pipeline fails after the merge. The main branch is red and everyone else waits for your fix before shipping.',
      },
      impact: { fr: 'l’équipe est bloquée', en: 'the team is blocked' },
      level: 3,
    },
  },
  {
    key: 'staging',
    name: { fr: 'Staging', en: 'Staging' },
    role: { fr: 'répéter', en: 'rehearse' },
    detail: {
      fr: 'La copie de la prod : l’application tourne vraiment, on peut l’attaquer comme le ferait un visiteur.',
      en: 'The copy of production: the application really runs, and you can attack it the way a visitor would.',
    },
    cost: {
      time: { fr: '1 jour', en: '1 day' },
      who: { fr: 'dev, QA, responsable de release', en: 'dev, QA, release manager' },
      story: {
        fr: 'Un scan dynamique trouve la faille en staging. La release est bloquée : il faut corriger, reconstruire, redéployer et tout retester.',
        en: 'A dynamic scan finds the flaw in staging. The release is on hold: fix, rebuild, redeploy and test everything again.',
      },
      impact: { fr: 'la release prend du retard', en: 'the release is delayed' },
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
        fr: 'Quelqu’un l’exploite avant vous. Correctif en urgence, enquête sur les données lues, et si des données personnelles ont fuité, notification à la CNIL, en général sous 72 h (RGPD).',
        en: 'Someone exploits it before you do. Emergency fix, investigation into what data was read, and if personal data leaked, a report to the data protection authority, usually within 72 hours (GDPR).',
      },
      impact: { fr: 'des clients sont exposés', en: 'customers are exposed' },
      level: 5,
    },
  },
]

export type ProblemKey = 'secret' | 'sqli' | 'dependency' | 'header'
export const PROBLEMS: ProblemKey[] = ['secret', 'sqli', 'dependency', 'header']

export interface Problem {
  key: ProblemKey
  name: Localized
  short: Localized
  /** Who can see it, station by station. Missing stations cannot. */
  seenBy: Partial<Record<SpotKey, string>>
  explain: Localized
}

export const problems: Problem[] = [
  {
    key: 'secret',
    name: { fr: 'Mot de passe dans le code', en: 'Password in the code' },
    short: { fr: 'Secret', en: 'Secret' },
    seenBy: { laptop: 'pre-commit', review: 'PR', ci: 'gitleaks' },
    explain: {
      fr: 'Il se voit dans le code dès la première ligne. Le plus tôt est le mieux : une fois commité, il reste dans l’historique Git (chapitre 2.3).',
      en: 'It shows in the code from the first line. The earlier the better: once committed, it stays in the Git history (chapter 2.3).',
    },
  },
  {
    key: 'sqli',
    name: { fr: 'Injection SQL', en: 'SQL injection' },
    short: { fr: 'SQLi', en: 'SQLi' },
    seenBy: { laptop: 'IDE', review: 'PR', ci: 'SAST', staging: 'DAST' },
    explain: {
      fr: 'Visible dans le code (analyse statique, chapitre 2.4) et aussi en attaquant l’application qui tourne (chapitre 2.8). Deux chances de l’attraper avant la prod.',
      en: 'Visible in the code (static analysis, chapter 2.4) and also by attacking the running application (chapter 2.8). Two chances to catch it before production.',
    },
  },
  {
    key: 'dependency',
    name: { fr: 'Dépendance vulnérable', en: 'Vulnerable dependency' },
    short: { fr: 'Dépendance', en: 'Dependency' },
    seenBy: { ci: 'SCA', prod: 'SCA' },
    explain: {
      fr: 'Le scan des dépendances la trouve en CI si la faille est déjà connue. Si elle est publiée après la mise en prod, seul un scan régulier de ce qui tourne la verra (chapitre 2.5).',
      en: 'The dependency scan finds it in CI if the flaw is already known. If it is published after release, only a regular scan of what is running will see it (chapter 2.5).',
    },
  },
  {
    key: 'header',
    name: { fr: 'En-tête de sécurité manquant', en: 'Missing security header' },
    short: { fr: 'En-tête', en: 'Header' },
    seenBy: { staging: 'DAST', prod: 'scan' },
    explain: {
      fr: 'Les en-têtes HTTP sont souvent ajoutés par le serveur ou le proxy, pas par le code. On ne les voit qu’en interrogeant l’application qui tourne.',
      en: 'HTTP headers are often added by the server or the proxy, not by the code. You only see them by querying the running application.',
    },
  },
]

export type CheckKey = 'secrets' | 'sast' | 'dast'
export const CHECKS: CheckKey[] = ['secrets', 'sast', 'dast']

export interface Check {
  key: CheckKey
  name: Localized
  /** Label drawn on the diagram once placed. */
  short: string
  /** Stations where this check belongs, and what placing it elsewhere would mean. */
  right: SpotKey[]
  right_why: Localized
  wrong: Partial<Record<SpotKey, Localized>>
}

export const checks: Check[] = [
  {
    key: 'secrets',
    name: { fr: 'Scan de secrets', en: 'Secret scan' },
    short: 'secrets',
    right: ['laptop'],
    right_why: {
      fr: 'Un hook pre-commit bloque le mot de passe avant qu’il entre dans l’historique Git. On le relance aussi en CI, au cas où le hook a été contourné.',
      en: 'A pre-commit hook stops the password before it enters the Git history. You also run it in CI, in case the hook was skipped.',
    },
    wrong: {
      review: {
        fr: 'Utile, mais le commit existe déjà : le mot de passe est dans l’historique et doit être changé.',
        en: 'Useful, but the commit already exists: the password is in the history and has to be changed.',
      },
      ci: {
        fr: 'Utile en filet de sécurité, mais à ce stade le mot de passe est déjà poussé et doit être changé.',
        en: 'Useful as a safety net, but by then the password has been pushed and has to be changed.',
      },
      staging: {
        fr: 'Bien trop tard : le secret a voyagé dans le dépôt, les logs et peut-être l’artefact.',
        en: 'Far too late: the secret has travelled through the repository, the logs and maybe the artifact.',
      },
      prod: {
        fr: 'Bien trop tard : le secret a voyagé dans le dépôt, les logs et peut-être l’artefact.',
        en: 'Far too late: the secret has travelled through the repository, the logs and maybe the artifact.',
      },
    },
  },
  {
    key: 'sast',
    name: { fr: 'SAST (analyse du code)', en: 'SAST (code analysis)' },
    short: 'SAST',
    right: ['review', 'ci'],
    right_why: {
      fr: 'Lancé sur chaque pull request et sur main, il analyse le code de tout le monde, sans dépendre de ce que chacun a installé.',
      en: 'Run on every pull request and on main, it analyses everyone’s code without depending on what each person installed.',
    },
    wrong: {
      laptop: {
        fr: 'Possible avec un plugin d’éditeur, mais rien n’oblige chacun à l’installer. Placez-le là où il tourne pour tout le monde.',
        en: 'Possible with an editor plugin, but nothing forces everyone to install it. Put it where it runs for everyone.',
      },
      staging: {
        fr: 'Le SAST lit le code source : il n’a pas besoin de l’application qui tourne. Plus tôt, il coûte moins.',
        en: 'SAST reads the source code: it does not need the running application. Earlier costs less.',
      },
      prod: {
        fr: 'Le SAST lit le code source : il n’a pas besoin de l’application qui tourne. Plus tôt, il coûte moins.',
        en: 'SAST reads the source code: it does not need the running application. Earlier costs less.',
      },
    },
  },
  {
    key: 'dast',
    name: { fr: 'DAST (attaque de l’app)', en: 'DAST (attack the app)' },
    short: 'DAST',
    right: ['staging'],
    right_why: {
      fr: 'Le DAST envoie de vraies requêtes à une application qui tourne. Staging est fait pour ça : même configuration que la prod, sans vrais clients.',
      en: 'DAST sends real requests to a running application. Staging is made for that: same configuration as production, without real customers.',
    },
    wrong: {
      laptop: {
        fr: 'Le DAST a besoin d’une application déployée qui répond à des requêtes.',
        en: 'DAST needs a deployed application that answers requests.',
      },
      review: {
        fr: 'Le DAST a besoin d’une application déployée qui répond à des requêtes.',
        en: 'DAST needs a deployed application that answers requests.',
      },
      ci: {
        fr: 'Il faudrait démarrer l’application dans le pipeline. Ça se fait, mais la configuration réelle (proxy, en-têtes) n’existe qu’en staging.',
        en: 'You would have to start the application in the pipeline. It can be done, but the real configuration (proxy, headers) only exists in staging.',
      },
      prod: {
        fr: 'Attaquer la prod, c’est faire porter le test aux vrais clients et aux vraies données. On vise staging.',
        en: 'Attacking production puts the test on real customers and real data. Aim for staging.',
      },
    },
  },
]

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Cinq stations', en: 'Five stations' },
    title: { fr: 'Le même bug, cinq endroits pour l’attraper', en: 'One bug, five places to catch it' },
    text: {
      fr: 'Une développeuse écrit une recherche de produits vulnérable à l’injection SQL. Entre son clavier et les clients, le bug passe par cinq stations : son poste, la revue, la CI, staging et la prod. Chacune peut l’arrêter.',
      en: 'A developer writes a product search that is open to SQL injection. Between her keyboard and the customers, the bug goes through five stations: her laptop, the review, CI, staging and production. Each one can stop it.',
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
      fr: 'Plus le bug avance, plus il y a de personnes, de travail refait et de risque pour les clients. Les durées sont des ordres de grandeur pour une petite équipe.',
      en: 'The further the bug travels, the more people, rework and customer risk are involved. The durations are rough figures for a small team.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Qui voit quoi', en: 'Who sees what' },
    title: { fr: 'Chaque station voit des problèmes différents', en: 'Each station sees different problems' },
    text: {
      fr: 'Tout ne se voit pas sur le poste du développeur. Choisissez un type de problème : les stations capables de le détecter s’allument, avec l’outil qui le fait.',
      en: 'Not everything shows on the developer’s laptop. Pick a type of problem: the stations able to detect it light up, with the tool that does it.',
    },
    keyIdea: {
      fr: 'On place des contrôles tôt pour ce qui se lit dans le code, et d’autres plus loin pour ce qui n’apparaît qu’à l’exécution ou après la mise en prod.',
      en: 'Put checks early for what can be read in the code, and further along for what only shows at runtime or after release.',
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
      fr: 'Pourquoi certains problèmes ne se voient qu’à l’exécution ou en prod',
      en: 'Why some problems only show at runtime or in production',
    },
    step: STEP.visible,
  },
  { text: { fr: 'Où placer scan de secrets, SAST et DAST', en: 'Where to put secret scanning, SAST and DAST' }, step: STEP.challenge },
]

export const text = {
  qComment: { fr: 'q : le texte tapé par le visiteur dans la recherche', en: 'q: the text the visitor typed in the search box' },
  catchHint: {
    fr: 'Cliquez une station pour y arrêter le bug.',
    en: 'Click a station to stop the bug there.',
  },
  caughtAt: { fr: 'Arrêté à la station', en: 'Stopped at' },
  time: { fr: 'Correction', en: 'Fix' },
  who: { fr: 'Qui', en: 'Who' },
  impact: { fr: 'Impact', en: 'Impact' },
  allTried: {
    fr: 'Les cinq stations sont essayées : de 5 minutes pour vous seul à plusieurs jours pour toute l’entreprise.',
    en: 'All five stations tried: from 5 minutes for you alone to several days for the whole company.',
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
  placed: { fr: 'placé', en: 'placed' },
  solved: {
    fr: 'Défi réussi. Ce chapitre est terminé, la station est validée sur le plan.',
    en: 'Challenge solved. This chapter is complete and the station is checked on the map.',
  },
  restart: { fr: 'Recommencer', en: 'Start over' },
  inspectHint: {
    fr: 'Cliquez une station du schéma pour voir ce qui peut y attraper un problème.',
    en: 'Click a station on the diagram to see what can catch a problem there.',
  },
  ifCaught: { fr: 'Si le bug est arrêté ici', en: 'If the bug is stopped here' },
  catchesHere: { fr: 'Ce qui peut détecter ici', en: 'What can detect here' },
  nothingHere: { fr: 'Aucun des quatre problèmes du chapitre.', en: 'None of the four problems in this chapter.' },
  mythTitle: { fr: 'À propos du « 100 fois plus cher »', en: 'About "100 times more expensive"' },
  myth: {
    fr: 'Un chiffre circule souvent : corriger en prod coûterait 100 fois plus cher qu’en conception. L’étude d’origine est difficile à retrouver et les chiffres varient beaucoup selon les équipes. Retenez la tendance, pas le multiplicateur.',
    en: 'A figure often goes around: fixing in production would cost 100 times more than at design time. The original study is hard to find and the numbers vary a lot between teams. Keep the trend, not the multiplier.',
  },
} satisfies Record<string, Localized>

/** The vulnerable line the bug comes from, per stack. User input goes straight into the SQL string. */
export const bugLine: Record<Stack, { file: string; line: string }> = {
  node: { file: 'src/search.ts', line: "const rows = await db.query(`SELECT * FROM products WHERE name LIKE '%${q}%'`)" },
  python: { file: 'app/search.py', line: "cursor.execute(f\"SELECT * FROM products WHERE name LIKE '%{q}%'\")" },
  go: { file: 'search.go', line: "rows, err := db.Query(\"SELECT * FROM products WHERE name LIKE '%\" + q + \"%'\")" },
}
