import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Production builds are served from https://<user>.github.io/Tameng/ on GitHub Pages.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/Tameng/' : '/',
}))
