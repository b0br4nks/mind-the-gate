import type { ChapterDef } from '../types'
import { objectives, stationOfStep, steps } from './content'
import { PipelineDetail } from './Detail'
import { PipelineStage } from './Stage'

export const whatIsAPipeline: ChapterDef = {
  id: '1-2',
  summary: {
    fr: 'Suivez un commit de votre clavier jusqu’à la prod, station par station.',
    en: 'Follow a commit from your keyboard to production, one station at a time.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: PipelineStage,
  Detail: PipelineDetail,
  defaultSelection: (stepIndex) => stationOfStep(stepIndex)?.key ?? null,
}
