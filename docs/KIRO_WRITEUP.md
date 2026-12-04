# Ghost Touch: how Kiro was used

This is an honest account of Kiro's part in Ghost Touch. The longer earlier draft is kept as an appendix: `docs/kiro-evidence/KIRO_WRITEUP_LONG.md`.

## The strongest example: a property found a real data-loss bug (P83)

An audit said a failed save could lose a saved diagram "because the delete succeeds, then the put fails". Kiro could not reproduce that. Spec first: Requirement 22.14 and property P83 (task 40, commit `d6cd264`). P83 runs 300 save sequences against the real memory store plus a fallback store, with one injected failure at any call. It found a different, real loss. Counterexample: cap 2, stored d0 to d3, update d0, the third call fails; `put d0` ok, `delete d1` ok, `delete d2` fails, the rollback removes only the new entry, and d1 is gone while the save reports failure. Kiro fixed `MemoryDiagramStore.putWithEviction` (commit `4362bb1`). Two P83 cases stayed red until an Antigravity lane fixed the multi-victim rollback in `flow/saved.ts` (commit `f4b6fbe`). Agents may not edit Kiro's property tests (`AGENTS.md` rule 1), so the fix had to meet the property; the property could not be weakened to fit the fix. Evidence: `docs/BUILD_LOG.md` 2026-11-10 and 2026-11-11, `frontend/tests/saved.writeOrder.prop.test.ts`.

Second example, spec first but not caught by a property: the canvas that grew on a Galaxy S24+ (Requirement 25, P86). The owner's phone video found it. Kiro wrote the requirement and properties before the fix, and P86 now guards it (section 1B).

## Who built what, plainly
- **Kiro:** the spec (56 requirements, properties to P208, tasks to 97), steering, 6 of the 9 hooks (`regenerate-scene-types`, `review-builder-handoff`, `run-tests-on-core-save`, `prop-tests-on-save`, `review-on-stop`, `verify-tests-on-save`; Antigravity wrote 3: `css-guard-on-save`, `a11y-on-save`, `pre-commit-build-log`), most of `frontend/src/core` and most property tests, plus some fixes and wiring (P83, the canvas, Ghost Host). 134 of 1,122 commits carry the `kiro:` prefix. Its credits ran out on 2026-11-02; it returned on 7 Nov for the spec-driven rebuild.
- **Antigravity:** most screens, the browser drivers, the Lab redesign, the backend vision pipeline, Raw Mode and Ask, the saved-diagram core (P14/P15) and Spec Ghost.
- **Claude Code:** briefs, reviews, verification and some direct fixes. It also wrote backend properties P40-P42 and P45-P46 and Requirement 57 (a brief, not in `.kiro/`).

**The unusual story:** Kiro wrote the specification and most modules in `frontend/src/core` and most property tests (exceptions are listed in the table below and in "Late changes"); other agents may not edit Kiro's files without the owner's say-so (`AGENTS.md` rule 1). Kiro did not build most of the screens. Kiro was the *specifier and judge* of other agents. It wrote the requirements, design properties and test-first oracles; faster builders (Antigravity, "agy", supervised by Claude Code) had to turn those tests green.

On 2026-12-03 (at main 0f78a31): frontend tests 3,731 passed (plus 1 todo) in 301 files; backend tests 931 passed; Playwright 330 passed, 2 skipped; requirements 56; properties numbered to P208; tasks numbered to 97; commits 1,122, of which 134 carry the kiro: prefix. Older figures further down are dated snapshots.

| Area | Kiro | Antigravity (agy) | Claude Code |
|---|---|---|---|
| Specs | requirements, design, tasks in `.kiro/specs/ghost-touch/` | marked sections "awaiting Kiro review" (Req 14, 15) | briefs, plans |
| Pure core | haptic engine, geometry, hit test, pitch, validator, Ghostwriter and delete edits | saved-diagram core and tests (P14/P15), Teacher Correct, Spec Ghost module (P47-P50) | backend properties P40-P42, P45-P46 |
| App and backend | round-2 backend fixes, Explore canvas fix | Lab redesign, screens, drivers, vision providers, Raw Mode, Ask, Ghostwriter UI | supervision, gating, reviews |

Basis: `docs/BUILD_LOG.md` (each entry names its tool), `docs/reviews/`, `git log`. Git authorship does not separate the tools: of 1,122 commits (2026-12-03), 134 carry the `kiro:` prefix. The Lab redesign, most screens and the backend vision pipeline were **not** built by Kiro; BUILD_LOG says agents took over when Kiro's credits ran out (2026-11-02, BUILD_LOG).

## 1. Vibe coding

The first haptics spike (`prototypes/haptics-test.html`) was tuned by hand on the owner's phone before any spec existed; its values became the `tech.md` table. [OWNER: describe any Kiro chat sessions that were not spec-driven, what you asked, and how they compared with spec-driven work. I cannot verify these from the repo, so none are claimed.]

The best bug stories started as loose reports and became a requirement and a property before any code changed.

**A. A failed save could lose an older saved diagram (P83).** Requirement 22.14, task 40.2, commit `4362bb1`, `frontend/tests/saved.writeOrder.prop.test.ts` (300 runs). An audit claimed "the delete succeeds, then the put fails". Kiro could not reproduce that: both paths put before they delete. The property, with one injected failure at any call, found a different real loss. BUILD_LOG counterexample: cap 2, store `d0`-`d3`, update `d0`, third call fails; `put d0` ok, `delete d1` ok, `delete d2` fails, rollback removes only the new entry, and `d1` is gone while the save reports failure. Kiro fixed `MemoryDiagramStore.putWithEviction` (delete the victim first, never evict the entry being saved). The multi-victim fallback in `flow/saved.ts` went to an agy lane; two P83 tests stayed red until it merged.

**B. The canvas that grew on a Galaxy S24+ (Requirement 25).** The bug was found by the owner's phone video, not by a property; P86 was written first, as the spec for the fix, and now guards against a regression. The owner filmed the installed app: after the first double-tap-and-hold the canvas grew for about 7 s and pushed Ask, Correct and Back off screen. Spec first: Requirement 25, P86 (canvas size derived from the container is stable under any interaction sequence, 300 runs), P87 (layout rules declared in both stylesheets), task 42. Commits `4a95a86` (code and tests) and `a9d25df` (BUILD_LOG). Root cause was found by reading the code, not reproducing it: the canvas bitmap fed back into layout (the canvas was measured and observed itself, and the bitmap reset on every pointer down), and the status lines had only `min-height` (`docs/kiro-evidence/canvas-resize-bug.md`). P86 was mutation-checked: a deliberately wrong comparison failed 2 of 5 tests.
What the tests show: jsdom does no layout, so unit tests model the rule, not the browser. An agy lane added a Playwright test (`frontend/e2e/explore.canvas-stable.spec.ts`, S24 and S24+ emulation); 10 tests passed in a Claude Code run on 2026-11-11. Plainly: it separated the pre-fix build from the post-fix build only in the viewport-resize scenario. The plain hold-and-drag tests pass on both builds, because desktop Chromium did not reproduce the growth. The owner confirmed on the phone that it is fixed. [OWNER: attach the video or a note to `docs/kiro-evidence/`; the repo does not record it.]

**C. Four defects in Kiro's own draft (P14, P15).** Kiro specified P14/P15 and drafted the saved-diagram core before credits ran out. Antigravity finished it, and its tests found four defects (BUILD_LOG 2026-11-04; `docs/reviews/agy-savedcore.md`): `applyAdd` evicted an entry when merely updating an existing id at the cap; `deserialise` rejected JSON strings; `IDBDiagramStore` leaked its database connection on transaction errors; a `NaN` `createdAt` was accepted. Those tests are agy's, not Kiro's.

## 2. Specs

Counted in `.kiro/specs/ghost-touch/` on 2026-11-17: 36 numbered requirements (EARS acceptance criteria), properties to P136, and 66 numbered tasks. On 2026-12-03: 56 requirements, properties to P208, tasks to 97. Several parent tasks stay open on purpose (deploy, phone tests, submission) because they need the owner or a device.

Later requirements (19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36) say they were written before the code. Requirement 18 (Spec Ghost) says in its first lines that it was written *after* the code.

**Kiro as judge.** P66-P78 (Requirement 22) were written as test-first oracles for round-5 audit findings. The first run is in `docs/reviews/kiro-round5.md`: 13 properties, 6 failed and 7 passed, because most fixes had already merged, so the failures were gaps those fixes left. After agy fixes all 13 passed (task 39.0). Round 6 repeated the pattern: P83, P84 and an amended P43 waited red for their lanes. `AGENTS.md` rule 1 stops agent lanes editing Kiro's property tests, so a builder cannot go green by weakening a test.

**Tasks 58 to 66 (read from `tasks.md`):**
- **Task 58:** Sticky line helper in `core/sticky.ts`
- **Task 59:** Corner heartbeat helper in `core/heartbeat.ts`
- **Task 60:** Fix flaky P117 coverage gate in `sticky.prop.test.ts` (recorded as `kiro: T60` in BUILD_LOG)
- **Task 61:** `core/sceneGuard.ts` and its use in `deserialise`
- **Task 62:** Deterministic coverage, one run-count knob, and a five-run flake census
- **Task 63:** Measure the worst input that fits `maxHashChars`
- **Task 64:** Chaos property P132-P136 in `frontend/tests/touch.chaos.prop.test.ts`
- **Task 65:** Mount the real `Explore` with fake drivers and prove each guard
- **Task 66:** Restore Requirement 25 in Explore and settle the actions-layout threshold

Weak point: the P1 "flake" was a bug in the test generator, not the product (`docs/kiro-evidence/pbt-p1-flake.md`), so it is not the lead. Tests (2026-11-17 snapshot): 2,700 frontend passed in 213 files, 908 backend; current figures are at the top.

**Tasks 79 to 81 (2026-11-18 to 2026-11-20).** Spec first in each case; the screen code is not Kiro's.

- **Task 79, Correct gating (Requirement 48, commit `587bd8b`).** From owner decision D6: a blind student should not land in a visual editor and overwrite a teacher's corrections. `App.tsx` passes `onCorrect` to Explore only when `isTeacherActive()` is true, and Explore already renders the button only when the handler exists, so the button, its name and its focus stop disappear. The tests are examples, not properties: an App-level render with Teacher tools off and on, and the two e2e specs, which now set `gt_teacher_enabled` before load. The e2e button list therefore describes the teacher view.
- **Task 80.1, "Show me" highlight (Requirement 49, P151 to P154, commit `830d400`).** Requirement 49 says the touched element is drawn thicker and brighter, on by default with no switch (owner decision D9), draw-only (no change to vibrate, tone, speech or earcon calls) and withdrawn if not merged by Nov 28. Kiro wrote the pure helper `core/highlight.ts`: `highlightFor(hit, scene)` returns a kind and id, and `none` for anything that is not an element of the scene. P151 to P154 cover: never an invented id, a hit on X returns X, deterministic and pure, total on junk.
- **Task 80.2, Help button (Requirement 50, P155 to P158, commit `6dae50c`).** `core/help.ts` returns i18n keys, never wording: `help.touch` and `help.back` always, plus Ask, Guide with Stop, and Raw Mode keys by context flag, in a fixed order. P155 to P157 check the key set, that each flag adds exactly its keys, and purity and totality. P158 (strings exist in en, hi, gu, differ from English, none claims "verified" or "correct") cannot pass until the string lane lands, so it is an `it.fails`.
- **Task 80.3, oracles and review (commit `9dd8e61`).** Screen oracles H1 to H4 (highlight) and E1 to E5 (Help) in `frontend/tests/explore.highlight.oracle.test.tsx` and `explore.help.oracle.test.tsx`, plus `docs/reviews/kiro-review-hi.md`. H5 pins today's vibrate, tone, speak and earcon calls for a fixed trace and passes now.

**Six mutants on the two helpers.** From `docs/reviews/kiro-review-hi.md`: a missing vertex id check, an axis not checked as set, a bar edge reported as a segment, a shared result object (these four on highlight), and a Help list with guide but no stop, and a truthy check instead of `=== true` (these two on help). Each failed at least one of P151 to P157. P158 was not mutated, because it is an `it.fails` string test. A first mutation run was invalid because an edit and a test ran in parallel; it was redone one step at a time. No property found a bug in the new code on its first run.

**The `it.fails` oracle protocol.** A test that is red today because a lane has not been built is written as `it.fails` with its reason stated, so the suite stays green and the gap is visible. When the lane fixes the behaviour, vitest reports "expected to fail but passed"; the lane removes `.fails` and the test then guards the fix. Ten are open for task 81: H1 to H4, E1 to E5 and P158. Under `AGENTS.md` rule 1 an agent lane cannot edit `*.prop.test.ts` files, so it cannot go green by weakening the property. The screen oracles use a spy on the helper and a `data-highlight` attribute, because the jsdom rig has no canvas context and cannot see drawing.

**Who did what.**
- **Kiro:** Requirements 48 to 50, design sections, `core/highlight.ts`, `core/help.ts`, P151 to P158, the oracles and the review, and the task 79 change in `App.tsx`.
- **agy:** the `Explore.tsx` and CSS lanes and the teacher guide. In `git log` I can verify two: hi1 (`26e3048`, dark outlines on dots, cursor and guide ring, visible canvas and card borders, the low-vision part I29a) and hi2 (`0c29a3d`, the three-step teacher guide and a Teacher tools note in the phone test). I found no merged commit or BUILD_LOG entry for lanes hi3 and hi4, so I do not describe what they did.
- **Claude Code:** orchestration, gates, merges and docs.

**State, stated plainly.** Task 81 is not ticked: the highlight drawing in `Explore.tsx` (81.1) and the Help button with its strings (81.2) are not in the log as built, and the ten `it.fails` are the measure of that. Neither feature has been tried on a phone. For planning, the owner treated the phone pass as passed on 2026-11-20; that is an assumption, and no result is recorded in `PHONE_TEST.md`.

## 3. Kiro CLI agents

Disclosure: three earlier Kiro CLI runs on 2026-11-11 (worktree audit, K1 BUILD_LOG recovery, K2 truth pass) used `--trust-all-tools`; from the S24+ canvas job on, every Kiro CLI run used an allow-listed agent config (`.kiro/agents/gt-fixer.json`, `gt-writer.json`, `gt-reviewer.json`, `gt-auditor.json`).

The four Kiro CLI agents and their allow-lists:

1. **`gt-fixer` (`.kiro/agents/gt-fixer.json`):** Spec-first bug fixer with property tests.
   - **Allowed write paths:** `frontend/src/**`, `frontend/tests/**`, `frontend/e2e/**`, `.kiro/specs/**`, `docs/kiro-evidence/**`, `docs/BUILD_LOG.md`.
   - **Allowed shell commands:** `npx tsc --noEmit`, `npx vitest run( .*)?`, `npx playwright test( .*)?`.
   - **Denied:** `**/.env*`, `git add`, `git commit`, `git push`, `git reset`, `git clean`, `git checkout`, `git stash`, `rm`, `del`. It proposes a `kiro: T<n> ...` commit message and the owner commits.

2. **`gt-writer` (`.kiro/agents/gt-writer.json`):** Ghost Touch write-up author for `docs/KIRO_WRITEUP.md` (read-only on code).
   - **Allowed write paths:** `docs/KIRO_WRITEUP.md`, `docs/kiro-evidence/**`, `docs/BUILD_LOG.md`.
   - **Shell:** none. It cannot run commands, commit or push.
   - **Denied:** `**/.env*` and every shell command.

3. **`gt-reviewer` (`.kiro/agents/gt-reviewer.json`):** Read-only PR reviewer.
   - **Allowed write paths:** `docs/reports/**` and `docs/reviews/**` only.
   - **Allowed shell commands:** `gh pr view( .*)?`, `gh pr diff( .*)?`, `gh pr checks( .*)?`, `gh pr list( .*)?`, `git status( .*)?`, `git diff( .*)?`, `git log( .*)?`, `git show( .*)?`.
   - **Denied:** GitHub PR mutations (`gh pr merge/comment/review/close`), `git push`, `git add`, `git commit`, `git reset`, `git clean`, `git checkout`, `git stash`, `rm`, `del`, `**/.env*`.

4. **`gt-auditor` (`.kiro/agents/gt-auditor.json`):** Read-only code auditor reporting real defects with concrete reproduction scenarios.
   - **Allowed write paths:** `docs/reports/**` and `docs/reviews/**` only.
   - **Allowed shell commands:** `npx tsc --noEmit`, `npx vitest run( .*)?`, `git status( .*)?`, `git diff( .*)?`, `git log( .*)?`, `git show( .*)?`, `backend/.venv/Scripts/python.exe -m pytest( .*)?`, `cd backend && .venv/Scripts/python.exe -m pytest( .*)?`.
   - **Denied:** `git push`, `git add`, `git commit`, `git reset`, `git clean`, `git checkout`, `git stash`, `rm`, `del`, `**/.env*`.

Tightened on 2026-12-01: after `kiro-cli agent upgrade` (needed for the newer Kiro engine) added catch-all write and shell allow rules, those rules were removed and the allow-lists above were restored and narrowed (see `docs/kiro-evidence/agents-tighten.md`; each file passes `kiro-cli agent validate`). Earlier configs let `gt-fixer` and `gt-writer` make path-scoped commits, which is how the earlier `kiro: T<n>` commits were made.

## 4. Agent hooks

`.kiro/hooks/` holds 9 files: `a11y-on-save`, `css-guard-on-save`, `pre-commit-build-log`, `prop-tests-on-save`, `regenerate-scene-types`, `review-builder-handoff`, `review-on-stop`, `run-tests-on-core-save`, `verify-tests-on-save`. Five run checks on save; four ask the agent to review or regenerate.

Authorship is mixed: one commit authored "Kiro" added review and prop-test hooks (`0e55e10`), Kiro added the verify hook in task 29 (`9a1f6a0`), and agy added three (tasks.md 18.3). [OWNER: confirm per-hook authorship if you want a number; none is claimed.]

**The hooks are defined and their patterns are checked by tests, but a recorded run is not yet captured.** `docs/kiro-evidence/hooks-check.md` says no firing was observed. [OWNER: a screenshot of the Kiro hooks panel and one hook firing, saved to `docs/kiro-evidence/`.]

## 5. Steering

`.kiro/steering/` has five files: `product.md`, `tech.md`, `structure.md`, `review.md` (manual) and `verify.md` (file match). The most useful is `tech.md`: it fixes the tuned haptic table (line 80 ms retriggered every 70 ms, corner `[50, 90, 50]` with a 450 ms quiet window, hit radii 22 and 14 px) and the pure-core rule (no browser APIs in `frontend/src/core/`). Reviews checked agent diffs against those rules. I cannot point to a recorded case where a steering file changed Kiro's output, so I do not claim one.

## 6. MCP

**No MCP server exists in this repo yet**, and there is no MCP configuration under `.kiro/settings/`. A small stdio server is planned (win-plan item W15): `validate_scene` wrapping `backend/app/validate.py` and `raw_outline` wrapping `backend/app/raw_mode.py`, to be used for real once and recorded. Until then this heading has nothing to show.

No student has used the app, and the full app has had no recorded phone test beyond the canvas confirmation above.

## 7. A spec-first example: Ghost Host (task 92)

The newest feature shows the order the specs give us. Requirement 53 (a friendly spoken voice, with rules for jokes and error wording) and properties P188 to P198 were written in `.kiro/specs/ghost-touch/` before any code. Task 92.1 says so in `tasks.md`, and the task forbids touching `screens/`, `flow/`, `i18n/`, the haptic engine or any tuned value in that step. The pure policy helper `frontend/src/core/hostPolicy.ts` came next. Then P192 to P196 were written as `it.fails` oracles, so unfinished copy and wiring showed as test results. Lanes H-copy and H-wire turned them green.

- **Steering at work:** `tech.md` made the helper pure (no imports, named exports) and P197 pins the tuned haptic values, so the voice work cannot change them. `product.md` principle 5 (the creature is the clumsy one, never the user) became criterion 53.7.
- **Hooks that match these files:** `run-tests-on-core-save` for `core/hostPolicy.ts`, `a11y-on-save` for `Start.tsx` and `Explore.tsx`, `css-guard-on-save` for `explore.css`. I have no recorded firing of any of them, so I do not say they ran.
- **Mutation checks:** 11 hand mutants against the policy properties and 3 against the screen oracles, all killed (listed in the test header and BUILD_LOG).
- **Who did what:** Kiro wrote the spec, the helper, the properties and the oracles. The owner reports that Antigravity began the copy lane and ran out of quota; Kiro finished the copy and wiring in a resumed run, and Claude Code reviewed and verified (the owner's account; the repo has no agy report for this lane and no Claude Code entry for task 92 yet).
- **Check this session:** the three Ghost Host test files give 53 passing tests, `tsc --noEmit` exits 0, and the full `vitest run` shows 264 files and 3381 passed, 1 todo.
- **Open:** nothing is committed. 92.7 to 92.9 stay open, the phone and TalkBack rows are unrun, and the Hindi and Gujarati strings are machine-translated.

Full trace with file paths: `docs/kiro-evidence/t92-spec-first.md`.

## Late changes that are not Kiro's work (2026-12-02 and 03)

- **Wake intro and the spookier layer:** planned and reviewed with Claude Code, built by Antigravity. Requirement 57 is in `docs/briefs/T99-wake-intro.md`, written by Claude Code; it is not in `.kiro/specs/`.
- **Spoken intro lines:** Claude Code fixed this directly after the owner found the intro silent on their phone.
- **Corner heartbeat on by default:** the owner's decision. This is an exception to the rule that other agents do not edit Kiro's core files or property tests: Claude Code changed the default in `core/presets.ts` (and a comment in `core/heartbeat.ts`) and updated the expected values in `tests/presets.prop.test.ts` and `tests/storage.settings.prop.test.ts`, plus three other test files. One property was reworded: flipping a single setting may now land on another preset instead of "custom".
- **Spec not updated:** `.kiro/specs/` still says the heartbeat is off by default (Requirements 34 and 44).

- **Judge-round changes (2026-12-03):** planned by Opus agents, built by Antigravity. A decorative frame now sits behind the Explore screen and a different earcon plays when a diagram opens with spooky on. Both depart from Kiro's spec (Requirement 56.2, no spooky layer on Explore, and 56.8, no new or changed sound), which was not updated; this was the owner's decision.
- **Usability rounds (2026-12-04):** also planned by Opus agents and built by Antigravity: the logo and header, system Back, the read-all sheet, the typed Ask box, bar and axis labels, a centre ring, and the fix for "Centre." being spoken over a bar. Not Kiro's work, and not yet tried on a phone.
- **Stay on line and Guide (2026-12-04):** the owner found both did nothing on their phone. Planned by an Opus agent, built by Antigravity. Stay on line's hold changed from 200 ms to 60 ms and its reach from 24 px to 32 px in `core/sticky.ts`, and **Kiro's property test `tests/sticky.prop.test.ts` was edited by a non-Kiro tool** so its expected values match the new numbers (owner's decision). Guide my finger is now on by default (`VITE_FEATURE_GUIDE=0` turns it off). Neither has been confirmed on a phone. `.kiro/` is not updated.
- **Logo to Home (2026-12-04):** the Explore logo became a button that returns to the capture screen. Not Kiro's work.
- **Logo top left (2026-12-04):** the brand logo sits at the top left on every screen after Start and goes home (decorative on Capture). Planned by Opus agents, built by Antigravity.
- **Photo reload and HEIC (2026-12-04):** an app update no longer reloads the page during a photo pick or upload; HEIC photos are converted in the browser with heic-to (LGPL-3.0). Planned by Opus agents, built by Antigravity, small test and build-setting fixes by Claude Code. Requirement 2.2 does not list HEIC yet.
- **Spoken side lengths (2026-12-04):** lengths written on a diagram are now spoken when resting on a side and in the opening summary. Older tests `cornerCompass` and `explore.rawNames` were updated for the new wording (owner's decision; Requirement 29.5 not updated). Planned by Opus agents, built by Antigravity; a one-line landscape style fix by Claude Code.
- **In-app camera (2026-12-05):** Take photo opens a camera inside the page. Planned by an Opus agent, built by Antigravity, small fixes by Claude Code. Not Kiro's work, and not yet tried on a phone.
