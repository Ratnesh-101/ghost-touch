import { expect, type Locator, type Page } from '@playwright/test';
import { INTRO_TEST_IDS } from '../../src/flow/introTypes';
import { tables } from '../../src/i18n';
import { clearSpies, expectSpoken, spoken, vibrations } from './phoneSpies';

/**
 * Helpers for `e2e/intro.spec.ts` (Lane T99c-e2e, Requirement 57).
 * Uses `INTRO_TEST_IDS` from the shared contract and `installPhoneSpies`
 * from `./phoneSpies` without editing any files outside the T99c lane.
 */

export const INTRO_SEEN_KEY = 'gt_intro_seen';
export const SPOOKY_ENABLED_KEY = 'gt_spooky_enabled';

export const CAPTURE_TAKE_PHOTO_NAME = tables.en['capture.takePhoto'] as string;
export const CAPTURE_SAMPLE_TRIANGLE_NAME = tables.en['capture.sampleTriangle'] as string;
export const CAPTURE_LINE_EN = tables.en['host.capture.next'] as string;

/** Navigate to Start and wait for the full-screen Start button. */
export async function gotoStart(page: Page): Promise<Locator> {
  await page.goto('/');
  const startButton = page.locator('.gt-start-surface');
  await expect(startButton).toBeVisible();
  return startButton;
}

/** Clear spies (if installed), tap Start, and wait for the Wake intro root. */
export async function tapStartToBeginIntro(page: Page): Promise<Locator> {
  const startButton = page.locator('.gt-start-surface');
  await expect(startButton).toBeVisible();
  await clearSpiesIfPresent(page);
  await startButton.click();
  const introRoot = page.getByTestId(INTRO_TEST_IDS.root);
  await expect(introRoot).toBeVisible({ timeout: 2000 });
  return introRoot;
}

/** Clear phone spies when installed on `window.__pt`. */
export async function clearSpiesIfPresent(page: Page): Promise<void> {
  const hasSpies = await page.evaluate(
    () => typeof (window as unknown as { __pt?: unknown }).__pt === 'object',
  );
  if (hasSpies) {
    await clearSpies(page);
  }
}

/** Assert the Capture Take photo button is visible within `timeoutMs` and the intro is gone. */
export async function expectLandedOnCapture(page: Page, timeoutMs: number): Promise<void> {
  const takePhoto = page.getByRole('button', { name: CAPTURE_TAKE_PHOTO_NAME, exact: true });
  await expect(takePhoto).toBeVisible({ timeout: timeoutMs });
  await expect(page.getByTestId(INTRO_TEST_IDS.root)).toHaveCount(0);
}

/** Assert `host.capture.next` was spoken exactly once since spies were cleared. */
export async function expectCaptureSpokenOnce(page: Page): Promise<void> {
  await expectSpoken(page, CAPTURE_LINE_EN);
  const lines = await spoken(page);
  const matches = lines.filter((line) => line.includes(CAPTURE_LINE_EN));
  expect(matches, `Expected "${CAPTURE_LINE_EN}" once, got ${JSON.stringify(lines)}`).toHaveLength(
    1,
  );
}

/**
 * Assert the vibration log contains both the line buzz (`80`) and corner pattern (`[50, 90, 50]`),
 * and contains no unexpected values outside `{50, 80, 0, [50, 90, 50]}`.
 */
export async function expectIntroVibrations(page: Page): Promise<void> {
  const log = await vibrations(page);
  expect(log).toContainEqual(80);
  expect(log).toContainEqual([50, 90, 50]);
  for (const entry of log) {
    const isAllowed =
      entry === 50 ||
      entry === 80 ||
      entry === 0 ||
      (Array.isArray(entry) &&
        entry.length === 3 &&
        entry[0] === 50 &&
        entry[1] === 90 &&
        entry[2] === 50);
    expect(isAllowed, `Unexpected vibration value: ${JSON.stringify(entry)}`).toBe(true);
  }
}

/** Open Settings from Capture by its existing accessible name. */
export async function openCaptureSettings(page: Page): Promise<void> {
  await page.getByRole('button', { name: /^Settings:/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
}

/** Activate Replay intro inside an open Settings dialog and wait for the intro to appear. */
export async function startReplayFromSettings(page: Page): Promise<void> {
  const replayBtn = page.getByRole('button', { name: /replay intro/i });
  if (!(await replayBtn.isVisible())) {
    const moreBtn = page.getByRole('button', { name: /More settings/i });
    if (await moreBtn.isVisible()) {
      await moreBtn.click();
    }
  }
  await expect(replayBtn).toBeVisible();
  const box = await replayBtn.boundingBox();
  expect(box).not.toBeNull();
  if (box) {
    expect(box.width).toBeGreaterThanOrEqual(47.5);
    expect(box.height).toBeGreaterThanOrEqual(47.5);
  }
  await clearSpiesIfPresent(page);
  await replayBtn.click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByTestId(INTRO_TEST_IDS.root)).toBeVisible({ timeout: 2000 });
}
