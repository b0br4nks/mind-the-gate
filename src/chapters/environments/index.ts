import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { EnvironmentsDetail } from './Detail'
import { EnvironmentsStage } from './Stage'

export const environments: ChapterDef = {
  id: '1-6',
  summary: {
    fr: 'Faites passer le même paquet de dev à la préprod puis en production, et revenez en arrière quand la production a un problème.',
    en: 'Move the same package from dev to staging to production, and roll back when production has a problem.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: EnvironmentsStage,
  Detail: EnvironmentsDetail,
  defaultSelection: (stepIndex) =>
    stepIndex === STEP.promote ? 'build' : stepIndex === STEP.config ? 'staging' : stepIndex >= STEP.incident ? 'prod' : null,
}
