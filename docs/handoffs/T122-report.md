# T122 Report — Fix 4 Failing Unit Tests (Test-Only Edits)

## Files Changed
- `frontend/tests/t121.logoHome.test.tsx`
- `frontend/tests/stickyWiring.test.ts`
- `docs/handoffs/T122-report.md` (this report)

## Exact Edits

### 1. `frontend/tests/t121.logoHome.test.tsx`
- Changed `beforeEach(() => {` to `beforeEach(async () => {` (line 170).
- Added `await new Promise((r) => setTimeout(r, 0));` with comment right after `window.history.replaceState(null, '', '/');` and before `restoreCanvas = mockCanvasEnv();` (lines 178–180) so jsdom's queued `popstate` from `window.location.hash = ''` settles before any screen registers a Back listener.

### 2. `frontend/tests/stickyWiring.test.ts`
- Lines 88–90: Updated test title and assertions from `200 ms` / `24 px` to `60 ms` / `32 px` (`expect(STICKY_HOLD_MS).toBe(60)`, `expect(STICKY_RADIUS_PX).toBe(32)`).
- Lines 238–239: Updated comment from `STICKY_HOLD_MS 200` / `sticky radius = 24 px` to `STICKY_HOLD_MS 60` / `sticky radius = 32 px`.
- Lines 276–278: Updated drift-release step comment and coordinate from `30 px off (> 24 px sticky radius)` / `{ x: 200, y: 370 }` to `40 px off (> 32 px sticky radius)` / `{ x: 200, y: 380 }`.
- Line 448: Updated comment from `50 < 200 STICKY_HOLD_MS` to `50 < 60 STICKY_HOLD_MS`.
- Line 475: Updated comment from `50 ms < 200 ms!` to `50 ms < 60 ms!`.

## Verification
Ran `npm --prefix frontend exec -- tsc -p frontend --noEmit`:
- Exit code: `0`
- Output: `(no output)`

Vitest was not run per task instructions (reserved for Claude Code follow-up).

## Status
No commit made.
