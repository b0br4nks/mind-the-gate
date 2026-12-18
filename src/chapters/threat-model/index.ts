import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { ThreatModelDetail } from './Detail'
import { ThreatModelStage } from './Stage'

export const threatModel: ChapterDef = {
  id: '2-2',
  summary: {
    fr: 'Chaque pièce du pipeline passée en revue : ce qu’un attaquant pourrait en faire, et des incidents réels pour chacune.',
    en: 'Each part of the pipeline reviewed: what an attacker could do with it, and real incidents for each one.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: ThreatModelStage,
  Detail: ThreatModelDetail,
  defaultSelection: (stepIndex) =>
    stepIndex === STEP.code ? 'repo' : stepIndex === STEP.tooling ? 'runner' : stepIndex === STEP.secrets ? 'secrets' : null,
}
