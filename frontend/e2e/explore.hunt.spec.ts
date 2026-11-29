import { test, expect, type Page } from '@playwright/test';
import {
  clearSpies,
  expectSpoken,
  installPhoneSpies,
  say,
  spoken,
  toPage,
  touch,
} from './support/phoneSpies';

/**
 * End-to-end spec for Ghost Hunt on Walk (Requirement 55, Lane L4 e2e).
 * Gated by process.env.VITE_FEATURE_HUNT (env only, default OFF).
 *
 * When the flag is not 1, asserts the Ghost hunt button is absent on the triangle Explore screen.
 * When the flag is 1, taps Ghost hunt on the triangle sample, hears intro and prompt,
 * drags to the asked part and rests 600 ms, hears found, and eventually done.
 */

const isHuntOn = process.env.VITE_FEATURE_HUNT === '1';

async function openTriangle(page: Page): Promise<void> {
  await page.goto('/');
  await page.locator('.gt-start-surface').click();
  await page.getByRole('button', { name: /triangle/i }).first().click();
  await expect(page.locator('canvas.gt-explore__canvas')).toBeVisible();
  await page.waitForTimeout(300);
}

test.describe('Ghost Hunt on Walk (Requirement 55)', () => {
  test('Ghost hunt button and interaction flow gated by VITE_FEATURE_HUNT', async ({ page }) => {
    if (!isHuntOn) {
      await openTriangle(page);
      await expect(page.getByRole('button', { name: 'Ghost hunt' })).toHaveCount(0);
      await expect(page.locator('[data-testid="explore-hunt"]')).toHaveCount(0);
      return;
    }

    test.setTimeout(120000);
    await installPhoneSpies(page);
    await openTriangle(page);

    const huntBtn = page.getByRole('button', { name: 'Ghost hunt' }).first();
    await expect(huntBtn).toBeVisible();
    await clearSpies(page);
    await huntBtn.click();

    // Hears the intro and a prompt
    await expectSpoken(page, 'Ghost hunt. I hid 3 things in this picture. Find each one with your finger.');
    await expectSpoken(page, 'Hunt for corner A.');

    const cdp = await page.context().newCDPSession(page);
    const center = await toPage(page, 0.5, 0.5);

    const dragAndRest = async (target: { x: number; y: number }) => {
      await touch(cdp, 'touchStart', center.x, center.y);
      await page.waitForTimeout(50);
      await touch(cdp, 'touchMove', target.x, target.y);
      await page.waitForTimeout(600);
      await touch(cdp, 'touchEnd');
      await page.waitForTimeout(100);
    };

    const advanceNext = async () => {
      const nextBtn = page.getByRole('button', { name: /next step/i }).first();
      if (await nextBtn.isVisible()) {
        await nextBtn.click();
      } else {
        await say(page, 'next step');
        const askBtn = page.getByRole('button', { name: /^(Ask|Voice)/i }).first();
        if (await askBtn.isVisible()) {
          await askBtn.click();
        }
      }
    };

    // 1. Asked part: Corner A at (0.25, 0.25)
    const cornerA = await toPage(page, 0.25, 0.25);
    await dragAndRest(cornerA);
    // Hears found
    await expectSpoken(page, 'You caught A. Say next step for the next one.');

    // 2. Next asked part: Side drawn longest at (0.475, 0.55)
    const spokenAfterA = (await spoken(page)).join(' ');
    if (!spokenAfterA.includes('drawn longest')) {
      await advanceNext();
    }
    await expectSpoken(page, 'Hunt for the side that is drawn longest.');
    const sideAB = await toPage(page, 0.475, 0.55);
    await dragAndRest(sideAB);
    await expectSpoken(page, 'You caught AB. Say next step for the next one.');

    // 3. Next asked part: Corner that looks like a right angle in the drawing at (0.25, 0.85)
    const spokenAfterAB = (await spoken(page)).join(' ');
    if (!spokenAfterAB.includes('looks like a right angle in the drawing')) {
      await advanceNext();
    }
    await expectSpoken(page, 'Hunt for the corner that looks like a right angle in the drawing.');
    const cornerC = await toPage(page, 0.25, 0.85);
    await dragAndRest(cornerC);

    // Eventually done
    await expect
      .poll(
        async () => {
          const allSpoken = (await spoken(page)).join(' ');
          return (
            allSpoken.includes('You caught all 3. Tap Ghost hunt to play again.') ||
            allSpoken.includes('Tap Ghost hunt to play again.')
          );
        },
        { timeout: 8000 },
      )
      .toBe(true);
  });
});
