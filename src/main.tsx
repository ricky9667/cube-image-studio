import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@cubing/icons'
import { EditorPage } from './editor-page'
import { PickerPage } from './picker-page'
import { findPuzzle } from './puzzles'
import './index.css'

// Each puzzle page's <body data-puzzle> names its puzzle; the root page has none and shows the picker.
const puzzle = findPuzzle(document.body.dataset.puzzle)
createRoot(document.getElementById('root')!).render(<StrictMode>{puzzle ? <EditorPage puzzle={puzzle}/> : <PickerPage/>}</StrictMode>)
