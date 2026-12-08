import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/shell',
  outputDir: './test-results/shell',
  globalSetup: './tests/shell/global-setup.ts',
  use: { baseURL: 'http://127.0.0.1:3204', browserName: 'chromium', launchOptions: { chromiumSandbox: true } },
  webServer: {
    command: 'npm run dev -- --hostname 127.0.0.1 --port 3204',
    url: 'http://127.0.0.1:3204/shell-preview',
    reuseExistingServer: false,
    timeout: 60000,
  },
});
