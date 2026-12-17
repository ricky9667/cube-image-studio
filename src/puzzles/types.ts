export type PieceType = 'Center' | 'Edge' | 'Corner' | 'Tip'

export interface Sticker {
  id: string
  face: string
  type: PieceType
  points: string
  x: number
  y: number
}

/** A backing is drawn under the stickers and shows through their gaps; strokes are drawn over them. */
export type Outline =
  | { kind: 'backing', points: string }
  | { kind: 'strokes', width: number, lines: string[] }

export interface Geometry {
  width: number
  height: number
  outline: Outline
  stickers: Sticker[]
}

export interface Puzzle extends Geometry {
  id: 'megaminx' | '3x3' | 'pyraminx'
  name: string
  /** @cubing/icons class for the puzzle's event icon. */
  icon: string
  /** The sticker selected when the editor opens or resets. */
  home: string
  labelSize: number
  /** Palette color name for each face of the solved puzzle. */
  solved: Record<string, string>
}
