import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { DependencyConfusionDetail } from './Detail'
import { DependencyConfusionStage } from './Stage'

export const dependencyConfusion: ChapterDef = {
  id: '3-2',
  summary: {
    fr: 'Un composant interne, un inconnu qui dépose le même nom dans un magasin public, une machine qui choisit le plus grand numéro, et les réglages qui l’en empêchent.',
    en: 'An internal component, a stranger who registers the same name in a public store, a machine that picks the highest number, and the settings that prevent it.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: DependencyConfusionStage,
  Detail: DependencyConfusionDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.two ? 'internal' : stepIndex === STEP.highest ? 'public' : null),
}
