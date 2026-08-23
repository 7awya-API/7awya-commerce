import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/storefront-e2e',
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  outputDir: 'storefront-test-results',
  use: {
    baseURL: process.env.STOREFRONT_BASE_URL ?? 'http://127.0.0.1:4173',
    locale: 'en-US',
    reducedMotion: 'no-preference',
    permissions: ['geolocation'],
    geolocation: { latitude: 25.2048, longitude: 55.2708 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
  reporter: process.env.CI
    ? [
        ['github'],
        [
          'html',
          {
            open: 'never',
            outputFolder: 'storefront-playwright-report',
          },
        ],
      ]
    : [['list'], ['html', { open: 'never', outputFolder: 'storefront-playwright-report' }]],
});
