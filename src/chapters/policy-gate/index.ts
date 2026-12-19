import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { PolicyGateDetail } from './Detail'
import { PolicyGateStage } from './Stage'

export const policyGate: ChapterDef = {
  id: '4-4',
  summary: {
    fr: 'Trop sensible, le portique finit débranché. Trop souple, il laisse passer le danger. À vous de le régler.',
    en: 'Too sensitive, the gate ends up unplugged. Too loose, it lets the danger through. Set it yourself.',
  },
  minutes: 5,
  steps,
  objectives,
  Stage: PolicyGateStage,
  Detail: PolicyGateDetail,
}
