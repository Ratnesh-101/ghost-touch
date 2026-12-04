# T117a Report

Builder: Antigravity (Lane T117a).

## Scope Applied
Applied items 1, 5, 6, and 7 from `docs/briefs/T117-e2e-fixes.md`:

1. **Item 1 (`frontend/src/styles/spooky.css`):**
   - Updated `.gt-spooky-scene__bat--1` (`bottom: 22%` -> `18%`).
   - Updated `.gt-spooky-scene__bat--2` (`bottom: 30%` -> `22%`).
   - Added `@media (max-height: 760px)` rule setting `.gt-spooky-scene__bat--1` to `bottom: 8px`.
2. **Item 5 (`frontend/e2e/t115.spooky.spec.ts`):**
   - Replaced `page.accessibility.snapshot()` with `page.locator('body').ariaSnapshot()` for both `snapshotOn` and `snapshotOff`.
   - Added `expect(snapshotOn.length).toBeGreaterThan(0)` before `expect(snapshotOn).toEqual(snapshotOff)`.
3. **Item 6 (`frontend/e2e/t115.spooky.spec.ts`):**
   - Moved the wake-beat pointer hold from canvas centre to `(0.9w, 0.1h)` and added `await expect(canvas).toHaveAttribute('data-highlight', 'none')`.
4. **Item 7 (`frontend/e2e/t115.spooky.spec.ts`):**
   - Added Start text/emblem selectors (`.gt-start__logo, .gt-start__creature-emblem, .gt-start__tagline, .gt-start__triad, .gt-start__action-badge, .gt-start__subhint`) to `targets`.
   - Skipped targets where `t.contains(bat)` and switched overlap reporting to `getAttribute('class')`.
   - Added Start and Capture bat-clearance checks at `320x640`, `360x740`, and `360x780`.

## Files Touched
- `frontend/src/styles/spooky.css`
- `frontend/e2e/t115.spooky.spec.ts`
- `docs/handoffs/T117a-report.md`

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: exited with code 0 (clean).
- `npm test` and `npm run build` were not run (per lane instructions, left for reviewer).
