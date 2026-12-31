import { defineConfig, devices } from '@playwright/test';

const viewport = { width: 1100, height: 900 };

/** Drives the built gallery. */
export default defineConfig({
  testDir: 'test/e2e',
  reporter: 'line',
  use: { baseURL: 'http://127.0.0.1:4751' },
  // Each engine, since they differ over what moves: one of them once pulsed a marker for ever.
  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'], viewport } },
    { name: 'safari', use: { ...devices['Desktop Safari'], viewport } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport } },
  ],
  webServer: { command: 'pnpm build && pnpm exec vite preview', url: 'http://127.0.0.1:4751', reuseExistingServer: false },
});
