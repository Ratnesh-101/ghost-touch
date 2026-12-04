# T117: Fix the 14 Playwright failures in the T112 and T115 specs

Builder: Antigravity. Planner: Claude Code. **No commit, no push, no branch. Never open `.env`.**

The 14 failures are 5 tests, each failing in both Playwright projects (s24 and s24plus). Both specs were written today and had never been run.
Evidence: log `$TMPDIR/pw.txt`, plus probes and a verified run in a throwaway copy
(`scratchpad/judge4/diag/`: `fe/e2e/diag/probe*.spec.ts`, `run1.txt`, `run2.txt`, `run3.txt`).
With the edits below applied in that copy, the two specs gave **40/40 passed**, the **full e2e suite gave 0 failed** (2 skipped, as before), and the related unit tests passed (4 files, 44 tests).

## Verdict per failure

| # | Test | Verdict | Evidence |
|---|---|---|---|
| F1 | t112 A1 "Settings is a fixed popup" (`boxOn.y > 0`, got 0) | **Test bug** | `.gt-lab-settings` is the full-viewport overlay (`settings.css:8`, `position: fixed; inset: 0`). Its top is 0 by design. The visible panel `.gt-lab-settings__sheet` measures `[0, 125.9, 412, 713.1]` on an 839 px screen, so the popup works. The T112 A1 product fix (`spooky.css:326 :not(.gt-lab-settings)`) is in place. |
| F2 | t112 A4 landscape "Read all chip" (chip not found) | **Mostly a test bug, plus a 1 px product defect** | At 832x384 the triangle message fits in the card's 2 lines: `scrollHeight 30 == clientHeight 30`, checked by screenshot. It also fits in hi and gu, and at 640x360, 740x360, 915x412 and 568x320. So, correctly, there is no chip. The test never created a clipped state. With 200% text (a low-vision student) the message is clipped and the chip appears, but at `[63, 157]` while the canvas container's top is at 156: **it covers the container by 1 px**. Cause: in landscape the card border is 1 px, not the 2 px the T112 brief assumed, so `top/bottom: -4px` overshoots the 2 px margin by 1 px. Fix: use `-3px`. That gives a chip of exactly 48 px at the default font that sits inside the margins. |
| F3 | t115 "canvas rect and accessibility snapshot identical" (`page.accessibility` undefined) | **Test bug** (an API removed in Playwright 1.65) | Use `locator('body').ariaSnapshot()`. Verified: with spooky on and off, the canvas rect **and** the aria snapshot are identical. The real property holds. |
| F4 | t115 "bats never overlap text" (overlaps `BUTTON.gt-start-surface`) | **Test bug that was hiding a real bug** | `.gt-start-surface` is the full-screen Start button, and the bats are *inside* it, so every bat "overlaps" it. Start's visible text is in `aria-hidden` spans, not `h1`/`p`, so the old target list checked no Start text at all. After the test fix, a **real bug** shows: at 360x640 (and at 320x640) `bat--1` (top 442 to 501) covers the "Double tap to wake" badge (456 to 510). A probe also found `bat--2` covering the Start subhint at 360x780 (`bottom: 30%`). Fix: move the bats lower (spooky.css). |
| F5 | t115 wake beat "pauses during pointer hold" (vib 3 to 378) | **Test bug** | At 360x640 the centre of the canvas is on side AB (`data-highlight=segment:AB`). A still finger on a line re-buzzes by design (tracing effect, about 80 ms pulses). The T115 brief says "gain nothing **beyond the tracing effects**". Holding on an empty spot (0.9w, 0.1h, `data-highlight=none`) for 45 s: 0 new vibrations, 0 new utterances, and the eyes stay `rest`. The real property (spooky adds no sound or vibration, and the eyes pause while touching) holds. |

**Real product bugs: 2, both visual, both tiny, no change to canvas size or the a11y tree:** bats over Start text on short and medium phones (F4), and the landscape Read all chip covering the canvas container by 1 px (F2).

## Files Antigravity may edit
- `frontend/src/styles/spooky.css` (the bat offsets only)
- `frontend/src/styles/explore.css` (the landscape `.gt-explore__status-open` offsets only)
- `frontend/e2e/t112.usability.spec.ts`
- `frontend/e2e/t115.spooky.spec.ts`
- `docs/handoffs/T117-report.md` (new)
- `docs/BUILD_LOG.md` (one line, tool = Antigravity)

Do not touch `src/core/`, `.kiro/`, `*.prop.test.ts`, tuned haptics, any unit test, or `frontend/dist`. Weaken no assertion. Every original assertion stays, or is replaced by a stricter one as described below.

## Exact edits
Apply the patch below. It was verified with `git apply --check` against the current tree. Run from the repo root:
`awk '/^```diff$/{f=1;next} /^```$/{f=0} f' docs/briefs/T117-e2e-fixes.md > "$TMPDIR/t117.patch" && git apply "$TMPDIR/t117.patch"`
(`git apply` changes only the working tree, not git history.) Or make the edits by hand.

What each hunk does:
1. **spooky.css bats (F4, real):** `bat--1` changes from `bottom: 22%` to `18%`. `bat--2` changes from `bottom: 30%` to `22%`. Inside the existing `@media (max-height: 760px)`, add `bat--1 { bottom: 8px; }`. Keyframes, sizes and `left`/`right` are unchanged. The T115 unit test (`no top: 9%/22%`) still passes because these values are `bottom`.
2. **explore.css landscape chip (F2, real):** `.gt-explore .gt-explore__status-open { top: -3px; bottom: -3px; right: 0; }`.
3. **t112 A1 (F1):** new helper `expectSettingsPopup`. It checks that the root `.gt-lab-settings` fills the viewport (x and y about 0, w and h about innerWidth and innerHeight), and that the panel `.gt-lab-settings__sheet` has top > 0 and bottom <= innerHeight + 1. It runs with spooky on and off, and keeps the `position: fixed` checks. This is stricter than before: an inline sheet would fail both the "fills viewport" check and the "panel bottom" check.
4. **t112 A4 landscape (F2):** first check that at the default font the card is not clipped, there is no chip, and `scrollHeight <= clientHeight + 1`. Then add `html { font-size: 200% !important }`, dispatch `resize`, and keep every original chip assertion (>= 48 px high, inside the viewport, bottom <= canvas container top + 1).
5. **t115 snapshot (F3):** `page.accessibility.snapshot()` becomes `page.locator('body').ariaSnapshot()` (both calls). Add `expect(snapshotOn.length).toBeGreaterThan(0)` before the equality check.
6. **t115 wake beat (F5):** press at (0.9w, 0.1h) instead of the centre, and assert `data-highlight="none"` before the zero-gain checks. All other assertions are unchanged.
7. **t115 bats (F4):** add the Start text pieces to the targets (`.gt-start__logo, .gt-start__creature-emblem, .gt-start__tagline, .gt-start__triad, .gt-start__action-badge, .gt-start__subhint`). Skip a target only if it contains the bat (`t.contains(bat)`, which is the full-screen surface). Report class names with `getAttribute('class')`, because SVG `className` printed `[object SVGAnimatedString]`. Also run the Start and Capture check at 320x640, 360x740 and 360x780, either side of the 760 px breakpoint.

```diff
--- a/frontend/src/styles/spooky.css
+++ b/frontend/src/styles/spooky.css
@@ -212,7 +212,7 @@
 html.gt-spooky .gt-start-surface .gt-spooky-scene__bat--1,
 html.gt-spooky .gt-capture .gt-spooky-scene__bat--1 {
   top: auto;
-  bottom: 22%;
+  bottom: 18%;
   left: 4px;
   width: 88px;
   height: 44px;
@@ -222,7 +222,7 @@
 html.gt-spooky .gt-start-surface .gt-spooky-scene__bat--2,
 html.gt-spooky .gt-capture .gt-spooky-scene__bat--2 {
   top: auto;
-  bottom: 30%;
+  bottom: 22%;
   right: 6%;
   width: 64px;
   height: 32px;
@@ -246,6 +246,11 @@
   html.gt-spooky .gt-capture .gt-spooky-scene__bat--3 {
     display: none;
   }
+
+  html.gt-spooky .gt-start-surface .gt-spooky-scene__bat--1,
+  html.gt-spooky .gt-capture .gt-spooky-scene__bat--1 {
+    bottom: 8px;
+  }
 }
 
 html.gt-spooky .gt-start-surface .gt-spooky-scene__silhouette,
--- a/frontend/src/styles/explore.css
+++ b/frontend/src/styles/explore.css
@@ -1196,8 +1196,8 @@
   }
 
   .gt-explore .gt-explore__status-open {
-    top: -4px;
-    bottom: -4px;
+    top: -3px;
+    bottom: -3px;
     right: 0;
   }
 }
--- a/frontend/e2e/t112.usability.spec.ts
+++ b/frontend/e2e/t112.usability.spec.ts
@@ -12,6 +12,30 @@
   await expect(page.locator('.gt-lab-settings')).toBeVisible();
 }
 
+/**
+ * The overlay root (.gt-lab-settings) is a fixed, full-viewport layer (inset: 0), so its own top is 0 by design.
+ * The visible panel (.gt-lab-settings__sheet) must start below the top and end inside the viewport.
+ */
+async function expectSettingsPopup(page: Page): Promise<void> {
+  const m = await page.evaluate(() => {
+    const root = document.querySelector('.gt-lab-settings')!.getBoundingClientRect();
+    const panel = document.querySelector('.gt-lab-settings__sheet')!.getBoundingClientRect();
+    return {
+      root: { x: root.x, y: root.y, w: root.width, h: root.height },
+      panelTop: panel.top,
+      panelBottom: panel.bottom,
+      iw: window.innerWidth,
+      ih: window.innerHeight,
+    };
+  });
+  expect(Math.abs(m.root.x)).toBeLessThanOrEqual(0.5);
+  expect(Math.abs(m.root.y)).toBeLessThanOrEqual(0.5);
+  expect(Math.abs(m.root.w - m.iw)).toBeLessThanOrEqual(1);
+  expect(Math.abs(m.root.h - m.ih)).toBeLessThanOrEqual(1);
+  expect(m.panelTop).toBeGreaterThan(0);
+  expect(m.panelBottom).toBeLessThanOrEqual(m.ih + 1);
+}
+
 test.describe('T112 A1: Capture Settings is a fixed popup', () => {
   test('renders .gt-lab-settings as fixed overlay with spooky on and off', async ({ page }) => {
     await page.setViewportSize({ width: 412, height: 839 });
@@ -21,13 +45,7 @@
     const sheet = page.locator('.gt-lab-settings');
     const posOn = await sheet.evaluate((el) => getComputedStyle(el).position);
     expect(posOn).toBe('fixed');
-    const boxOn = await sheet.boundingBox();
-    const innerHeightOn = await page.evaluate(() => window.innerHeight);
-    expect(boxOn).not.toBeNull();
-    if (boxOn) {
-      expect(boxOn.y).toBeGreaterThan(0);
-      expect(boxOn.y + boxOn.height).toBeLessThanOrEqual(innerHeightOn + 1);
-    }
+    await expectSettingsPopup(page);
 
     // Spooky off
     await page.addInitScript(() => {
@@ -36,13 +54,7 @@
     await openCaptureSettings(page);
     const posOff = await sheet.evaluate((el) => getComputedStyle(el).position);
     expect(posOff).toBe('fixed');
-    const boxOff = await sheet.boundingBox();
-    const innerHeightOff = await page.evaluate(() => window.innerHeight);
-    expect(boxOff).not.toBeNull();
-    if (boxOff) {
-      expect(boxOff.y).toBeGreaterThan(0);
-      expect(boxOff.y + boxOff.height).toBeLessThanOrEqual(innerHeightOff + 1);
-    }
+    await expectSettingsPopup(page);
   });
 });
 
@@ -259,6 +271,19 @@
     await page.goto('/');
     await openSampleFromStart(page, /triangle/i);
 
+    // At the default font the triangle message fits the landscape card's two lines, so no chip is
+    // offered, and the text really is not clipped.
+    await expect(page.locator('.gt-explore__status-card')).not.toHaveClass(/gt-explore__status-card--clipped/);
+    await expect(page.locator('button.gt-explore__status-open')).toHaveCount(0);
+    const fits = await page
+      .locator('.gt-explore__status')
+      .evaluate((p) => p.scrollHeight <= p.clientHeight + 1);
+    expect(fits).toBe(true);
+
+    // A low-vision student with 200% text: now the message is clipped and the chip must appear.
+    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
+    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
+
     const chip = page.locator('button.gt-explore__status-open');
     await expect(chip).toBeVisible();
     const chipBox = await chip.boundingBox();
--- a/frontend/e2e/t115.spooky.spec.ts
+++ b/frontend/e2e/t115.spooky.spec.ts
@@ -147,9 +147,12 @@
       const canvasBox = await canvas.boundingBox();
       expect(canvasBox).not.toBeNull();
 
-      // Hold pointer on canvas without releasing
-      await page.mouse.move(canvasBox!.x + canvasBox!.width / 2, canvasBox!.y + canvasBox!.height / 2);
+      // Hold pointer on an empty part of the canvas (top-right, no line or corner) without releasing.
+      // On a line the haptic engine re-buzzes a still finger by design (tracing effects), so an empty
+      // spot is where "nothing new is spoken or vibrated" can be checked exactly.
+      await page.mouse.move(canvasBox!.x + canvasBox!.width * 0.9, canvasBox!.y + canvasBox!.height * 0.1);
       await page.mouse.down();
+      await expect(canvas).toHaveAttribute('data-highlight', 'none');
       await expect(eyes).toHaveAttribute('data-state', 'rest');
 
       const beforeHold = await page.evaluate(() => ({
@@ -184,7 +187,7 @@
       await openExploreTriangle(page);
 
       const canvasOn = await page.locator('canvas.gt-explore__canvas').boundingBox();
-      const snapshotOn = await page.accessibility.snapshot();
+      const snapshotOn = await page.locator('body').ariaSnapshot();
 
       await page.addInitScript(() => {
         window.localStorage.setItem('gt_spooky_enabled', 'false');
@@ -193,7 +196,7 @@
 
       await expect(page.locator('.gt-spooky-host-eyes')).toHaveCount(0);
       const canvasOff = await page.locator('canvas.gt-explore__canvas').boundingBox();
-      const snapshotOff = await page.accessibility.snapshot();
+      const snapshotOff = await page.locator('body').ariaSnapshot();
 
       expect(canvasOn).not.toBeNull();
       expect(canvasOff).not.toBeNull();
@@ -201,6 +204,7 @@
       expect(Math.abs(canvasOn!.y - canvasOff!.y)).toBeLessThanOrEqual(0.5);
       expect(Math.abs(canvasOn!.width - canvasOff!.width)).toBeLessThanOrEqual(0.5);
       expect(Math.abs(canvasOn!.height - canvasOff!.height)).toBeLessThanOrEqual(0.5);
+      expect(snapshotOn.length).toBeGreaterThan(0);
       expect(snapshotOn).toEqual(snapshotOff);
     });
 
@@ -228,8 +232,13 @@
       const checkBatsClear = async () => {
         const overlaps = await page.evaluate(() => {
           const bats = Array.from(document.querySelectorAll<HTMLElement>('.gt-spooky-scene__bat'));
+          // Start's visible text lives in aria-hidden spans inside the full-screen .gt-start-surface button,
+          // so list those pieces too. A target that contains the bat (the full-screen surface itself) is
+          // the bat's own backdrop, not text it covers, and is skipped per bat below.
           const targets = Array.from(
-            document.querySelectorAll<HTMLElement>('h1, h2, p, button, [role="status"], .gt-capture-status'),
+            document.querySelectorAll<HTMLElement>(
+              'h1, h2, p, button, [role="status"], .gt-capture-status, .gt-start__logo, .gt-start__creature-emblem, .gt-start__tagline, .gt-start__triad, .gt-start__action-badge, .gt-start__subhint',
+            ),
           ).filter((el) => {
             const r = el.getBoundingClientRect();
             return r.width > 0 && r.height > 0 && window.getComputedStyle(el).display !== 'none';
@@ -254,6 +263,7 @@
               if (br.width === 0 || br.height === 0) continue;
 
               for (const t of targets) {
+                if (t.contains(bat)) continue;
                 const tr = t.getBoundingClientRect();
                 const overlap =
                   br.left < tr.right &&
@@ -261,7 +271,7 @@
                   br.top < tr.bottom &&
                   br.bottom > tr.top;
                 if (overlap) {
-                  hits.push(`${bat.className}@${frac * 100}% overlaps ${t.tagName}.${t.className}`);
+                  hits.push(`${bat.getAttribute('class')}@${frac * 100}% overlaps ${t.tagName}.${t.getAttribute('class')}`);
                 }
               }
             }
@@ -279,6 +289,21 @@
       await page.locator('.gt-start-surface').click();
       await expect(page.locator('.gt-capture')).toBeVisible();
       await checkBatsClear();
+
+      // Phone heights either side of the 760 px bat breakpoint, and the narrowest supported width.
+      for (const size of [
+        { width: 320, height: 640 },
+        { width: 360, height: 740 },
+        { width: 360, height: 780 },
+      ]) {
+        await page.setViewportSize(size);
+        await page.goto('/');
+        await expect(page.locator('.gt-start-surface')).toBeVisible();
+        await checkBatsClear();
+        await page.locator('.gt-start-surface').click();
+        await expect(page.locator('.gt-capture')).toBeVisible();
+        await checkBatsClear();
+      }
     });
   });
 }
```

## Definition of Done
- `cd frontend && npx tsc --noEmit` is clean.
- `npm test` is fully green, and you report the count. No unit test is edited.
- `npm run build` succeeds.
- `git diff --stat` shows only the files listed above, apart from the uncommitted T111 to T115 work already in the tree.
- **Reviewer (Claude Code) runs Playwright:** `e2e/t112.usability.spec.ts`, `e2e/t115.spooky.spec.ts`, then the full suite. Expected: 0 failed (verified in the scratch copy: 40/40 for the two specs, and 0 failed across the full suite).
- Report `docs/handoffs/T117-report.md`: the files changed, tsc, the vitest count, build, and anything unexpected. **No commit.**

## Owner phone check
- On Start and Capture, on a small phone, no bat crosses "Double tap to wake", the small hint under it, or any button.
- Explore in landscape with large system text: "Read all" sits on the description card and does not touch the diagram frame.
