import { cubeGeometry } from './cube'
import megaminxData from './megaminx.json'
import pyraminxData from './pyraminx.json'
import type { Puzzle, Sticker } from './types'

export type { PieceType, Puzzle, Sticker } from './types'

const [megaminxBacking, ...megaminxStickers] = megaminxData

export const megaminx: Puzzle = {
  id: 'megaminx',
  name: 'Megaminx',
  icon: 'event-minx',
  width: 1225,
  height: 913,
  outline: { kind: 'backing', points: megaminxBacking.points },
  stickers: megaminxStickers.map(({ id, points, x, y }) => {
    const suffix = id.match(/C$|\d+$/)![0]
    return {
      // The traced label positions are text baselines; shift them to the label's middle.
      id, points, x: Number(x), y: Number(y) - 6, face: id.slice(0, -suffix.length),
      type: suffix === 'C' ? 'Center' : Number(suffix) % 2 ? 'Corner' : 'Edge',
    } satisfies Sticker
  }),
  home: 'FC',
  labelSize: 17,
  solved: { U: 'White', F: 'Dark green', R: 'Red', L: 'Purple', DR: 'Beige', DL: 'Light blue' },
}

export const cube: Puzzle = {
  id: '3x3',
  name: '3x3',
  icon: 'event-333',
  ...cubeGeometry(),
  home: 'FC',
  labelSize: 30,
  solved: { U: 'White', F: 'Dark green', R: 'Red' },
}

export const pyraminx: Puzzle = {
  id: 'pyraminx',
  name: 'Pyraminx',
  icon: 'event-pyram',
  ...(pyraminxData as Pick<Puzzle, 'width' | 'height' | 'outline' | 'stickers'>),
  home: 'F1',
  labelSize: 28,
  solved: { F: 'Red', L: 'Dark blue', R: 'Dark green' },
}

export const puzzles = [cube, megaminx, pyraminx] as const
export const findPuzzle = (id: string | undefined) => puzzles.find(puzzle => puzzle.id === id)
