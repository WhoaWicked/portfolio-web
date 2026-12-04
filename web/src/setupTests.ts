// Loaded by Vitest before every test file (see test.setupFiles in vite.config.ts).
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Adds DOM matchers such as toBeInTheDocument() and toHaveAttribute() to
// Vitest's expect, including their TypeScript types.
import '@testing-library/jest-dom/vitest'

// Vitest globals are off (tests import describe/it/expect explicitly), so
// Testing Library cannot register its automatic cleanup: unmount whatever the
// previous test rendered so tests don't see each other's DOM.
afterEach(() => {
  cleanup()
})
