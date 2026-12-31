import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site under the repo's name.
  base: '/speed/',
  plugins: [react()],
  test: {
    // e2e/ holds Playwright's specs, which Vitest can't run.
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
