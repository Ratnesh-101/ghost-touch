# T120 Lane B Report — Stopped on Property Test Conflict

Builder: Antigravity (agy)
Brief: [docs/briefs/T120-sticky-guide.md](../briefs/T120-sticky-guide.md) (Lane B only)

## Status: STOPPED (Blocked by `sticky.prop.test.ts`)

Per the brief (`no *.prop.test.ts edits`; *"if a property or unit test pins 200 or 24, stop and report it, do not edit it"*) and task instructions (*"If a test other than the ones your lane may change would break, stop and report it"*), no code or test files were modified.

## What Would Break

Changing `STICKY_HOLD_MS` from `200` to `60` and `STICKY_RADIUS_PX` from `24` to `32` in [frontend/src/core/sticky.ts](../../frontend/src/core/sticky.ts#L25-L29) would break 4 places in [frontend/tests/sticky.prop.test.ts](../../frontend/tests/sticky.prop.test.ts) (Kiro-owned, outside Lane B's editable files):

1. **[L170-L174](../../frontend/tests/sticky.prop.test.ts#L170-L174)** (`P114 - a held line with heldMs below 200, NaN or infinite gives exactly hitTest`):
   - `shortMs` includes `fc.constantFrom(0, 199.999, NaN, Infinity, -Infinity)`. With `STICKY_HOLD_MS = 60`, `199.999 >= 60`, so `followTarget` sticks instead of returning `hitTest`.
2. **[L428-L435](../../frontend/tests/sticky.prop.test.ts#L428-L435)** (`P117 - deterministic bands: each element kind sticks at 20 px and releases at 30 px`):
   - Uses `s = STICKY_RADIUS_PX` and asserts `checkCase(..., s, { x: 200, y: 230 }) === 'released'`. With `STICKY_RADIUS_PX = 32`, `30 px` (`y: 230`) is `<= 32` and returns `'stuck'`.
3. **[L444-L453](../../frontend/tests/sticky.prop.test.ts#L444-L453)** (`P117 - deterministic coverage`):
   - Iterates `off = 25..40` using `s = STICKY_RADIUS_PX` and asserts `expect(released).toBe(16 * isolated.length)`. With `STICKY_RADIUS_PX = 32`, offsets `25..32` return `'stuck'`, making `released === 8 * isolated.length`.
4. **[L484](../../frontend/tests/sticky.prop.test.ts#L484)** (`P117 - example: 22 px from a segment sticks, 26 px does not (sticky radius 24)`):
   - Asserts `followTarget(held, 199, scene, { x: 200, y: 222 }, view, DEFAULT_RADII, 24)` equals `{ kind: 'none' }`. With `STICKY_HOLD_MS = 60`, `heldMs = 199 >= 60`, so it returns `held`.

## Needs from Kiro / Reviewer

- Update [frontend/tests/sticky.prop.test.ts](../../frontend/tests/sticky.prop.test.ts) (`L170-L174`, `L428-L435`, `L444-L453`, `L484`) for the owner-approved values (`STICKY_HOLD_MS = 60`, `STICKY_RADIUS_PX = 32`), or authorize Lane B to update them.
- Update the proposed sticky row in `.kiro/specs/ghost-touch/tech.md` (Kiro-owned) to `60 ms` / `32 px`.

## Verification

- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: **PASS** (exit code 0, baseline clean; no source/test files edited).
- Full vitest suite, `npm --prefix frontend run build`, and Playwright: skipped per task instructions.
