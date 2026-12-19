import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { LeastPrivilegeDetail } from './Detail'
import { LeastPrivilegeStage } from './Stage'

export const leastPrivilege: ChapterDef = {
  id: '4-1',
  summary: {
    fr: 'Regardez jusqu’où va un voleur avec le badge d’un robot, puis posez le portique qui l’arrête sans bloquer le robot.',
    en: 'Watch how far a thief goes with a robot’s badge, then place the gate that stops the thief without blocking the robot.',
  },
  minutes: 5,
  steps,
  objectives,
  Stage: LeastPrivilegeStage,
  Detail: LeastPrivilegeDetail,
}
