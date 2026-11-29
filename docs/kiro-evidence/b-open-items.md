# b-open-items: Build feelSmall scale, Ask box next step, empty Saved list

Spec first: Requirement 53.25 and task 93.3b (`.kiro/specs/ghost-touch/`).

## Changes
- `screens/Build.tsx`: `drawnScale(side) = max(0, side - 2 * VIEW_INSET_PX)`; `pinSpacingOk` is called on it. 400 px canvas holds, 399 px speaks `build.feelSmall`.
- `flow/host.ts` `withAskBoxNext`; `App.tsx` `askBoxNext` wraps the five Explore entry utterances. It adds `host.ask.next` only when `drivers.speech.canListen === false` (the typing box is open at once), inside the same utterance.
- `flow/saved.ts` `savedEntryAnnouncement`: empty list speaks heading, notice, `host.saved.emptyNext`. Key added in en, hi, gu; rows added to `docs/user-test/translation-review.csv` and `.md` (machine-translated).
- Tests: `tests/build.handin.test.tsx` (edge cases 400, 399, 352, 20; `drawnScale`), `tests/b.nextlines.test.tsx` (empty list in en/hi/gu, `withAskBoxNext`, key checks).

## Results (real)
- `npx tsc --noEmit`: exit 0 (b-open-items.tsc.txt)
- `npx vitest run`: 270 files passed, 3462 tests passed, 1 todo (b-open-items.vitest.txt)
- No build, no Playwright, no commits.

## Not done / limits
- Task 93.3 stays open (`leave` of the ask flow, save-flow jokes, W9 to W14). Only the new sub-item 93.3b is ticked.
- No test drives App with `canListen = false`; `withAskBoxNext` is unit-tested and the wiring is not. Nothing tried on a phone or TalkBack.
- Deleting the last saved diagram still speaks only the delete line and the empty notice, without `host.saved.emptyNext`.
- Hindi and Gujarati wording needs a native speaker.
