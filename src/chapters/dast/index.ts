import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { DastDetail } from './Detail'
import { DastStage } from './Stage'

export const dast: ChapterDef = {
  id: '2-8',
  summary: {
    fr: 'Testez le site installé en préprod avec un outil qui l’observe puis l’attaque, y compris derrière la connexion. Le défi reprend toute la ligne 2.',
    en: 'Test the site installed on staging with a tool that observes then attacks it, including behind the login. The challenge covers all of line 2.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: DastStage,
  Detail: DastDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.probe ? 'staging' : stepIndex === STEP.challenge ? null : 'dast'),
}
