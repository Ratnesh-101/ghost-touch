# Lane T104 Report — Continuous intro motion

**Status:** DONE  
**Tool:** Antigravity  
**Brief:** `docs/briefs/T104-continuous-motion.md`

## Files changed
1. `frontend/src/flow/introTypes.ts`:
   - Extended `IntroElementId` with `'ambHead' | 'ambIrisA' | 'ambIrisB' | 'ambDiagram' | 'ambHaloA' | 'ambHaloB' | 'ambHaloC' | 'ambWaves' | 'ambGhost' | 'ambBat1' | 'ambBat2' | 'ambBat3'`.
   - Added `IntroAmbientLoop` (`{ target, startSegment, segments }`) and `ambient: IntroAmbientLoop[]` to `IntroPlan`.
2. `frontend/src/flow/introMotion.ts`:
   - Added `SINE_OUT` and `SINE_IN` easing constants while keeping `EASE_OUT` and `EASE_IN_OUT`.
   - Added `sineLoop`, `glanceLoop`, `heartbeatLoop` helpers and exported `INTRO_AMBIENT: IntroAmbientLoop[]` with all 13 continuous transform-only loops (`<= 1200 ms`, `iterations: 1`, `delayMs: 0`, `luminance: 'none'`).
3. `frontend/src/flow/intro.ts`:
   - Extended `isSpookyElement` to include `ambGhost`, `ambBat1`, `ambBat2`, and `ambBat3`.
   - Updated `introPlan` to populate `ambient` (empty when `reducedMotion`, otherwise `INTRO_AMBIENT` filtered by `spooky` with deep-copied keyframes) without adding ambient segments to `beat.animations`.
   - Updated `createIntroController` with `ambientHandles`, `ambientTimers`, and `playAmbient` (re-arms next segment on timer, cancels previous handle after starting the new one, keeps `seg` bounded via `(seg + 1) % length`), started in `start()` and cancelled/cleared in `clearAll()`.
4. `frontend/src/components/start/WakeIntro.tsx`:
   - Updated `resolveTarget` to query `[data-ambient="<id>"]` when `id.startsWith('amb')`, and `[data-intro="<id>"]` otherwise.
   - Added `[data-ambient]` wrappers: `ambHead`, `ambIrisA`, `ambIrisB`, `ambDiagram`, `ambHaloA`, `ambHaloB`, `ambHaloC`, `ambWaves`, and `.gt-intro__ghost-float[data-ambient="ambGhost"]`.
5. `frontend/src/components/SpookyScene.tsx`:
   - Added `data-ambient="ambBat1"`, `data-ambient="ambBat2"`, and `data-ambient="ambBat3"` to the three bat `<svg>` elements; changed nothing else.
6. `frontend/src/styles/intro.css`:
   - Added static rules `.gt-intro__svg [data-ambient] { transform-box: fill-box; transform-origin: center; }` and `.gt-intro__ghost-float { width: 100%; height: 100%; }`. No `@keyframes` or `transition` added.
7. `frontend/tests/intro.test.ts`:
   - Appended 4 new tests under `describe('T104 continuous ambient intro motion', ...)`: I5 (ambient bounds, seamless joins, spooky filtering, reducedMotion empty, separate from beats), I6 (continuous and clean through `onDone`), I6 (skip & dispose for random times in `[0, 20000]`), and DOM resolution + `[data-ambient]`/`[data-intro]` separation.
8. `docs/handoffs/T104-report.md` and `docs/BUILD_LOG.md`:
   - Added this report and appended the T104 entry.

## Test counts before and after
- **Before (T103 baseline, per `docs/handoffs/T103-report.md`):** `277` test files, `3577 passed | 1 todo (3578)`.
- **After (T104):** `277` test files, `3581 passed | 1 todo (3582)` (+4 new tests in `frontend/tests/intro.test.ts`, `243.50s`).
- `npm --prefix frontend exec -- tsc -p frontend --noEmit` -> exit 0 (0 errors).
- `npm --prefix frontend run build` -> exit 0 (`tsc --noEmit && vite build`, built in 220ms, PWA precache 24 entries).
- `npm run lint`: not run (no `lint` script exists in `frontend/package.json`).
- Playwright `e2e/intro.spec.ts` and live phone dev view: not run by builder (reviewer runs Playwright).

## Deviations from brief
- **DOM test check for `fog`:** The brief's Section 5 says "every ambient target in the plan resolves to a `[data-ambient]` element", while Section 4 specifies "Fog: no wrapper. Its entrance is opacity only." and `resolveTarget` looks up `fog` via `[data-intro="fog"]`. The DOM test checks `[data-ambient="${loop.target}"]` for `amb*` targets and `[data-intro="fog"]` for `fog`, and verifies no `[data-ambient]` element also has `data-intro`.
- **`playAmbient` guards:** Added `loop.segments.length === 0` and `anim === undefined` guards so strict TypeScript (`noUncheckedIndexedAccess`) is satisfied cleanly.

## Bat visibility note
- In `frontend/src/styles/intro.css`, when spooky mode is active (`html.gt-spooky`), `.gt-intro .gt-spooky-scene` overrides the inline `display: none` with `display: block !important`, and `.gt-intro .gt-spooky-scene__bat` (`--1`, `--2`, `--3`) are `position: absolute` with explicit coordinates, dimensions, and `filter: brightness(1.5) drop-shadow(...)` inside the fixed `z-index: 0` `.gt-spooky-scene` layer. They are not hidden by `intro.css` when spooky mode is enabled (when spooky is off, `SpookyScene` returns `null`).
