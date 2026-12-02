# T100 Report — Spookier Frankenstein Night Lab Layer

**Status:** DONE

## Files Touched
- `frontend/src/components/SpookyScene.tsx` (new)
- `frontend/src/styles/tokens.css` (updated `--gt-fog*`, `--gt-spooky-*` tokens and durations)
- `frontend/src/styles/spooky.css` (updated ghost sizing/opacity, added scene layer styles, Settings corner cobweb + stronger fog, keyframes, and `prefers-reduced-motion` twins)
- `frontend/src/components/SpookyGhost.tsx` (art updated: more opaque billowing sheet with arms, ragged tattered hem, expressive eyes/mouth, forehead stitch; kept `<span>`/`<svg>`, `data-testid="spooky-ghost"`, `aria-hidden="true"`, `focusable="false"`, `currentColor`)
- `frontend/src/screens/Start.tsx` (rendered `<SpookyScene />`)
- `frontend/src/screens/Capture.tsx` (rendered `<SpookyScene />`)
- `frontend/src/components/start/WakeIntro.tsx` (rendered `<SpookyScene />` when `spooky` is active)
- `frontend/src/styles/intro.css` (added static `html.gt-spooky .gt-intro .gt-spooky-scene*` rules and larger/clearer ghost sizing; zero `@keyframes` or `transition`)
- `frontend/tests/spooky.scene.test.tsx` (new)
- `docs/handoffs/T100-report.md` (this report)

No Kiro-owned files (`.kiro/**`, `core/**`, `*.prop.test.ts`), existing test files, e2e files, or `.env*` files were edited.

## What Was Built
1. **`frontend/src/components/SpookyScene.tsx`:**
   - Uses `useSyncExternalStore(subscribeSpooky, isSpookyActive, isSpookyActive)` and returns `null` when spooky is off or `VITE_FEATURE_SPOOKY === "0"`.
   - Root `<span className="gt-spooky-scene" aria-hidden="true" data-testid="spooky-scene" style={{ display: 'none' }}>` contains only phrasing content (`<span>` and `<svg>`), zero text nodes, zero `title`/`desc`/`role`/focusable elements, and zero colour literals (uses `var(--gt-spooky-...)` / `var(--gt-...)`).
   - Includes:
     - Night sky purple tint and dark edge vignette (`.gt-spooky-scene__vignette`).
     - Large pale full moon with soft halo and subtle craters in the upper-right area (`.gt-spooky-scene__moon`).
     - Top-left and top-right corner cobwebs (`.gt-spooky-scene__web--left`, `--right`).
     - Three bats of different sizes in the upper-mid sky (`.gt-spooky-scene__bat--1`, `--2`, `--3`).
     - Bottom silhouette with ragged hill, crooked laboratory tower with tiny glowing arched window and lightning-rod antenna (no lightning), and plain crooked tombstones with no text (`.gt-spooky-scene__silhouette`).
     - Two pairs of glowing green eyes in the dark lower corners (`.gt-spooky-scene__eyes--left`, `--right`).
     - Two-layer bottom fog (`.gt-spooky-scene__fog-back`, `.gt-spooky-scene__fog-front`).
2. **`frontend/src/styles/tokens.css` & `frontend/src/styles/spooky.css`:**
   - Strengthened `--gt-fog` (`0.09`), `--gt-fog-peak` (`0.15`), and `--gt-spooky-lamp` (`0.1`), and added `--gt-spooky-*` colour and duration tokens (`11000ms`–`28000ms` for bat/fog/moon loops; `1200ms` for single eye fade-in).
   - Scoped all rules to `html.gt-spooky` and allowed surface classes (`.gt-start-surface`, `.gt-capture`, `.gt-lab-settings__sheet`, `.gt-spooky-ghost`).
   - Added Settings sheet static top-right corner cobweb (`::after` CSS gradients) and stronger static bottom fog (`::before`).
   - Added `@media (prefers-reduced-motion: reduce)` twins (`animation: none; transition: none;`) showing complete static end states.
3. **`frontend/src/components/SpookyGhost.tsx`:**
   - Bigger (`124px × 148px` on Start, `112px × 132px` on Intro), higher opacity (`0.78` on Start, `0.72` on Intro), billowing arms, ragged 5-point hem, expressive eyes/mouth, and forehead stitch.
4. **Screens & Intro (`Start.tsx`, `Capture.tsx`, `WakeIntro.tsx`, `intro.css`):**
   - Rendered `<SpookyScene />` on Start, Capture (idle and loading), and WakeIntro (only when `spooky` is active), with static-only CSS in `intro.css`.
   - Explore screen remains untouched.

## Definition of Done Command Results
All commands ran from the repo root after the final code edit:
1. `npm --prefix frontend exec -- tsc -p frontend --noEmit`: exited with code `0` (0 errors).
2. `npm --prefix frontend run build`: exited with code `0` (`vite build` succeeded; `dist/assets/index-DcZnbEOi.css` `116.35 kB` / `17.96 kB` gzip; `dist/assets/index-EjXhNwty.js` `762.82 kB` / `212.32 kB` gzip).
3. `npm --prefix frontend test`: exited with code `0` (`Test Files 277 passed (277)`, `Tests 3574 passed | 1 todo (3575)`, duration `296.83s`), including `tests/spooky.css.test.ts`, `tests/spooky.ghost.test.tsx`, `tests/spooky.s1.test.tsx`, and the new `tests/spooky.scene.test.tsx` (6 tests).

Playwright e2e tests (`frontend/e2e/spooky.spec.ts`) and visual screenshots were not run in this headless lane (left for the planner).
