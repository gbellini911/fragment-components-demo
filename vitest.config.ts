import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { dedupe: ['graphql', 'react', 'react-dom'] },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
})
