import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { TyposquattingDetail } from './Detail'
import { TyposquattingStage } from './Stage'

export const typosquatting: ChapterDef = {
  id: '3-1',
  summary: {
    fr: 'Voyez comment un composant au nom presque identique au vrai vole des clés dès l’installation, apprenez à lire sa fiche et choisissez les barrières à poser.',
    en: 'See how a component with almost the same name as the real one steals keys at install time, learn to read its sheet and choose which barriers to set up.',
  },
  minutes: 7,
  steps,
  objectives,
  Stage: TyposquattingStage,
  Detail: TyposquattingDetail,
  defaultSelection: (stepIndex) => (stepIndex === STEP.install ? 'build' : stepIndex === STEP.clues ? 'fake' : null),
}
