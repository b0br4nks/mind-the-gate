import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { SigningDetail } from './Detail'
import { SigningStage } from './Stage'

export const signing: ChapterDef = {
  id: '4-3',
  summary: {
    fr: 'Choisissez entre deux paquets identiques, d’abord au hasard, puis en lisant le sceau de l’atelier.',
    en: 'Choose between two identical packages, first at random, then by reading the workshop’s seal.',
  },
  minutes: 5,
  steps,
  objectives,
  Stage: SigningStage,
  Detail: SigningDetail,
}
