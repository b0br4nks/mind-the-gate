import type { ChapterDef } from '../types'
import { objectives, STEP, steps, VULN } from './content'
import { DependenciesDetail } from './Detail'
import { DependenciesStage } from './Stage'

export const dependencies: ChapterDef = {
  id: '2-5',
  summary: {
    fr: 'Un arbre de dépendances directes et transitives, une faille qui tombe tout au fond, le scanner qui la trouve, et comment la corriger.',
    en: 'A tree of direct and transitive dependencies, a flaw landing at the very bottom, the scanner that finds it, and how to fix it.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: DependenciesStage,
  Detail: DependenciesDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.tree ? 'pdf-invoice' : stepIndex === STEP.challenge ? null : VULN.pkg),
}
