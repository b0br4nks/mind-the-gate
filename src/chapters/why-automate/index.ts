import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { WhyAutomateDetail } from './Detail'
import { WhyAutomateStage } from './Stage'

export const whyAutomate: ChapterDef = {
  id: '1-1',
  summary: {
    fr: 'Le même déploiement, à la main puis en pipeline : chronos, erreurs, et un incident à 460 millions de dollars.',
    en: 'The same deploy, by hand then as a pipeline: timers, errors, and a 460 million dollar incident.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: WhyAutomateStage,
  Detail: WhyAutomateDetail,
}
