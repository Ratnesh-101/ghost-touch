import { test, expect, type Page } from '@playwright/test';
import { t } from '../src/i18n';
import { installPhoneSpies } from './support/phoneSpies';
import { openSampleFromStart } from './support/hostProbe';

const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 320, height: 640 },
  { width: 640, height: 360 },
];

const LOGO_SELECTOR = '.gt-capture__brand-logo, .gt-explore__brand-mark, .gt-home-logo__mark';

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function measureLogoAndCheckNoOverlap(page: Page): Promise<Box> {
  const logo = page.locator(LOGO_SELECTOR).first();
  await expect(logo).toBeVisible();
  const box = await logo.boundingBox();
  expect(box).not.toBeNull();
  const logoBox = box!;
  expect(logoBox.width).toBeGreaterThanOrEqual(47);
  expect(logoBox.width).toBeLessThanOrEqual(49);
  expect(logoBox.height).toBeGreaterThanOrEqual(47);
  expect(logoBox.height).toBeLessThanOrEqual(49);

  const collisions = await page.evaluate((lb) => {
    const logoEl = document.querySelector('.gt-capture__brand-logo, .gt-explore__brand-mark, .gt-home-logo__mark');
    const parentBtn = logoEl?.closest('button');
    const candidates = Array.from(document.querySelectorAll('button, h1, [role="status"]'));
    const hits: string[] = [];
    for (const el of candidates) {
      if (el === parentBtn) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1) continue;
      const tol = 1;
      const overlaps =
        lb.x < r.x + r.width - tol &&
        lb.x + lb.width > r.x + tol &&
        lb.y < r.y + r.height - tol &&
        lb.y + lb.height > r.y + tol;
      if (overlaps) {
        hits.push(`${el.tagName.toLowerCase()}.${el.className}`);
      }
    }
    return hits;
  }, logoBox);

  expect(collisions).toEqual([]);
  return logoBox;
}

test.describe('T124: Brand logo at the top left on every screen', () => {
  for (const vp of VIEWPORTS) {
    test(`viewport ${vp.width}x${vp.height}: logo aligns within 2px of Explore and does not overlap`, async ({
      page,
    }) => {
      await page.setViewportSize(vp);
      await installPhoneSpies(page);
      await page.goto('/');

      // Explore (reference)
      await openSampleFromStart(page, /triangle/i);
      const exploreBox = await measureLogoAndCheckNoOverlap(page);
      // Landscape: Explore is full width, Capture/Saved/Build keep their 520 px centred column,
      // so the logo sits at each column's top left; only size and no-overlap are compared there.
      const landscape = vp.width > vp.height;
      const near = (a: Box) => {
        if (landscape) return;
        expect(Math.abs(a.x - exploreBox.x)).toBeLessThanOrEqual(2);
        expect(Math.abs(a.y - exploreBox.y)).toBeLessThanOrEqual(2);
      };

      // Home -> Capture
      await page.locator('[data-testid="explore-home"]').click();
      await expect(page.locator('.gt-capture')).toBeVisible();
      const captureBox = await measureLogoAndCheckNoOverlap(page);
      near(captureBox);

      // Capture -> Saved
      await page.locator('.gt-capture__button--saved').click();
      await expect(page.locator('.gt-saved')).toBeVisible();
      const savedBox = await measureLogoAndCheckNoOverlap(page);
      near(savedBox);

      // Saved Home logo -> Capture -> Build form
      const savedHomeBtn = page.getByRole('button', { name: t('explore.home') });
      await expect(savedHomeBtn).toBeVisible();
      await savedHomeBtn.click();
      await expect(page.locator('.gt-capture')).toBeVisible();
      await page.locator('.gt-capture__button--build').click();
      await expect(page.locator('.gt-build[data-mode="form"]')).toBeVisible();
      const buildFormBox = await measureLogoAndCheckNoOverlap(page);
      near(buildFormBox);

      // Pin -> Feel
      await page.locator('.gt-build__button--primary').click();
      await page.locator('.gt-build__button', { hasText: /feel/i }).click();
      await expect(page.locator('.gt-build[data-mode="feel"]')).toBeVisible();
      const feelBox = await measureLogoAndCheckNoOverlap(page);
      near(feelBox);
    });
  }

  test('360x640 at 200% font size: Explore and Saved logo stays 48px and does not overlap', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await installPhoneSpies(page);
    await page.goto('/');
    await openSampleFromStart(page, /triangle/i);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    const exploreBox = await measureLogoAndCheckNoOverlap(page);

    await page.locator('[data-testid="explore-home"]').click();
    await page.locator('.gt-capture__button--saved').click();
    await expect(page.locator('.gt-saved')).toBeVisible();
    const savedBox = await measureLogoAndCheckNoOverlap(page);
    expect(Math.abs(savedBox.x - exploreBox.x)).toBeLessThanOrEqual(2);
    expect(Math.abs(savedBox.y - exploreBox.y)).toBeLessThanOrEqual(2);
  });

  for (const lang of ['hi', 'gu'] as const) {
    test(`360x640 in ${lang}: Explore and Saved logo stays 48px and aligned`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 640 });
      await page.addInitScript((l) => {
        window.localStorage.setItem('gt_language', l);
      }, lang);
      await installPhoneSpies(page);
      await page.goto('/');

      // Start -> Capture -> Sample -> Explore
      await page.locator('.gt-start-surface').click();
      await page.locator('.gt-capture__sample-btn--triangle').click();
      await expect(page.locator('canvas.gt-explore__canvas')).toBeVisible();
      const exploreBox = await measureLogoAndCheckNoOverlap(page);

      await page.locator('[data-testid="explore-home"]').click();
      await page.locator('.gt-capture__button--saved').click();
      await expect(page.locator('.gt-saved')).toBeVisible();
      const savedBox = await measureLogoAndCheckNoOverlap(page);
      expect(Math.abs(savedBox.x - exploreBox.x)).toBeLessThanOrEqual(2);
      expect(Math.abs(savedBox.y - exploreBox.y)).toBeLessThanOrEqual(2);
    });
  }
});
