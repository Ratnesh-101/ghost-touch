import { test, expect, type Page } from '@playwright/test';
import { installPhoneSpies } from './support/phoneSpies';

const VIEWPORTS = [
  { name: 'Pixel 7', width: 412, height: 915 },
  { name: '360x640', width: 360, height: 640 },
] as const;

const isSpookyDisabledByEnv = process.env.VITE_FEATURE_SPOOKY === '0';

async function openExploreTriangle(page: Page): Promise<void> {
  await page.goto('/');
  const startBtn = page.locator('.gt-start-surface');
  await expect(startBtn).toBeVisible();
  await startBtn.click();

  const triangleBtn = page.getByRole('button', { name: /triangle/i });
  await expect(triangleBtn).toBeVisible();
  await triangleBtn.click();

  await expect(page.locator('canvas.gt-explore__canvas')).toBeVisible();
}

for (const vp of VIEWPORTS) {
  test.describe(`T115 Spooky (${vp.name})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test.beforeEach(() => {
      test.skip(isSpookyDisabledByEnv, 'VITE_FEATURE_SPOOKY is "0"');
    });

    test.describe('Intro fog strip (fresh install)', () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test('intro fog covers beyond both horizontal edges at 400, 1200, 2500 and 4500 ms', async ({ page }) => {
        await installPhoneSpies(page);
        await page.clock.install();
        await page.goto('/');

        await page.locator('.gt-start-surface').click();
        await expect(page.locator('.gt-intro__fog')).toBeVisible();

        const checkpoints = [400, 1200, 2500, 4500];
        let elapsed = 0;
        for (const targetMs of checkpoints) {
          await page.clock.runFor(targetMs - elapsed);
          elapsed = targetMs;

          const metrics = await page.evaluate(() => {
            const fog = document.querySelector('.gt-intro__fog');
            const rect = fog?.getBoundingClientRect();
            return {
              left: rect?.left ?? 0,
              right: rect?.right ?? 0,
              innerWidth: window.innerWidth,
              scrollWidth: document.documentElement.scrollWidth,
            };
          });

          expect(metrics.left).toBeLessThanOrEqual(-8);
          expect(metrics.right).toBeGreaterThanOrEqual(metrics.innerWidth + 8);
          expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
        }
      });
    });

    test('Capture and Explore fog layers cover beyond both horizontal edges without overflow', async ({ page }) => {
      await installPhoneSpies(page);
      await page.goto('/');
      await page.locator('.gt-start-surface').click();
      await expect(page.locator('.gt-capture')).toBeVisible();

      const captureMetrics = await page.evaluate(() => {
        const capture = document.querySelector('.gt-capture');
        const before = capture ? window.getComputedStyle(capture, '::before') : null;
        const matrix = before?.transform && before.transform !== 'none' ? new DOMMatrix(before.transform) : new DOMMatrix();
        const beforeLeft = (before ? parseFloat(before.left) : 0) + matrix.m41;
        const beforeRight = window.innerWidth - (before ? parseFloat(before.right) : 0) + matrix.m41;

        const fogBack = document.querySelector('.gt-spooky-scene__fog-back')?.getBoundingClientRect();
        const fogFront = document.querySelector('.gt-spooky-scene__fog-front')?.getBoundingClientRect();
        return {
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          beforeLeft,
          beforeRight,
          fogBackLeft: fogBack?.left ?? 0,
          fogBackRight: fogBack?.right ?? 0,
          fogFrontLeft: fogFront?.left ?? 0,
          fogFrontRight: fogFront?.right ?? 0,
        };
      });

      expect(captureMetrics.beforeLeft).toBeLessThanOrEqual(-8);
      expect(captureMetrics.beforeRight).toBeGreaterThanOrEqual(captureMetrics.innerWidth + 8);
      expect(captureMetrics.fogBackLeft).toBeLessThanOrEqual(-8);
      expect(captureMetrics.fogBackRight).toBeGreaterThanOrEqual(captureMetrics.innerWidth + 8);
      expect(captureMetrics.fogFrontLeft).toBeLessThanOrEqual(-8);
      expect(captureMetrics.fogFrontRight).toBeGreaterThanOrEqual(captureMetrics.innerWidth + 8);
      expect(captureMetrics.scrollWidth).toBeLessThanOrEqual(captureMetrics.innerWidth);

      await page.getByRole('button', { name: /triangle/i }).click();
      await expect(page.locator('canvas.gt-explore__canvas')).toBeVisible();

      const exploreMetrics = await page.evaluate(() => {
        const fogs = Array.from(document.querySelectorAll('.gt-spooky-frame__fog')).map((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right };
        });
        return {
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          fogs,
        };
      });

      expect(exploreMetrics.fogs.length).toBeGreaterThan(0);
      for (const fog of exploreMetrics.fogs) {
        expect(fog.left).toBeLessThanOrEqual(-8);
        expect(fog.right).toBeGreaterThanOrEqual(exploreMetrics.innerWidth + 8);
      }
      expect(exploreMetrics.scrollWidth).toBeLessThanOrEqual(exploreMetrics.innerWidth);
    });

    test('Explore wake beat plays on load, pauses during pointer hold, resumes after 20s idle, and replays on Back', async ({ page }) => {
      await installPhoneSpies(page);
      await page.clock.install();
      await openExploreTriangle(page);

      const eyes = page.getByTestId('spooky-host-eyes');
      await expect(eyes).toBeVisible();
      await expect(eyes).toHaveAttribute('data-state', 'wake');

      const containment = await page.evaluate(() => {
        const eyesRect = document.querySelector('[data-testid="spooky-host-eyes"]')?.getBoundingClientRect();
        const markRect = document.querySelector('.gt-explore__brand-mark')?.getBoundingClientRect();
        return { eyesRect, markRect };
      });
      expect(containment.eyesRect).toBeTruthy();
      expect(containment.markRect).toBeTruthy();
      expect(containment.eyesRect!.left).toBeGreaterThanOrEqual(containment.markRect!.left - 0.5);
      expect(containment.eyesRect!.top).toBeGreaterThanOrEqual(containment.markRect!.top - 0.5);
      expect(containment.eyesRect!.right).toBeLessThanOrEqual(containment.markRect!.right + 0.5);
      expect(containment.eyesRect!.bottom).toBeLessThanOrEqual(containment.markRect!.bottom + 0.5);

      const canvas = page.locator('canvas.gt-explore__canvas');
      const canvasBox = await canvas.boundingBox();
      expect(canvasBox).not.toBeNull();

      // Hold pointer on an empty part of the canvas (top-right, no line or corner) without releasing.
      // On a line the haptic engine re-buzzes a still finger by design (tracing effects), so an empty
      // spot is where "nothing new is spoken or vibrated" can be checked exactly.
      await page.mouse.move(canvasBox!.x + canvasBox!.width * 0.9, canvasBox!.y + canvasBox!.height * 0.1);
      await page.mouse.down();
      await expect(canvas).toHaveAttribute('data-highlight', 'none');
      await expect(eyes).toHaveAttribute('data-state', 'rest');

      // Resting on empty space makes the app say where the finger is, once, after a short dwell.
      // Let that happen before counting, so only something caused by the eyes could add to it.
      await page.clock.runFor(5000);

      const beforeHold = await page.evaluate(() => ({
        spokenLen: window.__pt.utterances.length,
        vibLen: window.__pt.vibrations.length,
      }));

      await page.clock.runFor(45000);
      await expect(eyes).toHaveAttribute('data-state', 'rest');

      const afterHold = await page.evaluate(() => ({
        spokenLen: window.__pt.utterances.length,
        vibLen: window.__pt.vibrations.length,
      }));
      expect(afterHold.spokenLen).toBe(beforeHold.spokenLen);
      expect(afterHold.vibLen).toBe(beforeHold.vibLen);

      // Release pointer and advance 21s
      await page.mouse.up();
      await page.clock.runFor(21000);
      await expect(eyes).toHaveAttribute('data-state', 'wake');

      // Back to Capture and open sample again -> wake
      await page.getByRole('button', { name: 'Back', exact: true }).click();
      await expect(page.locator('.gt-capture')).toBeVisible();
      await page.getByRole('button', { name: /triangle/i }).click();
      await expect(page.getByTestId('spooky-host-eyes')).toHaveAttribute('data-state', 'wake');
    });

    test('Explore canvas rect and accessibility snapshot are identical with spooky on and off', async ({ page }) => {
      await installPhoneSpies(page);
      await openExploreTriangle(page);

      const canvasOn = await page.locator('canvas.gt-explore__canvas').boundingBox();
      const snapshotOn = await page.locator('body').ariaSnapshot();

      await page.addInitScript(() => {
        window.localStorage.setItem('gt_spooky_enabled', 'false');
      });
      await openExploreTriangle(page);

      await expect(page.locator('.gt-spooky-host-eyes')).toHaveCount(0);
      const canvasOff = await page.locator('canvas.gt-explore__canvas').boundingBox();
      const snapshotOff = await page.locator('body').ariaSnapshot();

      expect(canvasOn).not.toBeNull();
      expect(canvasOff).not.toBeNull();
      expect(Math.abs(canvasOn!.x - canvasOff!.x)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(canvasOn!.y - canvasOff!.y)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(canvasOn!.width - canvasOff!.width)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(canvasOn!.height - canvasOff!.height)).toBeLessThanOrEqual(0.5);
      expect(snapshotOn.length).toBeGreaterThan(0);
      expect(snapshotOn).toEqual(snapshotOff);
    });

    test('reduced motion sets animation-name none and opacity 0.85 on eyes', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await installPhoneSpies(page);
      await openExploreTriangle(page);

      const eyes = page.getByTestId('spooky-host-eyes');
      await expect(eyes).toBeVisible();
      const styles = await eyes.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return {
          animationName: cs.animationName,
          opacity: parseFloat(cs.opacity),
        };
      });
      expect(styles.animationName).toBe('none');
      expect(styles.opacity).toBeCloseTo(0.85, 2);
    });

    test('bats on Start and Capture never overlap text or controls at 0, 25, 50 and 75% of loop', async ({ page }) => {
      await installPhoneSpies(page);

      const checkBatsClear = async () => {
        const overlaps = await page.evaluate(() => {
          const bats = Array.from(document.querySelectorAll<HTMLElement>('.gt-spooky-scene__bat'));
          // Start's visible text lives in aria-hidden spans inside the full-screen .gt-start-surface button,
          // so list those pieces too. A target that contains the bat (the full-screen surface itself) is
          // the bat's own backdrop, not text it covers, and is skipped per bat below.
          const targets = Array.from(
            document.querySelectorAll<HTMLElement>(
              'h1, h2, p, button, [role="status"], .gt-capture-status, .gt-start__logo, .gt-start__creature-emblem, .gt-start__tagline, .gt-start__triad, .gt-start__action-badge, .gt-start__subhint',
            ),
          ).filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && window.getComputedStyle(el).display !== 'none';
          });

          const hits: string[] = [];
          const fractions = [0, 0.25, 0.5, 0.75];

          for (const bat of bats) {
            if (window.getComputedStyle(bat).display === 'none') continue;
            const anims = bat.getAnimations();
            const anim = anims[0];
            const timing = anim?.effect?.getComputedTiming();
            const duration = typeof timing?.duration === 'number' ? timing.duration : 10000;

            for (const frac of fractions) {
              if (anim) {
                anim.pause();
                anim.currentTime = duration * frac;
              }
              const br = bat.getBoundingClientRect();
              if (br.width === 0 || br.height === 0) continue;

              for (const t of targets) {
                if (t.contains(bat)) continue;
                const tr = t.getBoundingClientRect();
                const overlap =
                  br.left < tr.right &&
                  br.right > tr.left &&
                  br.top < tr.bottom &&
                  br.bottom > tr.top;
                if (overlap) {
                  hits.push(`${bat.getAttribute('class')}@${frac * 100}% overlaps ${t.tagName}.${t.getAttribute('class')}`);
                }
              }
            }
          }
          return hits;
        });

        expect(overlaps).toEqual([]);
      };

      await page.goto('/');
      await expect(page.locator('.gt-start-surface')).toBeVisible();
      await checkBatsClear();

      await page.locator('.gt-start-surface').click();
      await expect(page.locator('.gt-capture')).toBeVisible();
      await checkBatsClear();

      // Phone heights either side of the 760 px bat breakpoint, and the narrowest supported width.
      for (const size of [
        { width: 320, height: 640 },
        { width: 360, height: 740 },
        { width: 360, height: 780 },
      ]) {
        await page.setViewportSize(size);
        await page.goto('/');
        await expect(page.locator('.gt-start-surface')).toBeVisible();
        await checkBatsClear();
        await page.locator('.gt-start-surface').click();
        await expect(page.locator('.gt-capture')).toBeVisible();
        await checkBatsClear();
      }
    });
  });
}
