# T107: submission docs, make the numbers agree and lead with a true Kiro story

Planner: Claude Code (Opus), 2026-12-03. Editor: Antigravity.
Files you may edit: `README.md`, `docs/KIRO_WRITEUP.md`, `submissions/devpost_description.md`, `docs/BUILD_LOG.md` (one entry), `docs/handoffs/T107-report.md` (new). Do not touch any other file, `.kiro/` or `.env`. No commit.

## Why
A Kiroween judge gave Implementation/Kiro use 7/10: the test counts disagree, the requirement counts disagree, there are open placeholders, the Kiro story is thin, and "ask by voice or keyboard" claims too much.

## What the planner checked (do not re-argue this, but do re-check the numbers in step 0)
- **Requirements in `.kiro/specs/ghost-touch/requirements.md`: 56** (`grep -c '^### Requirement'`). The Devpost figure (56) is right; README's 52 is out of date. Requirement 57 lives only in `docs/briefs/T99-wake-intro.md` (Claude Code's brief). Never count it as a Kiro requirement.
- Properties numbered up to **P208** in `design.md`. Tasks up to **97** in `tasks.md`.
- Commits: **1,098 in total, 134 start with `kiro`** (`git log --format=%s | grep -c '^kiro'`). README gives two different figures (1,021/126 on line 128 and 1,041/129 on line 172).
- Tests (owner's figures from today): frontend **3,581 passed, 1 todo, in 277 files**; Playwright **270 passed, 2 skipped**. Backend: run it again (the last recorded figure is 931).
- **Requirement 25 / P86 is weaker than the judge thinks.** The bug was found by the owner's video of a Galaxy S24+, not by a property. Kiro wrote Requirement 25, P86 and P87 first (task 42), then found the cause by reading the code (`docs/kiro-evidence/canvas-resize-bug.md`, BUILD_LOG 2026-11-11, commits `3fd52b5` and `85012be`). P86 is a regression guard that was mutation-checked. It did not catch the bug. Kiro states it could not prove which cause was dominant, and the Playwright test tells the old and new builds apart only in the viewport-resize case. So it is a good **spec-first fix** story, but it is not a "property caught a bug" story.
- **The best true example is P83 (Requirement 22.14, task 40.2).** An audit reported a save-order bug that Kiro could not reproduce. Kiro wrote P83 (300 runs, one injected failure at any call), and it found a *different*, real data loss. Counterexample from BUILD_LOG line ~3294: cap 2, store d0 to d3, update d0, the 3rd call fails; `put d0` ok, `delete d1` ok, `delete d2` fails, rollback runs, and d1 is lost while the save reports failure. Commits: `d6cd264` (spec), `4362bb1` (Kiro: property plus the memory-store fix), `f4b6fbe` (Antigravity lane o2: the multi-victim rollback in `flow/saved.ts`, which turned P83 green). Who did what: Kiro wrote the spec and the property and fixed the memory store. Antigravity fixed the product save flow. It is a property catching a real product bug, and the credit is shared honestly.
- The write-up contradicts itself. Line 5 says Kiro wrote "every module in `frontend/src/core` and every property test", but its own table credits agy with the saved-diagram core, P14/P15 and Spec Ghost, and credits Claude Code with P40-P42 and P45-P46. Claude Code also edited `core/presets.ts` on 2026-12-02. The line has to change.
- Credits date: the write-up says Kiro's credits ran out on 2026-11-04. BUILD_LOG line 214 and Devpost both say 2026-11-02. Use 2026-11-02.
- Ask: a typed box exists, and voice uses the browser's `SpeechRecognition`. PHONE_TEST rows 6 and 7 are emulated only: there is no real microphone test, and the backend is mocked. The README already calls typed Ask "the reliable fallback". The Devpost line overstates voice.

## Step 0: refresh the numbers (do this last as well)
Run these and use the output wherever this brief writes `{…}`:
```
grep -c '^### Requirement' .kiro/specs/ghost-touch/requirements.md          # {REQ}, expect 56
git log --oneline | wc -l ; git log --format=%s | grep -c '^kiro'              # {COMMITS} {KIRO}
npm --prefix frontend test 2>&1 | tail -5                                      # {FE_PASS} {FE_FILES}
backend/.venv/bin/python -m pytest backend -q 2>&1 | tail -2                   # {BE_PASS}
git rev-parse --short HEAD                                                     # {SHA}
```
For Playwright, use the owner's figure (270 passed, 2 skipped) unless you run `npx --prefix frontend playwright test` yourself. Use one date and one SHA in all three files.

## Edits

### README.md
**R1** (line 172). Old:
```
Current test suite status: On 2026-11-25 (at main d95f05c): frontend tests 3,318 passed (plus 1 todo) in 261 files; backend tests 931 passed; the Playwright suite passes in CI across two Galaxy phone viewports and includes emulated checks of the rows of docs/PHONE_TEST.md (see its results table); requirements 52; properties numbered to P186; tasks 89; commits 1041, of which 129 carry the kiro: prefix.
```
New:
```
Current test suite status: On 2026-12-03 (at main {SHA}): frontend tests {FE_PASS} passed (plus 1 todo) in {FE_FILES} files; backend tests {BE_PASS} passed; Playwright 270 passed, 2 skipped, across two Galaxy phone viewports, with emulated checks of the rows of docs/PHONE_TEST.md (see its results table); requirements {REQ} in `.kiro/specs/` (Requirement 57, the wake intro, is a Claude Code brief and not part of the Kiro spec); properties numbered to P208; tasks numbered to 97; commits {COMMITS}, of which {KIRO} carry the kiro: prefix.
```
**R2** (line 128). Old: `Git log history shows 1,021 commits (of which 126 carry the kiro: prefix)`. New: `Git log history shows {COMMITS} commits (of which {KIRO} carry the kiro: prefix)`.
**R3** (line 132, Kiro row, middle cell). Old: `Authored the specification, steering rules, pure core mathematics, and property test suites that governed other agents; see [docs/KIRO_WRITEUP.md](docs/KIRO_WRITEUP.md).` New: `Wrote the spec (requirements, design properties, tasks), steering and hooks, most of the pure core and most property tests, and a few fixes (saved-diagram write order P83, Explore canvas size Requirement 25, Ghost Host). It did not build most screens or the backend; its credits ran out on 2026-11-02. See [docs/KIRO_WRITEUP.md](docs/KIRO_WRITEUP.md).`

### docs/KIRO_WRITEUP.md
**W1** (insert directly after the line-3 paragraph, before "**The unusual story:**"):
```
## The strongest example: a property found a real data-loss bug (P83)

An audit said a failed save could lose a saved diagram "because the delete succeeds, then the put fails". Kiro could not reproduce that. Spec first: Requirement 22.14 and property P83 (task 40, commit `d6cd264`). P83 runs 300 save sequences against the real memory store plus a fallback store, with one injected failure at any call. It found a different, real loss. Counterexample: cap 2, stored d0 to d3, update d0, the third call fails; `put d0` ok, `delete d1` ok, `delete d2` fails, the rollback removes only the new entry, and d1 is gone while the save reports failure. Kiro fixed `MemoryDiagramStore.putWithEviction` (commit `4362bb1`). Two P83 cases stayed red until an Antigravity lane fixed the multi-victim rollback in `flow/saved.ts` (commit `f4b6fbe`). Agents may not edit Kiro's property tests (`AGENTS.md` rule 1), so the fix had to meet the property; the property could not be weakened to fit the fix. Evidence: `docs/BUILD_LOG.md` 2026-11-10 and 2026-11-11, `frontend/tests/saved.writeOrder.prop.test.ts`.

Second example, spec first but not caught by a property: the canvas that grew on a Galaxy S24+ (Requirement 25, P86). The owner's phone video found it. Kiro wrote the requirement and properties before the fix, and P86 now guards it (section 1B).

## Who built what, plainly
- **Kiro:** the spec ({REQ} requirements, properties to P208, tasks to 97), steering, hooks, most of `frontend/src/core` and most property tests, plus some fixes and wiring (P83, the canvas, Ghost Host). {KIRO} of {COMMITS} commits carry the `kiro:` prefix. Its credits ran out on 2026-11-02; it returned on 7 Nov for the spec-driven rebuild.
- **Antigravity:** most screens, the browser drivers, the Lab redesign, the backend vision pipeline, Raw Mode and Ask, the saved-diagram core (P14/P15) and Spec Ghost.
- **Claude Code:** briefs, reviews, verification and some direct fixes. It also wrote backend properties P40-P42 and P45-P46 and Requirement 57 (a brief, not in `.kiro/`).
```
**W2** (line 5). Old: `Kiro wrote the specification, every module in \`frontend/src/core\` and every property test; other agents may not edit those files (\`AGENTS.md\` rule 1).` New: `Kiro wrote the specification and most modules in \`frontend/src/core\` and most property tests (exceptions are listed in the table below and in "Late changes"); other agents may not edit Kiro's files without the owner's say-so (\`AGENTS.md\` rule 1).`
**W3** (line 7, whole paragraph). Replace with: `On 2026-12-03 (at main {SHA}): frontend tests {FE_PASS} passed (plus 1 todo) in {FE_FILES} files; backend tests {BE_PASS} passed; Playwright 270 passed, 2 skipped; requirements {REQ}; properties numbered to P208; tasks numbered to 97; commits {COMMITS}, of which {KIRO} carry the kiro: prefix. Older figures further down are dated snapshots.`
**W4** (line 9). Old: `of 898 commits (2026-11-17), 88 carry the \`kiro:\` prefix.` New: `of {COMMITS} commits (2026-12-03), {KIRO} carry the \`kiro:\` prefix.` In the same paragraph, change `(2026-11-04)` to `(2026-11-02, BUILD_LOG)`.
**W5** (line 25, start of B). After `**B. The canvas that grew on a Galaxy S24+ (Requirement 25).**`, insert: ` The bug was found by the owner's phone video, not by a property; P86 was written first, as the spec for the fix, and now guards against a regression.`
**W6** (line 32). Old: `Counted in \`.kiro/specs/ghost-touch/\` today: 36 numbered requirements` … `and 66 numbered tasks.` New: `Counted in \`.kiro/specs/ghost-touch/\` on 2026-11-17: 36 numbered requirements (EARS acceptance criteria), properties to P136, and 66 numbered tasks. On 2026-12-03: {REQ} requirements, properties to P208, tasks to 97.` Keep the rest of the line.
**W7** (line 49). Change `Tests: 2,700 frontend passed (plus 1 expected fail and 1 todo) in 213 files, 908 backend.` to `Tests (2026-11-17 snapshot): 2,700 frontend passed in 213 files, 908 backend; current figures are at the top.`
Leave the `[OWNER: …]` markers on lines 19 and 26 exactly as they are.

### submissions/devpost_description.md
**D1** (line 31). Old: `4. **Ask.** The student asks a question by voice or keyboard ("How long is AC?") and gets a spoken answer built from the scene data.` New: `4. **Ask.** The student types a question ("How long is AC?"), or speaks it where Chrome's speech recognition works, and hears a short answer limited to the scene data and its facts, or "I don't know from this diagram." Asking needs a network connection. Voice input has not been tested with a real microphone on a phone yet; the typed box is the reliable path.`
**D2** (line 40). Replace the whole placeholder `[PLACEHOLDER: one real example of a bug or drift that a hook or property test caught, …]` with: `The clearest case of a property catching a real bug is P83: an audit's save-order bug did not reproduce, but the property Kiro wrote for it (300 runs, one injected failure anywhere) found a different real loss of an older saved diagram. Kiro fixed the store and an Antigravity lane fixed the save flow until the property passed ([write-up](../docs/KIRO_WRITEUP.md), commits 4362bb1 and f4b6fbe).` Also change `Requirement 53 below is the clearest case: the spoken behaviour was specified first, then built.` to `Requirement 53 below shows the spec-first order.`
**D3** (insert a new paragraph after line 40): `**Who built what.** Kiro wrote the spec, steering, hooks, most of the pure core and most property tests, plus a few fixes. Antigravity built most screens, the drivers and the backend vision pipeline. Claude Code planned, reviewed and verified, and made some direct fixes. {KIRO} of {COMMITS} commits carry the kiro: prefix, and all commits are under the owner's name, so authorship comes from docs/BUILD_LOG.md.`
**D4** (line 19, media placeholder): leave it, the owner fills it in.

## Owner-only placeholders (leave them marked and list them in the report)
1. Devpost line 19: demo GIF or screenshot and the video URL.
2. Devpost line 69: Blind People's Association session. **If no session happened, propose deleting the line rather than filling it.**
3. Devpost line 70: Bhopal session. Same rule.
4. Devpost line 71: TalkBack in the full app, if it gets tested.
5. Devpost line 77: native-speaker review of Hindi and Gujarati.
6. Devpost line 81: team members and the personal reason.
7. Write-up line 19: non-spec Kiro chat sessions.
8. Write-up line 26: the S24+ fix video or note in `docs/kiro-evidence/`.
Never invent content for any of these.

## Do not
- Claim a hook fired (no firing is recorded).
- Claim any user testing or quote anyone.
- Say P86 or Requirement 25 caught a bug.
- Count Requirement 57 as Kiro's work.

## Definition of Done
- `grep -nE '3,318|2,700 passed|requirements 52|1,021|1041|898 commits|2026-11-04' README.md docs/KIRO_WRITEUP.md submissions/devpost_description.md` finds only lines labelled as dated snapshots.
- The requirement count, the commit counts and today's test counts are identical in all three files.
- `grep -c PLACEHOLDER submissions/devpost_description.md` gives 6 (lines 19, 69, 70, 71, 77, 81), and the line-40 one is gone.
- The P83 section is the first section of the write-up, and D2 and D3 are in Devpost.
- No file outside the allowed list changed (`git status`).
- A BUILD_LOG entry: `2026-12-03 — Antigravity (planned by Claude Code, T107) — submission docs numbers and Kiro story`.
- `docs/handoffs/T107-report.md`: the exact numbers and commands used, every edit applied or skipped and why, the 8 owner-only placeholders, and a line saying the test counts must be refreshed again just before submission if code changes. No commit.
