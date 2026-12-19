/** A track made of straight segments that always moves to the right. */
export interface Polyline {
  /** SVG path data. */
  d: string
  /** Distance along the track to the point at this x. */
  distTo: (x: number) => number
}

export function polyline(points: [x: number, y: number][]): Polyline {
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ')
  const distTo = (x: number) => {
    let total = 0
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1]
      const [bx, by] = points[i]
      const length = Math.hypot(bx - ax, by - ay)
      if (x <= bx) return total + (length * Math.max(x - ax, 0)) / (bx - ax)
      total += length
    }
    return total
  }
  return { d, distTo }
}
