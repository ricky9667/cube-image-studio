import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Download, RotateCcw, Sparkles, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { blankColors, exportPng, exportSvg, ids, loadDraft, paint, solvedColors, storageKey, type Colors } from './editor'
import { lightColors, neutral, palette } from './palette'
import { PuzzleImage } from './puzzle-image'
import type { Puzzle } from './puzzles'
import { Footer, Header } from './shell'

export function EditorPage({ puzzle }: { puzzle: Puzzle }) {
  const labels = ids(puzzle)
  const [history, setHistory] = useState<Colors[]>(() => {
    try { return [loadDraft(puzzle, localStorage)] }
    catch { return [blankColors(puzzle)] }
  })
  const colors = history[history.length - 1]
  const [selectedIds, setSelectedIds] = useState([puzzle.home])
  const [multiSelect, setMultiSelect] = useState(false)
  const selected = selectedIds.at(-1) ?? puzzle.home
  const selectedSticker = puzzle.stickers.find(sticker => sticker.id === selected)!
  const selectedColor = selectedIds.length && selectedIds.every(id => colors[id].toLowerCase() === colors[selected].toLowerCase())
    ? colors[selected].toLowerCase() : undefined
  const [query, setQuery] = useState(puzzle.home)
  const [showLabels, setShowLabels] = useState(false)
  const [storageFailed, setStorageFailed] = useState(false)
  const [custom, setCustom] = useState('#2563eb')
  const labelInput = useRef<HTMLInputElement>(null)
  const coloredCount = labels.filter(id => colors[id] !== neutral).length
  const solved = solvedColors(puzzle)
  const isSolved = labels.every(id => colors[id] === solved[id])

  useEffect(() => {
    try { localStorage.setItem(storageKey(puzzle), JSON.stringify(colors)); setStorageFailed(false) }
    catch { setStorageFailed(true) }
  }, [puzzle, colors])

  function select(id: string, focus = false) {
    setSelectedIds(previous => multiSelect
      ? previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id]
      : [id])
    setQuery(id)
    if (focus && !multiSelect) labelInput.current?.focus({ preventScroll: true })
  }

  function toggleMultiSelect() {
    if (multiSelect) {
      setSelectedIds([selected])
      setQuery(selected)
    }
    setMultiSelect(!multiSelect)
  }

  function commit(next: Colors) {
    if (labels.every(id => next[id] === colors[id])) return
    // ponytail: retain 100 undo steps; add deeper history if longer sessions need it.
    setHistory(previous => [...previous.slice(-100), next])
  }

  function apply(color: string) {
    commit(paint(puzzle, colors, selectedIds, color))
  }

  function download(format: 'svg' | 'png') {
    const url = format === 'png' ? exportPng(puzzle, colors) : URL.createObjectURL(new Blob([exportSvg(puzzle, colors)], { type: 'image/svg+xml' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${puzzle.id}.${format}`
    link.click()
    if (format === 'svg') setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="app-shell min-h-screen bg-background text-foreground">
      <Header current={puzzle}>
        <Button popoverTarget="export-menu" aria-label="Export" title="Export" className="export-trigger gap-2 rounded-lg shadow-sm"><Download size={16} aria-hidden="true"/><span className="hidden sm:inline">Export</span><ChevronDown size={14} aria-hidden="true" className="hidden sm:inline"/></Button>
        <div id="export-menu" popover="auto" role="group" aria-label="Export format" className="export-menu min-w-40 rounded-lg border bg-surface p-1 text-foreground shadow-lg">
          <Button variant="ghost" autoFocus popoverTarget="export-menu" popoverTargetAction="hide" onClick={() => download('png')} className="w-full justify-start gap-2"><Download size={16} aria-hidden="true"/>Export PNG</Button>
          <Button variant="ghost" popoverTarget="export-menu" popoverTargetAction="hide" onClick={() => download('svg')} className="w-full justify-start gap-2"><Download size={16} aria-hidden="true"/>Export SVG</Button>
        </div>
      </Header>

      <main className="workspace grid min-h-[calc(100svh-8rem)] lg:grid-cols-[320px_1fr]">
        <aside className="order-2 flex flex-col border-t bg-surface lg:order-1 lg:border-t-0 lg:border-r" aria-label="Sticker controls">
          <div className="w-full max-w-xl self-center space-y-7 p-6 lg:max-w-none">
            <section>
              <label className="mb-4 flex cursor-pointer items-center justify-between text-sm" htmlFor="multi-select">Multi-select
                <input id="multi-select" type="checkbox" checked={multiSelect} onChange={toggleMultiSelect} className="size-4 accent-blue-600"/>
              </label>
              {multiSelect ? <>
                <p role="status" className="section-title">{selectedIds.length} stickers selected</p>
                <p className="mt-2 text-xs text-muted-foreground">{!selectedIds.length ? 'Tap stickers to select them.' : selectedColor ? 'All selected stickers share a color.' : 'Mixed colors'}</p>
                <Button variant="outline" className="mt-3 w-full rounded-lg" disabled={!selectedIds.length} onClick={() => setSelectedIds([])}>Clear selection</Button>
              </> : <>
              <p className="section-title">Selected sticker</p>
              <div className="mt-3 flex items-center gap-3 rounded-xl border bg-background p-3">
                <span className="size-11 shrink-0 rounded-lg border shadow-sm" style={{ backgroundColor: colors[selected] }} aria-hidden="true"/>
                <div><p className="font-mono text-xl font-semibold">{selected}</p><p className="text-xs text-muted-foreground">{selectedSticker.type} sticker</p></div>
              </div>
              <label className="mt-4 mb-2 block text-xs font-medium text-muted-foreground" htmlFor="sticker-label">Find a label</label>
              <div className="relative">
                <input ref={labelInput} id="sticker-label" list="sticker-labels" autoComplete="off" spellCheck={false} value={query}
                  onFocus={event => event.currentTarget.select()}
                  onChange={event => { const value = event.target.value.toUpperCase(); setQuery(value); if (labels.includes(value)) setSelectedIds([value]) }}
                  onBlur={() => setQuery(selected)}
                  onKeyDown={event => { if (event.key === 'Enter' || event.key === 'Escape') { setQuery(selected); event.currentTarget.blur() } }}
                  className="h-10 w-full rounded-lg border bg-surface px-3 pr-8 font-mono text-sm"/>
                <ChevronDown className="pointer-events-none absolute top-3 right-3 size-4 text-muted-foreground"/>
                <datalist id="sticker-labels">{labels.map(id => <option key={id} value={id}/>)}</datalist>
              </div>
              </>}
            </section>

            <section className="border-t pt-6">
              <p className="section-title">Sticker color</p>
              <p className="mt-1 text-xs text-muted-foreground">{!selectedIds.length ? 'Select stickers to apply a color.' : `Choose a color to apply to ${multiSelect ? `${selectedIds.length} selected stickers` : selected}.`}</p>
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-4">
                {palette.map(([name, color]) => (
                  <button key={name} type="button" title={name} aria-label={`Apply ${name}`} disabled={!selectedIds.length} aria-pressed={selectedColor === color.toLowerCase()}
                    onClick={() => apply(color)} className="swatch flex aspect-square items-center justify-center rounded-xl border shadow-sm disabled:opacity-50" style={{ backgroundColor: color }}>
                    {selectedColor === color.toLowerCase() && <Check size={23} className={lightColors.includes(name) ? 'text-slate-900' : 'text-white'}/>}
                  </button>
                ))}
              </div>
              <Button variant="outline" disabled={!selectedIds.length} className="mt-4 w-full justify-start gap-3 rounded-lg" onClick={() => apply(neutral)} aria-pressed={selectedColor === neutral}>
                <span className="size-5 rounded border" style={{ backgroundColor: neutral }}/><span>Unassigned gray</span>{selectedColor === neutral && <Check className="ml-auto size-4"/>}
              </Button>
              <div className="mt-4 flex items-center gap-3 rounded-lg border px-3 py-2">
                <input id="custom-color" type="color" disabled={!selectedIds.length} aria-label="Apply a custom color" value={custom} onChange={event => { setCustom(event.target.value); apply(event.target.value) }} className="size-8 cursor-pointer border-0 bg-transparent disabled:opacity-50"/>
                <label htmlFor="custom-color" className="flex-1 text-sm">Custom color</label>
                <button type="button" disabled={!selectedIds.length} title="Apply current custom color" onClick={() => apply(custom)} className="rounded px-1 py-2 font-mono text-xs text-muted-foreground disabled:opacity-50">{custom.toUpperCase()}</button>
              </div>
            </section>

            <section className="border-t pt-5">
              <label className="flex cursor-pointer items-center justify-between text-sm" htmlFor="show-labels">Show preview labels
                <input id="show-labels" type="checkbox" checked={showLabels} onChange={event => setShowLabels(event.target.checked)} className="size-4 accent-blue-600"/>
              </label>
              <p className="mt-2 text-xs text-muted-foreground">Labels are hidden in exported images.</p>
            </section>
          </div>
          <div className="mt-auto w-full border-t p-6">
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" className="gap-2 rounded-lg" disabled={history.length < 2} onClick={() => setHistory(previous => previous.slice(0, -1))}><Undo2 size={15} aria-hidden="true"/>Undo</Button>
              <Button variant="outline" className="gap-2 rounded-lg" disabled={isSolved} title={`Color every sticker in the solved ${puzzle.name} scheme`} onClick={() => commit(solved)}><Sparkles size={15} aria-hidden="true"/>Solved</Button>
              <Button variant="ghost" className="gap-2 rounded-lg text-muted-foreground" disabled={!coloredCount && (!multiSelect || !selectedIds.length)} onClick={() => { commit(blankColors(puzzle)); setSelectedIds(multiSelect ? [] : [puzzle.home]); setQuery(puzzle.home) }}><RotateCcw size={15} aria-hidden="true"/>Reset</Button>
            </div>
            <p role="status" className={`mt-4 text-center text-xs ${storageFailed ? 'text-amber-700' : 'text-muted-foreground'}`}>{storageFailed ? 'Browser saving is unavailable. Export to keep your work.' : 'Saved automatically in this browser'}</p>
          </div>
        </aside>

        <section className="preview-panel order-1 flex min-w-0 flex-col p-5 sm:p-8 lg:order-2" aria-label={`${puzzle.name} preview`}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2"><span className="size-2 rounded-full bg-primary"/><h1 className="text-sm font-medium">{puzzle.name} preview</h1></div>
            <span className="rounded-full border bg-surface px-3 py-1 text-xs text-muted-foreground">{coloredCount} / {labels.length} colored</span>
          </div>
          <div className="canvas relative flex flex-1 items-center justify-center overflow-hidden rounded-2xl border bg-surface">
            <PuzzleImage puzzle={puzzle} colors={colors} className="puzzle w-full max-w-[1050px]" role="group"
              aria-label={multiSelect ? `${puzzle.name}. Toggle stickers to select them, then choose a color.` : `${puzzle.name}. Select a sticker to change its color.`}
              sticker={(sticker, fill) => (
                <polygon key={sticker.id} id={sticker.id} points={sticker.points} fill={fill} role="button" tabIndex={0}
                  aria-label={`${multiSelect && selectedIds.includes(sticker.id) ? 'Deselect' : 'Select'} sticker ${sticker.id}`} aria-pressed={selectedIds.includes(sticker.id)} className="sticker"
                  onClick={() => select(sticker.id, true)}
                  onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(sticker.id, true) } }}>
                  <title>{sticker.id}</title>
                </polygon>
              )}>
              <g pointerEvents="none" fill="none" strokeLinejoin="round">
                {puzzle.stickers.filter(sticker => selectedIds.includes(sticker.id)).map(sticker => <g key={sticker.id}>
                  <polygon points={sticker.points} stroke="white" strokeWidth="7"/>
                  <polygon points={sticker.points} stroke="#2563eb" strokeWidth="3"/>
                </g>)}
              </g>
              {showLabels && <g pointerEvents="none" fontFamily="Arial" fontSize={puzzle.labelSize} fontWeight="bold" textAnchor="middle" dominantBaseline="central" fill="white" stroke="#1D110E" strokeWidth={puzzle.labelSize / 5.5} paintOrder="stroke" aria-hidden="true">
                {puzzle.stickers.map(sticker => <text key={sticker.id} x={sticker.x} y={sticker.y}>{sticker.id}</text>)}
              </g>}
            </PuzzleImage>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <p>{multiSelect ? 'Tap stickers to add or remove them, then choose a color.' : 'Click a sticker, then choose a color.'}</p><p>{puzzle.width} × {puzzle.height} · Transparent background</p>
          </div>
        </section>
      </main>
      <Footer/>
    </div>
  )
}
