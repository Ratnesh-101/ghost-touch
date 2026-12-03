# T109 Report: two defects from the second judging round

- **Date:** 2026-12-03
- **HEAD SHA:** `3068537` (`git log --oneline -5`)
- **Tool:** Antigravity (planned by Claude Code, T109)
- **Brief:** `docs/briefs/T109-judge-round2.md`

## A. A spooky sting must never play over speech or an earcon

- **`frontend/src/drivers/audio.ts` (`WebAudioDriver`):**
  - Previously, `playEarcon(kind)` only set `this.earconRestoreAt` when a theremin or guide tone was active (`hasTheremin || hasGuide`), and cleared `this.earconRestoreAt = null` otherwise. As a result, `playSting(kind)` did not skip while an earcon played without an active theremin/guide tone.
  - Added `private earconEndAt: number | null = null;` set in `playEarcon(kind)` whenever `maxEnd > now` (`Math.max(this.earconEndAt ?? 0, maxEnd + 0.05)`), and guarded `playSting(kind)` with `if (this.earconEndAt !== null && now < this.earconEndAt) return;`.
- **`frontend/src/drivers/stings.ts` (`playSpookySting`):**
  - Added `if (drivers.speech.isSpeaking?.()) return;` before `drivers.audio.playSting?.(kind);`.
- **`frontend/src/screens/Explore.tsx`:**
  - Removed `playSpookySting(drivers, 'creak')` from both Back paths (`handleBack` and `subscribeBack`) and removed the now-unused `playSpookySting` import. Both Back paths play `drivers.audio.playEarcon?.('back')` and immediately invoke `onBack()`, which mounts Capture and speaks the Capture prompt, so a creak there would always overlap the back earcon and Capture speech.
- **`frontend/src/components/start/WakeIntro.tsx`:**
  - Removed the mount `useEffect` calling `playSpookySting(drivers, 'swell')` and the unused `playSpookySting` import. `WakeIntro` follows Start's `start` earcon and speaks during the 3.2 s swell window (immediately on beat 0 when `!greetingHeard`, or on beat 1 at 1,200 ms when `greetingHeard`), so a swell there would always overlap speech.
- **No speech, vibration, or tone was delayed, cancelled, or changed.**
- **`frontend/tests/spooky.stings.test.ts`:**
  - Added `'no oscillator is created while an earcon is playing even when no theremin or guide tone is active'` (fails before the `audio.ts` fix).
  - Added `'skips playSting when speech is actively speaking'` (fails before the `stings.ts` fix).
  - Updated the Explore Back integration test to assert `playSting` is never called on Back or during `pointermove`.
  - Added `'WakeIntro mount never calls audio.playSting("swell") over intro speech'` (fails before the `WakeIntro.tsx` fix).

## B. Honest hook claims

Verified against `docs/BUILD_LOG.md` (lines 762–770, prompt 6), `docs/KIRO_WRITEUP.md` (section 4, lines 108–115), `docs/kiro-evidence/hooks-check.md`, and `docs/reports/hooks-agy-notes.md`:
- `.kiro/hooks/` contains 9 hooks: 6 by Kiro (`regenerate-scene-types`, `review-builder-handoff`, `run-tests-on-core-save`, `prop-tests-on-save`, `review-on-stop`, `verify-tests-on-save`) and 3 by Antigravity (`css-guard-on-save`, `a11y-on-save`, `pre-commit-build-log`).
- `docs/kiro-evidence/hooks-check.md` and `docs/KIRO_WRITEUP.md` section 4 confirm no hook firing has been recorded.
- `docs/BUILD_LOG.md` and `docs/KIRO_WRITEUP.md` (line 12) confirm Kiro's credits ran out on `2026-11-02` and Kiro returned on `2026-11-07` for the spec-driven rebuild.

Edits applied:
- **`docs/KIRO_WRITEUP.md` (line 12):** Replaced `steering, hooks,` with the exact 6 Kiro / 3 Antigravity hook breakdown.
- **`README.md` (line 132):** Updated Kiro's role cell with the exact 6 Kiro / 3 Antigravity hook breakdown and added that Kiro returned on `2026-11-07` for the spec-driven rebuild after credits ran out on `2026-11-02`.
- **`submissions/devpost_description.md` (lines 40, 42, 50–51):** Stated that hooks are defined to run checks on save or review on stop with no firing recorded (`docs/kiro-evidence/hooks-check.md`), and stated the exact 6 Kiro / 3 Antigravity hook authorship.

## Also

- **`frontend/e2e/spooky.spec.ts` (line 22):** Updated the outdated header comment to state that Explore has only the decorative `SpookyExploreFrame` behind the canvas (`aria-hidden`, `pointer-events: none`, `z-index: -1`), leaving the canvas and controls unchanged.

## Verification

- `npm --prefix frontend exec -- tsc -p frontend --noEmit` -> **passed** (exit 0).
- `npm --prefix frontend run build` -> **passed** (exit 0, `dist/` built in 228ms, 24 PWA precache entries).
- `npm --prefix frontend test` -> **passed** (exit 0): `Test Files  280 passed (280)`, `Tests  3599 passed | 1 todo (3600)` in `247.12s`.
- No commit created (`git commit` not run); `core/`, `.kiro/`, `*.prop.test.ts`, haptic values, and packages untouched.
