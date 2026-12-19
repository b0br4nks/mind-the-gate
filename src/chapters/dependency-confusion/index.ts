import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { DependencyConfusionDetail } from './Detail'
import { DependencyConfusionStage } from './Stage'

export const dependencyConfusion: ChapterDef = {
  id: '3-2',
  summary: {
    fr: 'Un inconnu dépose dans un magasin public un composant qui porte le même nom que le vôtre. Voyez pourquoi la machine peut le choisir et quels réglages l’en empêchent.',
    en: 'A stranger registers a component with the same name as yours in a public store. See why the machine may pick it and which settings prevent it.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: DependencyConfusionStage,
  Detail: DependencyConfusionDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.two ? 'internal' : stepIndex === STEP.highest ? 'public' : null),
}
