import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { RecapDetail } from './Detail'
import { RecapStage } from './Stage'

export const recap: ChapterDef = {
  id: '5-1',
  summary: {
    fr: 'Retrouvez tout le cours sur un plan de métro et deux antisèches à garder sous la main.',
    en: 'Find the whole course on a metro map and two cheat sheets to keep at hand.',
  },
  minutes: 3,
  steps,
  objectives,
  Stage: RecapStage,
  Detail: RecapDetail,
}
