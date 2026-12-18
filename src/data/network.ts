import type { Localized } from '../i18n/strings'

export interface Chapter {
  id: string
  title: Localized
  /** What the learner manipulates, in one sentence. */
  pitch: Localized
  available: boolean
}

export interface MetroLine {
  number: number
  name: Localized
  /** Stroke and fill color. */
  color: string
  /** Text-safe variant of the color. */
  ink: string
  /** Text color drawn on top of the line color. */
  onColor: string
  chapters: Chapter[]
}

const colors = (n: number) => ({
  color: `var(--line-${n})`,
  ink: `var(--line-${n}-ink)`,
  onColor: `var(--on-line-${n})`,
})

/** CSS variables a component sets so its children can use the line colors. */
export const lineVars = (line: MetroLine) =>
  ({ '--c': line.color, '--c-ink': line.ink, '--on-c': line.onColor }) as Record<string, string>

const ch = (
  id: string,
  title: [fr: string, en: string],
  pitch: [fr: string, en: string],
  available = false,
): Chapter => ({
  id,
  title: { fr: title[0], en: title[1] },
  pitch: { fr: pitch[0], en: pitch[1] },
  available,
})

/** The whole curriculum, drawn as a metro network. One line per part. */
export const network: MetroLine[] = [
  {
    number: 1,
    name: { fr: 'Les bases', en: 'The basics' },
    ...colors(1),
    chapters: [
      ch(
        '1-1',
        ['Pourquoi automatiser', 'Why automate'],
        [
          'Déploiement manuel contre automatique, côte à côte, chrono et compteur d’erreurs.',
          'Manual deploy versus automated deploy, side by side, with a timer and an error counter.',
        ],
        true,
      ),
      ch(
        '1-2',
        ["C'est quoi un pipeline", 'What is a pipeline'],
        [
          'Poussez un commit et suivez-le du déclencheur jusqu’à la prod, en Node, Python ou Go.',
          'Push a commit and follow it from trigger to production, in Node, Python or Go.',
        ],
        true,
      ),
      ch(
        '1-3',
        ['CI, CD, déploiement continu', 'CI, CD, continuous deployment'],
        [
          'Un interrupteur déplace le point d’approbation humaine.',
          'A switch moves the human approval point.',
        ],
        true,
      ),
      ch(
        '1-4',
        ['Lire un fichier de pipeline', 'Reading a pipeline file'],
        [
          'Survolez une ligne de YAML, la partie du schéma correspondante s’allume.',
          'Hover a YAML line and the matching part of the diagram lights up.',
        ],
        true,
      ),
      ch(
        '1-5',
        ['Quand ça casse', 'When it breaks'],
        ['Faites échouer un test, lisez le log, corrigez, relancez.', 'Fail a test, read the log, fix it and re-run.'],
        true,
      ),
      ch(
        '1-6',
        ['Environnements et promotion', 'Environments and promotion'],
        [
          'Promouvez un build de dev à staging puis prod, avec retour arrière.',
          'Promote a build from dev to staging to prod, with rollback.',
        ],
        true,
      ),
    ],
  },
  {
    number: 2,
    name: { fr: 'La sécurité entre en jeu', en: 'Security enters' },
    ...colors(2),
    chapters: [
      ch(
        '2-1',
        ['Où placer la sécurité', 'Where security fits'],
        [
          'Placez un bug à chaque station et comparez le coût de correction.',
          'Drop a bug at each station and compare the cost of fixing it.',
        ],
        true,
      ),
      ch(
        '2-2',
        ['Modèle de menace', 'Threat model'],
        [
          'Cliquez chaque pièce du pipeline pour voir ce qu’un attaquant pourrait en faire.',
          'Click each part of the pipeline to see what an attacker could do with it.',
        ],
        true,
      ),
      ch(
        '2-3',
        ['Les secrets', 'Secrets'],
        [
          'Commitez un mot de passe, effacez-le, retrouvez-le dans l’historique et les logs.',
          'Commit a password, delete it, find it again in Git history and in the logs.',
        ],
        true,
      ),
      ch(
        '2-4',
        ['Analyse statique (SAST)', 'Static analysis (SAST)'],
        ['Injectez une injection SQL, le scanner pointe la ligne.', 'Inject an SQL injection and the scanner flags the line.'],
        true,
      ),
      ch(
        '2-5',
        ['Dépendances (SCA)', 'Dependencies (SCA)'],
        [
          'Explorez un arbre de dépendances et regardez une CVE se propager.',
          'Explore a dependency tree and watch a CVE spread.',
        ],
        true,
      ),
      ch(
        '2-6',
        ['Conteneurs', 'Containers'],
        [
          'Ouvrez une image couche par couche, trouvez ce qui ne devrait pas y être.',
          'Open an image layer by layer and find what should not be there.',
        ],
        true,
      ),
      ch(
        '2-7',
        ['Infrastructure as code', 'Infrastructure as code'],
        [
          'Activez une mauvaise configuration, le scanner IaC réagit.',
          'Toggle a misconfiguration and the IaC scanner reacts.',
        ],
        true,
      ),
      ch(
        '2-8',
        ['Tests dynamiques (DAST)', 'Dynamic testing (DAST)'],
        [
          'Attaquez une application de test en marche, trouvez ce que le SAST a raté.',
          'Attack a running test app and find what SAST missed.',
        ],
        true,
      ),
    ],
  },
  {
    number: 3,
    name: { fr: 'Attaques de la chaîne', en: 'Supply chain attacks' },
    ...colors(3),
    chapters: [
      ch(
        '3-1',
        ['Typosquatting', 'Typosquatting'],
        [
          'Installez un paquet au nom mal tapé et regardez son script d’installation.',
          'Install a mistyped package and watch its install script.',
        ],
      ),
      ch(
        '3-2',
        ['Dependency confusion', 'Dependency confusion'],
        [
          'Un faux paquet public au nom interne gagne la build.',
          'A fake public package with an internal name wins the build.',
        ],
      ),
      ch(
        '3-3',
        ['Action CI compromise', 'Compromised CI action'],
        [
          'Remplacez une action de confiance, les secrets quittent le runner.',
          'Swap a trusted action and secrets leave the runner.',
        ],
      ),
      ch(
        '3-4',
        ['Poisoned pipeline execution', 'Poisoned pipeline execution'],
        [
          'Une pull request malveillante modifie le pipeline lui-même.',
          'A malicious pull request edits the pipeline itself.',
        ],
      ),
    ],
  },
  {
    number: 4,
    name: { fr: 'Défendre la chaîne', en: 'Defending the chain' },
    ...colors(4),
    chapters: [
      ch(
        '4-1',
        ['Moindre privilège', 'Least privilege'],
        [
          'Réduisez les droits du jeton et rejouez les attaques de la ligne 3.',
          'Shrink token permissions and replay the line 3 attacks.',
        ],
      ),
      ch(
        '4-2',
        ['SBOM', 'SBOM'],
        [
          'Générez la liste des composants et interrogez-la quand une CVE tombe.',
          'Generate a bill of materials and query it when a CVE drops.',
        ],
      ),
      ch(
        '4-3',
        ['Signature et provenance', 'Signing and provenance'],
        [
          'Altérez un artefact, la signature échoue, montez les niveaux SLSA.',
          'Tamper with an artifact, the signature check fails, climb the SLSA levels.',
        ],
      ),
      ch(
        '4-4',
        ['Barrières de politique', 'Policy gates'],
        [
          'Réglez les seuils de sévérité entre menaces bloquées et développeurs bloqués.',
          'Set severity thresholds and balance blocked threats against blocked developers.',
        ],
      ),
    ],
  },
  {
    number: 5,
    name: { fr: 'Défi final', en: 'Final challenge' },
    ...colors(5),
    chapters: [
      ch(
        '5-1',
        ['Construire son pipeline', 'Build your pipeline'],
        [
          'Assemblez un pipeline avec un budget de temps et de bruit, puis affrontez une vague d’attaques.',
          'Assemble a pipeline on a time and noise budget, then face a wave of attacks.',
        ],
      ),
    ],
  },
]

export const allChapters = network.flatMap((line) => line.chapters)

export function findChapter(id: string): { line: MetroLine; chapter: Chapter } | null {
  for (const line of network) {
    const chapter = line.chapters.find((c) => c.id === id)
    if (chapter) return { line, chapter }
  }
  return null
}

export const firstAvailable = allChapters.find((c) => c.available) ?? allChapters[0]
