import { defineConfig } from '@playwright/test';

/** Drives the built gallery. */
export default defineConfig({
  testDir: 'test/e2e',
  reporter: 'line',
  use: { baseURL: 'http://127.0.0.1:4751', viewport: { width: 1100, height: 900 } },
  webServer: { command: 'pnpm build && pnpm exec vite preview', url: 'http://127.0.0.1:4751', reuseExistingServer: false },
});
