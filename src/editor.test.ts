import { expect, test } from 'bun:test'
import { blankColors, exportPng, exportSvg, ids, legacyMegaminxKey, loadDraft, paint, restoreColors, solvedColors, storageKey } from './editor'
import { colorOf, neutral, outlineColor } from './palette'
import { cube, megaminx, puzzles, pyraminx } from './puzzles'

test('each puzzle has uniquely labeled stickers on its solved faces', () => {
  expect(puzzles.map(puzzle => [puzzle.id, puzzle.stickers.length])).toEqual([['3x3', 27], ['megaminx', 66], ['pyraminx', 27]])
  for (const puzzle of puzzles) {
    expect(new Set(ids(puzzle)).size).toBe(puzzle.stickers.length)
    expect(ids(puzzle)).toContain(puzzle.home)
    expect(new Set(puzzle.stickers.map(sticker => sticker.face))).toEqual(new Set(Object.keys(puzzle.solved)))
    for (const sticker of puzzle.stickers) {
      expect(sticker.x).toBeGreaterThan(0)
      expect(sticker.x).toBeLessThan(puzzle.width)
      expect(sticker.y).toBeGreaterThan(0)
      expect(sticker.y).toBeLessThan(puzzle.height)
    }
  }
})

test('labels name the piece: centers C, odd corners, even edges; Pyraminx rows count out from the U tip', () => {
  const typeOf = (puzzle: typeof cube, id: string) => puzzle.stickers.find(sticker => sticker.id === id)?.type
  expect(['UC', 'U1', 'U2', 'R8'].map(id => typeOf(cube, id))).toEqual(['Center', 'Corner', 'Edge', 'Edge'])
  expect(['DLC', 'DL1', 'DL10'].map(id => typeOf(megaminx, id))).toEqual(['Center', 'Corner', 'Edge'])
  expect(['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9'].map(id => typeOf(pyraminx, id)))
    .toEqual(['Tip', 'Edge', 'Center', 'Edge', 'Tip', 'Center', 'Edge', 'Center', 'Tip'])
  expect([1, 5, 9].map(n => pyraminx.stickers.filter(sticker => sticker.id.endsWith(String(n))).every(sticker => sticker.type === 'Tip'))).toEqual([true, true, true])
})

test('batch coloring changes only selected stickers and preserves no-op snapshots', () => {
  const blank = blankColors(megaminx)
  const selection = ['FC', 'U1', 'unknown', 'FC']
  const colored = paint(megaminx, blank, selection, '#00D5E8')
  expect(colored).toEqual({ ...blank, FC: '#00D5E8', U1: '#00D5E8' })
  expect(blank).toEqual(blankColors(megaminx))
  expect(selection).toEqual(['FC', 'U1', 'unknown', 'FC'])
  expect(paint(megaminx, colored, ['FC', 'U1'], '#00D5E8')).toBe(colored)
  expect(paint(megaminx, colored, [], '#ffffff')).toBe(colored)
  expect(paint(megaminx, colored, selection, 'invalid')).toBe(colored)
  expect(paint(megaminx, colored, 'FC', 'url(https://example.com)')).toBe(colored)
  expect(paint(pyraminx, blankColors(pyraminx), 'FC', '#ffffff')).toEqual(blankColors(pyraminx))
})

test('solved colors each face from its palette name', () => {
  const solved = solvedColors(cube)
  expect([solved.UC, solved.F5, solved.R1]).toEqual([colorOf('White'), colorOf('Dark green'), colorOf('Red')])
  expect(Object.values(solvedColors(megaminx))).not.toContain(neutral)
  expect([solvedColors(pyraminx).L9, solvedColors(pyraminx).R1]).toEqual([colorOf('Dark blue'), colorOf('Dark green')])
})

test('drafts restore safely, per puzzle, and the Megaminx picks up a megaminx-studio draft until it has its own', () => {
  const blank = blankColors(megaminx)
  const colored = paint(megaminx, blank, 'FC', '#00D5E8')
  expect(restoreColors(megaminx, JSON.stringify(colored))).toEqual(colored)
  expect(restoreColors(megaminx, 'invalid')).toEqual(blank)
  expect(restoreColors(megaminx, '{"FC":"<script>","U1":"#FF8A00","unknown":"#ffffff"}')).toEqual({ ...blank, U1: '#FF8A00' })
  const storage = (entries: Record<string, string>) => ({ getItem: (key: string) => entries[key] ?? null })
  const legacy = JSON.stringify(colored)
  expect(loadDraft(megaminx, storage({ [legacyMegaminxKey]: legacy }))).toEqual(colored)
  expect(loadDraft(megaminx, storage({ [legacyMegaminxKey]: legacy, [storageKey(megaminx)]: JSON.stringify(blank) }))).toEqual(blank)
  expect(loadDraft(cube, storage({ [legacyMegaminxKey]: legacy }))).toEqual(blankColors(cube))
  expect(new Set(puzzles.map(storageKey)).size).toBe(3)
})

test('SVG export draws a backing under or strokes over the stickers, without editor decoration', () => {
  const svg = exportSvg(megaminx, paint(megaminx, blankColors(megaminx), 'FC', '#00D5E8'))
  expect(svg).toContain('id="FC" fill="#00D5E8"')
  expect(svg).toContain('width="1225" height="913"')
  expect(svg.match(/<polygon /g)?.length).toBe(67)
  expect(svg.indexOf('id="outline"')).toBeLessThan(svg.indexOf('id="UC"'))
  expect(svg).not.toMatch(/<text|<rect|aria-|tabindex|class=|metadata|onClick/)
  expect(exportSvg(megaminx, { FC: '<script>' })).not.toContain('<script>')

  const pyramid = exportSvg(pyraminx, blankColors(pyraminx))
  expect(pyramid).toContain(`width="1000" height="${pyraminx.height}"`)
  expect(pyramid.match(/<polygon /g)?.length).toBe(27)
  expect(pyramid.match(/<polyline /g)?.length).toBe(pyraminx.outline.kind === 'strokes' ? pyraminx.outline.lines.length : 0)
  expect(pyramid.indexOf('id="outline"')).toBeGreaterThan(pyramid.lastIndexOf('<polygon'))
  expect(exportSvg(cube, blankColors(cube)).match(/<polygon /g)?.length).toBe(28)
})

test('PNG export draws backing, stickers, then strokes on a transparent canvas of the puzzle size', () => {
  const originals = { document: globalThis.document, Path2D: globalThis.Path2D }
  const drawn: string[] = []
  const context = {
    fillStyle: '', strokeStyle: '', lineWidth: 0,
    fill(path: { data: string }) { drawn.push(`fill ${this.fillStyle} ${path.data}`) },
    stroke(path: { data: string }) { drawn.push(`stroke ${this.strokeStyle} ${this.lineWidth} ${path.data}`) },
  }
  const canvas = {
    width: 0, height: 0,
    getContext(type: string) { expect(type).toBe('2d'); return context },
    toDataURL(type: string) { expect(type).toBe('image/png'); return 'data:image/png;base64,png' },
  }
  Object.assign(globalThis, {
    document: { createElement(tag: string) { expect(tag).toBe('canvas'); return canvas } },
    Path2D: class { constructor(public data: string) {} },
  })
  try {
    const colors = paint(megaminx, blankColors(megaminx), 'FC', '#00D5E8')
    expect(exportPng(megaminx, colors)).toBe('data:image/png;base64,png')
    expect([canvas.width, canvas.height]).toEqual([1225, 913])
    expect(drawn[0]).toBe(`fill ${outlineColor} M${megaminx.outline.kind === 'backing' && megaminx.outline.points}Z`)
    expect(drawn.slice(1)).toEqual(megaminx.stickers.map(({ id, points }) => `fill ${colors[id]} M${points}Z`))

    drawn.length = 0
    exportPng(pyraminx, blankColors(pyraminx))
    expect([canvas.width, canvas.height]).toEqual([1000, pyraminx.height])
    const lines = pyraminx.outline.kind === 'strokes' ? pyraminx.outline : { width: 0, lines: [] }
    expect(drawn).toEqual([
      ...pyraminx.stickers.map(({ points }) => `fill ${neutral} M${points}Z`),
      ...lines.lines.map(points => `stroke ${outlineColor} ${lines.width} M${points}`),
    ])
  } finally {
    Object.assign(globalThis, originals)
  }
})
