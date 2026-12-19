import type { ComponentType } from 'react'
import type { Lang, Localized } from '../i18n/strings'

export type StepKind = 'concept' | 'practice' | 'challenge' | 'recap'

export interface ChapterStep {
  /** Short label for the step timeline. */
  short: Localized
  title: Localized
  text: Localized
  keyIdea?: Localized
  kind: StepKind
  /** For real incidents: where the facts come from. */
  source?: { label: Localized; url: string }
}

export interface Objective {
  text: Localized
  /** Step index from which this objective counts as covered. */
  step: number
}

/** What the shell gives a chapter's stage (the animated diagram). */
export interface StageProps {
  lang: Lang
  stepIndex: number
  /** Increments when the learner asks to replay the current step. */
  replayToken: number
  paused: boolean
  inspected: string | null
  onInspect: (id: string) => void
  /** Call when the end challenge is solved. */
  onComplete: () => void
}

/** What the shell gives a chapter's detail tab (the Inspect pattern). */
export interface DetailProps {
  lang: Lang
  stepIndex: number
  /** The element the learner clicked, or the chapter's default for this step. */
  selected: string | null
}

export interface ChapterDef {
  id: string
  summary: Localized
  minutes: number
  steps: ChapterStep[]
  objectives: Objective[]
  Stage: ComponentType<StageProps>
  Detail: ComponentType<DetailProps>
  /** Element shown in the detail tab when nothing was clicked on this step. */
  defaultSelection?: (stepIndex: number) => string | null
}
