import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { CompromisedToolDetail } from './Detail'
import { CompromisedToolStage } from './Stage'

export const compromisedTool: ChapterDef = {
  id: '3-3',
  summary: {
    fr: 'Un outil emprunté que le pipeline télécharge à chaque passage, une étiquette qu’un attaquant déplace, l’empreinte qui ne bouge pas, et le bon rythme pour rester à jour.',
    en: 'A borrowed tool the pipeline downloads on every run, a label an attacker moves, the fingerprint that stays put, and the right pace to stay current.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: CompromisedToolStage,
  Detail: CompromisedToolDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.challenge ? null : 'tool'),
}
