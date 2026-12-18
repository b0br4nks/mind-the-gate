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
    fr: 'Une infrastructure décrite en Terraform, une valeur qui ouvre une ressource à tout Internet, le scanner qui la signale avant apply, et la dérive que seul terraform plan voit.',
    en: 'Infrastructure described in Terraform, one value that opens a resource to the whole internet, the scanner that flags it before apply, and the drift only terraform plan sees.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: IacStage,
  Detail: IacDetail,
  defaultSelection: (stepIndex) => defaults[stepIndex] ?? null,
}
