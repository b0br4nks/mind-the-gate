import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { IacDetail } from './Detail'
import { IacStage } from './Stage'

const defaults: Record<number, string | null> = {
  [STEP.infra]: 'app',
  [STEP.doors]: 'invoices',
  [STEP.scan]: 'app',
  [STEP.drift]: 'db',
  [STEP.challenge]: null,
}

export const iac: ChapterDef = {
  id: '2-7',
  summary: {
    fr: 'Un cloud construit à partir d’un plan, un réglage qui ouvre une ressource à tout Internet, le contrôle qui le repère avant la construction, et la dérive que seule une comparaison voit.',
    en: 'A cloud built from a plan, one setting that opens a resource to the whole internet, the check that catches it before building, and the drift only a comparison sees.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: IacStage,
  Detail: IacDetail,
  defaultSelection: (stepIndex) => defaults[stepIndex] ?? null,
}
