/**
 * Vitest Test Setup
 *
 * This file runs before all tests and sets up the testing environment.
 */

import { beforeAll, afterAll, afterEach, vi } from 'vitest'

// =============================================================================
// MOCK ENVIRONMENT VARIABLES
// =============================================================================

// Set test environment variables
process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'file:./test.db'

// =============================================================================
// MOCK NEXT.JS MODULES
// =============================================================================

// Mock next/cache
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
  unstable_cache: vi.fn((fn) => fn),
}))

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  })),
  usePathname: vi.fn(() => '/'),
  useSearchParams: vi.fn(() => new URLSearchParams()),
  redirect: vi.fn(),
  notFound: vi.fn(),
}))

// =============================================================================
// GLOBAL TEST UTILITIES
// =============================================================================

// Reset mocks after each test
afterEach(() => {
  vi.clearAllMocks()
})

// Clean up after all tests
afterAll(() => {
  vi.restoreAllMocks()
})

// =============================================================================
// CUSTOM MATCHERS
// =============================================================================

// Add custom matchers if needed
// expect.extend({
//   toBeValidUUID(received) {
//     const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
//     const pass = uuidRegex.test(received)
//     return {
//       pass,
//       message: () => `expected ${received} ${pass ? 'not ' : ''}to be a valid UUID`,
//     }
//   },
// })

// =============================================================================
// CONSOLE SUPPRESSION (optional)
// =============================================================================

// Suppress console output during tests (uncomment if desired)
// const originalConsole = { ...console }
// beforeAll(() => {
//   console.log = vi.fn()
//   console.error = vi.fn()
//   console.warn = vi.fn()
// })
// afterAll(() => {
//   console.log = originalConsole.log
//   console.error = originalConsole.error
//   console.warn = originalConsole.warn
// })
