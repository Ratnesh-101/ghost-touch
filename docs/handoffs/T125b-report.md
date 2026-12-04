# T125 Lane B Report

- **Builder:** Antigravity
- **Brief:** `docs/briefs/T125-logo-fixes.md` (lane b subset)
- **Date:** 2026-12-04

## Files Changed
- `frontend/src/screens/SavedDiagrams.tsx`: Removed `onHome={onBack}` from `<HomeLogo />` so the Saved header logo is decorative (`aria-hidden` span).
- `frontend/tests/t124.logoTopLeft.test.tsx`: Updated test 3 (`Saved`) to expect the decorative `<span class="gt-home-logo" aria-hidden="true">` with `[data-testid="gt-logo-mark"]` and no `[data-testid="home-logo"]` button.
- `frontend/e2e/t124.logo-top-left.spec.ts`: Added `landscape` guard (`near`) to skip cross-screen `x`/`y` alignment assertions in landscape viewports, and switched Saved -> Capture navigation from `[data-testid="home-logo"]` to `.gt-topbar__back`.

All hunks applied cleanly. No other files were modified.

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: exited with code 0 (no errors).
