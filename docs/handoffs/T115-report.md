# T115 Report: Spookiness 7 to 8+ (Explore wake beat, edge strip, bats)

**Builder:** Antigravity
**Date:** 2026-12-04

## Summary of Changes

1. **S1 — Edge strip on moving fog layers:**
   - `frontend/src/styles/intro.css`: Added `left: -32px; right: -32px;` after `inset: 0;` on `html.gt-spooky .gt-intro__fog` so the ±24 px `sineLoop('fog', ...)` motion never exposes a screen edge.
   - `frontend/src/styles/spooky.css`:
     - Replaced `left: 0; right: 0;` with `left: -6%; right: -6%;` on `.gt-spooky-frame__fog` (±3% `gt-spooky-frame-fog` drift).
     - Added `left: -32px; right: -32px;` after `inset: 0;` on `.gt-start-surface::before` and `.gt-capture::before` (12 px `gt-spooky-fog-drift`).
     - Replaced `left: -6%; right: -6%;` with `left: -32px; right: -32px;` on `.gt-spooky-scene__fog-back` and `.gt-spooky-scene__fog-front` (18 px and -16 px drifts).

2. **S2 — Explore wake beat (Ghost Host's eyes in the header logo tile):**
   - `frontend/src/components/SpookyHostEyes.tsx` (new): Renders the 40×40 decorative `<svg>` (`aria-hidden="true"`, `focusable="false"`, `data-testid="spooky-host-eyes"`, `data-state="wake" | "rest"`) when `isSpookyActive()` is true (`null` when spooky is off or `VITE_FEATURE_SPOOKY=0`). Plays a 2400 ms `wake` beat on mount (Explore load and Back-navigation remounts) and after 20 s of no `pointerdown`; passive capture-phase `pointerdown`/`pointerup`/`pointercancel` listeners immediately set `rest` on touch and pause the idle timer until release. Adds no speech, sound, or vibration.
   - `frontend/src/screens/Explore.tsx`: Wrapped `<Logo variant="mark" decorative height={40} className="gt-explore__brand-mark" />` and `<SpookyHostEyes />` inside `<span className="gt-explore__brand">` in `.gt-toolbar`.
   - `frontend/src/styles/explore.css`: Added `.gt-explore__brand { position: relative; display: inline-flex; flex: 0 0 auto; width: 40px; height: 40px; }`.
   - `frontend/src/styles/spooky.css`: Added `.gt-spooky-host-eyes`, `__eye`, `__pupil`, `[data-state="wake"]`, `@keyframes gt-spooky-host-wake` (2400 ms, tokens `--gt-spooky-eyes`, `--gt-spooky-eyes-glow`, `--gt-bg`), and the `@media (prefers-reduced-motion: reduce)` twin (`animation: none; transition: none; opacity: 0.6; filter: none;`).

3. **S3 — Bats clear of text on Start and Capture:**
   - `frontend/src/styles/spooky.css`: Moved `.gt-spooky-scene__bat--1`, `--2`, and `--3` into the lower band above the graveyard hill (`--1`: `top: auto; bottom: 22%; left: 4px;`; `--2`: `top: auto; bottom: 30%; right: 6%;`; `--3`: `top: auto; bottom: 16%; left: 44%;`) and added `@media (max-height: 760px)` hiding `--2` and `--3` with `display: none`.

4. **Tests:**
   - `frontend/tests/t115.spooky.test.tsx` (new, 7 tests): Unit tests for `SpookyHostEyes` attributes/null-on-off/`VITE_FEATURE_SPOOKY=0`, fake-timer wake/rest/pointer-hold behavior, Explore accessibility/text parity with spooky on vs off, and CSS structural checks for `@keyframes gt-spooky-host-wake`, reduced-motion twin, negative fog side offsets, and bat offsets.
   - `frontend/e2e/t115.spooky.spec.ts` (new): Playwright spec for Pixel 7 (412×915) and 360×640 covering intro/Capture/Explore fog edge coverage, Explore wake beat + pointer-hold pause + Back replay, canvas rect & accessibility snapshot parity, reduced-motion styles, and bat non-overlap with text/controls.

## Files Changed

- `frontend/src/components/SpookyHostEyes.tsx` (new)
- `frontend/src/screens/Explore.tsx`
- `frontend/src/styles/explore.css`
- `frontend/src/styles/spooky.css`
- `frontend/src/styles/intro.css`
- `frontend/tests/t115.spooky.test.tsx` (new)
- `frontend/e2e/t115.spooky.spec.ts` (new)
- `docs/handoffs/T115-report.md` (new)
- `docs/BUILD_LOG.md`

## Verification

- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: clean (exit 0).
- `npm --prefix frontend run build`: succeeded (exit 0, Vite 8.3.8, 177 modules transformed, PWA `generateSW` 24 precache entries).
- `npm --prefix frontend test`: `291 passed (291)` test files, `3662 passed | 1 todo (3663)` tests in `203.28s` (exit 0). Before T115: 290 existing files (`3655` passing tests + 1 todo; +7 new tests in `tests/t115.spooky.test.tsx`). All existing `spooky.css.test.ts`, `spooky.explore-frame.test.tsx`, `explore.logo.test.tsx`, and `intro.test.ts` passed unchanged.
- Bat offsets: kept the brief's exact offsets (`--1`: `bottom: 22%; left: 4px;`; `--2`: `bottom: 30%; right: 6%;`; `--3`: `bottom: 16%; left: 44%;`) without further tuning; Playwright verification will confirm bounding-box clearance.
- Playwright (`e2e/t115.spooky.spec.ts`, `explore.canvas-stable`, `explore.actions-layout`, `explore.footer-layout`, spooky/intro specs) and browser screenshots: not run in this headless run because Playwright commands are outside the run's shell command allowlist; left for the reviewer.
