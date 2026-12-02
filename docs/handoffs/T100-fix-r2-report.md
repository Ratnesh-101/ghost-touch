# T100 Fix Round 2 Report (Spooky Layer)

## Changes Made

1. **Intro ghost overlap on short/narrow screens (`frontend/src/styles/intro.css`)**
   - Changed `html.gt-spooky .gt-intro__ghost` positioning from `rem`-based spacing tokens to fixed `px` (`bottom: 12px; right: 12px;`) so 200% root font scaling does not push the ghost upward into the caption or progress dots.
   - Added `@media (max-height: 760px), (max-width: 420px)` hiding `html.gt-spooky .gt-intro .gt-intro__ghost` (`display: none;`) so it never covers the caption or progress dots at 360x640 (including 200% root font).

2. **Spooky ghost on Capture (`frontend/src/screens/Capture.tsx`, `frontend/src/styles/spooky.css`)**
   - Imported and rendered `<SpookyGhost />` in `Capture` right after `<SpookyScene />`.
   - Styled `html.gt-spooky .gt-capture .gt-spooky-ghost` (and its `svg`) in `spooky.css` at `bottom: 4px; right: 6px; width: 52px; height: 62px; z-index: 0; pointer-events: none; opacity: 0.68;` with the `gt-spooky-ghost-float` animation and a `@media (prefers-reduced-motion: reduce)` twin (`animation: none; transition: none; transform: translateY(0);`).

3. **Moon halo and bat 1 clear of Start title at 200% root font (`frontend/src/styles/spooky.css`)**
   - Moved and resized `.gt-spooky-scene__moon` in `px` (`top: 6px; right: 6px; width: 84px; height: 84px;`) so the moon and its halo stay clear of "Touch" in the Start title.
   - Moved `.gt-spooky-scene__bat--1` to `px` coordinates (`top: 18px; left: 12px;`) so it stays in the upper-left sky clear of the Start title.

4. **Settings corner cobweb clear of Close button (`frontend/src/styles/spooky.css`)**
   - Moved `html.gt-spooky .gt-lab-settings__sheet::after` from top-right to bottom-right (`bottom: 0; right: 0; width: 72px; height: 72px; border-bottom-right-radius: inherit;`) with matching `repeating-radial-gradient`, `repeating-conic-gradient`, and `mask-image` anchored at `100% 100%`, keeping it clear of the "Close settings" button.

5. **Larger and brighter bats (`frontend/src/styles/spooky.css`, `frontend/src/styles/intro.css`)**
   - Scaled all three bats ~1.5x (`bat--1`: `88px x 44px`, `bat--2`: `64px x 32px`, `bat--3`: `46px x 23px`) in both `spooky.css` and `intro.css`.
   - Added `filter: brightness(1.5) drop-shadow(0 0 4px var(--gt-spooky-moon-halo));` on `.gt-spooky-scene__bat` in both files using only CSS token `var(--gt-spooky-moon-halo)`.

## Files Touched
- `frontend/src/styles/intro.css`
- `frontend/src/screens/Capture.tsx`
- `frontend/src/styles/spooky.css`
- `docs/handoffs/T100-fix-r2-report.md`

## Verification (Definition of Done)
- `npm --prefix frontend exec -- tsc -p frontend --noEmit` — exited with code 0 (no errors).
- `npm --prefix frontend run build` — exited with code 0 (`tsc --noEmit && vite build`, 172 modules transformed, built in 202ms).
