// Extracts the Pyraminx geometry from the "Pyraminx L4E (V-First)" algorithm sheet.
// Usage: bun scripts/extract-pyraminx.ts <sheet.svg> > src/puzzles/pyraminx.json
// The sheet's case diagrams look straight down onto the U tip; the first one (case 01) is traced.
export {}
type Point = [number, number]
type Shape = { tag: 'polygon' | 'polyline', fill: string, points: Point[] }

const source = await Bun.file(process.argv[2] ?? '').text()
const style = source.slice(source.indexOf('<style>') + 7, source.indexOf('</style>'))
const rules = new Map<string, string[]>()
for (const [, selectors, body] of style.matchAll(/([^{}]+)\{([^}]*)\}/g))
  for (const selector of selectors.split(',')) rules.set(selector.trim().slice(1), [...rules.get(selector.trim().slice(1)) ?? [], body])

const shapes: Shape[] = [...source.matchAll(/<(polygon|polyline)([^>]*)\/?>/g)].map(([, tag, attributes]) => {
  const body = (attributes.match(/class="([^"]*)"/)?.[1] ?? '').split(' ').flatMap(name => rules.get(name) ?? []).join(';')
  const numbers = (attributes.match(/points="([^"]*)"/)![1].match(/-?[\d.]+/g) ?? []).map(Number)
  return { tag: tag as Shape['tag'], fill: [...body.matchAll(/fill:([^;]+)/g)].at(-1)?.[1] ?? 'none', points: numbers.flatMap((n, i) => i % 2 ? [] : [[n, numbers[i + 1]] as Point]) }
})

// Group touching shapes into diagrams, then take case 01: the first diagram with exactly 27 stickers.
const box = (points: Point[]) => points.reduce(([x0, y0, x1, y1], [x, y]) => [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)], [Infinity, Infinity, -Infinity, -Infinity])
const touches = (a: number[], b: number[]) => a[0] <= b[2] + 1 && a[2] >= b[0] - 1 && a[1] <= b[3] + 1 && a[3] >= b[1] - 1
const boxes = shapes.map(shape => box(shape.points))
const parent = shapes.map((_, i) => i)
const root = (i: number): number => parent[i] === i ? i : (parent[i] = root(parent[i]))
for (let a = 0; a < shapes.length; a++) for (let b = a + 1; b < shapes.length; b++)
  if (touches(boxes[a], boxes[b])) parent[root(a)] = root(b)
const groups = Object.values(Object.groupBy(shapes.map((_, i) => i), root)).map(members => ({
  box: box(members!.flatMap(i => [[boxes[i][0], boxes[i][1]], [boxes[i][2], boxes[i][3]]] as Point[])),
  shapes: members!.map(i => shapes[i]),
}))
groups.sort((a, b) => Math.round(a.box[1] / 20) - Math.round(b.box[1] / 20) || a.box[0] - b.box[0])
const diagram = groups.find(group => group.shapes.filter(shape => shape.tag === 'polygon').length === 27)
if (!diagram) throw new Error('No 27-sticker case diagram found.')
const polygons = diagram.shapes.filter(shape => shape.tag === 'polygon')
const lines = diagram.shapes.filter(shape => shape.tag === 'polyline')

// The outline's extremes are the three base corners; the U tip is the outline vertex nearest their centroid.
const all = lines.flatMap(line => line.points)
const top = all.reduce((a, b) => b[1] < a[1] ? b : a)
const bottomLeft = all.reduce((a, b) => b[1] - b[0] > a[1] - a[0] ? b : a)
const bottomRight = all.reduce((a, b) => b[1] + b[0] > a[1] + a[0] ? b : a)
const middle: Point = [(top[0] + bottomLeft[0] + bottomRight[0]) / 3, (top[1] + bottomLeft[1] + bottomRight[1]) / 3]
const apex = all.reduce((a, b) => Math.hypot(b[0] - middle[0], b[1] - middle[1]) < Math.hypot(a[0] - middle[0], a[1] - middle[1]) ? b : a)
// Seen from outside with the U tip up, each face's base runs from its left to its right corner.
const faces = { F: [bottomLeft, bottomRight], L: [top, bottomLeft], R: [bottomRight, top] } as const

const centroid = (points: Point[]): Point => {
  let area = 0, x = 0, y = 0
  points.forEach(([x0, y0], i) => {
    const [x1, y1] = points[(i + 1) % points.length]
    const cross = x0 * y1 - x1 * y0
    area += cross; x += (x0 + x1) * cross; y += (y0 + y1) * cross
  })
  return [x / (3 * area), y / (3 * area)]
}
const barycentric = ([px, py]: Point, [ax, ay]: Point, [bx, by]: Point, [cx, cy]: Point) => {
  const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
  const a = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / det
  const b = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / det
  return [a, b, 1 - a - b]
}
// Rows count outward from the U tip: 1, 2–4, 5–9, left to right.
const types = ['Tip', 'Edge', 'Center', 'Edge', 'Tip', 'Center', 'Edge', 'Center', 'Tip']
const stickers = polygons.map(({ points }) => {
  const middle = centroid(points)
  for (const [face, [left, right]] of Object.entries(faces)) {
    const [a, l, r] = barycentric(middle, apex, left, right)
    if (Math.min(a, l, r) < -0.02) continue
    const [k, i, j] = [a, l, r].map(value => Math.min(2, Math.max(0, Math.floor(value * 3))))
    const row = 3 - k
    const number = (row - 1) ** 2 + 2 * j + (i + j + k === 2 ? 1 : 2)
    return { id: `${face}${number}`, face, type: types[number - 1], points, middle }
  }
  throw new Error(`Sticker at ${middle} lies outside every face.`)
})
const ids = stickers.map(sticker => sticker.id)
if (new Set(ids).size !== 27) throw new Error(`Labels collide: ${ids.sort().join(' ')}`)

// Scale to 1000 px wide, leaving room for the outline stroke.
const strokeWidth = 0.99
const [x0, y0, x1, y1] = diagram.box
const scale = (1000 - strokeWidth * 1000 / (x1 - x0)) / (x1 - x0)
const pad = strokeWidth * scale / 2
const map = ([x, y]: Point) => [+((x - x0) * scale + pad).toFixed(1), +((y - y0) * scale + pad).toFixed(1)]
const text = (points: Point[]) => points.map(point => map(point).join(',')).join(' ')
const order = (id: string) => 'FLR'.indexOf(id[0]) * 10 + Number(id.slice(1))
console.log(JSON.stringify({
  width: 1000,
  height: Math.ceil((y1 - y0) * scale + 2 * pad),
  outline: { kind: 'strokes', width: +(strokeWidth * scale).toFixed(1), lines: lines.map(line => text(line.points)) },
  stickers: stickers.sort((a, b) => order(a.id) - order(b.id)).map(({ id, face, type, points, middle }) => {
    const [x, y] = map(middle)
    return { id, face, type, points: text(points), x, y }
  }),
}, null, 1))
