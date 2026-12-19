import type { ChapterDef } from '../types'
import { objectives, steps } from './content'
import { ContainersDetail } from './Detail'
import { ContainersStage } from './Stage'

export const containers: ChapterDef = {
  id: '2-6',
  summary: {
    fr: 'Une image ouverte couche par couche : des mots de passe oubliés, un système trop lourd, des droits d’administrateur, et la façon de régler tout ça.',
    en: 'An image opened layer by layer: forgotten passwords, a system that is too heavy, administrator rights, and how to fix all of it.',
  },
  minutes: 8,
  steps,
  objectives,
  Stage: ContainersStage,
  Detail: ContainersDetail,
}
