import { test, expect, type Request } from '@playwright/test';
import { INTRO_TEST_IDS } from '../src/flow/introTypes';
import { clearSpies, installPhoneSpies } from './support/phoneSpies';
import {
  CAPTURE_SAMPLE_TRIANGLE_NAME,
  CAPTURE_TAKE_PHOTO_NAME,
  expectCaptureSpokenOnce,
  expectIntroVibrations,
  expectLandedOnCapture,
  gotoStart,
  INTRO_SEEN_KEY,
  openCaptureSettings,
  SPOOKY_ENABLED_KEY,
  startReplayFromSettings,
  tapStartToBeginIntro,
} from './support/intro';

/**
 * End-to-end Playwright spec for the Wake intro (Requirement 57, Lane T99c-e2e).
 *
 * Overrides `playwright.config.ts`'s seeded `storageState` so every test starts from a
 * fresh install (`gt_intro_seen` unset) unless a test explicitly prepares state.
 */
test.use({ storageState: { cookies: [], origins: [] } });

/** Each beat waits for its spoken line; headless Chromium may never report `end`, so allow the caps. */
const NATURAL_END_MS = 40_000;

const isIntroDisabledByEnv = process.env.VITE_FEATURE_INTRO === '0';
const isSpookyDisabledByEnv = process.env.VITE_FEATURE_SPOOKY === '0';

test.describe('Wake intro (Requirement 57)', () => {
  test.beforeEach(() => {
    test.skip(isIntroDisabledByEnv, 'VITE_FEATURE_INTRO is "0"');
  });

  test('first visit plays the intro with Skip visible and focused, and records gt_intro_seen on start', async ({
    page,
  }) => {
    await installPhoneSpies(page);
    await gotoStart(page);

    await tapStartToBeginIntro(page);

    const skipButton = page.getByTestId(INTRO_TEST_IDS.skip);
    await expect(skipButton).toBeVisible();
    await expect(skipButton).toBeFocused();
    await expect(page.getByTestId(INTRO_TEST_IDS.stage)).toBeVisible();
    await expect(page.getByTestId(INTRO_TEST_IDS.greeting)).toBeVisible();

    const seen = await page.evaluate((key) => window.localStorage.getItem(key), INTRO_SEEN_KEY);
    expect(seen).toBe('true');
  });

  test('natural end lands on Capture, speaks Capture line once, and logs only valid vibrations', async ({
    page,
  }) => {
    await installPhoneSpies(page);
    await gotoStart(page);

    await tapStartToBeginIntro(page);

    await expectLandedOnCapture(page, NATURAL_END_MS);
    await expectCaptureSpokenOnce(page);
    await expectIntroVibrations(page);
  });

  test('reload after the intro does not replay on Start tap', async ({ page }) => {
    await installPhoneSpies(page);
    await gotoStart(page);

    await tapStartToBeginIntro(page);
    await page.getByTestId(INTRO_TEST_IDS.skip).click();
    await expectLandedOnCapture(page, 2000);

    await page.reload();
    const startButton = page.locator('.gt-start-surface');
    await expect(startButton).toBeVisible();

    await clearSpies(page);
    await startButton.click();

    await expectLandedOnCapture(page, 2000);
    await expect(page.getByTestId(INTRO_TEST_IDS.root)).toHaveCount(0);
    await expectCaptureSpokenOnce(page);
  });

  test('Replay in Settings plays the intro and lands on Capture with Capture line spoken once', async ({
    page,
  }) => {
    await installPhoneSpies(page);
    await gotoStart(page);

    await tapStartToBeginIntro(page);
    await page.getByTestId(INTRO_TEST_IDS.skip).click();
    await expectLandedOnCapture(page, 2000);

    await openCaptureSettings(page);
    await startReplayFromSettings(page);

    await expectLandedOnCapture(page, NATURAL_END_MS);
    await expectCaptureSpokenOnce(page);
  });

  test('a tap on the stage skips the intro and speaks Capture line once', async ({ page }) => {
    await installPhoneSpies(page);
    await gotoStart(page);

    await tapStartToBeginIntro(page);
    await page.getByTestId(INTRO_TEST_IDS.stage).click();

    await expectLandedOnCapture(page, 2000);
    await expectCaptureSpokenOnce(page);
  });

  test('real touch tap over Capture Sample: triangle skips intro without activating underlying Capture button', async ({
    page,
  }) => {
    await installPhoneSpies(page);
    await gotoStart(page);

    // Land on Capture once in the same viewport to measure Sample: triangle's screen position
    await tapStartToBeginIntro(page);
    await page.getByTestId(INTRO_TEST_IDS.skip).click();
    await expectLandedOnCapture(page, 2000);

    const sampleTriangleBtn = page.getByRole('button', {
      name: CAPTURE_SAMPLE_TRIANGLE_NAME,
      exact: true,
    });
    await expect(sampleTriangleBtn).toBeVisible();
    const box = await sampleTriangleBtn.boundingBox();
    expect(box).not.toBeNull();
    const tapX = (box?.x ?? 0) + (box?.width ?? 0) / 2;
    const tapY = (box?.y ?? 0) + (box?.height ?? 0) / 2;

    // Reset gt_intro_seen and start the intro again in the exact same viewport
    await page.evaluate((key) => window.localStorage.removeItem(key), INTRO_SEEN_KEY);
    await page.reload();
    await tapStartToBeginIntro(page);
    await clearSpies(page);

    let fileChooserOpened = false;
    page.on('filechooser', () => {
      fileChooserOpened = true;
    });

    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: tapX, y: tapY }],
    });
    await page.waitForTimeout(90);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });

    await expectLandedOnCapture(page, 2000);
    await page.waitForTimeout(300);

    await expect(
      page.getByRole('button', { name: CAPTURE_TAKE_PHOTO_NAME, exact: true }),
    ).toBeVisible();
    await expect(page.locator('.gt-explore')).toHaveCount(0);
    expect(fileChooserOpened).toBe(false);
    await expectCaptureSpokenOnce(page);
  });

  test('activating the Skip button skips the intro and speaks Capture line once', async ({
    page,
  }) => {
    await installPhoneSpies(page);
    await gotoStart(page);

    await tapStartToBeginIntro(page);
    await page.getByTestId(INTRO_TEST_IDS.skip).click();

    await expectLandedOnCapture(page, 2000);
    await expectCaptureSpokenOnce(page);
  });

  test('pressing Escape skips the intro and speaks Capture line once', async ({ page }) => {
    await installPhoneSpies(page);
    await gotoStart(page);

    await tapStartToBeginIntro(page);
    await expect(page.getByTestId(INTRO_TEST_IDS.skip)).toBeFocused();
    await page.keyboard.press('Escape');

    await expectLandedOnCapture(page, 2000);
    await expectCaptureSpokenOnce(page);
  });

  test('spooky on renders fog and ghost elements in the intro', async ({ page }) => {
    test.skip(isSpookyDisabledByEnv, 'VITE_FEATURE_SPOOKY is "0"');
    await installPhoneSpies(page);
    await gotoStart(page);
    await expect(page.locator('html')).toHaveClass(/(^|\s)gt-spooky(\s|$)/);

    const introRoot = await tapStartToBeginIntro(page);
    await expect(introRoot.locator('[data-intro="fog"]')).toHaveCount(1);
    const ghost = introRoot.locator('[data-intro="ghost"], [data-testid="spooky-ghost"]');
    await expect(ghost.first()).toBeAttached();
  });

  test('spooky off omits fog and ghost elements from the intro', async ({ page }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, 'false');
    }, SPOOKY_ENABLED_KEY);
    await installPhoneSpies(page);
    await gotoStart(page);
    await expect(page.locator('html')).not.toHaveClass(/(^|\s)gt-spooky(\s|$)/);

    const introRoot = await tapStartToBeginIntro(page);
    await expect(introRoot.locator('[data-intro="fog"]')).toHaveCount(0);
    await expect(introRoot.locator('[data-intro="ghost"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="spooky-ghost"]')).toHaveCount(0);
  });

  test('reduced motion runs zero animations throughout the intro', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await installPhoneSpies(page);
    await gotoStart(page);

    await tapStartToBeginIntro(page);

    let sampleCount = 0;
    const deadline = Date.now() + NATURAL_END_MS;
    while (Date.now() < deadline) {
      const sample = await page.evaluate((rootTestId) => {
        const root = document.querySelector(`[data-testid="${rootTestId}"]`);
        if (!root) return { active: false, animCount: 0 };
        return { active: true, animCount: document.getAnimations().length };
      }, INTRO_TEST_IDS.root);
      if (!sample.active) break;
      sampleCount += 1;
      expect(sample.animCount, `Animations running at sample ${sampleCount}`).toBe(0);
      await page.waitForTimeout(250);
    }

    expect(sampleCount).toBeGreaterThan(0);
    await expectLandedOnCapture(page, NATURAL_END_MS);
  });

  test('offline intro makes zero network requests between tap and Capture and still lands', async ({
    page,
    context,
  }) => {
    await installPhoneSpies(page);
    await gotoStart(page);

    const requests: string[] = [];
    const onRequest = (req: Request): void => {
      requests.push(`${req.method()} ${req.url()}`);
    };

    await context.setOffline(true);
    page.on('request', onRequest);
    try {
      await tapStartToBeginIntro(page);
      await expectLandedOnCapture(page, NATURAL_END_MS);
      expect(requests).toEqual([]);
    } finally {
      page.off('request', onRequest);
      await context.setOffline(false);
    }
  });

  test('tap-to-intro latency is under 100 ms', async ({ page }) => {
    await page.addInitScript(() => {
      window.addEventListener(
        'pointerdown',
        (event) => {
          const target = event.target as Element | null;
          if (target?.closest('.gt-start-surface')) {
            (window as unknown as { __gtIntroTapTime?: number }).__gtIntroTapTime =
              event.timeStamp;
          }
        },
        { capture: true },
      );
    });
    await installPhoneSpies(page);
    await gotoStart(page);

    await page.locator('.gt-start-surface').click();
    await expect(page.getByTestId(INTRO_TEST_IDS.root)).toBeVisible({ timeout: 2000 });

    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const entries = performance.getEntriesByName('gt-intro-start');
            const tapTime = (window as unknown as { __gtIntroTapTime?: number })
              .__gtIntroTapTime;
            return entries.length > 0 && typeof tapTime === 'number';
          }),
        { timeout: 2000 },
      )
      .toBe(true);

    const timing = await page.evaluate(() => {
      const entry = performance.getEntriesByName('gt-intro-start')[0];
      const tapTime = (window as unknown as { __gtIntroTapTime?: number }).__gtIntroTapTime;
      return {
        startTime: entry?.startTime ?? Number.NaN,
        tapTime: tapTime ?? Number.NaN,
      };
    });

    const latencyMs = timing.startTime - timing.tapTime;
    process.stdout.write(`[intro.spec] tap-to-intro latency: ${latencyMs.toFixed(2)} ms\n`);

    expect(Number.isFinite(latencyMs)).toBe(true);
    expect(latencyMs).toBeGreaterThanOrEqual(0);
    expect(latencyMs).toBeLessThan(100);
  });
});
