# T122: fix the 4 failing unit tests (test-only edits)

Diagnosed by Claude Code. Antigravity (agy) applies. No commit, no git commands, never open `.env*`.

## Verdict
- **A) t121.logoHome tests 5 and 6: faulty test, NOT a product bug.** The Home logo works.
  - Evidence: instrumented copies of the tests logged 3 `popstate` events with `state` undefined and **zero** `history.back/go` calls from product code. The cause is `beforeEach`: `window.location.hash = ''` makes jsdom queue a `popstate` that fires in a later task. Tests 5 and 6 are the only tests that `await setTimeout(0)`, so that stray popstate lands mid-test and reads as a system Back:
    - test 5: Explore's Back handler stops the guide (`"Guiding to A." -> "Guide stopped."`), so `.gt-explore--guiding` is gone;
    - test 6: App leaves Explore (to Start or Capture), so `explore-home` is gone.
  - Product check: `Explore.tsx` `handleHome` (around line 1074) guards `leaving`, honours `confirmHome`, silences and stops the guide, tears down, calls `onHome`; `App.tsx` `handleExploreHome` (around line 812) calls `leaveExploreEntry()`, clears the share hash, speaks `host.capture.next` once, shows Capture. Tests 1-4 and 7-8 pass against it.
  - With the fix below, all 12 tests in the file pass (verified in a scratch copy).
- **B) stickyWiring: expectations pin the old 200 ms / 24 px.** Owner approved 60 / 32 (`docs/briefs/T120-sticky-guide.md`; `src/core/sticky.ts` lines 26, 29). Update the numbers; the "drift releases" step moves from 30 px to 40 px off, so it is beyond 32 px. All 23 tests pass (verified in a scratch copy).

## Files agy may edit (only these two)
1. `frontend/tests/t121.logoHome.test.tsx`
2. `frontend/tests/stickyWiring.test.ts`

Do not touch `src/`, other tests, or `.kiro/`.

## Edit 1: `frontend/tests/t121.logoHome.test.tsx` (beforeEach, around lines 170-182)
Replace
```ts
  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
```
with
```ts
  beforeEach(async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
```
and replace
```ts
    window.history.replaceState(null, '', '/');
    restoreCanvas = mockCanvasEnv();
```
with
```ts
    window.history.replaceState(null, '', '/');
    // jsdom fires popstate for the hash reset in a later task; let it land before any screen
    // registers a Back listener, or it reads as a system Back mid-test.
    await new Promise((r) => setTimeout(r, 0));
    restoreCanvas = mockCanvasEnv();
```
Nothing else in the file changes. No assertion is removed or loosened.

## Edit 2: `frontend/tests/stickyWiring.test.ts` (each `old` occurs exactly once)
| ~Line | Old | New |
|---|---|---|
| 88 | `it('proposes STICKY_HOLD_MS as 200 ms and STICKY_RADIUS_PX as 24 px from core', () => {` | `it('proposes STICKY_HOLD_MS as 60 ms and STICKY_RADIUS_PX as 32 px from core', () => {` |
| 89 | `expect(STICKY_HOLD_MS).toBe(200);` | `expect(STICKY_HOLD_MS).toBe(60);` |
| 90 | `expect(STICKY_RADIUS_PX).toBe(24);` | `expect(STICKY_RADIUS_PX).toBe(32);` |
| 238 | `(300 ms held, >= STICKY_HOLD_MS 200)` | `(300 ms held, >= STICKY_HOLD_MS 60)` |
| 239 | `sticky radius = 24 px)` | `sticky radius = 32 px)` |
| 276 | `// If finger drifts 30 px off (> 24 px sticky radius), sticky no longer holds` | `// If finger drifts 40 px off (> 32 px sticky radius), sticky no longer holds` |
| 278 | `const pt3 = { x: 200, y: 370 }; // 30 px off` | `const pt3 = { x: 200, y: 380 }; // 40 px off` |
| 448 | `(only 50 ms after re-touch, 50 < 200 STICKY_HOLD_MS)` | `(only 50 ms after re-touch, 50 < 60 STICKY_HOLD_MS)` |
| 475 | `// Not sticky yet because 50 ms < 200 ms!` | `// Not sticky yet because 50 ms < 60 ms!` |

What the test still proves: 18 px drift after a 300 ms hold (300 is at least 60) stays on `s2`; 40 px drift (beyond 32) releases to `none`; a 50 ms hold (under 60) does not stick; a first touch at 18 px does not take the line. Keep `expect(r3.target).toEqual({ kind: 'none' })` as it is.

## Definition of Done
1. Only the two files above changed (plus the report).
2. `cd frontend && npx tsc -b --noEmit` (or the project's usual `tsc` command) exits 0. agy runs only tsc; Claude Code runs vitest afterwards.
3. Report at `docs/handoffs/T122-report.md`: files changed, the exact edits, tsc output, and "no commit made".
4. No git commands, no commit, no `.env*` opened.

## Claude Code follow-up (not agy)
`npx vitest run tests/t121.logoHome.test.tsx tests/stickyWiring.test.ts`: expect 12 + 23 passing. Then the full suite. On the phone: in Explore, tap the logo (also while a guide is running). It should go to Capture, say "Take a photo of a diagram..." once, and say no guide line.
