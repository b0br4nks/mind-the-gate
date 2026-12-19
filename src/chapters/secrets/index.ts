import type { ChapterDef } from '../types'
import { history, objectives, STEP, steps } from './content'
import { SecretsDetail } from './Detail'
import { SecretsStage } from './Stage'

export const secrets: ChapterDef = {
  id: '2-3',
  summary: {
    fr: 'Un mot de passe enregistré, retiré, puis retrouvé dans l’historique du projet et dans le journal du pipeline. Et comment l’arrêter avant l’enregistrement.',
    en: 'A password saved, removed, then found again in the project history and the pipeline log. And how to stop it before the save.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: SecretsStage,
  Detail: SecretsDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.commit || stepIndex === STEP.remove ? history[1].id : null),
}
