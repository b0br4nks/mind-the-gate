import type { ChapterDef } from '../types'
import { objectives, STEP, steps } from './content'
import { ReadFileDetail } from './Detail'
import { ReadFileStage } from './Stage'

export const readPipelineFile: ChapterDef = {
  id: '1-4',
  summary: {
    fr: 'Survolez la recette d’un pipeline ligne par ligne : chaque ligne s’explique et allume sa station.',
    en: 'Hover a pipeline recipe line by line: each line explains itself and lights up its station.',
  },
  minutes: 6,
  steps,
  objectives,
  Stage: ReadFileStage,
  Detail: ReadFileDetail,
  defaultSelection: (stepIndex) =>
    stepIndex === STEP.trigger ? 'trigger' : stepIndex === STEP.jobs ? 'build' : stepIndex === STEP.order ? 'deploy' : null,
}
