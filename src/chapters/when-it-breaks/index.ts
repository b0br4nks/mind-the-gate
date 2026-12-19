import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { WhenItBreaksDetail } from './Detail'
import { WhenItBreaksStage } from './Stage'

export const whenItBreaks: ChapterDef = {
  id: '1-5',
  summary: {
    fr: 'Un test échoue : lisez le rapport, comparez la règle et le programme, réparez la cause et relancez.',
    en: 'A test fails: read the report, compare the rule and the program, fix the cause and re-run.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: WhenItBreaksStage,
  Detail: WhenItBreaksDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.red || stepIndex === STEP.read ? 'test' : null),
}
