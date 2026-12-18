import { useSyncExternalStore } from 'react'

/** A tiny observable value persisted in localStorage. Storage failures are ignored. */
export interface PersistedStore<T> {
  get: () => T
  set: (next: T) => void
  subscribe: (listener: () => void) => () => void
}

export function createPersisted<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): PersistedStore<T> {
  const listeners = new Set<() => void>()

  function read(): T {
    try {
      const raw = localStorage.getItem(key)
      if (raw === null) return fallback
      const parsed: unknown = JSON.parse(raw)
      return isValid(parsed) ? parsed : fallback
    } catch {
      return fallback
    }
  }

  let value = read()

  return {
    get: () => value,
    set(next) {
      value = next
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        // Storage can be blocked; the value still lives for this visit.
      }
      listeners.forEach((listener) => listener())
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

export function useStore<T>(store: PersistedStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.get)
}

/** Same contract, kept in memory only: state shared by a chapter's stage and detail tab. */
export function createShared<T>(initial: T): PersistedStore<T> {
  const listeners = new Set<() => void>()
  let value = initial
  return {
    get: () => value,
    set(next) {
      value = next
      listeners.forEach((listener) => listener())
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
