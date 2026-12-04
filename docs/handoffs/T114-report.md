# T114 Report: Blind student 8/10 to 10/10 — first touch names the bar, Help explains what you feel, earcon out of the voice range

**Builder:** Antigravity
**Date:** 2026-12-04

## Summary of Changes

1. **First centre touch names the element (Section 1, Req 13.3):**
   - `frontend/src/flow/explore.ts`: Added `barWords(scene, barId)` and `holdStartWords(scene, target, centreWords)` right after `checkCentreTick`. `checkCentreTick` was left untouched.
   - `frontend/src/screens/Explore.tsx`: Imported `holdStartWords` from `../flow/explore`. In `handlePointerDown`, moved `centreAnnouncements` below `checkLineDwell`, computed it via `holdStartWords(scene, moveResult.target, centreResult.speakCentre ? [t('explore.centre')] : [])`, and marked `lineDwellRef.current.spoken = true` when a `bar-edge` centre hold already named the bar so the 800 ms line dwell does not repeat the label. Kept `applyMoveResult(moveResult, lang, centreAnnouncements, compassAnnouncements)` and `centreResult.speakCentre ? [t('explore.centre')] : []` intact for `h7.explore.fixes.test.ts`.

2. **Help explains what you feel and TalkBack touch (Section 2, Req 50):**
   - `frontend/src/i18n/index.ts`: Updated `help.touch` in `en`, `hi`, and `gu` to include TalkBack (`double-tap and hold, then drag` / `टॉकबैक` / `ટોકબેક`) and the tactile legend (steady buzz = line, two quick taps = corner, higher tone = higher up).
   - `docs/user-test/translation-review.csv` and `docs/user-test/translation-review.md`: Updated the `help.touch (spoken)` row with the three new strings and noted `T114: machine-written hi/gu, needs native review`.

3. **`awaken` earcon one octave up (Section 3):**
   - `frontend/src/drivers/audio.ts`: Updated `getEarconSteps('awaken')` to `784 -> 622 -> 494 Hz` (G5 -> Eb5 -> B4), keeping the same durations (`80, 80, 140 ms`), delays (`0, 90, 180 ms`), and gains (`0.07, 0.07, 0.08`).

4. **New Tests:**
   - `frontend/tests/t114.holdStart.test.ts` (6 tests)
   - `frontend/tests/t114.centreBar.test.tsx` (5 tests)
   - `frontend/tests/t114.helpLegend.test.tsx` (3 tests)
   - `frontend/tests/t114.awakenPitch.test.ts` (1 test)

## Red-then-Green Test Evidence

Before implementation, `npm --prefix frontend test` failed on all four new test files (while the two guard cases in `t114.centreBar.test.tsx` passed):
- `tests/t114.holdStart.test.ts` (6 tests | 6 failed):
  - `omits "Centre." when the first centre hold lands inside a bar`
  - `omits "Centre." when the first centre hold lands on a vertex`
  - `replaces "Centre." with the bar sentence when the first centre hold lands on a bar-edge`
  - `keeps "Centre." on segment, polyline, axis, and none targets`
  - `returns [] for any target when centreWords is empty (no new speech on later holds)`
  - `barWords returns null for missing or non-finite bars, and the engine sentence for valid bars`
- `tests/t114.centreBar.test.tsx` (5 tests | 3 failed; 2 guard cases passed):
  - `bar edge at centre: speaks "Q2, 25" first, never "Centre.", and does not repeat "Q2" on dwell`
  - `inside a bar at centre: speaks "Mid, 7" first without "Centre."`
  - `quick tap on bar sample still names the bar first and calls stopSpeaking after lift`
- `tests/t114.helpLegend.test.tsx` (3 tests | 3 failed):
  - `en Help speaks TalkBack gesture and tactile legend without haptics or tone`
  - `hi Help includes TalkBack guidance and no forbidden words`
  - `gu Help includes TalkBack guidance and no forbidden words`
- `tests/t114.awakenPitch.test.ts` (1 test | 1 failed):
  - `all awaken earcon steps are >= 480 Hz and still descend`

After implementation, all 15 tests across these four files passed.

## Verification

- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: clean (exit 0).
- `npm --prefix frontend run build`: succeeded (exit 0; `vite v8.3.8`, 176 modules transformed in 197ms, PWA `generateSW` 24 precache entries).
- `npm --prefix frontend test`: `289 passed | 1 failed (290)` test files, `3653 passed | 2 failed | 1 todo (3656)` tests in `203.61s` (exit 1). All 4 new T114 test files (15 tests) and all tests named in DoD #3 passed. The only 2 failures are in `frontend/tests/explore.helpFixes.test.tsx` (lines 152 and 164), explained below.

## Mismatches / Findings from Brief

1. **Contradiction with existing untouched test `frontend/tests/explore.helpFixes.test.tsx` (lines 152, 164):**
   - `explore.helpFixes.test.tsx` ("Issue 5: help.back uses actual back button names") asserts on the full Help utterance:
     - `expect(spoken[0]).not.toContain('बैक')` (Hindi, line 152)
     - `expect(spoken[0]).not.toContain('બેક')` (Gujarati, line 164)
   - The brief's `help.touch` strings for `hi` and `gu` contain `'टॉकबैक'` ("TalkBack") and `'ટોકબેક'` ("TalkBack"), which literally contain `'बैक'` and `'બેક'` as substrings.
   - Because `Explore.tsx` joins `help.touch`, `help.back`, etc. into one Help utterance, `spoken[0]` cannot simultaneously contain `'टॉकबैक'` / `'ટોકબેક'` (asserted by `t114.helpLegend.test.tsx`) and not contain `'बैक'` / `'બેક'` (asserted by `explore.helpFixes.test.tsx`).
   - Per brief rules ("Do not weaken or edit an existing test", "Edit only the files your task names"), `explore.helpFixes.test.tsx` was left untouched and the brief's exact `help.touch` strings were kept.

## Phone Check for the Owner (eyes closed; TalkBack off, then on)

- Bar chart: put a finger at the middle of the screen. You hear the bar first ("Q2, 25" or the bar under your finger), never "Centre." first. Tap quickly once: is the name still cut short? (Item 5.2 for Kiro.)
- Triangle and sine: a first touch at the middle still says "Centre.", and the short centre tick is still felt.
- Press Help: is the legend understandable? Do "steady buzz" and "two quick taps" match what the motor actually feels on this phone and on a budget phone?
- Load a sample with spooky on: does the new earcon still clash with the first word of the summary? If yes, delayed speech in `App.tsx` is the next step.
- TalkBack on: on Explore entry, does TalkBack reading the canvas label overlap the app's summary?
