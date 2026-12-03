import { defineConfig } from '@playwright/test';

/**
 * End-to-end regression tests for layout bugs that jsdom cannot see
 * (canvas growing during a hold on a high-DPR phone). Specs live in `e2e/`;
 * Vitest does not pick them up (its `include` is `tests/**`).
 *
 * Both projects emulate a Galaxy S24+ class Android Chrome: touch, mobile
 * viewport, device pixel ratio 3 or higher. Service workers are blocked so a
 * cached bundle can never hide a regression.
 */
const ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 14; SM-S926B) AppleWebKit/537.36 (KHTML, like Gecko) ' +
  'Chrome/130.0.0.0 Mobile Safari/537.36';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    storageState: {
      cookies: [],
      origins: [
        {
          origin: 'http://localhost:4173',
          localStorage: [{ name: 'gt_intro_autoplay', value: 'off' }],
        },
      ],
    },
    serviceWorkers: 'block',
    userAgent: ANDROID_UA,
    isMobile: true,
    hasTouch: true,
    locale: 'en-US',
    bypassCSP: true,
  },
  projects: [
    {
      name: 'galaxy-s24-384x832-dpr3',
      use: { viewport: { width: 384, height: 832 }, deviceScaleFactor: 3 },
    },
    {
      name: 'galaxy-s24plus-412x915-dpr3.5',
      use: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 3.5 },
    },
  ],
  webServer: {
    // Requirement 48: Correct is offered only with Teacher tools on.
    // The env flag is set through webServer.env below.
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    env: {
      VITE_FEATURE_SHARE: '1',
      VITE_FEATURE_GUIDE: '1',
      VITE_API_URL: '',
    },
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.PW_REUSE,
    timeout: 180_000,
  },
});
