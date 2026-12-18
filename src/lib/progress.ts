import { createPersisted, useStore } from './store'

/** Per chapter: furthest step index seen, and whether the end challenge was solved. */
export type Progress = Record<string, { seen: number; done: boolean }>

const isProgress = (v: unknown): v is Progress =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

export const progressStore = createPersisted<Progress>('nsp-progress', {}, isProgress)

export const useProgress = () => useStore(progressStore)

export function markSeen(chapterId: string, stepIndex: number) {
  const all = progressStore.get()
  const entry = all[chapterId] ?? { seen: -1, done: false }
  if (stepIndex <= entry.seen) return
  progressStore.set({ ...all, [chapterId]: { ...entry, seen: stepIndex } })
}

export function markDone(chapterId: string) {
  const all = progressStore.get()
  const entry = all[chapterId] ?? { seen: -1, done: false }
  if (entry.done) return
  progressStore.set({ ...all, [chapterId]: { ...entry, done: true } })
}
