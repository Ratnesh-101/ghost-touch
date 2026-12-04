import { test, expect } from '@playwright/test';
import { installPhoneSpies, expectSpoken } from './support/phoneSpies';
import { openSampleFromStart } from './support/hostProbe';

test.describe('Graph landmarks in Explore', () => {
  test('Sine sample: "how many peaks" speaks and shows the count with no console errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await installPhoneSpies(page);
    await page.goto('/');
    await openSampleFromStart(page, /sine/i);

    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    const input = page.locator('#gt-ask-input');
    await expect(input).toBeVisible();
    await input.fill('how many peaks');
    await page.getByRole('button', { name: 'Send', exact: true }).click();

    await expect(page.locator('form.gt-explore__ask-form')).toHaveCount(0);
    await expect(page.locator('.gt-explore__status')).toContainText('There is 1 peak.');
    await expectSpoken(page, 'There is 1 peak.');
    expect(consoleErrors).toEqual([]);
  });

  test('Sine sample with Guide on: "next peak" starts guidance with no console errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.addInitScript(() => {
      window.localStorage.setItem('gt_guide_enabled', 'true');
    });
    await installPhoneSpies(page);
    await page.goto('/');
    await openSampleFromStart(page, /sine/i);

    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    const input = page.locator('#gt-ask-input');
    await expect(input).toBeVisible();
    await input.fill('next peak');
    await page.getByRole('button', { name: 'Send', exact: true }).click();

    await expect(page.locator('form.gt-explore__ask-form')).toHaveCount(0);
    await expect(page.locator('main.gt-explore')).toHaveClass(/gt-explore--guiding/);
    await expect(page.locator('.gt-explore__status')).toContainText('Guiding to peak 1 of 1.');
    await expectSpoken(page, 'Guiding to peak 1 of 1.');
    expect(consoleErrors).toEqual([]);
  });
});
