import { test, expect } from '@playwright/test';

/**
 * T113: System Back from Capture, Saved/Build history stack, and 320 px topbar layout.
 * Written for the reviewer's Playwright run.
 */
test.describe('T113: System Back and topbar layout', () => {
  test('Start -> Capture -> goBack returns to Start', async ({ page }) => {
    await page.goto('/');
    await page.locator('.gt-start-surface').click();
    await expect(page.locator('.gt-capture')).toBeVisible();

    await page.goBack();
    await expect(page.locator('.gt-start-surface')).toBeVisible();
  });

  test('Capture -> Saved -> goBack -> Capture -> goBack -> Start', async ({ page }) => {
    await page.goto('/');
    await page.locator('.gt-start-surface').click();
    await expect(page.locator('.gt-capture')).toBeVisible();

    await page.getByRole('button', { name: 'Saved diagrams' }).click();
    await expect(page.locator('.gt-saved')).toBeVisible();

    await page.goBack();
    await expect(page.locator('.gt-capture')).toBeVisible();

    await page.goBack();
    await expect(page.locator('.gt-start-surface')).toBeVisible();
  });

  test('Capture -> Build -> on-screen Back -> goBack -> Start', async ({ page }) => {
    await page.goto('/');
    await page.locator('.gt-start-surface').click();
    await expect(page.locator('.gt-capture')).toBeVisible();

    await page.getByRole('button', { name: 'Make my own graph' }).click();
    await expect(page.locator('[data-testid="build-root"]')).toBeVisible();

    await page.locator('.gt-build__header .gt-build__button').click();
    await expect(page.locator('.gt-capture')).toBeVisible();

    await page.goBack();
    await expect(page.locator('.gt-start-surface')).toBeVisible();
  });

  test('Saved and Build at 320 px have no horizontal scroll and Back >= 48x48', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await page.locator('.gt-start-surface').click();
    await expect(page.locator('.gt-capture')).toBeVisible();

    // Check Saved at 320 px
    await page.getByRole('button', { name: 'Saved diagrams' }).click();
    await expect(page.locator('.gt-saved')).toBeVisible();
    const savedOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(savedOverflow).toBe(false);
    const savedBackBox = await page.locator('.gt-saved__back').boundingBox();
    expect(savedBackBox).not.toBeNull();
    expect(savedBackBox!.width).toBeGreaterThanOrEqual(48);
    expect(savedBackBox!.height).toBeGreaterThanOrEqual(48);

    // Return to Capture and check Build at 320 px
    await page.locator('.gt-saved__back').click();
    await expect(page.locator('.gt-capture')).toBeVisible();

    await page.getByRole('button', { name: 'Make my own graph' }).click();
    await expect(page.locator('[data-testid="build-root"]')).toBeVisible();
    const buildOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(buildOverflow).toBe(false);
    const buildBackBox = await page.locator('.gt-build__header .gt-build__button').boundingBox();
    expect(buildBackBox).not.toBeNull();
    expect(buildBackBox!.width).toBeGreaterThanOrEqual(48);
    expect(buildBackBox!.height).toBeGreaterThanOrEqual(48);
  });
});
