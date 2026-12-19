import type { NetworkPlanData, PlanLabel, PlanStation } from '../../components/metro/plan'

/** The network map of chapter 5.1: four lines that meet at five interchanges. One drawing for screens, one for phones. */

const stop = (id: string, line: PlanStation['line'], cx: number, cy: number, x: number, y: number, anchor: PlanLabel['anchor']): PlanStation => ({
  id,
  line,
  cx,
  cy,
  label: { x, y, anchor },
})

export const wideMap: NetworkPlanData = {
  viewBox: '0 34 930 486',
  lines: [
    { line: 1, points: [[110, 250], [370, 250], [450, 330], [720, 330], [800, 250], [830, 250]], bubble: [200, 250] },
    {
      line: 2,
      points: [[110, 250], [110, 130], [160, 80], [285, 80], [330, 125], [330, 450], [370, 490], [560, 490], [678, 372], [678, 180], [728, 130], [790, 130], [844, 184], [844, 250]],
      bubble: [400, 490],
    },
    {
      line: 3,
      points: [[110, 250], [110, 370], [150, 410], [268, 410], [290, 388], [290, 215], [365, 140], [440, 140], [490, 190], [490, 330]],
      bubble: [290, 358],
    },
    {
      line: 4,
      points: [[358, 250], [358, 410], [398, 450], [430, 450], [518, 362], [518, 190], [558, 150], [600, 150], [650, 200], [650, 425], [680, 455], [776, 455], [816, 415], [816, 250]],
      bubble: [579, 150],
    },
  ],
  stations: [
    stop('secrets', 2, 110, 172, 128, 177, 'start'),
    stop('code', 2, 180, 80, 180, 61, 'middle'),
    stop('components', 2, 262, 80, 262, 61, 'middle'),
    stop('cloud', 2, 480, 490, 480, 515, 'middle'),
    stop('container', 2, 678, 250, 695, 255, 'start'),
    stop('attack-test', 2, 758, 130, 758, 111, 'middle'),
    stop('recipe', 3, 110, 322, 128, 327, 'start'),
    stop('lookalike', 3, 160, 410, 152, 436, 'middle'),
    stop('twin', 3, 256, 410, 266, 436, 'middle'),
    stop('tool', 3, 405, 140, 405, 121, 'middle'),
    stop('list', 4, 358, 384, 375, 391, 'start'),
    stop('badge', 4, 518, 222, 535, 227, 'start'),
    stop('seal', 4, 650, 284, 633, 289, 'end'),
    stop('gate', 4, 730, 455, 730, 481, 'middle'),
  ],
  interchanges: [
    { id: 'idea', x1: 110, x2: 110, cy: 250, label: { x: 84, y: 256, anchor: 'end' }, isTerminus: true },
    { id: 'build', x1: 290, x2: 358, cy: 250, label: { x: 273, y: 229, anchor: 'end' } },
    { id: 'tests', x1: 490, x2: 518, cy: 330, label: { x: 474, y: 358, anchor: 'end' } },
    { id: 'package', x1: 650, x2: 678, cy: 330, label: { x: 630, y: 313, anchor: 'end' } },
    { id: 'prod', x1: 816, x2: 844, cy: 250, label: { x: 870, y: 256, anchor: 'start' }, isTerminus: true },
  ],
  river: 'M 22 306 C 110 284 190 330 300 330 S 420 420 560 400 S 730 262 908 318',
  fontSize: 17,
  nameSize: 20,
  bubbleR: 13,
}

export const tallMap: NetworkPlanData = {
  viewBox: '0 8 460 466',
  lines: [
    { line: 1, points: [[225, 32], [225, 450]], bubble: [225, 300] },
    {
      line: 2,
      points: [[269, 32], [312, 75], [312, 102], [269, 145], [395, 145], [425, 175], [425, 315], [395, 345], [269, 345], [312, 388], [312, 407], [269, 450]],
      bubble: [425, 200],
    },
    { line: 3, points: [[203, 32], [160, 75], [160, 102], [203, 145], [160, 188], [160, 212], [203, 255]], bubble: [160, 200] },
    {
      line: 4,
      points: [[247, 145], [290, 188], [290, 212], [247, 255], [285, 293], [285, 307], [247, 345], [203, 345], [160, 388], [160, 407], [203, 450]],
      bubble: [290, 200],
    },
  ],
  stations: [
    stop('secrets', 2, 298, 61, 316, 62, 'start'),
    stop('code', 2, 312, 88, 328, 93, 'start'),
    stop('components', 2, 298, 116, 316, 122, 'start'),
    stop('cloud', 2, 425, 245, 409, 250, 'end'),
    stop('container', 2, 305, 381, 323, 384, 'start'),
    stop('attack-test', 2, 305, 414, 323, 420, 'start'),
    stop('recipe', 3, 168, 67, 150, 69, 'end'),
    stop('lookalike', 3, 168, 110, 150, 115, 'end'),
    stop('twin', 3, 168, 180, 150, 182, 'end'),
    stop('tool', 3, 168, 220, 150, 226, 'end'),
    stop('list', 4, 282, 180, 300, 182, 'start'),
    stop('badge', 4, 282, 220, 300, 226, 'start'),
    stop('seal', 4, 285, 300, 302, 305, 'start'),
    stop('gate', 4, 160, 397, 143, 402, 'end'),
  ],
  interchanges: [
    { id: 'idea', x1: 203, x2: 269, cy: 32, label: { x: 176, y: 38, anchor: 'end' }, isTerminus: true },
    { id: 'build', x1: 203, x2: 269, cy: 145, label: { x: 179, y: 151, anchor: 'end' } },
    { id: 'tests', x1: 203, x2: 247, cy: 255, label: { x: 181, y: 261, anchor: 'end' } },
    { id: 'package', x1: 203, x2: 269, cy: 345, label: { x: 179, y: 351, anchor: 'end' } },
    { id: 'prod', x1: 203, x2: 269, cy: 450, label: { x: 176, y: 456, anchor: 'end' }, isTerminus: true },
  ],
  river: 'M 20 288 C 80 262 140 326 230 300 S 370 258 440 286',
  fontSize: 15,
  nameSize: 17,
  bubbleR: 9.5,
}
