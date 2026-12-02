# T99b Report — Wake Intro Visuals, Stage SVG, CSS, and Motion Data

**Status:** DONE

## Files Touched
- `frontend/src/flow/introMotion.ts` (new)
- `frontend/src/components/start/WakeIntro.tsx` (new)
- `frontend/src/styles/intro.css` (new)
- `docs/handoffs/T99b-report.md` (new)

Did not touch `docs/BUILD_LOG.md`, `frontend/src/flow/introTypes.ts`, any T99a/T99c files, or any Kiro-owned files.

## What Was Built
1. **`frontend/src/flow/introMotion.ts`:**
   - Exported `INTRO_MOTION: IntroMotionTable` as pure data (no DOM or browser globals).
   - Choreographed all four beats (`wake`, `nerves`, `eyes`, `voice`) using ease-out `cubic-bezier(0.22, 1, 0.36, 1)` for entrances and `cubic-bezier(0.65, 0, 0.35, 1)` for `nerveLine` stroke-dashoffset drawing and `beam` scan sweep.
   - Enforced `durationMs <= 1200`, `iterations: 1`, strictly monotonic `luminance: 'rise'` for opacity/glow entrances, `luminance: 'none'` for `nerveLine` and `beam`, no `steps()`, glow starts spaced `>= 350 ms` apart (`>= 340 ms`), and at most 3 `luminance: 'rise'` starts in any `1000 ms` window.
   - Included spooky-only animations for `'fog'` (`durationMs: 700`) and `'ghost'` (`durationMs: 700`).

2. **`frontend/src/components/start/WakeIntro.tsx`:**
   - Implemented `WakeIntro({ drivers, greetingHeard, onDone })` importing `introPlan` and `createIntroController` from `../../flow/intro`, and `webMotionDriver` and `prefersReducedMotion` from `../../drivers/motion`.
   - Root `<section data-testid={INTRO_TEST_IDS.root} className="gt-intro" aria-label={t('intro.label')}>` handles `onPointerDown` and Escape `onKeyDown` to skip.
   - Stage `<div data-testid={INTRO_TEST_IDS.stage}>` renders one inline `<svg aria-hidden="true" focusable="false">` holding all 14 core `IntroElementId` parts (`eye`, `stitch1`, `stitch2`, `stitch3`, `triangle`, `nerveLine`, `beam`, `cornerA`, `cornerB`, `cornerC`, `wave1`, `wave2`, `wave3`, `labelA`) with `data-intro="<id>"`.
   - Renders `fog` (`data-intro="fog"`) and `ghost` (`data-intro="ghost"`, wrapping `<SpookyGhost />` with `data-testid="spooky-ghost"`) only when `isSpookyActive()` is true.
   - Single focusable control `<button data-testid={INTRO_TEST_IDS.skip}>` (`t('intro.skip')`, focused on mount, `stopPropagation` on pointerdown/click so Skip and root skip never double-fire).
   - Beat 1 greeting `<p data-testid={INTRO_TEST_IDS.greeting}>` rendered outside the live region; single polite live region `<p data-testid={INTRO_TEST_IDS.caption} aria-live="polite" aria-atomic="true">` showing `${t(captionTitleKey)}: ${t(captionLineKey)}` for beats 2–4.
   - Reduced motion shows each beat's `elements` as an instant still card with zero animation calls.

3. **`frontend/src/styles/intro.css`:**
   - Full-screen dark stage using `var(--gt-*)` tokens only (zero hex/rgb/hsl literals), zero `@keyframes`, and zero `transition` rules.
   - Skip control >= 48×48 CSS px (`var(--gt-target)`) at top right inside safe-area insets.
   - Captions and greeting >= `1.25rem` (`clamp(1.25rem, 4.5vw, 1.5rem)`) with `--gt-text-primary` on `--gt-bg` (> 7:1 contrast), responsive at 360–412 px widths and 200% font.
   - Spooky rules scoped to `html.gt-spooky .gt-intro ...` using tokens only, positioned below content (`z-index: 0`) with `pointer-events: none`.

## Command Results (after final edits)
1. `npm --prefix frontend exec -- tsc -p frontend --noEmit` — exited with code 1; **0 errors in T99b files** (resolved cleanly against T99a's `flow/intro.ts` and `drivers/motion.ts` once those files landed in the workspace). Only **other-lane** unused-import/param error observed during T99a's concurrent edits:
   - `frontend/src/components/LabSettings.tsx:37:3 - error TS6133: 'isIntroEnvOn' is declared but its value is never read.`
2. `npm --prefix frontend run build` — exited with code 1 at `tsc --noEmit` with **0 errors in T99b files** and 2 **other-lane** errors in T99a's concurrent edits (`LabSettings.tsx:37` and `Capture.tsx:83`).
3. `npm --prefix frontend test` — full suite ran (`Test Files: 1 failed | 274 passed (275)`, `Tests: 1 failed | 3550 passed | 1 todo (3552)`, duration `202.53s`):
   - **Other-lane failure:** `tests/a11y.screens.test.tsx > Static i18n key coverage (Requirement 3)` reported `Missing keys in EN dictionary: host.intro.greeting, intro.label, intro.skip` (keys owned by lane T99a in `frontend/src/i18n/index.ts`, which was still in progress concurrently).
   - All 274 other test files (3,550 tests) passed.

## Contract Requests
None. `frontend/src/flow/introTypes.ts` and T99a's `frontend/src/flow/intro.ts` (`createIntroController` taking `lang: Lang`) align cleanly with `WakeIntro.tsx` and `introMotion.ts`.
