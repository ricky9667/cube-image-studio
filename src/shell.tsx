import { useEffect, useState, type ReactNode } from 'react'
import { Check, ChevronDown, Github, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { puzzles, type Puzzle } from './puzzles'
import { initialTheme, themeKey } from './theme'

const base = import.meta.env.BASE_URL
export const puzzleHref = (puzzle: Puzzle) => `${base}${puzzle.id}/`

function useTheme() {
  const [theme, setTheme] = useState(() => initialTheme({ getItem: key => localStorage.getItem(key) }, window.matchMedia('(prefers-color-scheme: dark)').matches))
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#111827' : '#f7f8fa')
  }, [theme])
  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try { localStorage.setItem(themeKey, next) }
    catch { /* The toggle still works when browser storage is unavailable. */ }
  }
  return [theme, toggle] as const
}

/** Site header: brand linking home, the puzzle switcher, theme and GitHub buttons, then any page actions. */
export function Header({ current, children }: { current?: Puzzle, children?: ReactNode }) {
  const [theme, toggleTheme] = useTheme()
  const themeLabel = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`
  return (
    <header className="flex min-h-20 flex-wrap items-center justify-between gap-x-3 gap-y-3 sm:gap-x-6 border-b bg-surface px-4 py-4 sm:px-8">
      <a href={base} className="flex items-center gap-3 rounded-lg">
        <img src={`${base}favicon.svg`} alt="" className="size-10"/>
        <span><span className="block text-base font-semibold tracking-tight sm:text-lg">Cube Image Studio</span><span className="block text-xs text-muted-foreground">SVG / PNG editor</span></span>
      </a>
      <nav aria-label="Puzzles" className="order-last w-full sm:order-none sm:w-auto sm:flex-1">
        <Button variant="outline" popoverTarget="puzzle-menu" aria-controls="puzzle-menu" className="puzzle-trigger w-full justify-start gap-2.5 rounded-lg sm:w-auto">
          {current && <span className={`cubing-icon ${current.icon} text-xl`} aria-hidden="true"/>}
          <span>{current?.name ?? 'Choose a puzzle'}</span>
          <ChevronDown size={14} aria-hidden="true" className="ml-auto text-muted-foreground sm:ml-1"/>
        </Button>
        <ul id="puzzle-menu" popover="auto" className="puzzle-menu min-w-48 rounded-lg border bg-surface p-1 text-foreground shadow-lg">
          {puzzles.map(puzzle => <li key={puzzle.id}>
            <a href={puzzleHref(puzzle)} aria-current={puzzle === current ? 'page' : undefined} className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium">
              <span className={`cubing-icon ${puzzle.icon} text-xl`} aria-hidden="true"/>{puzzle.name}
              {puzzle === current && <Check size={16} aria-hidden="true" className="ml-auto text-primary"/>}
            </a>
          </li>)}
        </ul>
      </nav>
      <div className="flex items-center gap-0.5 sm:gap-2">
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel} aria-pressed={theme === 'dark'} className="rounded-lg">
          {theme === 'dark' ? <Sun size={20} aria-hidden="true"/> : <Moon size={20} aria-hidden="true"/>}
        </Button>
        <Button variant="ghost" size="icon" asChild className="rounded-lg">
          <a href="https://github.com/ricky9667/cube-image-studio" target="_blank" rel="noreferrer" aria-label="GitHub repository" title="GitHub"><Github size={20} aria-hidden="true"/></a>
        </Button>
        {children}
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="flex items-center justify-center gap-2 border-t bg-surface px-5 py-3 text-sm font-medium text-muted-foreground sm:px-8">
      <img src={`${base}assets/ricky-hu-logo.png`} alt="Ricky Hu Logo" className="h-6 w-auto opacity-70"/>
      <p><a href="https://apps.ricky-hu.com" target="_blank" rel="noopener noreferrer" className="hover:text-foreground">Ricky Hu</a> &copy; <span>{new Date().getFullYear()}</span></p>
    </footer>
  )
}
