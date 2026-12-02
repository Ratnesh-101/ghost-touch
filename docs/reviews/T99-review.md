# T99 Wake intro review (Claude Code, 2026-12-02)

Planner and reviewer: Claude Code. Builder: Antigravity (agy, Gemini 4 Hydrogen, High then Medium). Requirement 57 is written in `docs/briefs/T99-wake-intro.md` by Claude Code, not by Kiro.

**Verdict: passes in emulation after fix round 3. Not tried on a phone or with TalkBack.**

## Rounds
| Round | What happened |
|---|---|
| r1 (single, then 3 lanes) | No files written: the global `gravitas-native` plugin refuses writes in a session with no task contract. Environment problem, not a build failure. |
| r2 (3 parallel lanes) | Built. Each session was given a task contract scoped to its lane's files. |
| r3 (fix) | Four review findings, below. Three earlier attempts stalled because the Mac slept on battery. |

## Findings fixed in r3
1. Serious: skipping on `pointerdown` also clicked the Capture button under the finger (opened the camera or a sample). Cause: the planner's own spec (57.4). Now skips on `click`; regression test uses CDP touch events.
2. Reduced motion: the creature disappeared after beat 1.
3. Art too small and sparse.
4. Caption cross-fade missing.

## Checks run by the reviewer (after r3)
| Check | Result |
|---|---|
| `tsc --noEmit` | 0 errors |
| `vitest run` (Node 22) | 276 files, 3568 passed, 1 todo |
| Playwright intro + spooky + host.guide, 1 worker | 60 passed, 2 skipped |
| Same set, parallel, on a loaded machine (load ~18) | 12 failed on timing; all pass on 1 worker |
| Full Playwright | see the final report (run after T100) |
| JS gzip | 336,512 → 340,379 bytes (+3.8 KB, limit 15 KB); intro is in the main chunk |
| Tap to intro | about 5 ms idle; 116 to 125 ms on the overloaded run |
| Touch probe: tap to skip at 8 Capture button positions | no click reaches Capture |
| Screenshots | `docs/reports/intro/` (spooky on, spooky off, reduced motion) |

## Rules
No `any` or `console.log` in the new files. Strings through `t()` in en, hi, gu (hi and gu machine-translated). Skip is at least 48 px. Browser APIs in `drivers/`. No new dependency; `package.json`, `core/`, `.kiro/` untouched. Haptics read from `DEFAULT_HAPTICS`. Nothing on Explore.

## Environment notes
Node 20 cannot run this test suite correctly; Node 22 was installed in `~/.local/node22`. `scripts/agy-run.sh` is not executable on macOS (run with `bash`). The clean HEAD baseline was 275 files / 3535 tests in a copy with one suite failing only because of the copy's symlinked `node_modules`; Playwright baseline 244 passed, 2 skipped.

## Only a person can check
Whether it looks good; whether the buzz is in step with the drawn line; whether the device voice finishes the greeting inside beat 1; TalkBack with the intro; jank on a budget phone.

## Final state (after T100 spooky layer and its fix rounds r2, r3)
An Opus agent re-checked behaviour and looks with Playwright: 6 of 7 passed; the 360x640 ghost overlap and smaller items were fixed in T100 r2 and r3. Final full run: `tsc` clean; vitest 277 files, 3574 passed, 1 todo; Playwright 270 passed, 2 skipped (2 workers). JS gzip 336,512 → 341,592 bytes (+5.1 KB for intro and spooky layer together); CSS gzip 17,987 bytes. The Opus pass timed a natural end at about 8.5 s from the tap by polling, slightly over the 8 s target. The 200% font and Settings-cobweb fixes from r2 were not re-screenshotted.
