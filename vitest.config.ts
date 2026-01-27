import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    // Environment
    environment: 'jsdom',

    // Global setup
    globals: true,
    setupFiles: ['./tests/setup.ts'],

    // Include patterns
    include: ['./tests/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],

    // Exclude patterns
    exclude: ['**/node_modules/**', '**/e2e/**', '**/.next/**'],

    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['app/**/*.{ts,tsx}', 'lib/**/*.ts'],
      exclude: [
        'app/**/*.test.{ts,tsx}',
        'app/**/layout.tsx',
        'app/**/loading.tsx',
        'app/**/error.tsx',
        'app/**/not-found.tsx',
      ],
    },

    // Test timeout
    testTimeout: 10000,

    // Pool configuration for better isolation
    pool: 'forks',

    // Reporter
    reporters: ['verbose'],
  },

  // Path aliases to match tsconfig
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
})
