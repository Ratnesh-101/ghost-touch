# T112 Report: Usability judge fixes (A1 to A5)

**Builder:** Antigravity
**Date:** 2026-12-03

## Summary of Changes
- **A1 (Capture Settings popup specificity):**
  - `frontend/src/styles/spooky.css`: Changed `html.gt-spooky .gt-capture > *` to `html.gt-spooky .gt-capture > *:not(.gt-lab-settings)` so `.gt-lab-settings { position: fixed }` is not overridden.
- **A2 (Typing box overlays Back row without shrinking canvas):**
  - `frontend/src/screens/Explore.tsx`: Added `gt-explore__footer--typing` modifier to `<footer>` when `showTextFallback` is true; moved `<form className="gt-explore__ask-form">` inside `<footer>` after `.gt-explore__actions`; added `<AccessibleButton className="gt-control gt-explore__ask-close">` calling `handleCloseTextBox` (closes box and focuses Ask); set `setShowTextFallback(false)` in `handleTextSubmit` `finally` on `outcome?.kind === 'success'`.
  - `frontend/src/styles/explore.css`: Added `position: relative;` to `.gt-explore__footer`, absolute overlay positioning for `.gt-explore .gt-explore__footer .gt-explore__ask-form`, `.gt-explore__ask-close` sizing (`min-height: 48px; min-width: 48px`), `visibility: hidden` for `.gt-explore__footer--typing .gt-explore__actions .gt-explore__back`, and landscape rules inside `@media (orientation: landscape) and (max-height: 480px)`.
- **A3 (Brand mark tile and no moon overlap):**
  - `frontend/src/components/SpookyExploreFrame.tsx`: Removed `<svg className="gt-spooky-frame__moon">…</svg>`.
  - `frontend/src/styles/spooky.css`: Removed `.gt-spooky-frame__moon` from the group selector and deleted its rule.
  - `frontend/src/screens/Explore.tsx`: Updated `<Logo variant="mark" decorative height={40} className="gt-explore__brand-mark" />`.
  - `frontend/src/styles/explore.css`: Updated `.gt-explore__brand-mark` to a 40x40 app-icon tile (`padding: 4px`, `border-radius: 10px`, `background: var(--gt-surface-card)`, `border: 1px solid var(--gt-green-dim)`).
  - `frontend/tests/explore.logo.test.tsx`: Updated expected `.gt-explore__brand-mark` `height` from `'28px'` to `'40px'`.
- **A4 (Clipped status card Read all chip and StatusSheet):**
  - `frontend/src/components/StatusSheet.tsx` (new): Modal dialog bottom sheet (`role="dialog"`, `aria-modal="true"`, `aria-labelledby="gt-status-sheet-title"`), focuses `.gt-explore__sheet-text` on mount, closes on backdrop click, Close button, or `Escape`.
  - `frontend/src/screens/Explore.tsx`: Added `statusCardRef`, `statusOpenRef`, `statusClipped`, `sheetOpen`, `sheetText`, and `useLayoutEffect` measuring `p.scrollHeight > p.clientHeight + 1` on `[statusMessage, isHelpDisplayed]` plus `window` `resize` and `document.fonts?.ready`. Renders `button.gt-explore__status-open` when clipped and `<StatusSheet>` when open, returning focus to `statusOpenRef` on close.
  - `frontend/src/styles/explore.css`: Added `position: relative;` on `.gt-explore__status-card`, `.gt-explore__status-open` (48x48 min target), `.gt-explore__sheet*` token-only styles, and landscape `.gt-explore__status-card--clipped` / `.gt-explore__status-open` rules.
- **A5 (Disabled footer button hatch and contrast):**
  - `frontend/src/styles/explore.css`: Added `.gt-explore .gt-explore__actions .gt-control:disabled:not([aria-pressed="true"])` using `color: var(--gt-text-muted)`, `repeating-linear-gradient(135deg, var(--gt-bg) 0 6px, var(--gt-border-subtle) 6px 8px)`, `border: 2px solid var(--gt-border-subtle)`, `box-shadow: none`, `cursor: not-allowed`.
- **Tests:**
  - `frontend/tests/t112.usability.test.tsx` (new): 13 unit tests covering A1–A5, token contrast math (>= 7:1), and `en`/`hi`/`gu` i18n keys.
  - `frontend/e2e/t112.usability.spec.ts` (new): Playwright e2e tests covering A1–A5.

## Machine-Translated Strings (`frontend/src/i18n/index.ts`)
| Key | `en` | `hi` (machine-translated) | `gu` (machine-translated) |
| --- | --- | --- | --- |
| `ask.closeBox` | `Close box` | `बॉक्स बंद करें` | `બોક્સ બંધ કરો` |
| `explore.readAll` | `Read all` | `पूरा पढ़ें` | `બધું વાંચો` |
| `explore.readAllTitle` | `Full message` | `पूरा संदेश` | `પૂરો સંદેશ` |
| `explore.readAllClose` | `Close` | `बंद करें` | `બંધ કરો` |

## Fail-First Evidence
Before applying the fixes, `npm --prefix frontend test` failed on the new/updated assertions:
- `tests/t112.usability.test.tsx` (13 tests | 11 failed):
  - `T112 A1`: `excludes .gt-lab-settings from .gt-capture > * lift rule` — failed
  - `T112 A2`: all 4 tests (`places ask form inside footer...`, `closes the form and focuses Ask...`, `closes the form after a successful Send`, `defines overlay positioning and Back hiding rules in explore.css`) — failed
  - `T112 A3`: `renders no .gt-spooky-frame__moon and spooky.css does not reference it` — failed
  - `T112 A4`: `shows Read all chip when clipped, opens dialog with full text, and closes on Escape` — failed (`renderToStaticMarkup` test passed)
  - `T112 A5`: `defines hatched disabled rule with tokens only and no opacity below 1` — failed (token math test passed)
  - `T112 i18n`: all 3 tests (`en`, `hi`, `gu`) — failed
- `tests/explore.logo.test.tsx` (5 tests | 1 failed):
  - `defines .gt-explore__brand-mark in explore.css with fixed px sizing, pointer-events: none, and no hex values` — failed (`'28px'` vs `'40px'`)

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: clean (exit 0).
- `npm --prefix frontend run build`: succeeded (exit 0, `vite v8.3.8`, 174 modules transformed in 647ms, PWA `generateSW` 24 precache entries).
- `npm --prefix frontend test`: passed (exit 0, `283 passed (283)` test files, `3620 passed | 1 todo (3621)` tests in `1456.39s`).
- Playwright e2e specs (`frontend/e2e/t112.usability.spec.ts` and protected explore/spooky/a11y specs): not run by builder (headless runner allowlist restricts shell commands; reserved for reviewer).

## `git diff --stat`
```text
 docs/BUILD_LOG.md                              |   5 +
 frontend/src/components/SpookyExploreFrame.tsx |  16 ---
 frontend/src/i18n/index.ts                     |  12 ++
 frontend/src/screens/Explore.tsx               | 145 +++++++++++++++++++------
 frontend/src/styles/explore.css                | 142 ++++++++++++++++++++++++
 frontend/src/styles/spooky.css                 |  11 +-
 6 files changed, 270 insertions(+), 61 deletions(-)
```
(Plus untracked new files: `frontend/src/components/StatusSheet.tsx`, `frontend/tests/explore.logo.test.tsx`, `frontend/tests/t112.usability.test.tsx`, `frontend/e2e/t112.usability.spec.ts`, `docs/handoffs/T112-report.md`.)

## Notes / Unexpected Findings
- An earlier `vitest run` after the fixes hit a `300706ms` timeout in `tests/spooky.stings.test.ts` (`never calls audio.playSting on Back or during pointermove...`) due to a worker stall; re-running `npm --prefix frontend test` passed all 283 test files cleanly with 0 failures.
