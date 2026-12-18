import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { DastDetail } from './Detail'
import { DastStage } from './Stage'

export const dast: ChapterDef = {
  id: '2-8',
  summary: {
    fr: 'L’application déployée sur staging, ce qu’elle révèle à qui l’interroge, un scanner ZAP passif puis actif, le scan avec un compte de test, et un défi qui reprend toute la ligne 2.',
    en: 'The application deployed to staging, what it reveals to anyone who asks, a ZAP scanner in passive then active mode, scanning with a test account, and a challenge covering all of line 2.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: DastStage,
  Detail: DastDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.probe ? 'staging' : stepIndex === STEP.challenge ? null : 'dast'),
}
