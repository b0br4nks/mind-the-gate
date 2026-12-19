import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { WhenItBreaksDetail } from './Detail'
import { WhenItBreaksStage } from './Stage'

export const whenItBreaks: ChapterDef = {
  id: '1-5',
  summary: {
    fr: 'Lisez le rapport d’un test qui échoue, trouvez la cause, réparez le programme et relancez.',
    en: 'Read the report of a failing test, find the cause, fix the program and re-run.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: WhenItBreaksStage,
  Detail: WhenItBreaksDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.red || stepIndex === STEP.read ? 'test' : null),
}
