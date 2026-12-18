import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { EnvironmentsDetail } from './Detail'
import { EnvironmentsStage } from './Stage'

export const environments: ChapterDef = {
  id: '1-6',
  summary: {
    fr: 'Le même artefact passe de dev à staging puis en prod. Quand la prod casse, on revient en arrière en secondes.',
    en: 'The same artifact moves from dev to staging to production. When production breaks, you roll back in seconds.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: EnvironmentsStage,
  Detail: EnvironmentsDetail,
  defaultSelection: (stepIndex) =>
    stepIndex === STEP.promote ? 'build' : stepIndex === STEP.config ? 'staging' : stepIndex >= STEP.incident ? 'prod' : null,
}
