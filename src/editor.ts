import { colorOf, neutral, outlineColor } from './palette'
import type { Puzzle } from './puzzles'

export type Colors = Record<string, string>
export const isColor = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
export const ids = (puzzle: Puzzle) => puzzle.stickers.map(sticker => sticker.id)
export const blankColors = (puzzle: Puzzle): Colors => Object.fromEntries(ids(puzzle).map(id => [id, neutral]))
export const solvedColors = (puzzle: Puzzle): Colors =>
  Object.fromEntries(puzzle.stickers.map(({ id, face }) => [id, colorOf(puzzle.solved[face])]))

export const storageKey = (puzzle: Puzzle) => `cube-image-studio:${puzzle.id}`
/** Where megaminx-studio kept its draft. It shares this site's origin, so the draft can be carried over once. */
export const legacyMegaminxKey = 'megaminx-studio-v1'

/** Reads a puzzle's saved draft, falling back to the megaminx-studio draft until the Megaminx has its own. */
export function loadDraft(puzzle: Puzzle, storage: Pick<Storage, 'getItem'>): Colors {
  const saved = storage.getItem(storageKey(puzzle))
  return restoreColors(puzzle, saved ?? (puzzle.id === 'megaminx' ? storage.getItem(legacyMegaminxKey) : null))
}

export function restoreColors(puzzle: Puzzle, raw: string | null): Colors {
  const colors = blankColors(puzzle)
  try {
    const saved: unknown = JSON.parse(raw ?? 'null')
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      for (const id of ids(puzzle)) {
        const color = (saved as Colors)[id]
        if (isColor(color)) colors[id] = color
      }
    }
  } catch { /* An invalid saved draft starts with blank stickers. */ }
  return colors
}

export function paint(puzzle: Puzzle, colors: Colors, selection: string | readonly string[], color: string): Colors {
  if (!isColor(color)) return colors
  const valid = ids(puzzle)
  const changed = (typeof selection === 'string' ? [selection] : selection)
    .filter(id => valid.includes(id) && colors[id] !== color)
  if (!changed.length) return colors
  return { ...colors, ...Object.fromEntries(changed.map(id => [id, color])) }
}

const fillOf = (colors: Colors, id: string) => isColor(colors[id]) ? colors[id] : neutral

export function exportSvg(puzzle: Puzzle, colors: Colors): string {
  const { width, height, outline, stickers } = puzzle
  const shapes = [
    ...outline.kind === 'backing' ? [`  <polygon id="outline" fill="${outlineColor}" points="${outline.points}"/>`] : [],
    ...stickers.map(({ id, points }) => `  <polygon id="${id}" fill="${fillOf(colors, id)}" points="${points}"/>`),
    ...outline.kind === 'strokes'
      ? [`  <g id="outline" fill="none" stroke="${outlineColor}" stroke-width="${outline.width}" stroke-linecap="round" stroke-linejoin="round">`,
        ...outline.lines.map(points => `    <polyline points="${points}"/>`), '  </g>']
      : [],
  ]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n  <title>${puzzle.name}</title>\n${shapes.join('\n')}\n</svg>\n`
}

export function exportPng(puzzle: Puzzle, colors: Colors): string {
  const { width, height, outline, stickers } = puzzle
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('PNG export requires canvas support.')
  if (outline.kind === 'backing') {
    context.fillStyle = outlineColor
    context.fill(new Path2D(`M${outline.points}Z`))
  }
  for (const { id, points } of stickers) {
    context.fillStyle = fillOf(colors, id)
    context.fill(new Path2D(`M${points}Z`))
  }
  if (outline.kind === 'strokes') {
    Object.assign(context, { strokeStyle: outlineColor, lineWidth: outline.width, lineCap: 'round', lineJoin: 'round' })
    for (const points of outline.lines) context.stroke(new Path2D(`M${points}`))
  }
  return canvas.toDataURL('image/png')
}
