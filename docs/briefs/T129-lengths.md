# T129 — Written side lengths: capture them and let the student hear them

Owner report: photographed own triangle with a cm length on each side; "it didn't catch that".
Diagnosis by Claude Code (2026-12-04). Applier: Antigravity (agy). No commit.

## Evidence (live backend, 3 synthetic JPEGs 1600x1200, scratch: <scratchpad>/t129/)
| image | mode | segment labels | facts |
|---|---|---|---|
| neat.jpg (A,B,C + 3/4/5 cm) | ai | AB, BC, "hypotenuse AC" | AB = 3 cm, BC = 4 cm, **hypotenuse AC = 5 cm**, angle B = 90° |
| hand.jpg (handwriting font, rotated 6°) | ai | AB, BC, AC | AB = 3 cm, BC = 4 cm, AC = 5 cm |
| noletters.jpg (no vertex letters) | ai | AB, BC, AC | AB = 3 cm, BC = 4 cm, AC = 5 cm (model named the corners A/B/C itself) |

- `/api/v1/ask` "How long is AB?" with neat and noletters scenes -> "AB is 3 cm long." (both). Backend capture + Ask work.
- Downscale is not the cause: `MAX_IMAGE_SIDE = 1600` (frontend/src/drivers/camera.ts:23); 1600px images read fine.
- Bug 1 (backend prompt): the model sometimes prefixes a role, "hypotenuse AC = 5 cm". `parseFacts` + `printedSideLength` (core/walk.ts:314) return **null** for AC in neat.jpg, so that length is invisible to Spec Ghost, walks and hunt. Probe output: AB 3 cm, BC 4 cm, AC null.
- Bug 2 (frontend, the real "didn't catch that"): a side's length is **never spoken by touch**. Where a length can be heard today:
  - entry overview (`flow/overview.ts` buildGeometryOverview): corners/sides counts + corner list only, **no lengths**;
  - line dwell (`flow/explore.ts:908 lineName`, Req 29.5): "Side AB. Up to A, down to B." **no length**;
  - only the "describe" voice command (`flow/commands.ts:866`, facts joined) and Ask speak lengths. A student tracing sides hears nothing about 3/4/5 cm.
- Raw Mode not involved (all three `mode: ai`, no reason). Owner's real photo unknown; if it went raw, ask them for the spoken entry message.

## Fix (smallest safe)
### A. Backend prompt (one rule line) — backend/app/vision/prompts.py
In the facts block, after the `'AB = 3 cm'` shape line, add:
```python
    "  * In a fact, name a side ONLY by its two point ids ('AC = 5 cm'), never with a role word\n"
    "    ('hypotenuse AC = 5 cm' is wrong); a role belongs in the segment label.\n"
    "- When a length is written beside a side, also put it in that side's fact; never drop it.\n"
```
(Plain string concatenation inside BASE_PROMPT_TEMPLATE; no other backend change; validate.py untouched.)

### B. Frontend: speak the printed length in the line name — frontend/src/flow/explore.ts `lineName`, segment branch only
After `sidePart` is built, if `printedSideLength(scene, seg, parseFacts(scene.facts, scene))` (imports from `../core/walk` and `../core/verify`, read-only) returns `{value, unit}`, append `, {value}{unit word}` using the same unit-word mapping as `flow/walk.ts:16-27` (`walk.unit.<code>`; empty for no unit). Result: "Side AB, 3 centimetres. Up to A, down to B." No length -> text unchanged (existing tests at tests/flow.explore.test.ts:995 use scenes without facts, so they stay as-is).
Add i18n key `compass.sideLength: '{side}, {length}'` in en/hi/gu (frontend/src/i18n/index.ts) rather than hard-coding the comma.

### C. Frontend: entry overview lists printed lengths — frontend/src/flow/overview.ts buildGeometryOverview
After the corners list, when at least one segment has a printed length, push one part: `overview.geometry.lengths` = "Sides: {items}" with items "AB 3 centimetres, BC 4 centimetres" (max 6, scene order, same helper as B). No printed lengths -> nothing added. Add en/hi/gu keys.

Spec: B and C change spoken text of Req 29.5 and the overview. **agy must not edit .kiro/**. Flag to the user: Kiro should amend Req 29.5 ("…and its printed length, if a fact gives exactly one") and the overview requirement, and own the property test. If the user declines, ship A + C only (C adds a sentence, changes no existing one).

## Failing-first tests (write, run red, then fix)
- backend/tests/test_t129_prompt_lengths.py: `build_prompt()` contains "never with a role word" and "'AC = 5 cm'". (Do not edit test_k2_prompt_facts.py.)
- frontend/tests/t129.lengths.test.ts:
  1. scene = triangle with facts ["AB = 3 cm","BC = 4 cm","AC = 5 cm"] -> `lineName(scene,'AB')` contains "3 centimetres" and still starts "Side AB".
  2. same scene without facts -> exact old string (regression guard).
  3. facts ["AB = 3 cm","AB = 4 cm"] (conflict) -> no number spoken (printedSideLength gives null; never invent).
  4. `buildOverview(scene)` contains "AB 3 centimetres"; without facts it equals the old output.
  5. Raw scene (ids `raw_*`, kind unknown) -> no length text.

## Files agy may edit
backend/app/vision/prompts.py, backend/tests/test_t129_prompt_lengths.py (new), frontend/src/flow/explore.ts, frontend/src/flow/overview.ts, frontend/src/i18n/index.ts, frontend/tests/t129.lengths.test.ts (new), docs/BUILD_LOG.md (one line, tool = Antigravity), docs/handoffs/T129-report.md (new).
Not allowed: frontend/src/core/**, .kiro/**, backend/app/validate.py, any existing test's assertions, haptic values.

## Verify
- `cd frontend && npm test` (all green, new file included) and `npx tsc --noEmit` / lint.
- Backend: this Mac has no Python 3.11 (system python is 3.9, below the 3.11 the backend targets). Do not install one now. CI (`.github/workflows/ci.yml`, Python 3.11.10, runs `pytest` on push to main and on PRs) is the backend check; the change is a string edit + one new test. Optionally `python3 -c "import ast;ast.parse(open('backend/app/vision/prompts.py').read())"` for syntax.
- After deploy (Render redeploys on push): POST neat.jpg again -> AC fact is "AC = 5 cm".

## DoD
1. New tests were red before the fix, green after; no existing test changed or weakened.
2. Resting on a side of the triangle sample/photo speaks its printed length; no fact -> unchanged sentence.
3. Entry announcement lists printed side lengths; no numbers that are not in facts.
4. hi/gu keys exist with same placeholders.
5. Report in docs/handoffs/T129-report.md: files changed, test counts before/after, the spec-amendment note for Kiro. No commit, no push.

## Phone check (owner)
Photograph the 3/4/5 triangle -> entry speech says "Sides: AB 3 centimetres…"; rest a finger still on a side ~1 s (Directions on) -> "Side AB, 3 centimetres…"; Ask "How long is AB?".

## Runner note
Run only tsc. The reviewer runs the full suite, build and Playwright; do not run pytest.
