# T100 Fix Round 3 Report

## Changes
- `frontend/src/styles/intro.css`: Updated the `.gt-intro__ghost` hide media query from `@media (max-height: 760px), (max-width: 420px)` to `@media (max-height: 760px)` so tall phones (e.g., 412x839) display the intro ghost.
- `frontend/src/styles/spooky.css`: Added `@media (max-height: 760px)` for `html.gt-spooky .gt-start-surface .gt-spooky-ghost` setting `width: 56px; height: 66px; bottom: 4px; right: 4px;` so the Start ghost stays in the corner clear of text on shorter viewports (e.g., 360x640).

## Verification
- `npm --prefix frontend run build`: exited with code 0 (`tsc --noEmit && vite build`, 172 modules transformed).
