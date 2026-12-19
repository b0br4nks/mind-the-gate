import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { WhereSecurityFitsDetail } from './Detail'
import { WhereSecurityFitsStage } from './Stage'

export const whereSecurityFits: ChapterDef = {
  id: '2-1',
  summary: {
    fr: 'Le même bug arrêté à cinq stations, du poste du développeur à la prod : qui intervient, combien de temps ça prend, et où placer chaque contrôle.',
    en: 'The same bug stopped at five stations, from the developer’s laptop to production: who steps in, how long it takes, and where each check belongs.',
  },
  minutes: 6,
  steps,
  objectives,
  Stage: WhereSecurityFitsStage,
  Detail: WhereSecurityFitsDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.catch ? 'laptop' : stepIndex === STEP.visible ? 'ci' : null),
}
