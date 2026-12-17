import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url))
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': page('./src') } },
  // One real page per puzzle, so GitHub Pages serves /megaminx/, /3x3/ and /pyraminx/ directly.
  build: { rollupOptions: { input: { index: page('./index.html'), megaminx: page('./megaminx/index.html'), cube: page('./3x3/index.html'), pyraminx: page('./pyraminx/index.html') } } },
})
