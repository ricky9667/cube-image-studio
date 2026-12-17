# Cube Image Studio

Read `GLOSSARY.md` before naming anything: say **Puzzle**, **Sticker**, **Face**, **Label**, **View**, never "cube type" or "facelet".

## Web platform guidance

The `modern-web-guidance` plugin (Google Chrome's Modern Web Guidance, enabled in `.claude/settings.json`) is mandatory for any HTML, CSS, or client-side JS work: search it before writing UI, layout, animation, accessibility, or browser-API code, and follow the retrieved guide's fallbacks. Skip it for tooling, tests, and scripts.

## Stack

Bun, Vite (multi-page: `index.html` plus one `index.html` per puzzle), React, Tailwind CSS, shadcn/ui, lucide icons, `bun test`. Deployed to GitHub Pages by `.github/workflows/pages.yml`.

## Layout

- `src/puzzles/`: one definition per **Puzzle** (geometry, home sticker, solved scheme). Add a puzzle here, give it a page directory, and list that page in `vite.config.ts`.
- `src/editor.ts`: puzzle-agnostic drafts, painting, and SVG/PNG export.
- `src/editor-page.tsx`, `src/picker-page.tsx`, `src/shell.tsx`: the pages and their shared header and footer.

Run `bun test` and `bun run build` before committing.
