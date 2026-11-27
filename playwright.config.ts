import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  use: {
    baseURL: 'http://127.0.0.1:4173/powerquest/',
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.PQ_CHROMIUM || undefined },
  },
  webServer: process.env.PQ_TEST_URL
    ? undefined
    : {
        command: 'node scripts/test-server.mjs',
        url: 'http://127.0.0.1:4173/powerquest/',
        reuseExistingServer: false,
      },
})
