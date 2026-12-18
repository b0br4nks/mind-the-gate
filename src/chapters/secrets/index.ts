import type { ChapterDef } from '../types'
import { historyOf, objectives, STEP, steps } from './content'
import { SecretsDetail } from './Detail'
import { SecretsStage } from './Stage'

const ids = historyOf('node').map((c) => c.id)

export const secrets: ChapterDef = {
  id: '2-3',
  summary: {
    fr: 'Un mot de passe commité, supprimé, puis retrouvé dans l’historique Git et dans les logs de CI. Et comment l’arrêter avant le commit.',
    en: 'A password committed, deleted, then found again in the Git history and the CI logs. And how to stop it before the commit.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: SecretsStage,
  Detail: SecretsDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.commit || stepIndex === STEP.remove ? ids[1] : null),
}
