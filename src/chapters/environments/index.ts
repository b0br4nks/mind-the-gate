import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { EnvironmentsDetail } from './Detail'
import { EnvironmentsStage } from './Stage'

export const environments: ChapterDef = {
  id: '1-6',
  summary: {
    fr: 'Le même paquet passe de dev à la préprod puis en production. Quand la production casse, on revient en arrière en quelques secondes.',
    en: 'The same package moves from dev to staging to production. When production breaks, you roll back in seconds.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: EnvironmentsStage,
  Detail: EnvironmentsDetail,
  defaultSelection: (stepIndex) =>
    stepIndex === STEP.promote ? 'build' : stepIndex === STEP.config ? 'staging' : stepIndex >= STEP.incident ? 'prod' : null,
}
