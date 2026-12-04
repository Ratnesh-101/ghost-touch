import { test, expect, type Page } from '@playwright/test';
import { installPhoneSpies } from './support/phoneSpies';
import { openSampleFromStart } from './support/hostProbe';

const ASK_ROUTE = '**/api/v1/ask';

async function openCaptureSettings(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: /Ghost Touch.*begin/i }).click();
  await expect(page.locator('.gt-capture')).toBeVisible();
  await page.locator('.gt-capture__button--settings').click();
  await expect(page.locator('.gt-lab-settings')).toBeVisible();
}

/**
 * The overlay root (.gt-lab-settings) is a fixed, full-viewport layer (inset: 0), so its own top is 0 by design.
 * The visible panel (.gt-lab-settings__sheet) must start below the top and end inside the viewport.
 */
async function expectSettingsPopup(page: Page): Promise<void> {
  const m = await page.evaluate(() => {
    const root = document.querySelector('.gt-lab-settings')!.getBoundingClientRect();
    const panel = document.querySelector('.gt-lab-settings__sheet')!.getBoundingClientRect();
    return {
      root: { x: root.x, y: root.y, w: root.width, h: root.height },
      panelTop: panel.top,
      panelBottom: panel.bottom,
      iw: window.innerWidth,
      ih: window.innerHeight,
    };
  });
  expect(Math.abs(m.root.x)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(m.root.y)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(m.root.w - m.iw)).toBeLessThanOrEqual(1);
  expect(Math.abs(m.root.h - m.ih)).toBeLessThanOrEqual(1);
  expect(m.panelTop).toBeGreaterThan(0);
  expect(m.panelBottom).toBeLessThanOrEqual(m.ih + 1);
}

test.describe('T112 A1: Capture Settings is a fixed popup', () => {
  test('renders .gt-lab-settings as fixed overlay with spooky on and off', async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 839 });

    // Spooky on (default)
    await openCaptureSettings(page);
    const sheet = page.locator('.gt-lab-settings');
    const posOn = await sheet.evaluate((el) => getComputedStyle(el).position);
    expect(posOn).toBe('fixed');
    await expectSettingsPopup(page);

    // Spooky off
    await page.addInitScript(() => {
      window.localStorage.setItem('gt_spooky_enabled', 'false');
    });
    await openCaptureSettings(page);
    const posOff = await sheet.evaluate((el) => getComputedStyle(el).position);
    expect(posOff).toBe('fixed');
    await expectSettingsPopup(page);
  });
});

test.describe('T112 A2: Typing box overlays Back row without shrinking canvas', () => {
  for (const vp of [
    { width: 412, height: 915 },
    { width: 360, height: 640 },
  ]) {
    test(`portrait ${vp.width}x${vp.height}: canvas stays identical on open, send, and recognition none`, async ({
      page,
    }) => {
      await page.setViewportSize(vp);
      await installPhoneSpies(page);
      await page.goto('/');
      await openSampleFromStart(page, /triangle/i);

      const canvas = page.locator('canvas.gt-explore__canvas');
      const baselineBox = await canvas.boundingBox();
      expect(baselineBox).not.toBeNull();

      await page.getByRole('button', { name: 'Ask', exact: true }).click();
      const input = page.locator('#gt-ask-input');
      await expect(input).toBeVisible();
      await expect(input).toBeFocused();

      const openBox = await canvas.boundingBox();
      expect(openBox).not.toBeNull();
      if (baselineBox && openBox) {
        expect(Math.abs(openBox.x - baselineBox.x)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(openBox.y - baselineBox.y)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(openBox.width - baselineBox.width)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(openBox.height - baselineBox.height)).toBeLessThanOrEqual(0.5);
      }

      const inputBox = await input.boundingBox();
      const innerHeight = await page.evaluate(() => window.innerHeight);
      expect(inputBox).not.toBeNull();
      if (inputBox && openBox) {
        expect(inputBox.y).toBeGreaterThanOrEqual(openBox.y + openBox.height - 0.5);
        expect(inputBox.y + inputBox.height).toBeLessThanOrEqual(innerHeight + 1);
      }

      await expect(page.locator('.gt-explore__back')).not.toBeVisible();
      await expect(page.locator('.gt-explore__ask-close')).toBeVisible();

      await page.route(ASK_ROUTE, (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ answer: 'AB is 3 cm.', source: 'ai' }),
        }),
      );
      await input.fill('How long is AB?');
      await page.getByRole('button', { name: 'Send', exact: true }).click();

      await expect(page.locator('form.gt-explore__ask-form')).toHaveCount(0);
      await expect(page.locator('.gt-explore__back')).toBeVisible();

      const afterSendBox = await canvas.boundingBox();
      if (baselineBox && afterSendBox) {
        expect(Math.abs(afterSendBox.width - baselineBox.width)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(afterSendBox.height - baselineBox.height)).toBeLessThanOrEqual(0.5);
      }

      // Mount with recognition: 'none'
      const pageNone = await page.context().newPage();
      await pageNone.setViewportSize(vp);
      await installPhoneSpies(pageNone, { recognition: 'none' });
      await pageNone.goto('/');
      await openSampleFromStart(pageNone, /triangle/i);
      const noneBox = await pageNone.locator('canvas.gt-explore__canvas').boundingBox();
      await pageNone.close();

      expect(noneBox).not.toBeNull();
      if (baselineBox && noneBox) {
        expect(Math.abs(noneBox.width - baselineBox.width)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(noneBox.height - baselineBox.height)).toBeLessThanOrEqual(0.5);
      }
    });
  }

  test('landscape 832x384: canvas does not change when typing box opens', async ({ page }) => {
    await page.setViewportSize({ width: 832, height: 384 });
    await installPhoneSpies(page);
    await page.goto('/');
    await openSampleFromStart(page, /triangle/i);

    const canvas = page.locator('canvas.gt-explore__canvas');
    const before = await canvas.boundingBox();
    expect(before).not.toBeNull();

    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    await expect(page.locator('#gt-ask-input')).toBeFocused();

    const after = await canvas.boundingBox();
    expect(after).not.toBeNull();
    if (before && after) {
      expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(after.width - before.width)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(after.height - before.height)).toBeLessThanOrEqual(0.5);
    }
  });
});

test.describe('T112 A3: Brand mark tile and no moon overlap', () => {
  test('mark is 48x48, aligned with Settings, avoids spooky frame SVGs, and canvas matches spooky off', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 412, height: 915 });
    await installPhoneSpies(page);
    await page.goto('/');
    await openSampleFromStart(page, /triangle/i);

    const mark = page.locator('[data-testid="gt-logo-mark"]');
    const settingsBtn = page.locator('.gt-settings-launcher__button');
    const markBox = await mark.boundingBox();
    const settingsBox = await settingsBtn.boundingBox();

    expect(markBox).not.toBeNull();
    expect(settingsBox).not.toBeNull();
    if (markBox && settingsBox) {
      expect(Math.abs(markBox.width - 48)).toBeLessThanOrEqual(1);
      expect(Math.abs(markBox.height - 48)).toBeLessThanOrEqual(1);
      const markCenterY = markBox.y + markBox.height / 2;
      const settingsCenterY = settingsBox.y + settingsBox.height / 2;
      expect(Math.abs(markCenterY - settingsCenterY)).toBeLessThanOrEqual(4);
    }

    const frameSvgs = page.locator('[data-testid="spooky-explore-frame"] svg');
    const count = await frameSvgs.count();
    for (let i = 0; i < count; i++) {
      const svgBox = await frameSvgs.nth(i).boundingBox();
      if (markBox && svgBox) {
        const intersects =
          markBox.x < svgBox.x + svgBox.width &&
          markBox.x + markBox.width > svgBox.x &&
          markBox.y < svgBox.y + svgBox.height &&
          markBox.y + markBox.height > svgBox.y;
        expect(intersects).toBe(false);
      }
    }

    const spookyOnCanvas = await page.locator('canvas.gt-explore__canvas').boundingBox();

    const pageOff = await page.context().newPage();
    await pageOff.setViewportSize({ width: 412, height: 915 });
    await pageOff.addInitScript(() => {
      window.localStorage.setItem('gt_spooky_enabled', 'false');
    });
    await installPhoneSpies(pageOff);
    await pageOff.goto('/');
    await openSampleFromStart(pageOff, /triangle/i);
    const spookyOffCanvas = await pageOff.locator('canvas.gt-explore__canvas').boundingBox();
    await pageOff.close();

    expect(spookyOnCanvas).not.toBeNull();
    expect(spookyOffCanvas).not.toBeNull();
    if (spookyOnCanvas && spookyOffCanvas) {
      expect(Math.abs(spookyOnCanvas.width - spookyOffCanvas.width)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(spookyOnCanvas.height - spookyOffCanvas.height)).toBeLessThanOrEqual(0.5);
    }
  });
});

test.describe('T112 A4: Read all chip and StatusSheet', () => {
  async function expectReadAllChipGeometry(page: Page): Promise<void> {
    const chip = page.locator('button.gt-explore__status-open');
    await expect(chip).toBeVisible();
    const chipBox = await chip.boundingBox();
    const containerBox = await page.locator('.gt-explore__canvas-container').boundingBox();
    const viewport = await page.evaluate(() => ({
      w: window.innerWidth,
      h: window.innerHeight,
    }));

    expect(chipBox).not.toBeNull();
    expect(containerBox).not.toBeNull();
    if (chipBox && containerBox) {
      expect(chipBox.height).toBeGreaterThanOrEqual(47.5);
      expect(chipBox.x).toBeGreaterThanOrEqual(0);
      expect(chipBox.y).toBeGreaterThanOrEqual(0);
      expect(chipBox.x + chipBox.width).toBeLessThanOrEqual(viewport.w + 1);
      expect(chipBox.y + chipBox.height).toBeLessThanOrEqual(containerBox.y + 1);
    }
  }

  test('412x915: Read all chip opens sheet with full message and canvas stays identical', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 412, height: 915 });
    await installPhoneSpies(page);
    await page.goto('/');
    await openSampleFromStart(page, /triangle/i);

    const canvas = page.locator('canvas.gt-explore__canvas');
    const before = await canvas.boundingBox();
    expect(before).not.toBeNull();

    const chip = page.locator('button.gt-explore__status-open');
    await expect(chip).toBeVisible();
    const chipBox = await chip.boundingBox();
    expect(chipBox).not.toBeNull();
    if (chipBox) {
      expect(chipBox.width).toBeGreaterThanOrEqual(47.5);
      expect(chipBox.height).toBeGreaterThanOrEqual(47.5);
    }

    await chip.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Swipe down with two fingers');

    const during = await canvas.boundingBox();
    if (before && during) {
      expect(Math.abs(during.width - before.width)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(during.height - before.height)).toBeLessThanOrEqual(0.5);
    }

    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(dialog).toHaveCount(0);

    const after = await canvas.boundingBox();
    if (before && after) {
      expect(Math.abs(after.width - before.width)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(after.height - before.height)).toBeLessThanOrEqual(0.5);
    }
  });

  test('landscape 832x384: Read all chip is >= 48px high, inside viewport, above canvas', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 832, height: 384 });
    await installPhoneSpies(page);
    await page.goto('/');
    await openSampleFromStart(page, /triangle/i);

    const isClipped = await page
      .locator('.gt-explore__status')
      .evaluate((p) => p.scrollHeight > p.clientHeight + 1);

    if (isClipped) {
      await expect(page.locator('.gt-explore__status-card')).toHaveClass(
        /gt-explore__status-card--clipped/,
      );
      await expectReadAllChipGeometry(page);
    } else {
      await expect(page.locator('.gt-explore__status-card')).not.toHaveClass(
        /gt-explore__status-card--clipped/,
      );
      await expect(page.locator('button.gt-explore__status-open')).toHaveCount(0);
    }

    // A low-vision student with 200% text: now the message is clipped and the chip must appear.
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));

    await expectReadAllChipGeometry(page);
  });
});

test.describe('T112 A5: Disabled footer buttons show hatch without fading', () => {
  test('while listening, Where am I is disabled with hatch and opacity 1; Ask stays unhatched', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 412, height: 915 });
    await page.addInitScript(() => {
      class HangingRecognition {
        lang = 'en-US';
        interimResults = false;
        maxAlternatives = 1;
        continuous = false;
        onresult: unknown = null;
        onerror: unknown = null;
        onend: unknown = null;
        start(): void {
          // Intentionally never fires to keep listening active
        }
        stop(): void {}
        abort(): void {}
      }
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition = HangingRecognition;
      (window as unknown as Record<string, unknown>).SpeechRecognition = HangingRecognition;
    });

    await page.goto('/');
    await openSampleFromStart(page, /triangle/i);

    const askBtn = page.locator('.gt-explore__ask');
    const whereAmIBtn = page.locator('.gt-explore__where-am-i');
    await askBtn.click();

    await expect(whereAmIBtn).toBeDisabled();
    const whereStyles = await whereAmIBtn.evaluate((el) => {
      const s = getComputedStyle(el);
      return { bgImg: s.backgroundImage, opacity: s.opacity };
    });
    expect(whereStyles.bgImg).toContain('repeating-linear-gradient');
    expect(whereStyles.opacity).toBe('1');

    const askStyles = await askBtn.evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(askStyles).not.toContain('repeating-linear-gradient');
  });
});
