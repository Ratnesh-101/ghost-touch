# T106 Report: Judge bug triage and fixes

- **Date:** 2026-12-03
- **HEAD SHA:** `5e6aa0f` (`git log --oneline -5`)
- **Tool:** Antigravity (planned by Claude Code, T106)
- **Brief:** `docs/briefs/T106-judge-bugs.md`

## Files changed (agy-owned only)

| File | Change |
|---|---|
| `frontend/src/screens/Explore.tsx` | **Fix A (bug 3a):** In `renderHighlightElement` (`hl.kind === 'vertex'`, line 397), changed `ctx.fillText(p.label, sp.x + 14, sp.y - 12)` to `ctx.fillText(p.label, sp.x + 10, sp.y - 10)` so the bold highlight label anchors at the exact same `(x, y)` as the base pass (`renderStaticScene`, line 1672). |
| `frontend/src/styles/explore.css` | **Fix B (bug 4):** Added `.gt-explore .gt-explore__actions .gt-explore__back { flex-basis: 100%; }` after the shared action-button rule so `Back` always sits on its own full-width row (on Sine as well as Triangle/Bars). |
| `frontend/src/styles/global.css` | **Fix C (bug 5):** Updated `.gt-control:disabled` (line 126) to `opacity: 1; color: var(--gt-text-muted); cursor: not-allowed; transform: none; border-style: dashed; border-color: var(--gt-border-subtle);` so disabled controls keep >= 7:1 contrast (`--gt-text-muted` `#a8c5b5` on `--gt-surface` `#141c17`). |
| `frontend/tests/explore.highlight.test.tsx` | **Test A:** Added `'draws vertex A label at the same (x, y) in base pass and highlight pass'` holding vertex A of `triangle.json` and asserting all `fillText('A', ...)` calls use the same `(x, y)`. |
| `frontend/tests/explore.backRow.test.ts` | **Test B (new):** Reads `src/styles/explore.css` and asserts a rule for `.gt-explore__back` inside `.gt-explore__actions` sets `flex-basis: 100%`. |
| `frontend/tests/a11y.contrast.test.ts` | **Test C:** Added `disabled control contrast (Requirement 10.1 / 12.2, T106 bug 5)` asserting `.gt-control:disabled` has no `opacity` below `1` and its `color` token resolves to `>= 7:1` contrast against `--gt-surface`. |

## TDD verification (fail before fix -> pass after fix)

- **Before fixes (`npm --prefix frontend test`, cancelled after observing all 3 new/changed tests fail):**
  - `tests/explore.highlight.test.tsx` > `draws vertex A label at the same (x, y) in base pass and highlight pass`: **failed** (base pass `(x+10, y-10)` vs highlight pass `(x+14, y-12)`).
  - `tests/explore.backRow.test.ts` > `places .gt-explore__back inside .gt-explore__actions on its own full row (flex-basis: 100%)`: **failed** (`expected false to be true`).
  - `tests/a11y.contrast.test.ts` > `.gt-control:disabled has no opacity below 1 and meets >= 7:1 contrast against --gt-surface`: **failed** (`expected 0.55 to be greater than or equal to 1`).

## Verification after fixes

- `npm --prefix frontend exec -- tsc -p frontend --noEmit` -> **passed** (exit 0).
- `npm --prefix frontend run build` -> **passed** (exit 0, `dist/` built in 241ms, 24 PWA precache entries).
- `npm --prefix frontend test` -> **278 of 280 test files passed; 3,593 tests passed, 3 failed, 1 todo (3,597 total) in 250.10s.** All `explore.highlight.test.tsx`, `explore.backRow.test.ts`, `a11y.contrast.test.ts`, and `*.prop.test.ts` suites passed. The 3 failures are the out-of-scope / pre-existing assertions listed below.
- Playwright visual check (Sine/Triangle/Bars Back row, holding A single label, Ask active disabled contrast): left for reviewer per brief.

## Pre-existing / out-of-scope test failures observed

1. `frontend/tests/AccessibleButton.test.tsx` (line 238, `'defines cursor: not-allowed and disabled styling in CSS'`): asserts `expect(rules).toMatch(/opacity:\s*0\.55/)` on `.gt-control:disabled`, which was intentionally replaced by Fix C (`opacity: 1`). Not in T106's file list, so left untouched for the reviewer.
2. `frontend/tests/spooky.s1.test.tsx` (2 failures from T105 `settings.spooky.hint` string override, already documented in `docs/handoffs/T105-report.md`).
