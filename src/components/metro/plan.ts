/** Data model of a network map: the home page and chapter 5.1 draw theirs with `NetworkPlan`. */

export type LineNumber = 1 | 2 | 3 | 4 | 5
export type Pt = [x: number, y: number]
type Anchor = 'start' | 'middle' | 'end'

export interface PlanLabel {
  x: number
  /** Baseline of the first line, of the last one when it grows up, of the middle when centered. */
  y: number
  anchor: Anchor
  grow?: 'down' | 'up' | 'mid'
  /** Longest line, in characters. One line when left out. */
  wrap?: number
}

export interface PlanStation {
  id: string
  line: LineNumber
  cx: number
  cy: number
  label: PlanLabel
  /** Drawn smaller, inside a capsule. */
  isInCapsule?: boolean
}

/** An interchange that is a place of its own: the white capsule carries the link and the name. */
export interface PlanInterchange {
  id: string
  x1: number
  x2: number
  cy: number
  label: PlanLabel
  /** First and last stop: the name sits in a plate. */
  isTerminus?: boolean
}

/** An interchange between stations of several lines. A corridor is thin, other lines pass over it. */
export interface PlanCapsule {
  from: Pt
  to: Pt
  isCorridor?: boolean
}

export interface PlanLine {
  line: LineNumber
  points: Pt[]
  bubble: Pt
}

export interface NetworkPlanData {
  viewBox: string
  lines: PlanLine[]
  stations: PlanStation[]
  interchanges?: PlanInterchange[]
  capsules?: PlanCapsule[]
  /** The big PROD block. */
  hub?: { x: number; y: number; w: number; h: number }
  river: string
  fontSize: number
  nameSize: number
  bubbleR: number
}

/** Path with rounded corners, like the bends of a metro line, and its approximate length. */
export function roundedPath(points: Pt[], radius = 18): { d: string; length: number } {
  const toward = ([ax, ay]: Pt, [bx, by]: Pt, dist: number): Pt => {
    const k = dist / Math.hypot(bx - ax, by - ay)
    return [ax + (bx - ax) * k, ay + (by - ay) * k]
  }
  const gap = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1])
  let d = `M ${points[0].join(' ')}`
  let length = 0
  for (let i = 1; i < points.length; i++) {
    length += gap(points[i - 1], points[i])
    const next = points[i + 1]
    if (!next) {
      d += ` L ${points[i].join(' ')}`
      break
    }
    const r = Math.min(radius, gap(points[i - 1], points[i]) / 2, gap(points[i], next) / 2)
    d += ` L ${toward(points[i], points[i - 1], r).join(' ')} Q ${points[i].join(' ')} ${toward(points[i], next, r).join(' ')}`
  }
  return { d, length }
}

/** Split a label into short lines so it fits next to a station. A name in brackets stays in one piece when it can. */
export function wrapLabel(text: string, max = Infinity): string[] {
  const lines: string[] = []
  let current = ''
  const bracket = text.indexOf(' (')
  const isSplit = text.length > max && bracket > 0
  if (isSplit) return [...wrapLabel(text.slice(0, bracket), max), ...wrapLabel(text.slice(bracket + 1), max)]
  for (const word of text.split(' ')) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length > max && current) {
      lines.push(current)
      current = word
    } else {
      current = candidate
    }
  }
  if (current) lines.push(current)
  return lines
}
