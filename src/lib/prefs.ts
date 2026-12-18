import { createPersisted, useStore } from './store'

/** Tech stacks shown in examples. Keep the list short and representative. */
export const STACKS = ['node', 'python', 'go'] as const
export type Stack = (typeof STACKS)[number]

/** CI syntaxes shown in pipeline file examples. */
export const CI_SYSTEMS = ['github', 'gitlab'] as const
export type CiSystem = (typeof CI_SYSTEMS)[number]

const isStack = (v: unknown): v is Stack => STACKS.includes(v as Stack)
const isCi = (v: unknown): v is CiSystem => CI_SYSTEMS.includes(v as CiSystem)

export const stackStore = createPersisted<Stack>('nsp-stack', 'node', isStack)
export const ciStore = createPersisted<CiSystem>('nsp-ci', 'github', isCi)

export const useStack = () => useStore(stackStore)
export const useCi = () => useStore(ciStore)
