import type { ChapterDef } from '../types'
import { objectives, STEP, steps, VULN } from './content'
import { DependenciesDetail } from './Detail'
import { DependenciesStage } from './Stage'

export const dependencies: ChapterDef = {
  id: '2-5',
  summary: {
    fr: 'Explorez les composants qu’une application embarque sans que personne les ait choisis, et voyez comment trouver et corriger une faille dans l’un d’eux.',
    en: 'Explore the components an application ships without anyone choosing them, and see how to find and fix a flaw in one of them.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: DependenciesStage,
  Detail: DependenciesDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.tree ? 'pdf-invoice' : stepIndex === STEP.challenge ? null : VULN.pkg),
}
