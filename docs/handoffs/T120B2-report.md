# T120 Lane B (Second Run) Report

Builder: Antigravity (agy)
Brief: [docs/briefs/T120-sticky-guide.md](../briefs/T120-sticky-guide.md) (Lane B)
Prior report: [docs/handoffs/T120B-report.md](T120B-report.md)

## Disclosure: Kiro-Owned Property Test Updated (Owner-Approved)

Per the task instructions, the owner explicitly approved updating Kiro-owned [frontend/tests/sticky.prop.test.ts](../../frontend/tests/sticky.prop.test.ts) at the 4 places named in `T120B-report.md` so each property proves the same invariant relative to `STICKY_HOLD_MS = 60` and `STICKY_RADIUS_PX = 32`, with the same number of runs and assertions.

## Changes

### 1. [frontend/src/core/sticky.ts](../../frontend/src/core/sticky.ts)
- `L26`: `export const STICKY_HOLD_MS = 200;` -> `export const STICKY_HOLD_MS = 60;`
- `L29`: `export const STICKY_RADIUS_PX = 24;` -> `export const STICKY_RADIUS_PX = 32;`
- No other changes in `core/`.

### 2. [frontend/tests/sticky.prop.test.ts](../../frontend/tests/sticky.prop.test.ts) (4 places, old -> new)

1. **Place 1 (`L170-L173`, P114 shortMs):**
   - `L170`:
     - Old: `it('a held line with heldMs below 200, NaN or infinite gives exactly hitTest', () => {`
     - New: `it('a held line with heldMs below 60, NaN or infinite gives exactly hitTest', () => {`
   - `L173`:
     - Old: `fc.constantFrom(0, 199.999, NaN, Infinity, -Infinity),`
     - New: `fc.constantFrom(0, 59.999, NaN, Infinity, -Infinity),`

2. **Place 2 (`L428-L434`, P117 deterministic bands):**
   - `L428`:
     - Old: `it('deterministic bands: each element kind sticks at 20 px and releases at 30 px', () => {`
     - New: `it('deterministic bands: each element kind sticks at 30 px and releases at 34 px', () => {`
   - `L431-L432` (comments):
     - Old: `// 20 px off (and far from the bar top at y=40): hitTest none, within s=24 -> stuck.` / `// 30 px off: hitTest none, beyond s=24 -> released.`
     - New: `// 30 px off (and far from the bar top at y=40): hitTest none, within s=32 -> stuck.` / `// 34 px off: hitTest none, beyond s=32 -> released.`
   - `L433`:
     - Old: `expect(checkCase(held, 500, scene, view, radii, s, { x: 200, y: 220 })).toBe('stuck');`
     - New: `expect(checkCase(held, 500, scene, view, radii, s, { x: 200, y: 230 })).toBe('stuck');`
   - `L434`:
     - Old: `expect(checkCase(held, 500, scene, view, radii, s, { x: 200, y: 230 })).toBe('released');`
     - New: `expect(checkCase(held, 500, scene, view, radii, s, { x: 200, y: 234 })).toBe('released');`

3. **Place 3 (`L444-L453`, P117 deterministic coverage):**
   - `L444`:
     - Old: `for (let off = 15; off <= 23; off++) {`
     - New: `for (let off = 15; off <= 31; off++) {`
   - `L447`:
     - Old: `for (let off = 25; off <= 40; off++) {`
     - New: `for (let off = 33; off <= 40; off++) {`
   - `L452`:
     - Old: `expect(stuck).toBe(9 * isolated.length);`
     - New: `expect(stuck).toBe(17 * isolated.length);`
   - `L453`:
     - Old: `expect(released).toBe(16 * isolated.length);`
     - New: `expect(released).toBe(8 * isolated.length);`

4. **Place 4 (`L468`, `L482-L486`, P117 example):**
   - `L468`:
     - Old: `it('example: 22 px from a segment sticks, 26 px does not (sticky radius 24)', () => {`
     - New: `it('example: 30 px from a segment sticks, 34 px does not (sticky radius 32)', () => {`
   - `L482`:
     - Old: `expect(followTarget(held, 200, scene, { x: 200, y: 222 }, view, DEFAULT_RADII, 24)).toEqual(held);`
     - New: `expect(followTarget(held, 60, scene, { x: 200, y: 230 }, view, DEFAULT_RADII, 32)).toEqual(held);`
   - `L483`:
     - Old: `expect(followTarget(held, 200, scene, { x: 200, y: 226 }, view, DEFAULT_RADII, 24)).toEqual({ kind: 'none' });`
     - New: `expect(followTarget(held, 60, scene, { x: 200, y: 234 }, view, DEFAULT_RADII, 32)).toEqual({ kind: 'none' });`
   - `L484`:
     - Old: `expect(followTarget(held, 199, scene, { x: 200, y: 222 }, view, DEFAULT_RADII, 24)).toEqual({ kind: 'none' });`
     - New: `expect(followTarget(held, 59, scene, { x: 200, y: 230 }, view, DEFAULT_RADII, 32)).toEqual({ kind: 'none' });`
   - `L485` (comment):
     - Old: `// Acquisition still needs 14 px: with no held line, 22 px is nothing.`
     - New: `// Acquisition still needs 14 px: with no held line, 30 px is nothing.`
   - `L486`:
     - Old: `expect(followTarget({ kind: 'none' }, 9999, scene, { x: 200, y: 222 }, view, DEFAULT_RADII, 24)).toEqual({ kind: 'none' });`
     - New: `expect(followTarget({ kind: 'none' }, 9999, scene, { x: 200, y: 230 }, view, DEFAULT_RADII, 32)).toEqual({ kind: 'none' });`

### 3. [frontend/tests/sticky.feel.test.ts](../../frontend/tests/sticky.feel.test.ts) (new)
- Replays two traces along side `CA` of a triangle in `makeInsetViewport(392, 600)` at 16 ms steps through `processPointerMove` + `hapticEngine`:
  1. `±18 px, 2 Hz` wobble over 1500 ms.
  2. `60 px/s` perpendicular drift up to 30 px after 240 ms on the line.
- **Red before edits:** Both tests failed against `STICKY_HOLD_MS = 200` and `STICKY_RADIUS_PX = 24` (`tests/sticky.feel.test.ts (2 tests | 2 failed)` observed in `vitest run`).
- **After edits:** Targeted vitest is not in the headless command allowlist; in the full `vitest run` after edits, `tests/sticky.feel.test.ts` did not appear in the failure output, though the full run did not complete within ~63 s and was cancelled.

## Verification

- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: **PASS** (exit code 0, run after final edits to `sticky.ts`, `sticky.prop.test.ts`, and `sticky.feel.test.ts`).
- `npm --prefix frontend test` (full `vitest run`, cancelled after ~63 s without finishing; targeted vitest not in exact command allowlist):
  - `tests/sticky.feel.test.ts`: no failure printed (previously failed 2/2 before constant updates).
  - `tests/sticky.prop.test.ts`: full suite did not reach final summary before cancellation; reviewer should run targeted `npx vitest run tests/sticky.prop.test.ts tests/sticky.feel.test.ts`.
  - Observed failures in other files (not edited, outside task scope):
    - `tests/stickyWiring.test.ts` (2 failed): `L89-L90` pins `STICKY_HOLD_MS === 200` and `STICKY_RADIUS_PX === 24`; `L278/L302` expects 30 px drift to release (now within 32 px).
    - `tests/t121.logoHome.test.tsx` (2 failed): unrelated concurrent work (`T121`).
