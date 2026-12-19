import { useEffect, useEffectEvent } from 'react'
import type { TrackMotion } from './useTrackMotion'

/**
 * Plays a scene once when it mounts and follows the pause button. Stages remount their
 * scene with a `key` (step, replay, layout), so every scene starts from a clean state.
 */
export function useSceneStart(motion: TrackMotion, paused: boolean, start: () => void) {
  const onStart = useEffectEvent(start)
  useEffect(() => {
    onStart()
  }, [])
  useEffect(() => {
    if (paused) motion.pause()
    else motion.resume()
  }, [paused, motion])
}
