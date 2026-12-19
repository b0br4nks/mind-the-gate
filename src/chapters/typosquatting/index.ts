import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { TyposquattingDetail } from './Detail'
import { TyposquattingStage } from './Stage'

export const typosquatting: ChapterDef = {
  id: '3-1',
  summary: {
    fr: 'Un composant au nom presque identique au vrai, le programme caché qu’il lance à l’installation, les indices de sa fiche, et les barrières qui rattrapent la faute de frappe.',
    en: 'A component whose name is almost the real one, the hidden program it starts at install, the clues on its sheet, and the barriers that catch the typo.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: TyposquattingStage,
  Detail: TyposquattingDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.install ? 'build' : stepIndex === STEP.clues ? 'fake' : null),
}
