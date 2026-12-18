import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { CiCdDetail } from './Detail'
import { CiCdStage } from './Stage'

export const ciCd: ChapterDef = {
  id: '1-3',
  summary: {
    fr: 'Intégration, livraison et déploiement continus : où se place la décision humaine avant la prod.',
    en: 'Continuous integration, delivery and deployment: where the human decision sits before production.',
  },
  minutes: 5,
  steps,
  objectives,
  Stage: CiCdStage,
  Detail: CiCdDetail,
}
