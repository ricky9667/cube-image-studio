import type { ReactNode, SVGProps } from 'react'
import type { Colors } from './editor'
import { neutral, outlineColor } from './palette'
import type { Puzzle, Sticker } from './puzzles'

type Props = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  puzzle: Puzzle
  colors: Colors
  /** Draws one sticker; plain filled polygons by default. */
  sticker?: (sticker: Sticker, fill: string) => ReactNode
  /** Drawn above the stickers and outline, such as selection rings and labels. */
  children?: ReactNode
}

/** A puzzle drawn in its view, matching the exported image apart from any overlay. */
export function PuzzleImage({ puzzle, colors, sticker = ({ id, points }, fill) => <polygon key={id} points={points} fill={fill}/>, children, ...props }: Props) {
  const { outline } = puzzle
  return (
    <svg viewBox={`0 0 ${puzzle.width} ${puzzle.height}`} {...props}>
      {outline.kind === 'backing' && <polygon points={outline.points} fill={outlineColor}/>}
      {puzzle.stickers.map(item => sticker(item, colors[item.id] ?? neutral))}
      {outline.kind === 'strokes' && <g pointerEvents="none" fill="none" stroke={outlineColor} strokeWidth={outline.width} strokeLinecap="round" strokeLinejoin="round">
        {outline.lines.map(points => <polyline key={points} points={points}/>)}
      </g>}
      {children}
    </svg>
  )
}
