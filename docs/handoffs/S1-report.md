# S1 — Independent Check of Graph Landmarks Report

**Builder:** Antigravity (agy)  
**Branch:** `stem-for-tomorrow`  
**Brief:** `docs/briefs/S1-landmarks-check.md`

## Files Created
- `frontend/tests/landmarks.robust.test.ts` — robustness tests for `findLandmarks`, `landmarkFacts`, `landmarkCountSpeech`, `resolveLandmarkStep`, and `executeExploreCommand` on vision-model-like polylines (11 tests: 7 passing, 4 `it.fails`).
- `frontend/e2e/landmarks.spec.ts` — Playwright e2e spec opening the Sine sample, typing `"how many peaks"` in the Ask box (`#gt-ask-input` / `Send`) to assert status + spoken text (`"There is 1 peak."`), and with Guide on (`gt_guide_enabled = 'true'`) typing `"next peak"` to assert guidance starts (`gt-explore--guiding`, `"Guiding to peak 1 of 1."`), with zero console/page errors.
- `docs/handoffs/S1-report.md` — this report.

No product code was modified.

## Findings (4 failures kept as `it.fails` in `landmarks.robust.test.ts`)
1. **25–39 point curves with `+/-0.025` jitter invent phantom peaks/troughs** (`halfWindow(n)` in `frontend/src/core/landmarks.ts` is `Math.floor(n / 40)`, which is `0` for `n < 40`, so 28-point curves receive zero smoothing and `+/-0.025` jitter creates `0.05 >= minProminence (0.04)`).
2. **Split curve overlapping another curve drops a peak at the split** (`chains()` sorts all pieces by `a[0].x` and only attempts to join with `prev`; an overlapping curve whose `x[0]` falls between two pieces of a split curve blocks chaining, leaving a peak at the split endpoint undetected).
3. **NaN-free out-of-order interior points create phantom peaks/troughs** (`pieces()` only reverses when `s[last].x < s[0].x` and does not sort by `x`, so swapping two interior points on a strictly rising line produces a phantom peak and trough).
4. **NaN-free out-of-order points near an x-axis crossing invent extra crossings** (swapping two points on opposite sides of `x = 0.5` on a sine wave causes `crossings()` to count extra crossings instead of 3).

### Additional observation (passing)
- On 35–36 point curves (`n` in `25-40`), even clean curves can step across `zeroBand` (`0.02`) between adjacent samples, so `crossings()` marks the crossing `'low'` confidence and `landmarkCountSpeech` speaks `"about N times"` (e.g., `"The curve crosses the x-axis about 3 times."`).

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit` — **passed** (exit code 0).
- `npm --prefix frontend test` — **passed** (exit code 0): `Test Files 306 passed (306)`, `Tests 3769 passed | 4 expected fail | 1 todo (3774)`.
- Playwright (`frontend/e2e/landmarks.spec.ts`) — **not run** in this headless run (Playwright is outside the allowed command list; type-checked by `tsc` only).
