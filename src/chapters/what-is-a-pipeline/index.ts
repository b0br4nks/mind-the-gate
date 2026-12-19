import type { ChapterDef } from '../types'
import { objectives, stationOfStep, steps } from './content'
import { PipelineDetail } from './Detail'
import { PipelineStage } from './Stage'

export const whatIsAPipeline: ChapterDef = {
  id: '1-2',
  summary: {
    fr: 'Suivez un changement de l’ordinateur d’un développeur jusqu’à la production, station par station.',
    en: 'Follow a change from a developer’s computer to production, one station at a time.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: PipelineStage,
  Detail: PipelineDetail,
  defaultSelection: (stepIndex) => stationOfStep(stepIndex)?.key ?? null,
}
