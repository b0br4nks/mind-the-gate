import type { ChapterDef } from '../types'
import { history, objectives, STEP, steps } from './content'
import { SecretsDetail } from './Detail'
import { SecretsStage } from './Stage'

export const secrets: ChapterDef = {
  id: '2-3',
  summary: {
    fr: 'Retrouvez un mot de passe retiré du code dans l’historique du projet et le journal du pipeline, puis voyez comment le bloquer avant l’enregistrement.',
    en: 'Find a password removed from the code in the project history and the pipeline log, then see how to block it before the save.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: SecretsStage,
  Detail: SecretsDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.commit || stepIndex === STEP.remove ? history[1].id : null),
}
