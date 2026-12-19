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
    fr: 'Voyez comment un réglage du plan peut ouvrir une ressource du cloud à tout Internet, comment un contrôle le repère avant la construction, et pourquoi il faut aussi comparer le cloud au plan.',
    en: 'See how one setting in the plan can open a cloud resource to the whole internet, how a check catches it before building, and why the cloud also has to be compared with the plan.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: IacStage,
  Detail: IacDetail,
  defaultSelection: (stepIndex) => defaults[stepIndex] ?? null,
}
