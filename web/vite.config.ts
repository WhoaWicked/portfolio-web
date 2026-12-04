/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // In dev, Vite serves the page on :5173 and forwards /api to the Go server,
    // so the frontend can call /api/... the same way it does in production.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  // build.emptyOutDir stays on (default): stale hashed assets would otherwise
  // be embedded into the binary. public/.gitkeep is copied back into dist/.

  // Vitest reuses this config (same React plugin and resolve rules).
  test: {
    // Fake browser DOM so React Testing Library can render components.
    environment: 'jsdom',
    // Runs before every test file: jest-dom matchers + cleanup.
    setupFiles: ['./src/setupTests.ts'],
  },
})
