import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { ContainersDetail } from './Detail'
import { ContainersStage } from './Stage'

export const containers: ChapterDef = {
  id: '2-6',
  summary: {
    fr: 'Une image ouverte couche par couche : un .env oublié, une image de base trop lourde, un processus root, puis le build multi-stage qui règle tout ça.',
    en: 'An image opened layer by layer: a forgotten .env, a base image that is too heavy, a root process, then the multi-stage build that fixes all of it.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: ContainersStage,
  Detail: ContainersDetail,
}
