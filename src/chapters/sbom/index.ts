import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { SbomDetail } from './Detail'
import { SbomStage } from './Stage'

export const sbom: ChapterDef = {
  id: '4-2',
  summary: {
    fr: 'Cherchez un ingrédient dangereux dans des paquets fermés, puis avec des étiquettes, et essayez d’arriver avant l’attaquant.',
    en: 'Look for a dangerous ingredient in closed packages, then with labels, and try to get there before the attacker.',
  },
  minutes: 5,
  steps,
  objectives,
  Stage: SbomStage,
  Detail: SbomDetail,
}
