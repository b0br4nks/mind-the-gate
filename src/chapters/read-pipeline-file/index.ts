import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { ReadFileDetail } from './Detail'
import { ReadFileStage } from './Stage'

export const readPipelineFile: ChapterDef = {
  id: '1-4',
  summary: {
    fr: 'Survolez la recette d’un pipeline pour voir ce que dit chaque ligne et quelle station elle décrit.',
    en: 'Hover a pipeline recipe to see what each line says and which station it describes.',
  },
  minutes: 6,
  steps,
  objectives,
  Stage: ReadFileStage,
  Detail: ReadFileDetail,
  defaultSelection: (stepIndex) =>
    stepIndex === STEP.trigger ? 'trigger' : stepIndex === STEP.jobs ? 'build' : stepIndex === STEP.order ? 'deploy' : null,
}
