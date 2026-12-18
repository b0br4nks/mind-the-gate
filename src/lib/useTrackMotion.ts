import { useEffect, useState } from 'react'
import { prefersReducedMotion } from './media'

/**
 * Drives a train along an SVG path with requestAnimationFrame.
 *
 * One progress value (a distance along the path) moves both the train and the
 * filled part of the track, so they can never drift apart. Frames write to the
 * DOM directly through bound elements: no React render per frame.
 *
 * A train often stops a little before the end of its line (a terminus pill, a
 * server icon). When a move reaches the terminus, pass `complete: true`: the fill
 * then pulls ahead of the train and covers the whole line exactly when the train
 * stops, so a finished run always reads as a full line. A partial fill is kept
 * for runs that really stop short (a blocked gate, a run in progress).
 */
export interface MoveOptions {
  duration?: number
  /** The move ends the run: the fill reaches the end of the path on arrival. */
  complete?: boolean
}

export interface TrackMotion {
  bindPath: (el: SVGPathElement | null) => void
  bindFill: (el: SVGPathElement | null) => void
  bindTrain: (el: SVGGElement | null) => void
  /** Register a callback run on every frame with the current distance. */
  setOnFrame: (callback: ((distance: number) => void) | null) => void
  position: () => number
  /** Jump without animation. Cancels any running move. */
  set: (distance: number, options?: { complete?: boolean }) => void
  /** Glide to a distance. Resolves true when it arrives, false if cancelled. */
  goTo: (distance: number, options?: MoveOptions) => Promise<boolean>
  /** Pause-aware delay, handy between two moves of a sequence. */
  wait: (ms: number) => Promise<boolean>
  pause: () => void
  resume: () => void
  cancel: () => void
}

interface Segment {
  from: number
  to: number
  /** Fill drawn past the train, at the start and at the end of the move. */
  leadFrom: number
  leadTo: number
  start: number
  duration: number
  resolve: (arrived: boolean) => void
}

const SPEED = 300 // path units per second
const MIN_MS = 700
const MAX_MS = 2400

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

function createTrackMotion(): TrackMotion {
  let path: SVGPathElement | null = null
  let fill: SVGPathElement | null = null
  let train: SVGGElement | null = null
  let pos = 0
  // How far the fill runs past the train. Non-zero only around a completed run.
  let lead = 0
  let segment: Segment | null = null
  let isWait = false
  let frame = 0
  let pausedAt: number | null = null
  let onFrame: ((distance: number) => void) | null = null

  const motion: TrackMotion = {
    setOnFrame(callback) {
      onFrame = callback
      if (callback && path) draw()
    },
    bindPath(el) {
      path = el
      draw()
    },
    bindFill(el) {
      fill = el
      draw()
    },
    bindTrain(el) {
      train = el
      draw()
    },
    position: () => pos,
    set(distance, options) {
      motion.cancel()
      pos = distance
      lead = options?.complete ? leadToEnd(distance) : 0
      draw()
    },
    goTo(distance, options) {
      motion.cancel()
      const leadTo = options?.complete ? leadToEnd(distance) : 0
      if (prefersReducedMotion()) {
        pos = distance
        lead = leadTo
        draw()
        return Promise.resolve(true)
      }
      const span = Math.abs(distance - pos)
      const duration =
        options?.duration ?? Math.min(Math.max((span / SPEED) * 1000, MIN_MS), MAX_MS)
      isWait = false
      return start(distance, span < 0.5 && Math.abs(leadTo - lead) < 0.5 ? 0 : duration, leadTo)
    },
    wait(ms) {
      motion.cancel()
      isWait = true
      return start(pos, ms, lead)
    },
    pause() {
      if (pausedAt !== null) return
      pausedAt = performance.now()
      cancelAnimationFrame(frame)
    },
    resume() {
      if (pausedAt === null) return
      if (segment) segment.start += performance.now() - pausedAt
      pausedAt = null
      if (segment) frame = requestAnimationFrame(tick)
    },
    cancel() {
      cancelAnimationFrame(frame)
      const pending = segment
      segment = null
      pending?.resolve(false)
    },
  }

  /** The lead that makes the fill end exactly at the end of the path when the train is at `distance`. */
  function leadToEnd(distance: number) {
    return path ? Math.max(path.getTotalLength() - distance, 0) : 0
  }

  function start(to: number, duration: number, leadTo: number): Promise<boolean> {
    return new Promise((resolve) => {
      const now = performance.now()
      segment = { from: pos, to, leadFrom: lead, leadTo, start: pausedAt ?? now, duration, resolve }
      if (pausedAt === null) frame = requestAnimationFrame(tick)
    })
  }

  function tick(now: number) {
    const s = segment
    if (!s) return
    const t = s.duration <= 0 ? 1 : Math.min(Math.max((now - s.start) / s.duration, 0), 1)
    if (!isWait) {
      const e = easeInOut(t)
      pos = s.from + (s.to - s.from) * e
      lead = s.leadFrom + (s.leadTo - s.leadFrom) * e
      draw()
    }
    if (t >= 1) {
      segment = null
      s.resolve(true)
      return
    }
    frame = requestAnimationFrame(tick)
  }

  function draw() {
    if (!path) return
    const length = path.getTotalLength()
    const d = Math.min(Math.max(pos, 0), length)
    const point = path.getPointAtLength(d)
    train?.setAttribute('transform', `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`)
    if (fill) {
      const filled = Math.min(d + lead, length)
      fill.style.strokeDasharray = `${length} ${length}`
      fill.style.strokeDashoffset = `${length - filled}`
      fill.style.opacity = filled < 1 ? '0' : '1'
    }
    onFrame?.(d)
  }

  return motion
}

export function useTrackMotion(): TrackMotion {
  const [motion] = useState(createTrackMotion)
  useEffect(() => () => motion.cancel(), [motion])
  return motion
}
