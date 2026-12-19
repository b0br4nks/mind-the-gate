import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { SastDetail } from './Detail'
import { SastStage } from './Stage'

export const sast: ChapterDef = {
  id: '2-4',
  summary: {
    fr: 'Une recherche piégée qui ouvre la base clients, l’analyse du code qui la repère avant la mise en ligne, la correction, puis le tri entre vraies et fausses alertes.',
    en: 'A rigged search that opens the customer database, the code analysis that spots it before release, the fix, then sorting real alerts from false alarms.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: SastStage,
  Detail: SastDetail,
}
