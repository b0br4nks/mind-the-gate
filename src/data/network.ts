import type { Localized } from '../i18n/strings'

export interface Chapter {
  id: string
  title: Localized
  available: boolean
}

export interface MetroLine {
  number: number
  name: Localized
  color: string
  chapters: Chapter[]
}

const ch = (id: string, fr: string, en: string, available = false): Chapter => ({
  id,
  title: { fr, en },
  available,
})

/** The whole curriculum, drawn as a metro network. One line per part. */
export const network: MetroLine[] = [
  {
    number: 1,
    name: { fr: 'Les bases', en: 'The basics' },
    color: 'var(--line-1)',
    chapters: [
      ch('1-1', 'Pourquoi automatiser', 'Why automate'),
      ch('1-2', "C'est quoi un pipeline", 'What is a pipeline', true),
      ch('1-3', 'CI, CD, déploiement continu', 'CI, CD, continuous deployment'),
      ch('1-4', 'Lire un fichier de pipeline', 'Reading a pipeline file'),
      ch('1-5', 'Quand ça casse', 'When it breaks'),
      ch('1-6', 'Environnements et promotion', 'Environments and promotion'),
    ],
  },
  {
    number: 2,
    name: { fr: 'La sécurité entre en jeu', en: 'Security enters' },
    color: 'var(--line-2)',
    chapters: [
      ch('2-1', 'Où placer la sécurité', 'Where security fits'),
      ch('2-2', 'Modèle de menace', 'Threat model'),
      ch('2-3', 'Les secrets', 'Secrets'),
      ch('2-4', 'Analyse statique (SAST)', 'Static analysis (SAST)'),
      ch('2-5', 'Dépendances (SCA)', 'Dependencies (SCA)'),
      ch('2-6', 'Conteneurs', 'Containers'),
      ch('2-7', 'Infrastructure as code', 'Infrastructure as code'),
      ch('2-8', 'Tests dynamiques (DAST)', 'Dynamic testing (DAST)'),
    ],
  },
  {
    number: 3,
    name: { fr: 'Attaques de la chaîne', en: 'Supply chain attacks' },
    color: 'var(--line-3)',
    chapters: [
      ch('3-1', 'Typosquatting', 'Typosquatting'),
      ch('3-2', 'Dependency confusion', 'Dependency confusion'),
      ch('3-3', 'Action CI compromise', 'Compromised CI action'),
      ch('3-4', 'Poisoned pipeline execution', 'Poisoned pipeline execution'),
    ],
  },
  {
    number: 4,
    name: { fr: 'Défendre la chaîne', en: 'Defending the chain' },
    color: 'var(--line-4)',
    chapters: [
      ch('4-1', 'Moindre privilège', 'Least privilege'),
      ch('4-2', 'SBOM', 'SBOM'),
      ch('4-3', 'Signature et provenance', 'Signing and provenance'),
      ch('4-4', 'Barrières de politique', 'Policy gates'),
    ],
  },
  {
    number: 5,
    name: { fr: 'Défi final', en: 'Final challenge' },
    color: 'var(--line-5)',
    chapters: [ch('5-1', 'Construire son pipeline', 'Build your pipeline')],
  },
]

export function findChapter(id: string): { line: MetroLine; chapter: Chapter } | null {
  for (const line of network) {
    const chapter = line.chapters.find((c) => c.id === id)
    if (chapter) return { line, chapter }
  }
  return null
}
