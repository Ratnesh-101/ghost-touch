# T126 Report — Saved diagrams logo goes home

## Changes made
1. `frontend/src/screens/SavedDiagrams.tsx`
   - Changed `<HomeLogo />` to `<HomeLogo onHome={onBack} />` in the header so the top-left logo renders as a button (`aria-label={t('explore.home')}`, `data-testid="home-logo"`) wired to the same `onBack` handler (`handleSavedBack` in `App.tsx`: speaks `t('host.capture.next')`, cleans history, and navigates to Capture).

2. `frontend/tests/a11y.screens.test.tsx`
   - Updated `expect(result.interactiveCount).toBe(7)` to `expect(result.interactiveCount).toBe(8)` in `Saved diagrams with two entries passes a11y DOM checks`.
   - Checked the rest of `a11y.screens.test.tsx`: `Saved diagrams empty passes a11y DOM checks` does not assert `interactiveCount` (it only checks `violations` and `h1Count`), and `Saved diagrams primary controls differ between English and Hindi/Gujarati` compares button accessible names across `en`, `hi`, and `gu` (where `t('explore.home')` is translated). No other assertions in `a11y.screens.test.tsx` were modified.

3. `frontend/tests/t124.logoTopLeft.test.tsx`
   - Updated test 3 (`Saved`) from asserting a decorative `<span>` (`aria-hidden="true"`) to asserting that the header's first child is a `<button>` with class `gt-home-logo`, `aria-label={t('explore.home')}`, `data-testid="home-logo"`, an `aria-hidden="true"` `[data-testid="gt-logo-mark"]` inside it, `logo -> h1 -> Back` DOM order, and that clicking it calls `onBack` once.

4. `frontend/e2e/t124.logo-top-left.spec.ts`
   - Imported `t` from `../src/i18n`.
   - Replaced the decorative-logo comment and `.gt-topbar__back` click after Saved with asserting `page.getByRole('button', { name: t('explore.home') })` is visible, clicking it, and asserting `.gt-capture` becomes visible.
   - Kept all logo size, alignment, no-overlap, 200% font size, and `hi`/`gu` checks intact.

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: exited with code 0 (no errors).
- Unit tests (`npm --prefix frontend test`) and E2E tests were not run per the brief instruction ("Run only `npm --prefix frontend exec -- tsc -p frontend --noEmit`").
- `docs/BUILD_LOG.md` was not edited per the headless rule ("Edit only the files your task names").
- No git commit was made.
