import type { Geometry, Sticker } from './types'

type Vector = [number, number]
const add = (...vectors: Vector[]): Vector => vectors.reduce(([x, y], [dx, dy]) => [x + dx, y + dy], [0, 0])
const times = ([x, y]: Vector, k: number): Vector => [x * k, y * k]
const round = (value: number) => +value.toFixed(1)

// Grid cell (row, column) → label suffix: corners odd and edges even, clockwise from the top-left corner.
const suffixes = [['1', '2', '3'], ['8', 'C', '4'], ['7', '6', '5']]

/** Isometric 3x3 seen from above the front-right corner: U on top, F lower left, R lower right. */
export function cubeGeometry(width = 1000): Geometry {
  const edge = width / (2 * Math.cos(Math.PI / 6))
  const cell = edge / 3
  const right: Vector = [Math.cos(Math.PI / 6) * cell, Math.sin(Math.PI / 6) * cell]
  const left: Vector = [-right[0], right[1]]
  const down: Vector = [0, cell]
  const top: Vector = [width / 2, 0]
  // Each face: its top-left corner as seen head-on, then one cell rightward and one cell downward.
  const faces: [string, Vector, Vector, Vector][] = [
    ['U', top, right, left],
    ['F', add(top, times(left, 3)), right, down],
    ['R', add(top, times(right, 3), times(left, 3)), times(left, -1), down],
  ]
  const inset = 0.86
  const stickers: Sticker[] = faces.flatMap(([face, origin, across, below]) =>
    suffixes.flatMap((row, r) => row.map((suffix, c) => {
      const corner = add(origin, times(across, c), times(below, r))
      const middle = add(corner, times(across, 0.5), times(below, 0.5))
      const points = [corner, add(corner, across), add(corner, across, below), add(corner, below)]
        .map(([x, y]) => `${round(middle[0] + (x - middle[0]) * inset)},${round(middle[1] + (y - middle[1]) * inset)}`).join(' ')
      return {
        id: `${face}${suffix}`, face, points, x: round(middle[0]), y: round(middle[1]),
        type: suffix === 'C' ? 'Center' : Number(suffix) % 2 ? 'Corner' : 'Edge',
      } satisfies Sticker
    })))
  const hexagon = [top, add(top, times(right, 3)), add(top, times(right, 3), times(down, 3)), add(top, times(right, 3), times(left, 3), times(down, 3)), add(top, times(left, 3), times(down, 3)), add(top, times(left, 3))]
  return {
    width,
    height: Math.ceil(edge * 2),
    outline: { kind: 'backing', points: hexagon.map(([x, y]) => `${round(x)},${round(y)}`).join(' ') },
    stickers,
  }
}
