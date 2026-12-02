# Handoff Report: T99a-logic (Wake intro logic, storage, wiring, tests)

- **Lane:** T99a-logic
- **Status:** DONE
- **Date:** 2026-12-02

## Files touched
### Created
- `frontend/src/flow/intro.ts`: `INTRO_TOTAL_MS` (8000), `introPlan(opts)` returning the 4-beat plan (`wake` 0–3200, `nerves` 3200–4800, `eyes` 4800–6400, `voice` 6400–8000) with captions (`lab.organ.*`), `host.intro.greeting`, tuned haptics from `DEFAULT_HAPTICS` (`lineMs` 80 every `retriggerMs` 70 during 900 ms draw, `cornerPattern` `[50, 90, 50]` at 900 ms, then quiet > 450 ms), `INTRO_MOTION` animations filtered when `spooky: false` (dropping `'fog'` and `'ghost'`) and emptied when `reducedMotion: true`; `createIntroController(deps)` managing timers, animations, `greetingHeard`, `markIntroStart()`, once-only `skip()`, once-only `onDone()`, and `dispose()`.
- `frontend/src/drivers/motion.ts`: `prefersReducedMotion()`, `webMotionDriver: MotionDriver`, and `markIntroStart()` (only place touching `matchMedia`, `Element.animate`, and `performance.mark`; safe no-ops on missing/throwing APIs).
- `frontend/src/drivers/intro.ts`: `STORAGE_KEY_INTRO = 'gt_intro_seen'`, `hasSeenIntro()`, `markIntroSeen()`, `resetIntroSeen()` via `safeGet` / `safeSet` / `safeRemove`.
- `frontend/tests/intro.test.ts`: fast-check properties I1–I4 (`numRuns: 200` each, testing against real `introMotion.ts` and `WakeIntro.tsx`) plus unit tests for `introPlan`, `createIntroController`, `drivers/motion.ts`, `drivers/intro.ts`, `flow/start.ts`, `Start.tsx`, `LabSettings.tsx`, and `i18n`.
- `docs/handoffs/T99a-report.md`: this report.

### Modified
- `frontend/src/config/features.ts`: added `isIntroEnvOn()` (`import.meta.env.VITE_FEATURE_INTRO !== '0'`).
- `frontend/src/flow/start.ts`: added optional `{ speakNext?: boolean }` to `handleStartTap` (default `true`) and optional `onEnd` to `speakIntro` (preserving the exact `drivers.speech.speak(t('host.start.greeting'), lang)` call form checked by `tests/k8.i18n.test.ts`).
- `frontend/src/screens/Start.tsx`: added `'start' | 'intro'` phase, `greetingHeard` tracking via `speakIntro` `onEnd`, first-tap intro transition (`handleStartTap(..., { speakNext: false })` + `markIntroSeen()`), `<WakeIntro>` rendering, and `onIntroDone` / `startInIntro` props.
- `frontend/src/App.tsx`: added `startInIntro` on the `start` view, `handleIntroDone` (speaks `capturePrompt(drivers.haptics.supported)` once and opens Capture), and `handleReplayIntro` (sets `start` with `startInIntro: true`).
- `frontend/src/screens/Capture.tsx`: pass-through of optional `onReplayIntro` prop to `LabSettings`.
- `frontend/src/components/LabSettings.tsx`: added "Replay intro" button (`t('settings.replayIntro')`, >= 48×48 CSS px) rendered when `isIntroEnvOn()` and `onReplayIntro` is provided; closes Settings silently (`handleClose(true)`) and invokes `onReplayIntro()`.
- `frontend/src/i18n/index.ts`: added `host.intro.greeting`, `intro.skip`, `intro.label`, `settings.replayIntro`, and `settings.replayIntro.hint` in `en`, `hi`, and `gu`.
- `frontend/vitest.config.ts`: added `VITE_FEATURE_INTRO: '0'` to `test.env`.
- `docs/user-test/translation-review.md` and `docs/user-test/translation-review.csv`: added rows for all 5 new strings, marking Hindi and Gujarati machine-translated with native review pending.

(`docs/BUILD_LOG.md` was left untouched per `docs/briefs/T99-common.md`.)

## Verification Results (after final edits)
1. `npm --prefix frontend exec -- tsc -p frontend --noEmit` — exited with code `0` (0 errors across all files).
2. `npm --prefix frontend run build` — exited with code `0`:
   - `vite build`: 171 modules transformed, built in `941ms`
   - `dist/assets/index-DCjgDVSD.js`: `755.99 kB` (`gzip: 210.88 kB`)
   - `dist/assets/index-DJEIHznf.css`: `107.23 kB` (`gzip: 16.37 kB`)
   - PWA `generateSW`: 24 precache entries (`2623.40 KiB`)
3. `npm --prefix frontend test` — exited with code `0`:
   - `Test Files  276 passed (276)`
   - `Tests  3567 passed | 1 todo (3568)`
   - `Duration  386.49s`
   - Includes `frontend/tests/intro.test.ts` (16 tests, properties I1–I4 with `numRuns: 200` against T99b's real `flow/introMotion.ts` and `components/start/WakeIntro.tsx`).

## Contract requests
None. `frontend/src/flow/introTypes.ts` matched all requirements of T99a, T99b, and T99c cleanly.
