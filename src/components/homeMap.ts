import type { LineNumber, NetworkPlanData, PlanLabel, PlanStation } from './metro/plan'

/**
 * The home map: every chapter is a station, related chapters share an interchange, and the lines
 * end at PROD. Coordinates are placed by hand, one drawing for screens and one for phones.
 */

const stop = (id: string, cx: number, cy: number, label: PlanLabel, isInCapsule = false): PlanStation => ({
  id,
  line: Number(id[0]) as LineNumber,
  cx,
  cy,
  label,
  isInCapsule,
})

const above = (x: number, y: number, wrap: number): PlanLabel => ({ x, y, anchor: 'middle', grow: 'up', wrap })
const below = (x: number, y: number, wrap: number): PlanLabel => ({ x, y, anchor: 'middle', wrap })
const right = (x: number, y: number, wrap: number, grow: PlanLabel['grow'] = 'mid'): PlanLabel => ({ x, y, anchor: 'start', grow, wrap })
const left = (x: number, y: number, wrap: number, grow: PlanLabel['grow'] = 'mid'): PlanLabel => ({ x, y, anchor: 'end', grow, wrap })

export const wideHomeMap: NetworkPlanData = {
  viewBox: '44 32 1282 556',
  lines: [
    { line: 1, points: [[80, 470], [80, 350], [130, 300], [1080, 300]], bubble: [80, 400] },
    {
      line: 2,
      points: [[229, 300], [229, 150], [279, 100], [440, 100], [500, 160], [500, 450], [550, 500], [780, 500], [850, 430], [850, 150], [900, 100], [1085, 100], [1135, 150], [1135, 245]],
      bubble: [229, 196],
    },
    { line: 3, points: [[625, 528], [400, 528], [350, 478], [350, 420], [390, 380], [586, 380], [626, 340], [626, 300]], bubble: [532, 528] },
    {
      line: 4,
      points: [[682, 300], [682, 220], [732, 170], [820, 170], [930, 280], [930, 410], [980, 460], [1085, 460], [1135, 410], [1135, 355]],
      bubble: [930, 384],
    },
    { line: 5, points: [[1190, 300], [1272, 300]], bubble: [1232, 300] },
  ],
  stations: [
    stop('1-1', 80, 470, right(100, 475, 14)),
    stop('1-2', 201, 300, below(196, 334, 14), true),
    stop('1-3', 365, 300, below(365, 334, 20)),
    stop('1-4', 654, 300, left(664, 274, 16, 'up'), true),
    stop('1-5', 778, 300, below(778, 334, 16)),
    stop('1-6', 902, 300, right(948, 274, 14, 'up'), true),
    stop('2-1', 229, 300, right(248, 274, 15, 'up'), true),
    stop('2-2', 302, 100, above(302, 76, 20)),
    stop('2-3', 424, 100, above(424, 76, 20)),
    stop('2-4', 500, 220, left(480, 225, 17)),
    stop('2-5', 625, 500, above(625, 474, 22), true),
    stop('2-6', 738, 500, below(738, 530, 20)),
    stop('2-7', 944, 100, above(944, 76, 16)),
    stop('2-8', 1062, 100, above(1062, 76, 14)),
    stop('3-1', 625, 528, below(625, 562, 16), true),
    stop('3-2', 440, 528, below(440, 558, 22)),
    stop('3-3', 350, 449, left(330, 454, 16)),
    stop('3-4', 626, 300, right(646, 336, 12, 'down'), true),
    stop('4-1', 682, 300, right(702, 274, 14, 'up'), true),
    stop('4-2', 774, 170, above(774, 146, 12)),
    stop('4-3', 930, 300, right(950, 336, 16, 'down'), true),
    stop('4-4', 1032, 460, below(1032, 490, 20)),
    stop('5-1', 1272, 300, below(1268, 330, 14)),
  ],
  capsules: [
    { from: [201, 300], to: [229, 300] },
    { from: [626, 300], to: [682, 300] },
    { from: [625, 500], to: [625, 528] },
    { from: [902, 300], to: [930, 300] },
  ],
  hub: { x: 1070, y: 235, w: 130, h: 130 },
  river: 'M 66 222 C 150 190 250 420 400 440 S 640 400 780 420 S 1000 560 1290 440',
  fontSize: 15.5,
  nameSize: 20,
  bubbleR: 13,
}

/** Phone map: two lanes of stations with their names outside, the lines change lane in the middle. */
export const tallHomeMap: NetworkPlanData = {
  viewBox: '0 12 390 1086',
  lines: [
    { line: 1, points: [[140, 40], [140, 240], [178, 278], [178, 496], [250, 568], [250, 960]], bubble: [140, 77] },
    { line: 2, points: [[250, 115], [250, 512], [196, 566], [196, 960]], bubble: [250, 148] },
    { line: 3, points: [[140, 335], [140, 600]], bubble: [140, 369] },
    { line: 4, points: [[140, 600], [140, 960]], bubble: [140, 633] },
    { line: 5, points: [[196, 990], [196, 1064]], bubble: [196, 1030] },
  ],
  stations: [
    stop('1-1', 140, 40, left(118, 45, 14)),
    stop('1-2', 140, 115, left(118, 120, 14), true),
    stop('1-3', 140, 190, left(118, 195, 14)),
    stop('1-4', 250, 600, right(272, 605, 14), true),
    stop('1-5', 250, 700, right(272, 705, 14)),
    stop('1-6', 250, 815, right(272, 820, 14), true),
    stop('2-1', 250, 115, right(272, 120, 14), true),
    stop('2-2', 250, 184, right(272, 189, 14)),
    stop('2-3', 250, 234, right(272, 239, 14)),
    stop('2-4', 250, 284, right(272, 289, 15)),
    stop('2-5', 250, 335, right(272, 340, 14), true),
    stop('2-6', 250, 388, right(272, 393, 14)),
    stop('2-7', 250, 436, right(272, 441, 14)),
    stop('2-8', 250, 488, right(272, 493, 14)),
    stop('3-1', 140, 335, left(118, 340, 14), true),
    stop('3-2', 140, 412, left(118, 417, 13)),
    stop('3-3', 140, 490, left(118, 495, 13)),
    stop('3-4', 140, 600, left(118, 595, 13), true),
    stop('4-1', 140, 672, left(118, 677, 13)),
    stop('4-2', 140, 744, left(118, 749, 13)),
    stop('4-3', 140, 815, left(118, 820, 14), true),
    stop('4-4', 140, 884, left(118, 889, 14)),
    stop('5-1', 196, 1064, right(220, 1069, 16)),
  ],
  capsules: [
    { from: [140, 115], to: [250, 115], isCorridor: true },
    { from: [140, 335], to: [250, 335], isCorridor: true },
    { from: [140, 600], to: [250, 600], isCorridor: true },
    { from: [140, 815], to: [250, 815], isCorridor: true },
  ],
  hub: { x: 106, y: 928, w: 180, h: 82 },
  river: 'M 14 270 C 90 240 160 300 240 560 S 320 780 376 750',
  fontSize: 15,
  nameSize: 20,
  bubbleR: 10,
}
