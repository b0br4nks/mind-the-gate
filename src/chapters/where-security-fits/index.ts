import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { WhereSecurityFitsDetail } from './Detail'
import { WhereSecurityFitsStage } from './Stage'

export const whereSecurityFits: ChapterDef = {
  id: '2-1',
  summary: {
    fr: 'Arrêtez le même bug à cinq stations, du poste du développeur à la prod, comparez le temps de correction et placez chaque contrôle au bon endroit.',
    en: 'Stop the same bug at five stations, from the developer’s laptop to production, compare how long the fix takes and put each check in the right place.',
  },
  minutes: 6,
  steps,
  objectives,
  Stage: WhereSecurityFitsStage,
  Detail: WhereSecurityFitsDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.catch ? 'laptop' : stepIndex === STEP.visible ? 'ci' : null),
}
