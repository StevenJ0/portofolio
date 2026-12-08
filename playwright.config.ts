import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/smoke',
  outputDir: './test-results/smoke',
  fullyParallel: false,
  use: { baseURL: 'http://127.0.0.1:3201', browserName: 'chromium', launchOptions: { chromiumSandbox: true } },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1 --port 3201',
    url: 'http://127.0.0.1:3201',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
