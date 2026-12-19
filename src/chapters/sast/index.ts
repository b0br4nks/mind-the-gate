import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { SastDetail } from './Detail'
import { SastStage } from './Stage'

export const sast: ChapterDef = {
  id: '2-4',
  summary: {
    fr: 'Voyez comment une recherche piégée ouvre la base clients et comment l’analyse du code la repère avant la mise en ligne, puis triez les vraies et les fausses alertes.',
    en: 'See how a rigged search opens the customer database and how code analysis spots it before release, then sort real alerts from false alarms.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: SastStage,
  Detail: SastDetail,
}
