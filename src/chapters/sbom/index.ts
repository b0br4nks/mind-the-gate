import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { SbomDetail } from './Detail'
import { SbomStage } from './Stage'

export const sbom: ChapterDef = {
  id: '4-2',
  summary: {
    fr: 'Un ingrédient devient dangereux : cherchez-le dans des paquets fermés, puis avec des étiquettes, avant l’attaquant.',
    en: 'An ingredient becomes dangerous: look for it in closed packages, then with labels, before the attacker does.',
  },
  minutes: 5,
  steps,
  objectives,
  Stage: SbomStage,
  Detail: SbomDetail,
}
