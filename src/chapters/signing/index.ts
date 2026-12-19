import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { SigningDetail } from './Detail'
import { SigningStage } from './Stage'

export const signing: ChapterDef = {
  id: '4-3',
  summary: {
    fr: 'Deux paquets identiques, un seul est le bon : choisissez au hasard, puis avec le sceau de l’atelier.',
    en: 'Two identical packages, only one is right: choose at random, then with the workshop’s seal.',
  },
  minutes: 5,
  steps,
  objectives,
  Stage: SigningStage,
  Detail: SigningDetail,
}
