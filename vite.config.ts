import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative asset paths: the same build works at a domain root (Vercel) and under a
// sub-path (GitHub Pages /Tameng/). Routing is hash-based, so no rewrites are needed.
export default defineConfig({
  plugins: [react()],
  base: './',
})
