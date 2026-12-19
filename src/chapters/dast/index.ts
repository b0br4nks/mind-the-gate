import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { DastDetail } from './Detail'
import { DastStage } from './Stage'

export const dast: ChapterDef = {
  id: '2-8',
  summary: {
    fr: 'Le site installé en préprod, ce qu’il révèle à ses visiteurs, un outil qui l’observe puis l’attaque, les pages derrière la connexion, et un défi qui reprend toute la ligne 2.',
    en: 'The site installed on staging, what it reveals to its visitors, a tool that observes then attacks it, the pages behind the login, and a challenge covering all of line 2.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: DastStage,
  Detail: DastDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.probe ? 'staging' : stepIndex === STEP.challenge ? null : 'dast'),
}
