import type { Ref } from 'react'

interface Props {
  d: string
  color: string
  bindPath: Ref<SVGPathElement>
  bindFill: Ref<SVGPathElement>
  width?: number
}

/**
 * The track and its filled part. Both share the same path; the motion engine
 * reveals the fill with stroke-dashoffset, in sync with the train.
 */
export function Track({ d, color, bindPath, bindFill, width = 10 }: Props) {
  return (
    <g aria-hidden="true">
      <path ref={bindPath} d={d} fill="none" stroke="var(--track)" strokeWidth={width} strokeLinecap="round" />
      <path
        ref={bindFill}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        style={{ opacity: 0 }}
      />
    </g>
  )
}
