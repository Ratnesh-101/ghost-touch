import { test, expect } from '@playwright/test';
import { t } from '../src/i18n';
import {
  clearSpies,
  expectSpoken,
  installPhoneSpies,
} from './support/phoneSpies';

/**
 * End-to-end tests for Spooky Effects / Halloween Creature Theme (Requirement 56, task 97, lane S4 e2e).
 *
 * Rules:
 * - Halloween lives in the creature, never the user; blindness is never the joke; accessibility first.
 * - Default ON, disabled when VITE_FEATURE_SPOOKY is exactly "0" or when switched off in Settings
 *   (localStorage gt_spooky_enabled "false"; unset means on); Simple preset turns it off.
 * - When active, class gt-spooky is added to the html element; all spooky CSS is scoped under html.gt-spooky.
 * - Decorative elements have aria-hidden="true", pointer-events: none, and sit behind content (z-index below it).
 * - prefers-reduced-motion freezes all motion (static end state).
 * - No animation/transition changes luminance faster than 3 per second (minimum 334 ms duration; looping >= 2000 ms).
 * - All controls are at least 48 px and unobstructed by decorative elements.
 * - ariaSnapshot of Start and Capture is identical with spooky on and off.
 * - Explore screen has only the decorative SpookyExploreFrame behind the canvas (aria-hidden, pointer-events: none, z-index: -1), leaving the canvas and controls unchanged.
 * - No AudioContext is created before the first click.
 * - When VITE_FEATURE_SPOOKY is "0", asserts gt-spooky is absent and no spooky elements exist, skipping effect tests.
 */

const SPOOKY_ENV = process.env.VITE_FEATURE_SPOOKY;
const isSpookyDisabledByEnv = SPOOKY_ENV === '0';

test.describe('Spooky lab disabled via build env (VITE_FEATURE_SPOOKY="0")', () => {
  test('when VITE_FEATURE_SPOOKY is "0", gt-spooky class is absent and no fog or spooky decorative element exists anywhere', async ({
    page,
  }) => {
    test.skip(!isSpookyDisabledByEnv, 'Runs only when VITE_FEATURE_SPOOKY is "0"');

    await page.goto('/');

    // 1. Assert gt-spooky class is absent on html
    await expect(page.locator('html')).not.toHaveClass(/(^|\s)gt-spooky(\s|$)/);

    // 2. Assert no fog or spooky decorative element exists anywhere in the DOM
    const spookyElements = page.locator(
      '[class*="spooky"], [class*="fog"], [data-spooky], .gt-spooky-fog, .gt-spooky-web, .gt-spooky-arc, .gt-spooky-lamp, #lab-settings-spooky-switch'
    );
    await expect(spookyElements).toHaveCount(0);
  });
});

test.describe('Spooky lab effects (Requirement 56, Lane S4 e2e)', () => {
  test('html has class gt-spooky by default and loses it when localStorage gt_spooky_enabled is false', async ({
    page,
  }) => {
    test.skip(isSpookyDisabledByEnv, 'VITE_FEATURE_SPOOKY is "0"');
    await installPhoneSpies(page);

    // 1. By default (unset localStorage), html element has class gt-spooky
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/(^|\s)gt-spooky(\s|$)/);

    // 2. When localStorage gt_spooky_enabled is "false", html loses class gt-spooky
    await page.addInitScript(() => {
      window.localStorage.setItem('gt_spooky_enabled', 'false');
    });
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/(^|\s)gt-spooky(\s|$)/);
  });

  test('the Settings switch turns it off in one tap and the setting persists across reload', async ({
    page,
  }) => {
    test.skip(isSpookyDisabledByEnv, 'VITE_FEATURE_SPOOKY is "0"');
    await installPhoneSpies(page);
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/(^|\s)gt-spooky(\s|$)/);

    // Navigate to Capture by clicking Start surface
    await clearSpies(page);
    await page.locator('.gt-start-surface').click();
    await expect(page.locator('.gt-capture')).toBeVisible();

    // Open Settings modal sheet
    await page.locator('.gt-capture__button--settings').click();
    await expect(page.getByRole('dialog')).toBeVisible();

    // Locate the spooky effects switch
    const spookySwitch = page.locator('#lab-settings-spooky-switch');
    await expect(spookySwitch).toBeVisible();
    await expect(spookySwitch).toBeChecked();

    // Turn off in one tap
    await clearSpies(page);
    await spookySwitch.click();

    // 1. Immediately removes gt-spooky class from html without reload
    await expect(page.locator('html')).not.toHaveClass(/(^|\s)gt-spooky(\s|$)/);

    // 2. Spoken confirmation of state change
    await expectSpoken(page, t('settings.spooky.off'));

    // 3. Stored setting in localStorage is "false"
    const stored = await page.evaluate(() => window.localStorage.getItem('gt_spooky_enabled'));
    expect(stored).toBe('false');

    // 4. Switch visually reflects unchecked state
    await expect(spookySwitch).not.toBeChecked();

    // 5. Setting persists across reload
    await page.reload();
    await expect(page.locator('html')).not.toHaveClass(/(^|\s)gt-spooky(\s|$)/);
    const storedAfterReload = await page.evaluate(() => window.localStorage.getItem('gt_spooky_enabled'));
    expect(storedAfterReload).toBe('false');
  });

  test('with emulateMedia reducedMotion reduce there are no running CSS animations on Start, Capture and Settings (document.getAnimations() filtered to spooky)', async ({
    page,
  }) => {
    test.skip(isSpookyDisabledByEnv, 'VITE_FEATURE_SPOOKY is "0"');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await installPhoneSpies(page);

    const getRunningSpookyAnimations = async (): Promise<number> => {
      return page.evaluate(() => {
        const anims = document.getAnimations();
        return anims.filter((anim) => {
          if (anim.playState !== 'running') return false;
          const name = (anim as CSSAnimation).animationName || '';
          const target = (anim.effect as KeyframeEffect | null)?.target;
          const targetEl = target instanceof Element ? target : null;
          const targetClass = targetEl ? (targetEl.className || '') : '';
          const isSpookyName = /spooky|fog|lamp|arc|web|glow|ghost/i.test(name);
          const isSpookyTarget =
            (typeof targetClass === 'string' && /spooky|fog|lamp|arc|web/i.test(targetClass)) ||
            (targetEl !== null && targetEl.closest('[class*="spooky"], [class*="fog"], [data-spooky]') !== null);
          return isSpookyName || isSpookyTarget;
        }).length;
      });
    };

    // 1. Start screen
    await page.goto('/');
    await expect(page.locator('.gt-start-surface')).toBeVisible();
    expect(await getRunningSpookyAnimations()).toBe(0);

    // 2. Capture screen
    await page.locator('.gt-start-surface').click();
    await expect(page.locator('.gt-capture')).toBeVisible();
    expect(await getRunningSpookyAnimations()).toBe(0);

    // 3. Settings sheet
    await page.locator('.gt-capture__button--settings').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await getRunningSpookyAnimations()).toBe(0);
  });

  test('luminance-flash sampling every 50 ms for 3 s of the Start screen after a tap shows at most 3 transitions per second', async ({
    page,
  }) => {
    test.skip(isSpookyDisabledByEnv, 'VITE_FEATURE_SPOOKY is "0"');
    await installPhoneSpies(page);
    await page.goto('/');
    await expect(page.locator('.gt-start-surface')).toBeVisible();

    // Start sampling loop concurrently with the tap
    const samplePromise = page.evaluate(async () => {
      const sampleDurationMs = 3000;
      const intervalMs = 50;
      const samples: number[] = [];

      const surface = document.querySelector('.gt-start-surface') || document.body;
      const startTime = performance.now();

      const parseRgba = (colorStr: string) => {
        const match = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (!match) return { r: 11, g: 14, b: 12, a: 1 };
        return {
          r: parseInt(match[1], 10),
          g: parseInt(match[2], 10),
          b: parseInt(match[3], 10),
          a: match[4] !== undefined ? parseFloat(match[4]) : 1,
        };
      };

      const relLuminance = (r: number, g: number, b: number) => {
        const [rs, gs, bs] = [r, g, b].map((c) => {
          const s = c / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
      };

      while (performance.now() - startTime < sampleDurationMs) {
        const style = window.getComputedStyle(surface);
        const beforeStyle = window.getComputedStyle(surface, '::before');
        const bg = parseRgba(style.backgroundColor);
        const beforeBg = parseRgba(beforeStyle.backgroundColor);
        const opacity = parseFloat(style.opacity || '1') * parseFloat(beforeStyle.opacity || '1');
        const lum = (relLuminance(bg.r, bg.g, bg.b) * bg.a + relLuminance(beforeBg.r, beforeBg.g, beforeBg.b) * beforeBg.a) * opacity;
        samples.push(lum);
        await new Promise((r) => setTimeout(r, intervalMs));
      }

      // Count transitions where luminance delta exceeds the WCAG flash threshold (0.05)
      let transitions = 0;
      let direction = 0;
      let lastExtremum = samples[0] ?? 0;

      for (let i = 1; i < samples.length; i++) {
        const diff = samples[i] - lastExtremum;
        if (direction >= 0 && diff < -0.05) {
          transitions++;
          direction = -1;
          lastExtremum = samples[i];
        } else if (direction <= 0 && diff > 0.05) {
          transitions++;
          direction = 1;
          lastExtremum = samples[i];
        } else if (direction === 1 && samples[i] > lastExtremum) {
          lastExtremum = samples[i];
        } else if (direction === -1 && samples[i] < lastExtremum) {
          lastExtremum = samples[i];
        }
      }

      const elapsedSeconds = (performance.now() - startTime) / 1000;
      return {
        samplesCount: samples.length,
        transitions,
        transitionsPerSecond: transitions / Math.max(1, elapsedSeconds),
      };
    });

    // Execute tap on Start surface
    await page.locator('.gt-start-surface').click();

    const { samplesCount, transitionsPerSecond } = await samplePromise;
    expect(samplesCount).toBeGreaterThanOrEqual(45);
    expect(transitionsPerSecond).toBeLessThanOrEqual(3);
  });

  test('all buttons are at least 48 px and elementFromPoint at each control centre returns that control with spooky on', async ({
    page,
  }) => {
    test.skip(isSpookyDisabledByEnv, 'VITE_FEATURE_SPOOKY is "0"');
    await installPhoneSpies(page);

    /**
     * Checks every visible, non-aria-hidden control on the topmost layer:
     * - When a dialog is open, only controls inside the dialog are checked (the dialog is the
     *   topmost layer; Capture-screen controls are intentionally covered by the backdrop).
     * - Each control is scrolled into the viewport before elementFromPoint so controls that the
     *   dialog pushes out of scroll-view are still tested.
     * - The 48 px and "elementFromPoint returns that control" assertions are both kept.
     */
    const checkScreenControls = async (screenName: string) => {
      // Collect the scroll-and-test results one control at a time (can't scroll inside evaluate).
      const ctrlHandles = await page.evaluate(() => {
        const selector = 'button:not([disabled]), [role="button"], [role="switch"]';
        const dialog = document.querySelector('[role="dialog"]');
        // When a dialog is open, restrict to controls inside it (the topmost interactive layer).
        const root: Element = dialog ?? document.body;
        const controls = Array.from(root.querySelectorAll<Element>(selector));
        return controls
          .filter((ctrl) => {
            if (ctrl.closest('[aria-hidden="true"]')) return false;
            const style = window.getComputedStyle(ctrl);
            if (style.display === 'none' || style.visibility === 'hidden') return false;
            const rect = ctrl.getBoundingClientRect();
            if (rect.width <= 1 || rect.height <= 1) return false;
            return true;
          })
          .map((ctrl, idx) => {
            const rect = ctrl.getBoundingClientRect();
            return { idx, tagName: ctrl.tagName, className: (ctrl as HTMLElement).className, width: rect.width, height: rect.height };
          });
      });

      const problems: string[] = [];
      for (const { tagName, className, width, height } of ctrlHandles) {
        // 48 px check (uses dimensions already captured, which are pre-scroll but reliable for size).
        if (width < 47.5 || height < 47.5) {
          problems.push(`Target under 48px: ${tagName}.${className} (${width.toFixed(1)}x${height.toFixed(1)})`);
        }
      }

      // elementFromPoint: scroll each control into view, then check.
      const efpProblems = await page.evaluate(() => {
        const selector = 'button:not([disabled]), [role="button"], [role="switch"]';
        const dialog = document.querySelector('[role="dialog"]');
        const root: Element = dialog ?? document.body;
        const controls = Array.from(root.querySelectorAll<Element>(selector)).filter((ctrl) => {
          if (ctrl.closest('[aria-hidden="true"]')) return false;
          const style = window.getComputedStyle(ctrl);
          if (style.display === 'none' || style.visibility === 'hidden') return false;
          const rect = ctrl.getBoundingClientRect();
          if (rect.width <= 1 || rect.height <= 1) return false;
          return true;
        });

        const out: string[] = [];
        for (const ctrl of controls) {
          // Scroll the control into the viewport so its centre is visible to elementFromPoint.
          ctrl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          const rect = ctrl.getBoundingClientRect();
          const cx = Math.round(rect.left + rect.width / 2);
          const cy = Math.round(rect.top + rect.height / 2);
          // Skip controls whose centre is still outside the viewport after scrolling.
          if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight) continue;
          const topEl = document.elementFromPoint(cx, cy);
          if (!topEl || (!ctrl.contains(topEl) && topEl !== ctrl)) {
            out.push(
              `elementFromPoint at (${cx}, ${cy}) returned <${topEl?.tagName} class="${topEl?.className}"> instead of <${ctrl.tagName} class="${ctrl.className}">`
            );
          }
        }
        return out;
      });
      problems.push(...efpProblems);

      expect(problems, `Control problems found on ${screenName}`).toEqual([]);
    };

    // 1. Start screen
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/(^|\s)gt-spooky(\s|$)/);
    await checkScreenControls('Start');

    // 2. Capture screen
    await page.locator('.gt-start-surface').click();
    await expect(page.locator('.gt-capture')).toBeVisible();
    await checkScreenControls('Capture');

    // 3. Settings sheet — only dialog controls are checked; Capture controls behind the backdrop
    //    are intentionally excluded (they are covered by the modal layer, not broken).
    await page.locator('.gt-capture__button--settings').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await checkScreenControls('Settings');
  });

  test('the ariaSnapshot of Start and Capture is identical with spooky on and off', async ({
    page,
  }) => {
    test.skip(isSpookyDisabledByEnv, 'VITE_FEATURE_SPOOKY is "0"');
    await installPhoneSpies(page);

    // --- Start screen ---
    // 1. With spooky ON (default; no initScript yet, so localStorage is unset = ON)
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/(^|\s)gt-spooky(\s|$)/);
    const startAriaOn = await page.locator('.gt-start-surface').ariaSnapshot();

    // --- Capture screen: take the spooky-ON snapshot before adding any initScript ---
    // addInitScript persists for every subsequent page.goto, so we capture the ON state
    // while still on the clean initial load (no initScript registered yet).
    await page.locator('.gt-start-surface').click();
    await expect(page.locator('.gt-capture')).toBeVisible();
    const captureAriaOn = await page.locator('.gt-capture').ariaSnapshot();

    // 2. With spooky OFF — register initScript that sets localStorage before every navigation,
    //    then reload. All subsequent page.goto calls will also run this script.
    await page.addInitScript(() => {
      window.localStorage.setItem('gt_spooky_enabled', 'false');
    });
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/(^|\s)gt-spooky(\s|$)/);
    const startAriaOff = await page.locator('.gt-start-surface').ariaSnapshot();

    expect(startAriaOn).toBe(startAriaOff);

    // --- Capture screen: spooky OFF (the initScript keeps it off across this navigation) ---
    await page.locator('.gt-start-surface').click();
    await expect(page.locator('.gt-capture')).toBeVisible();
    const captureAriaOff = await page.locator('.gt-capture').ariaSnapshot();

    expect(captureAriaOn).toBe(captureAriaOff);
  });

  test('the Explore frame is decorative, behind the canvas and leaves Explore styles unchanged', async ({
    page,
  }) => {
    test.skip(isSpookyDisabledByEnv, 'VITE_FEATURE_SPOOKY is "0"');
    await installPhoneSpies(page);
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/(^|\s)gt-spooky(\s|$)/);

    // Enter Explore via triangle sample
    await page.locator('.gt-start-surface').click();
    await page.getByRole('button', { name: /triangle/i }).first().click();
    await expect(page.locator('canvas.gt-explore__canvas')).toBeVisible();

    // 1. Frame exists, is aria-hidden, pointer-events: none, z-index: -1
    const frame = page.locator('[data-testid="spooky-explore-frame"]');
    await expect(frame).toHaveCount(1);
    await expect(frame).toHaveAttribute('aria-hidden', 'true');
    const frameStyles = await frame.evaluate((el) => {
      const s = window.getComputedStyle(el);
      return { pointerEvents: s.pointerEvents, zIndex: s.zIndex };
    });
    expect(frameStyles.pointerEvents).toBe('none');
    expect(frameStyles.zIndex).toBe('-1');

    // 2. Canvas pseudo-elements have no decorative content
    const canvasPseudo = await page.evaluate(() => {
      const canvas = document.querySelector('canvas.gt-explore__canvas');
      if (!canvas) return { before: 'none', after: 'none' };
      const before = window.getComputedStyle(canvas, '::before').content;
      const after = window.getComputedStyle(canvas, '::after').content;
      return { before, after };
    });
    expect(canvasPseudo.before === 'none' || canvasPseudo.before === 'normal' || canvasPseudo.before === '""').toBe(true);

    // 3. HUD and status card inside Explore have no spooky elements
    const hudSpooky = page.locator('.gt-hud [class*="spooky"], .gt-explore__status-card [class*="spooky"]');
    await expect(hudSpooky).toHaveCount(0);

    // 4. Tapping canvas centre still hits the canvas
    const canvasBoxOn = await page.locator('canvas.gt-explore__canvas').boundingBox();
    expect(canvasBoxOn).not.toBeNull();
    const cx = canvasBoxOn!.x + canvasBoxOn!.width / 2;
    const cy = canvasBoxOn!.y + canvasBoxOn!.height / 2;
    const hitIsCanvas = await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.classList.contains('gt-explore__canvas') ?? false,
      { x: cx, y: cy },
    );
    expect(hitIsCanvas).toBe(true);

    const canvasStylesOn = await page.locator('canvas.gt-explore__canvas').evaluate((el) => {
      const s = window.getComputedStyle(el);
      return { width: s.width, height: s.height, filter: s.filter, opacity: s.opacity };
    });

    // 5. Toggle spooky off and compare canvas bounding box & computed styles
    await page.addInitScript(() => {
      window.localStorage.setItem('gt_spooky_enabled', 'false');
    });
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/(^|\s)gt-spooky(\s|$)/);
    await page.locator('.gt-start-surface').click();
    await page.getByRole('button', { name: /triangle/i }).first().click();
    await expect(page.locator('canvas.gt-explore__canvas')).toBeVisible();
    await expect(page.locator('[data-testid="spooky-explore-frame"]')).toHaveCount(0);

    const canvasBoxOff = await page.locator('canvas.gt-explore__canvas').boundingBox();
    const canvasStylesOff = await page.locator('canvas.gt-explore__canvas').evaluate((el) => {
      const s = window.getComputedStyle(el);
      return { width: s.width, height: s.height, filter: s.filter, opacity: s.opacity };
    });
    expect(canvasBoxOn).toEqual(canvasBoxOff);
    expect(canvasStylesOn).toEqual(canvasStylesOff);
  });

  test('no AudioContext is created before the first click', async ({
    page,
  }) => {
    test.skip(isSpookyDisabledByEnv, 'VITE_FEATURE_SPOOKY is "0"');

    // Instrument AudioContext constructor tracking before loading the page
    await page.addInitScript(() => {
      (window as unknown as { __audioContextCreatedCount: number }).__audioContextCreatedCount = 0;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ProxyCtx = function (this: AudioContext, ...args: unknown[]) {
          (window as unknown as { __audioContextCreatedCount: number }).__audioContextCreatedCount++;
          return new (AudioCtx as unknown as { new (...a: unknown[]): AudioContext })(...args);
        };
        ProxyCtx.prototype = AudioCtx.prototype;
        window.AudioContext = ProxyCtx as unknown as typeof AudioContext;
        if ((window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) {
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext = ProxyCtx as unknown as typeof AudioContext;
        }
      }
    });

    await page.goto('/');
    await expect(page.locator('.gt-start-surface')).toBeVisible();

    // Before first click: zero AudioContext instances must exist
    const createdBeforeClick = await page.evaluate(
      () => (window as unknown as { __audioContextCreatedCount?: number }).__audioContextCreatedCount ?? 0
    );
    expect(createdBeforeClick).toBe(0);

    // Click Start surface to perform gesture unlock
    await page.locator('.gt-start-surface').click();
    await expect(page.locator('.gt-capture')).toBeVisible();

    // After first click: AudioContext is unlocked
    const createdAfterClick = await page.evaluate(
      () => (window as unknown as { __audioContextCreatedCount?: number }).__audioContextCreatedCount ?? 0
    );
    expect(createdAfterClick).toBeGreaterThanOrEqual(1);
  });
});
