import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  testDir: './tests', fullyParallel: false, workers: 1, retries: 0,
  reporter: 'list', timeout: 30000,
  use: { baseURL: 'http://127.0.0.1:5173', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }],
  webServer: [
    { command: 'node --env-file=.env dist/src/server.js', cwd: fileURLToPath(new URL('../backend', import.meta.url)),
      url: 'http://127.0.0.1:3001/health', reuseExistingServer: true, timeout: 60000 },
    { command: 'node scripts/dev.mjs', url: 'http://127.0.0.1:5173/library', reuseExistingServer: true, timeout: 60000 },
  ],
});
