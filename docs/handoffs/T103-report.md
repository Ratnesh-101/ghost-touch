# Lane T103 Report — One eye at a time (wake beat)

**Status:** DONE  
**Tool:** Antigravity  
**Brief:** `docs/briefs/T103-one-eye-at-a-time.md`

## Files changed
1. `frontend/src/flow/introTypes.ts`:
   - Replaced `'eye'` with `'eyeA' | 'eyeB'` in `IntroElementId`.
2. `frontend/src/flow/intro.ts`:
   - Replaced `'eye'` with `'eyeA', 'eyeB'` in all four `BEAT_SPECS` `elements` arrays (`wake`, `nerves`, `eyes`, `voice`).
3. `frontend/src/flow/introMotion.ts`:
   - Added the wake-eyes invariant line to the file header comment.
   - Replaced the `wake` animation array with the sequential eye choreography (`eyeA` open → `eyeA` close to slit with `opacity: 1` → `eyeB` open → `eyeA` reopen) interleaved with `fog`, `stitch1`, `stitch2`, `stitch3`, and `ghost`.
   - Note on timing grid: see "Arithmetic note on wake start spacing" below.
4. `frontend/src/components/start/WakeIntro.tsx`:
   - Split `<g data-intro="eye">` into `<g data-intro="eyeA" data-visible={isVisible('eyeA')}>` (cx 100) and `<g data-intro="eyeB" data-visible={isVisible('eyeB')}>` (cx 141) with the exact same SVG paths and classes from T102.
5. `frontend/src/styles/intro.css`:
   - Updated the three `[data-intro="eye"]` selectors (base glow, `[data-reduced="false"]` hide rule, and `html.gt-spooky` glow) to target `[data-intro="eyeA"]` and `[data-intro="eyeB"]`.
6. `frontend/tests/intro.test.ts`:
   - Updated `['eye', 'stitch1', ...]` to `['eyeA', 'eyeB', 'stitch1', ...]` and the `webMotionDriver` fixture `target: 'eye'` to `target: 'eyeA'`.
   - Added `T103 wake eyes: one at a time, both open at the end` covering both `spooky: true/false` and `reducedMotion: true`.
7. `docs/handoffs/T103-report.md`:
   - This report.

## Arithmetic note on wake start spacing
The brief's table used a `0/340/680 + n·1000` grid (`0, 340, 680, 1000, 1340, 1680, 2000, 2340, 2680`) while also requiring in both the prose and the `T103` unit test that consecutive wake starts across all targets be `>= 340 ms` apart and `<= 3` starts in any `1000 ms` window. On a `1000 ms` repeating grid, `1000 - 680 = 320 ms` (and `2000 - 1680 = 320 ms`), which fails `>= 340 ms`. To satisfy both `>= 340 ms` consecutive spacing and `<= 3` starts per `1000 ms` window while finishing by `3200 ms`, the wake starts were placed on a uniform `340 ms` step (`0, 340, 680, 1020, 1360, 1700, 2040, 2380, 2720`), with `ghost` duration `820 ms` (`2380 → 3200`) and `eyeA` reopen duration `480 ms` (`2720 → 3200`).

## Commands run and results
- `npm --prefix frontend exec -- tsc -p frontend --noEmit` -> exit 0 (0 errors)
- `npm --prefix frontend run build` -> exit 0 (`tsc --noEmit && vite build`, built in 217ms, PWA precache 24 entries)
- `npm --prefix frontend test` -> exit 0 (`Test Files 277 passed (277)`, `Tests 3577 passed | 1 todo (3578)`, `Duration 245.69s`). Baseline before T103 (per `docs/handoffs/T102-report.md`): `277` files, `3576 passed | 1 todo (3577)`.

## Static checks (file inspection)
- Checked `frontend/src/flow/introTypes.ts`, `frontend/src/flow/intro.ts`, `frontend/src/flow/introMotion.ts`, `frontend/src/components/start/WakeIntro.tsx`, `frontend/src/styles/intro.css`, and `frontend/tests/intro.test.ts`: no remaining `'eye'` or `"eye"` references. (Shell `grep` was not run because the headless command allowlist only permits the fixed npm/python/git commands.)
- `frontend/src/styles/intro.css`: no new rules, `@keyframes`, or `transition` added.
- No commits made (`git status --short` shows only the T102 working-tree changes plus the T103 files).
