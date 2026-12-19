import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { RecapDetail } from './Detail'
import { RecapStage } from './Stage'

export const recap: ChapterDef = {
  id: '5-1',
  summary: {
    fr: 'Tout le cours sur un plan de métro, puis deux antisèches à garder sous la main.',
    en: 'The whole course on a metro map, then two cheat sheets to keep at hand.',
  },
  minutes: 3,
  steps,
  objectives,
  Stage: RecapStage,
  Detail: RecapDetail,
}
