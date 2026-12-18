import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { WhereSecurityFitsDetail } from './Detail'
import { WhereSecurityFitsStage } from './Stage'

export const whereSecurityFits: ChapterDef = {
  id: '2-1',
  summary: {
    fr: 'Le même bug arrêté à cinq stations différentes, du poste du développeur à la prod : qui intervient, et combien de temps ça prend.',
    en: 'The same bug stopped at five different stations, from the developer’s laptop to production: who steps in, and how long it takes.',
  },
  minutes: 6,
  steps,
  objectives,
  Stage: WhereSecurityFitsStage,
  Detail: WhereSecurityFitsDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.catch ? 'laptop' : stepIndex === STEP.visible ? 'ci' : null),
}
