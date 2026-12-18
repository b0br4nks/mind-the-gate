import { useEffect, useState } from 'react'
import type { TrackMotion } from './useTrackMotion'

/**
 * Index of the last station the train has reached (-1 before the first),
 * updated frame by frame but only re-rendering when it changes.
 * `distances` are the stations' distances along the track.
 */
export function useReached(motion: TrackMotion, distances: number[]): number {
  const [reached, setReached] = useState(-1)
  const key = distances.join(',')
  useEffect(() => {
    const stops = key.split(',').map(Number)
    let last = -2
    motion.setOnFrame((d) => {
      const n = stops.filter((s) => s <= d + 1).length - 1
      if (n !== last) {
        last = n
        setReached(n)
      }
    })
    return () => motion.setOnFrame(null)
  }, [motion, key])
  return reached
}
