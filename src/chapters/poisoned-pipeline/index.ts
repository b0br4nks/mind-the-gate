import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { PoisonedPipelineDetail } from './Detail'
import { PoisonedPipelineStage } from './Stage'

export const poisonedPipeline: ChapterDef = {
  id: '3-4',
  summary: {
    fr: 'Une proposition envoyée par un inconnu, un pipeline qui l’exécute avant la relecture, le cas Ultralytics, les parades, et un portique que vous tenez vous-même.',
    en: 'A proposal sent by a stranger, a pipeline that runs it before the review, the Ultralytics case, the defenses, and a gate you operate yourself.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: PoisonedPipelineStage,
  Detail: PoisonedPipelineDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.challenge ? null : 'checks'),
}
