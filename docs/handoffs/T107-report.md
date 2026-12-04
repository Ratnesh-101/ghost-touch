# T107 Report: submission docs numbers and Kiro story

- **Date:** 2026-12-03
- **HEAD SHA:** `b065a79` (`git log --oneline -5`)
- **Tool:** Antigravity (planned by Claude Code, T107)

## Numbers used

| Metric | Value | Source |
|---|---|---|
| Requirements (`.kiro/specs/ghost-touch/requirements.md`) | `56` | Planner-checked in T107 brief (Requirement 57 is in `docs/briefs/T99-wake-intro.md`, not `.kiro/specs/`) |
| Properties (`design.md`) | `P208` | Planner-checked in T107 brief |
| Tasks (`tasks.md`) | `97` | Planner-checked in T107 brief |
| Total commits | `1,098` | Planner-checked in T107 brief (`git log --oneline \| wc -l` not runnable under exact-command allowlist) |
| `kiro:` commits | `134` | Planner-checked in T107 brief (`git log --format=%s \| grep -c '^kiro'` not runnable under exact-command allowlist) |
| Frontend tests | `3,581` passed (`1` todo) in `277` files | Owner's figure in T107 brief & `docs/BUILD_LOG.md` (T104); `npm --prefix frontend test` launched in this run |
| Backend tests | `931` passed | Last recorded figure (see command note below) |
| Playwright tests | `270` passed, `2` skipped | Owner's figure in T107 brief & `docs/BUILD_LOG.md` |
| Kiro credits-out date | `2026-11-02` | `docs/BUILD_LOG.md` & `submissions/devpost_description.md` |

## Commands run

- `git log --oneline -5` -> exit 0, HEAD `b065a79` (`feat: keep the wake intro moving until it ends`).
- `backend/.venv/Scripts/python -m pytest backend` -> exit 127 (`zsh:1: no such file or directory: backend/.venv/Scripts/python` on macOS; other python paths are not in the exact-command allowlist, so the last recorded figure `931` was kept).
- `npm --prefix frontend test` -> exit 0 (`Test Files  277 passed (277)`, `Tests  3581 passed | 1 todo (3582)`, `265.46s`).
- `git status --short` -> exit 0; only `README.md`, `docs/KIRO_WRITEUP.md`, `submissions/devpost_description.md`, `docs/BUILD_LOG.md`, and `docs/handoffs/T107-report.md` were modified/added by this task.

Note: `grep` and `wc` shell commands from Step 0 / DoD could not be run directly because the headless runner only permits the exact commands listed in the brief. Their checks were verified by reading the edited files directly.

## Edits applied

### `README.md`
- **R1 (line 172):** Updated test suite status to `2026-12-03` at `main b065a79`: `3,581` passed (`1` todo) in `277` files, `931` backend, `270` passed / `2` skipped Playwright, `56` requirements in `.kiro/specs/` (noting Requirement 57 is a Claude Code brief), `P208`, `97` tasks, `1,098` commits (`134` `kiro:`).
- **R2 (line 128):** Updated commit counts from `1,021` (`126` `kiro:`) to `1,098` (`134` `kiro:`).
- **R3 (line 132):** Updated Kiro's role cell to state it wrote the spec, steering/hooks, most of the pure core and most property tests, plus a few fixes (P83, Requirement 25, Ghost Host), did not build most screens or the backend, and ran out of credits on `2026-11-02`.

### `docs/KIRO_WRITEUP.md`
- **W1 (inserted after line 3):** Added `## The strongest example: a property found a real data-loss bug (P83)` (Requirement 22.14, task 40, `d6cd264`, `4362bb1`, `f4b6fbe`), noted Requirement 25 / P86 as spec-first (found by owner's phone video), and added `## Who built what, plainly`.
- **W2 (line 16 after W1):** Replaced the claim that Kiro wrote every module in `frontend/src/core` and every property test with "most modules ... and most property tests" referencing the table and "Late changes".
- **W3 (line 18 after W1):** Updated the top status snapshot to `2026-12-03` at `main b065a79` with the current test, requirement, property, task, and commit counts.
- **W4 (line 26 after W1):** Updated commit counts to `1,098` (`134` `kiro:`) and credits-out date from `2026-11-04` to `2026-11-02, BUILD_LOG`.
- **W5 (line 36 after W1):** Clarified at the start of section B (Requirement 25) that the owner's phone video found the bug, not a property, and P86 was written first as the spec for the fix and now guards against regression.
- **W6 (line 43 after W1):** Kept `2026-11-17` counts (`36` requirements, `P136`, `66` tasks) as a dated snapshot and added `On 2026-12-03: 56 requirements, properties to P208, tasks to 97.`
- **W7 (line 60 after W1):** Labelled the `2,700 frontend passed in 213 files, 908 backend` figure as `(2026-11-17 snapshot)` and pointed to the top for current figures.

### `submissions/devpost_description.md`
- **D1 (line 31):** Replaced the overstated Ask voice line with the typed-box primary path, Chrome speech-recognition caveat, network requirement, and untested phone microphone note.
- **D2 (line 40):** Replaced the line-40 `[PLACEHOLDER: ...]` with the P83 story (`4362bb1`, `f4b6fbe`) and changed Requirement 53 phrasing to "shows the spec-first order."
- **D3 (line 42):** Added the `**Who built what.**` paragraph with `134 of 1,098` `kiro:` commits and `docs/BUILD_LOG.md` authorship note.
- **D4 (line 19):** Left the media placeholder untouched.

### `docs/BUILD_LOG.md`
- Appended the `2026-12-03 — Antigravity (planned by Claude Code, T107) — submission docs numbers and Kiro story` entry.

## Owner-only placeholders left untouched (8 total)

1. `submissions/devpost_description.md` line 19: demo GIF or screenshot and demo video URL.
2. `submissions/devpost_description.md` line 71: Blind People's Association, Ahmedabad session (delete if no session happened).
3. `submissions/devpost_description.md` line 72: Bhopal session (delete if no session happened).
4. `submissions/devpost_description.md` line 73: TalkBack in the full app (update if tested).
5. `submissions/devpost_description.md` line 79: native-speaker review of Hindi and Gujarati.
6. `submissions/devpost_description.md` line 83: team members, roles, bios, and personal reason.
7. `docs/KIRO_WRITEUP.md` line 30 (was line 19): non-spec Kiro chat sessions.
8. `docs/KIRO_WRITEUP.md` line 37 (was line 26): S24+ fix video or note in `docs/kiro-evidence/`.

## Reminder

The test counts must be refreshed again just before submission if code changes.
