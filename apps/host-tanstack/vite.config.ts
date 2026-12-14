import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Relative asset URLs, so the build works from any folder (GitHub Pages serves it from a sub-path).
  base: './',
  // One copy of graphql / react everywhere (the workspace packages import them too).
  resolve: { dedupe: ['graphql', 'react', 'react-dom'] },
})
