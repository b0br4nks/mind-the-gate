import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { PolicyGateDetail } from './Detail'
import { PolicyGateStage } from './Stage'

export const policyGate: ChapterDef = {
  id: '4-4',
  summary: {
    fr: 'Réglez un portique pour qu’il arrête les versions dangereuses sans bloquer l’équipe pour des détails.',
    en: 'Set a gate so that it stops dangerous versions without blocking the team over details.',
  },
  minutes: 5,
  steps,
  objectives,
  Stage: PolicyGateStage,
  Detail: PolicyGateDetail,
}
