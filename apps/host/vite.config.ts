import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // One copy of graphql / react everywhere (the workspace packages import them too).
  resolve: { dedupe: ['graphql', 'react', 'react-dom'] },
})
