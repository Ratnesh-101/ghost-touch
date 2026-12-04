# T117b Report

Builder: Antigravity (Lane T117b).

## Changes Made
Applied items 2, 3, and 4 from `docs/briefs/T117-e2e-fixes.md`:

1. **Item 2 (`frontend/src/styles/explore.css`):**
   - Updated `.gt-explore .gt-explore__status-open` inside the landscape media query from `top: -4px; bottom: -4px;` to `top: -3px; bottom: -3px;` (keeping `right: 0`).
2. **Item 3 (`frontend/e2e/t112.usability.spec.ts`):**
   - Added `expectSettingsPopup(page)` helper verifying `.gt-lab-settings` fills the viewport and `.gt-lab-settings__sheet` has `top > 0` and `bottom <= innerHeight + 1`.
   - Updated `T112 A1: Capture Settings is a fixed popup` to call `expectSettingsPopup(page)` for both spooky on and spooky off while retaining the `position: fixed` checks.
3. **Item 4 (`frontend/e2e/t112.usability.spec.ts`):**
   - Updated `T112 A4: Read all chip and StatusSheet` (`landscape 832x384`) to first verify that at the default font the status card is not clipped, no chip is rendered, and `scrollHeight <= clientHeight + 1`, then inject `html { font-size: 200% !important; }` and dispatch `resize` before checking the chip assertions.

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: passed (exit code 0, no errors).
- `npm test`, `npm run build`, and Playwright specs: not run (per T117b lane instructions; left to the reviewer).

## Files Touched
- `frontend/src/styles/explore.css`
- `frontend/e2e/t112.usability.spec.ts`
- `docs/handoffs/T117b-report.md`
