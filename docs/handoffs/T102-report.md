# Lane T102 Report — Scary Ghost Host (Wake beat creature redesign)

**Status:** DONE  
**Tool:** Antigravity  
**Brief:** `docs/briefs/T102-scary-host.md`

## Files changed
1. `frontend/src/components/start/WakeIntro.tsx`:
   - Replaced `<radialGradient id="gt-intro-hero-halo">` with `<linearGradient id="gt-intro-face-grad">` and `<radialGradient id="gt-intro-chin-glow">` using `--gt-*` tokens.
   - Replaced the rounded one-eyed chassis creature block with the crooked flat-topped Frankenstein head, jagged fringe, copper forehead scar, sloped brow, hollow cheeks, stitched flat mouth, long copper neck bolts, under-chin glow ellipse, two mismatched open eyes with vertical slit pupils (`data-intro="eye"`), and three scar stitches (`data-intro="stitch1"..stitch3`).
   - Updated the tether path `d` to `M 121 100 C 121 108, 124 112, 124 122` so it starts at the chin (`y=100`) and meets corner B (`124,122`) without overlapping the triangle.
2. `frontend/src/styles/intro.css`:
   - Removed unused `.gt-intro__chassis`, `.gt-intro__screen-bezel`, `.gt-intro__eye-ring`, `.gt-intro__eye-pupil`, `.gt-intro__eye-glint`, and `.gt-intro__eye-brow` rules.
   - Kept `.gt-intro__bolt`, `.gt-intro__stitch`, initial hidden states, reduced-motion rules, and `html.gt-spooky .gt-intro [data-intro="eye"]`.
   - Added `.gt-intro__head`, `.gt-intro__fringe`, `.gt-intro__brow`, `.gt-intro__scar`, `.gt-intro__crease`, `.gt-intro__mouth`, `.gt-intro__mouth-stitch`, `.gt-intro__eye-socket`, `.gt-intro__eye-iris`, `.gt-intro__eye-slit`, and `.gt-intro__svg [data-intro="eye"]` glow using `--gt-*` tokens only.
3. `frontend/src/flow/introMotion.ts`:
   - Replaced the `wake` array with the slower slit-to-open eye animation (`1200 ms`, `delayMs: 0`), fog (`1000 ms`, `delayMs: 400`), three scar stitch pulls (`400 ms` each at `900`, `1300`, `1700 ms`), and ghost rise (`900 ms`, `delayMs: 2300`), preserving P18 bounds (all durations <= 1200 ms, `iterations: 1`, `luminance: 'rise'`, <= 3 starts per 1000 ms window).
4. `docs/handoffs/T102-report.md`:
   - This report.

## Tests updated
- None. `frontend/tests/intro.test.ts` and `frontend/tests/mascot.test.ts` passed without modification because no existing assertion pinned the old wake timings.

## Commands run and results
- `npm --prefix frontend exec -- tsc -p frontend --noEmit` -> exit 0 (0 errors)
- `npm --prefix frontend test` -> exit 0 (`Test Files 277 passed (277)`, `Tests 3576 passed | 1 todo (3577)`, `Duration 253.46s`)
- `npm --prefix frontend run build` -> exit 0 (`tsc --noEmit && vite build`, built in 460ms, PWA precache 24 entries)

## Static checks (file inspection)
- `WakeIntro.tsx` (edited `<defs>` and creature SVG): uses `var(--gt-...)` tokens only, no hex or `rgba(...)` literals.
- `intro.css`: contains no `@keyframes` and no `transition`.

## Not run
- Playwright E2E suite (`npm run preview` visual/layout checks at Pixel 7 and 360x640; reviewer runs Playwright).
