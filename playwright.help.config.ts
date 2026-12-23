import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

/**
 * Retakes the help centre's pictures from the invented demo clinic. Not part
 * of the test suite. When a screen changes: `npm run build && npm run help:shots`.
 */
export default defineConfig({
  ...base,
  testDir: './help-shots',
  globalSetup: './e2e/global-setup.ts',
  reporter: 'list',
  projects: [{ name: 'shots', use: { ...devices['Desktop Chrome'], viewport: { width: 1120, height: 760 }, deviceScaleFactor: 2, colorScheme: 'light', locale: 'en-IN', launchOptions: { ...base.use?.launchOptions, args: ['--lang=en-IN'], env: { ...(process.env as Record<string, string>), LANGUAGE: 'en_IN', LANG: 'en_IN.UTF-8' } } } }],
});
