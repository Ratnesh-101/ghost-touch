# T99 fix round 3 Report (Wake intro)

- **Status:** DONE
- **Date:** 2026-12-02
- **Lane:** T99-fix-r3 (Antigravity)

## Files Touched
- `frontend/src/components/start/WakeIntro.tsx`
- `frontend/src/styles/intro.css`
- `frontend/src/flow/intro.ts`
- `frontend/src/flow/introMotion.ts`
- `frontend/tests/intro.test.ts`
- `frontend/e2e/intro.spec.ts`
- `frontend/e2e/support/intro.ts`
- `docs/handoffs/T99-fix-r3-report.md`

## Fixes Applied
1. **Tap-to-skip ghost click on Capture buttons:** Replaced root `onPointerDown` skip with root `onClick={skip}` in `WakeIntro.tsx`, and removed `onPointerDown` (`handleSkipPointerDown`) from the Skip button. Added a CDP `Input.dispatchTouchEvent` (`touchStart`, 90 ms wait, `touchEnd`) regression test in `frontend/e2e/intro.spec.ts` over Capture's `Sample: triangle` button position, asserting Capture remains active with no Explore screen and no file chooser. Keyboard `Escape` and `Enter`/`Space` on Skip remain intact.
2. **Reduced motion loses the creature:** Added `'eye'`, `'stitch1'`, `'stitch2'`, and `'stitch3'` to `BEAT_SPECS[].elements` for `nerves`, `eyes`, and `voice` in `frontend/src/flow/intro.ts`.
3. **Stage scale, hero halo, tether, and progress dots:** Enlarged `.gt-intro__svg` to `width: min(360px, 92vw); max-height: 52dvh;` in `frontend/src/styles/intro.css` while preserving vertical scrolling on 360x640 and 200% font size. Added a static token-based `<radialGradient id="gt-intro-hero-halo">` behind the creature chassis, a dim dashed `.gt-intro__tether` path connecting the creature to corner B inside `[data-intro="triangle"]`, and four static `aria-hidden="true"` progress dots under the caption with the active beat filled via `var(--gt-green)`.
4. **Caption cross-fade:** Added `data-intro="caption"` to the caption `<p>` inside `[data-testid="wake-intro-stage"]`, added `'caption'` to `BEAT_SPECS` for `nerves`/`eyes`/`voice`, added 350 ms ease-out `opacity: 0 -> 1` + `translateY(6px -> 0px)` animations for `'caption'` in `INTRO_MOTION` (`nerves`, `eyes`, `voice`), and excluded `[data-intro="caption"]` from the reduced-motion hiding rule in `intro.css`.

## Contract Requests
- None. (`webMotionDriver.animate` applies `delayMs: 0` with `fill: 'forwards'` synchronously in `runBeat`, so no `fill: 'both'` change to `drivers/motion.ts` was needed.)

## Definition of Done
1. `npm --prefix frontend exec -- tsc -p frontend --noEmit`: PASS (exit 0, 0 errors)
2. `npm --prefix frontend test`: PASS (exit 0, `Test Files  276 passed (276)`, `Tests  3568 passed | 1 todo (3569)`, `Duration  253.61s`; includes `tests/intro.test.ts` with properties I1–I4 at `numRuns: 200` and new assertions for beats 2–4 elements/caption anim and click-vs-pointerdown skip)
3. `npm --prefix frontend run build`: PASS (exit 0, `dist/assets/index-5yMmzxqH.js` 757.37 kB, gzip 211.07 kB; `dist/assets/index-BidfsPvS.css` 107.72 kB, gzip 16.48 kB)
4. Playwright E2E (`frontend/e2e/intro.spec.ts`): Not run in this headless lane (`playwright` is outside the command allow-list).
