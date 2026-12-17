import { solvedColors } from './editor'
import { PuzzleImage } from './puzzle-image'
import { puzzles } from './puzzles'
import { Footer, Header, puzzleHref } from './shell'

export function PickerPage() {
  return (
    <div className="app-shell min-h-screen bg-background text-foreground">
      <Header/>
      <main className="mx-auto flex w-full max-w-5xl flex-col justify-center px-5 py-10 sm:px-8">
        <h1 className="text-2xl font-semibold tracking-tight">Choose a puzzle</h1>
        <p className="mt-2 text-sm text-muted-foreground">Color each sticker, then export a transparent PNG or SVG. Everything stays in your browser.</p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-3">
          {puzzles.map(puzzle => <li key={puzzle.id}>
            <a href={puzzleHref(puzzle)} className="puzzle-card block h-full rounded-2xl">
              <article className="flex h-full flex-col gap-4 rounded-2xl border bg-surface p-5 shadow-sm">
                <PuzzleImage puzzle={puzzle} colors={solvedColors(puzzle)} aria-hidden="true" className="thumb aspect-square w-full rounded-xl border p-4"/>
                <h2 className="flex items-center gap-2 text-lg font-semibold"><span className={`cubing-icon ${puzzle.icon} text-2xl`} aria-hidden="true"/>{puzzle.name}</h2>
                <p className="-mt-3 text-sm text-muted-foreground">{puzzle.stickers.length} stickers · {puzzle.width} × {puzzle.height}</p>
              </article>
            </a>
          </li>)}
        </ul>
      </main>
      <Footer/>
    </div>
  )
}
