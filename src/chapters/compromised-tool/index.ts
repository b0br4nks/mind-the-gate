import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { CompromisedToolDetail } from './Detail'
import { CompromisedToolStage } from './Stage'

export const compromisedTool: ChapterDef = {
  id: '3-3',
  summary: {
    fr: 'Voyez comment un attaquant piège un outil que le pipeline télécharge à chaque passage, et comment s’en protéger tout en restant à jour.',
    en: 'See how an attacker traps a tool the pipeline downloads on every run, and how to protect yourself while staying up to date.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: CompromisedToolStage,
  Detail: CompromisedToolDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.challenge ? null : 'tool'),
}
