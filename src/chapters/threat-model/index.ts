import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { ThreatModelDetail } from './Detail'
import { ThreatModelStage } from './Stage'

export const threatModel: ChapterDef = {
  id: '2-2',
  summary: {
    fr: 'Passez en revue chaque pièce du pipeline pour voir ce qu’un attaquant pourrait en faire, avec des incidents réels.',
    en: 'Go through each part of the pipeline to see what an attacker could do with it, with real incidents.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: ThreatModelStage,
  Detail: ThreatModelDetail,
  defaultSelection: (stepIndex) =>
    stepIndex === STEP.code ? 'repo' : stepIndex === STEP.tooling ? 'runner' : stepIndex === STEP.secrets ? 'secrets' : null,
}
