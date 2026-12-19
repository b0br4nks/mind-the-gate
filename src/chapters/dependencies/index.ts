import type { ChapterDef } from '../types'
import { objectives, STEP, steps, VULN } from './content'
import { DependenciesDetail } from './Detail'
import { DependenciesStage } from './Stage'

export const dependencies: ChapterDef = {
  id: '2-5',
  summary: {
    fr: 'Les composants qu’une application embarque sans que personne les ait choisis, une faille tout au fond, le contrôle qui la trouve, et comment réagir.',
    en: 'The components an application ships without anyone choosing them, a flaw deep down, the check that finds it, and how to react.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: DependenciesStage,
  Detail: DependenciesDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.tree ? 'pdf-invoice' : stepIndex === STEP.challenge ? null : VULN.pkg),
}
