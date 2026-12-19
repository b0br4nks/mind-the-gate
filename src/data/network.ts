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
          'Comparez un déploiement manuel et un déploiement automatique, avec un chrono et un compteur d’erreurs.',
          'Compare a manual deploy and an automated one, with a timer and an error counter.',
        ],
        true,
      ),
      ch(
        '1-2',
        ["C'est quoi un pipeline", 'What is a pipeline'],
        [
          'Suivez un changement du déclencheur jusqu’à la production, station par station.',
          'Follow a change from the trigger to production, one station at a time.',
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
        ['Lire la recette d’un pipeline', 'Reading a pipeline recipe'],
        [
          'Survolez une ligne de la recette, la partie du schéma correspondante s’allume.',
          'Hover a line of the recipe and the matching part of the diagram lights up.',
        ],
        true,
      ),
      ch(
        '1-5',
        ['Quand ça casse', 'When it breaks'],
        ['Lisez le rapport d’un test qui échoue, corrigez le programme et relancez.', 'Read the report of a failing test, fix the program and re-run.'],
        true,
      ),
      ch(
        '1-6',
        ['Environnements et promotion', 'Environments and promotion'],
        [
          'Faites avancer une version de dev à la préprod puis en production, avec retour arrière.',
          'Move a release from dev to staging to production, with rollback.',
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
          'Enregistrez un mot de passe, retirez-le, retrouvez-le dans l’historique et le journal du pipeline.',
          'Save a password, remove it, find it again in the history and the pipeline log.',
        ],
        true,
      ),
      ch(
        '2-4',
        ['Analyse du code (SAST)', 'Code analysis (SAST)'],
        ['Piégez une recherche, l’analyse du code repère le problème avant la prod.', 'Rig a search, and code analysis spots the problem before production.'],
        true,
      ),
      ch(
        '2-5',
        ['Dépendances (SCA)', 'Dependencies (SCA)'],
        [
          'Explorez l’arbre des composants et regardez une faille se propager.',
          'Explore the component tree and watch a flaw spread.',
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
        ['Test d’attaque (DAST)', 'Attack test (DAST)'],
        [
          'Attaquez un site de test en marche, trouvez ce que l’analyse du code a raté.',
          'Attack a running test site and find what code analysis missed.',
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
        ['Nom piégé (typosquatting)', 'Lookalike name (typosquatting)'],
        [
          'Voyez comment une faute de frappe fait entrer un faux composant dans l’application.',
          'See how a typo lets a fake component into the application.',
        ],
        true,
      ),
      ch(
        '3-2',
        ['Faux jumeau (dependency confusion)', 'False twin (dependency confusion)'],
        [
          'Un inconnu publie un composant du même nom que le vôtre, avec un plus grand numéro.',
          'A stranger publishes a component with the same name as yours, and a higher number.',
        ],
        true,
      ),
      ch(
        '3-3',
        ['Outil emprunté, outil piégé', 'Borrowed tool, trapped tool'],
        [
          'Déplacez l’étiquette d’un outil de confiance et regardez partir les clés du pipeline.',
          'Move the label of a trusted tool and watch the pipeline’s keys leave.',
        ],
        true,
      ),
      ch(
        '3-4',
        ['Pipeline empoisonné', 'Poisoned pipeline'],
        [
          'Une proposition venue de l’extérieur réécrit la recette du pipeline avant la relecture.',
          'A proposal from outside rewrites the pipeline recipe before anyone reviews it.',
        ],
        true,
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
        ['Badge limité (moindre privilège)', 'Limited badge (least privilege)'],
        [
          'Placez le portique qui limite le trajet d’un voleur muni du badge d’un robot.',
          'Place the gate that limits how far a thief can go with a robot’s badge.',
        ],
        true,
      ),
      ch(
        '4-2',
        ['Liste des ingrédients (SBOM)', 'Ingredient list (SBOM)'],
        [
          'Retrouvez les applications touchées par une alerte, d’abord sans liste, puis avec.',
          'Find the applications affected by an alert, first without a list, then with one.',
        ],
        true,
      ),
      ch(
        '4-3',
        ['Paquet scellé (signature)', 'Sealed package (signing)'],
        [
          'Apprenez à lire le sceau qui distingue un bon paquet de sa copie piégée.',
          'Learn to read the seal that tells a good package from its trapped copy.',
        ],
        true,
      ),
      ch(
        '4-4',
        ['Portique bien réglé', 'A well-set gate'],
        [
          'Arrêtez les menaces sans bloquer les équipes pour rien.',
          'Stop the threats without blocking teams for nothing.',
        ],
        true,
      ),
    ],
  },
  {
    number: 5,
    name: { fr: 'Terminus', en: 'Terminus' },
    ...colors(5),
    chapters: [
      ch(
        '5-1',
        ['Le voyage en un coup d’œil', 'The journey at a glance'],
        [
          'Tout le cours sur un plan de métro, puis deux antisèches à garder sous la main.',
          'The whole course on a metro map, then two cheat sheets to keep at hand.',
        ],
        true,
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
