# T129 Report — Written side lengths: capture them and let the student hear them

**Date:** 2026-12-04  
**Builder:** Antigravity (agy)  
**Plan:** T129 (diagnosed by Claude Code)

## Changes

### A. Backend prompt (`backend/app/vision/prompts.py`)
- In `BASE_PROMPT_TEMPLATE`, right after the `'AB = 3 cm'` fact shape line, added rules requiring side-length facts to name a side only by its two point ids (`'AC = 5 cm'`), never with a role word (e.g. `'hypotenuse AC = 5 cm'` is wrong; role belongs in the segment label), and never to drop a length written beside a side.

### B. Frontend line dwell (`frontend/src/flow/explore.ts`, `frontend/src/i18n/index.ts`)
- Added `formatPrintedLength(scene, seg, facts)` using `printedSideLength` (`../core/walk`) and `parseFacts` (`../core/verify`) with `walk.unit.<code>` resolution.
- Updated `lineName` (segment branch only) to wrap `sidePart` with `tf('compass.sideLength', { side: baseSidePart, length: lengthText })` when `formatPrintedLength` returns a non-null string. Segments without a unique valid printed length keep the exact prior string.
- Added `compass.sideLength` (`'{side}, {length}'`) in `en`, `hi`, and `gu` in `frontend/src/i18n/index.ts`.

### C. Frontend entry overview (`frontend/src/flow/overview.ts`, `frontend/src/i18n/index.ts`)
- Updated `buildGeometryOverview` to collect up to 6 segments (in scene order) that have a speakable name and a non-null `formatPrintedLength`, and append `tf('overview.geometry.lengths', { items })` after the corners list when at least one length is present.
- Added `overview.geometry.lengths` (`en`: `'Sides: {items}'`, `hi`: `'भुजाएं: {items}'`, `gu`: `'બાજુઓ: {items}'`) in `frontend/src/i18n/index.ts`.

### D. Tests
- Added `backend/tests/test_t129_prompt_lengths.py` asserting `"never with a role word"` and `"'AC = 5 cm'"` in `build_prompt()`.
- Added `frontend/tests/t129.lengths.test.ts` covering:
  1. `lineName` speaking printed side length while starting with `"Side AB"`.
  2. Regression guard: no-facts `lineName` matches exact prior output.
  3. Conflicting facts (`AB = 3 cm`, `AB = 4 cm`) speaking no number.
  4. `buildOverview` listing printed lengths (`AB 3 centimetres`, `BC 4 centimetres`, `AC 5 centimetres`) and leaving no-facts output unchanged.
  5. Raw scene (`raw_*` ids, `kind: 'unknown'`) producing no length text.
  6. `en`/`hi`/`gu` i18n keys having matching `{side}`, `{length}`, and `{items}` placeholders.

## Files changed
- `backend/app/vision/prompts.py`
- `backend/tests/test_t129_prompt_lengths.py` (new)
- `frontend/src/flow/explore.ts`
- `frontend/src/flow/overview.ts`
- `frontend/src/i18n/index.ts`
- `frontend/tests/t129.lengths.test.ts` (new)
- `docs/BUILD_LOG.md`
- `docs/handoffs/T129-report.md` (new)

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: **exit 0** (clean after all edits).
- Per the runner note ("Run only tsc. The reviewer runs the full suite, build and Playwright; do not run pytest"), `npm --prefix frontend test`, `npm --prefix frontend run build`, Playwright, and `pytest` were **not run** by Antigravity; test counts before/after and runtime test execution are left to the reviewer and CI (`.github/workflows/ci.yml`).

## Needs from Kiro (Spec amendment note)
- `lineName` (Fix B) and `buildGeometryOverview` (Fix C) change the spoken text of Requirement 29.5 and the overview requirement. `.kiro/` was not edited by Antigravity.
- **Kiro should amend:**
  - Requirement 29.5: *"…and its printed length, if a fact gives exactly one"*
  - The geometry overview requirement to include printed side lengths (`Sides: ...`) when present
  - Own the corresponding property test(s).
- If the owner/reviewer declines amending Requirement 29.5, ship Fix A + Fix C only (Fix C adds a sentence and changes no existing one).
