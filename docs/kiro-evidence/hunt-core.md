# Ghost hunt core (task 95.2 and 95.3, Requirement 55)

Date: 2026-11-29. Lane L1 core. No commit, no push. Not tried on a phone or with TalkBack.

## Files written

| File | What |
|---|---|
| `frontend/src/core/hunt.ts` (new) | `huntWalk(scene, { raw })`, `huntAnchorPoint`, `isFairAnchor`, `HUNT_KEYS`, `HUNT_I18N_KEYS`, `HUNT_SCALES`, `HUNT_TIE_EPS`, `HUNT_MAX_STEPS` |
| `frontend/src/core/walk.ts` | `WalkKind` gains `hunt`; nine `walk.hunt.*` entries in `WALK_KEYS`; intro and closing chosen by kind; hunt checks in `validateWalk`; `printedSideLength` (read-only wrapper over the existing `lengthOf`) |
| `frontend/tests/hunt.prop.test.ts` (new) | P199 to P202, 19 tests, 250 to 400 runs each, `runs()` honoured |
| `.kiro/hooks/prop-tests-on-save.json` | matcher also covers `core/hunt`, `core/walk.ts`, `hunt.prop.test`, `walk.prop.test`; new branch runs `hunt.prop.test.ts` and `walk.prop.test.ts` |
| `.kiro/specs/ghost-touch/tasks.md` | 95.2 ticked |

Not touched: `Explore.tsx`, `i18n/`, `hitTest.ts`, `hapticEngine.ts`, `walkAnchor.ts`, `.kiro/agents`, any tuned value. Line endings of edited files kept (walk.ts LF, hook JSON CRLF, tasks.md mixed as before).

## How the owner brief differs from design.md (the brief was followed)

1. Keys are `walk.hunt.*` and live in `WALK_KEYS`, not the fifteen `hunt.*` keys of Requirement 55.9. `hunt.start` is the only non-walk key and is in `HUNT_I18N_KEYS` only.
2. A hunt keeps the walk's `find` then `said` phases: the found line says "Say next step for the next one", so a "next" is needed. Requirement 55.6(d) says auto-advance with no "next". The reducer is therefore unchanged for a hunt, except for intro and closing.
3. On the last step the reducer speaks only `walk.hunt.done` (with `count`), not the found line, because the found line ends with "Say next step", which would be false there. The name of the last find is not spoken. Owner decision if that is wanted differently.
4. Intro and closing carry the number `count` (the brief's wording). Requirement 55.1 says no numeric parameter. P200 allows `count` only on `walk.hunt.intro` and `walk.hunt.done` and requires it to equal the step count.
5. The bar chart has no "find the bar called X" question (no key for it in the brief): only tallest and shortest. A bar chart that is not to scale gets no hunt.
6. Stop speaks the existing `walk.stopped` (no hunt stop key in the brief).
7. `validateWalk` for kind `hunt`: 1 to 3 steps, no turn, no conclusion, no numbers, only `walk.hunt.*` keys; any other kind refuses a `walk.hunt.*` key (reason `key`).
8. Requirement 55 and design.md still describe the original keys and flow. They need an owner edit; I did not rewrite them.

## Questions asked, in order (triangle)

1. Corner by name (first askable corner, preferring one that is not the right-angle corner).
2. Side drawn longest (strict by more than `HUNT_TIE_EPS`, with `aspect`).
3. Corner that looks like a right angle in the drawing (exactly one within 8 degrees of 90).

Bar chart: tallest bar, shortest bar (strict). Every candidate must be fair (hitTest at the hunt anchor point at 200, 360 and 600 with `makeInsetViewport`, `anchorReached`, no other corner within 22 px) and named by `speakableName` (a side by its end names when it has no name; a name shared by two corners or bars is not asked). Drawn-shape questions are skipped on a "not to scale" fact, on a length unit outside `WALK_UNITS`, and when printed side lengths disagree with the drawing.

## Gates

- `npx tsc --noEmit`: no output, exit 0 (`hunt-core-tsc.txt` is empty).
- `npx vitest run tests/hunt.prop.test.ts tests/walk` (`hunt-core-vitest.txt`): 6 files, 119 tests passed. (`tests/walk*` with a literal star matched nothing in vitest on Windows, so the filter is the substring `tests/walk`.)
- `npx vitest run` (`hunt-core-vitest-full.txt`): 271 files passed, 3481 tests passed, 1 todo. `explore.walk.oracle` and `walk.flow` pass because the `walk.hunt.*` strings are already in `i18n/index.ts` (Lane L2).

## P201(b) record

`OLD_RECORD` in the test holds, for ten scenes (the three samples and seven built scenes), the hash of `JSON.stringify(templateWalk)` and the hash of a fixed drive through `startWalk` and `walkStep` (a straight run through every anchor and the turn, then 80 seeded pseudo-random inputs including held touches, idle jumps and stops). It was made by running the same code against `walk.ts` from git HEAD e4e495a (temporary copy, deleted afterwards). The new `walk.ts` reproduces it exactly.

## Mutation check

Each mutant was applied to the source, `tests/hunt.prop.test.ts` run, and the source restored. Every mutant was killed.

| Mutant | Killed by |
|---|---|
| M1 fairness skipped at scale 200 (`HUNT_SCALES` = 360, 600) | P199 bar chart fairness, P199 control |
| M2 machine id allowed (corner and bar names use the raw id) and the final `validateWalk` gate removed | P200 triangles, P200 bars, P200 all-machine-id scene |
| M3 `<` for `<=` on the 22 px test | P199 boundary example (another corner exactly 22 px away at scale 200) |
| M4 "strictly" turned into "at least" (`gap >= 0`) | P202 tie |
| M5 not-to-scale skip removed | P202 question order |
| M6 `walk.intro` used for a hunt | P200 (both), P202 reducer model, P202 key set |
| M7 an old kind touched (closing line of a walk with no turn) | P201(b) record |
| M8 key check by kind removed | P201(c) |
| M9 unknown-unit skip removed | P202 question order |
| M10 right-angle tolerance 8 to 15 | P202 question order, P202 tie |
| M11 other corner near the anchor ignored | P199 control |
| M12 vertex question may use the right-angle corner | P202 question order |
| M13 aspect ignored in drawn lengths | P202 question order |
| M14 hunt closing uses `walk.done` | P202 reducer model, P202 key set |

Notes. (a) With only the corner-name mutation of M2 and the `validateWalk` gate left on, the mutant survives: `validateWalk` refuses the machine name and `huntWalk` returns `null`. That layer is intended defence in depth, so M2 was run with the gate off. (b) The first version of the P201(b) record did not reach the last step of walks with no turn, and mutant M7 survived; the record now includes a straight run, and M7 is killed. (c) The first run of the tie test for bars had a test bug (a slice dropped the tied minimum), fixed before the mutants.

## Not done, and limits

- Task 95.3 is not ticked: it asks for the mutants in `docs/BUILD_LOG.md`, which this lane may not write (they are above), and for the record as a fixture file (it is inline).
- P203 and the Explore oracles (95.4, 95.5) are other tasks.
- Hunt lines were not run through `lintHostLine` here; the English strings in `i18n/index.ts` match the brief, and P203 is the place for that check.
- The 22 and 14 px radii, the 200, 360 and 600 scales, the 8 degree tolerance and `HUNT_TIE_EPS` are proposals. Nothing was tried on a phone.
