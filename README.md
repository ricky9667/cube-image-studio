# Cube Image Studio

PNG & SVG image editor for twisty puzzles (Megaminx, 3x3, and Pyraminx), built with React, Vite, Tailwind CSS, and shadcn/ui. No backend or account is required.

It grew out of [megaminx-studio](https://github.com/ricky9667/megaminx-studio), which stays online as it was. New work happens here.

## Feature

The home page shows each puzzle; each one has its own page at `/megaminx/`, `/3x3/`, and `/pyraminx/`. Select a sticker in the preview or search its label, then choose a palette or custom color. **Solved** fills in the puzzle's standard color scheme. Each puzzle keeps its own draft and undo history (the last 100 changes) in browser storage. A Megaminx draft from megaminx-studio is picked up the first time the Megaminx page opens.

Export PNG and Export SVG download `<puzzle>.png` and `<puzzle>.svg` with a transparent background at the puzzle's own size. Preview labels and selection outlines are excluded.

| Puzzle | View | Stickers | Image size |
| --- | --- | --- | --- |
| Megaminx | U, F, L, R, DL, DR | 66 | 1225 × 913 |
| 3x3 | Isometric U, F, R | 27 | 1000 × 1155 |
| Pyraminx | Top-down onto the U tip: F, L, R | 27 | 1000 × 866 |

See [GLOSSARY.md](./GLOSSARY.md) for the terms used here, including how stickers are labeled.

## Geometry

- **Megaminx**: `src/puzzles/megaminx.json` holds polygons traced from hand-drawn SVGs. Those source SVGs are not part of this repository.
- **Pyraminx**: `src/puzzles/pyraminx.json` is traced from case 01 of the *Pyraminx L4E Method (V-First)* algorithm sheet. The sheet is not part of this repository; regenerate the JSON with:

  ```sh
  bun scripts/extract-pyraminx.ts path/to/Pyraminx-L4E-V-First.svg > src/puzzles/pyraminx.json
  ```

- **3x3**: computed in `src/puzzles/cube.ts`, since the cube is regular.

## Development

### Run locally

```sh
bun install --frozen-lockfile
bun run dev
```

### Deployment

Pushing to `master` tests, builds, and deploys to GitHub Pages. To check a build locally:

```sh
bun test
bun run build
bun run preview
```
