import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { ContainersDetail } from './Detail'
import { ContainersStage } from './Stage'

export const containers: ChapterDef = {
  id: '2-6',
  summary: {
    fr: 'Ouvrez une image couche par couche pour y trouver des mots de passe oubliés, un système trop lourd et des droits d’administrateur, puis voyez comment la corriger.',
    en: 'Open an image layer by layer to find forgotten passwords, a system that is too heavy and administrator rights, then see how to fix it.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: ContainersStage,
  Detail: ContainersDetail,
}
