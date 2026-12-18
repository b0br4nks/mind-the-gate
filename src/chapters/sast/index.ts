import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { SastDetail } from './Detail'
import { SastStage } from './Stage'

export const sast: ChapterDef = {
  id: '2-4',
  summary: {
    fr: 'Une injection SQL dans une recherche, le scanner qui la repère dans le code, la correction, puis le tri entre vraies alertes et faux positifs.',
    en: 'An SQL injection in a search box, the scanner that spots it in the code, the fix, then sorting real alerts from false positives.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: SastStage,
  Detail: SastDetail,
}
