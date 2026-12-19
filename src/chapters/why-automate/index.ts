import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { WhyAutomateDetail } from './Detail'
import { WhyAutomateStage } from './Stage'

export const whyAutomate: ChapterDef = {
  id: '1-1',
  summary: {
    fr: 'Comparez le même déploiement à la main et en pipeline, et découvrez un incident qui a coûté 460 millions de dollars.',
    en: 'Compare the same deploy by hand and as a pipeline, and learn about an incident that cost 460 million dollars.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: WhyAutomateStage,
  Detail: WhyAutomateDetail,
}
