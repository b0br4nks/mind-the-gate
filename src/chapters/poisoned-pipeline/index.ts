import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { PoisonedPipelineDetail } from './Detail'
import { PoisonedPipelineStage } from './Stage'

export const poisonedPipeline: ChapterDef = {
  id: '3-4',
  summary: {
    fr: 'Un inconnu envoie une proposition et le pipeline l’exécute avant la relecture. Voyez comment Ultralytics a été piégé, essayez les parades, puis ouvrez ou fermez vous-même le portique.',
    en: 'A stranger sends a proposal and the pipeline runs it before the review. See how Ultralytics was trapped, try the defenses, then open or close the gate yourself.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: PoisonedPipelineStage,
  Detail: PoisonedPipelineDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.challenge ? null : 'checks'),
}
