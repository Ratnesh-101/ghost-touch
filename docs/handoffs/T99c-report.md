# Handoff Report: T99c-e2e (Wake intro Playwright spec and config)

- **Lane:** T99c-e2e
- **Status:** DONE
- **Date:** 2026-12-02

## Files touched
- `frontend/playwright.config.ts`: added `use.storageState` seeding `gt_intro_seen = "true"` for `http://localhost:4173` so existing e2e specs keep their pre-intro Start-to-Capture path without modification.
- `frontend/e2e/support/intro.ts` (new): helpers (`gotoStart`, `tapStartToBeginIntro`, `clearSpiesIfPresent`, `expectLandedOnCapture`, `expectCaptureSpokenOnce`, `expectIntroVibrations`, `openCaptureSettings`, `startReplayFromSettings`) using `INTRO_TEST_IDS` from `src/flow/introTypes.ts`, English strings from `tables.en` in `src/i18n/index.ts`, and `phoneSpies` helpers.
- `frontend/e2e/intro.spec.ts` (new): Playwright e2e spec overriding `storageState` with empty cookies/origins (`{ cookies: [], origins: [] }`) and covering every Requirement 57 / T99c case.
- `docs/handoffs/T99c-report.md` (this report).

`docs/BUILD_LOG.md` was left untouched per `docs/briefs/T99-common.md`.

## Tests in `frontend/e2e/intro.spec.ts` and what each asserts
1. **`first visit plays the intro with Skip visible and focused, and records gt_intro_seen on start`**
   - Taps `.gt-start-surface` on a fresh install; asserts `wake-intro`, `wake-intro-stage`, and `wake-intro-greeting` are visible; asserts `wake-intro-skip` is visible and focused; asserts `localStorage.getItem('gt_intro_seen') === 'true'` immediately on start.
2. **`natural end lands on Capture within 8.5 s, speaks Capture line once, and logs only valid vibrations`**
   - Taps `.gt-start-surface`; asserts Capture's `Take photo` button becomes visible within 8500 ms and `wake-intro` is unmounted; asserts `host.capture.next` (`tables.en['host.capture.next']`) was spoken once; asserts the vibration log contains `80` and `[50, 90, 50]` and only values from `{50, 80, 0, [50, 90, 50]}`.
3. **`reload after the intro does not replay on Start tap`**
   - Completes an intro (via Skip), reloads the page, taps `.gt-start-surface`, and asserts Capture's `Take photo` button appears within 2000 ms with `wake-intro` count `0` and `host.capture.next` spoken once.
4. **`Replay in Settings plays the intro and lands on Capture with Capture line spoken once`**
   - Lands on Capture, opens `Settings: ...` dialog, locates the `Replay intro` button (expanding `More settings` if needed), verifies its bounding box is at least `47.5 x 47.5` CSS px, activates it, asserts Settings closes and `wake-intro` appears, then asserts natural landing on Capture within 8500 ms with `host.capture.next` spoken once.
5. **`a tap on the stage skips the intro and speaks Capture line once`**
   - Taps `.gt-start-surface`, clicks `wake-intro-stage`, asserts landing on Capture within 2000 ms and `host.capture.next` spoken once.
6. **`activating the Skip button skips the intro and speaks Capture line once`**
   - Taps `.gt-start-surface`, clicks `wake-intro-skip`, asserts landing on Capture within 2000 ms and `host.capture.next` spoken once.
7. **`pressing Escape skips the intro and speaks Capture line once`**
   - Taps `.gt-start-surface`, confirms `wake-intro-skip` is focused, presses `Escape`, asserts landing on Capture within 2000 ms and `host.capture.next` spoken once.
8. **`spooky on renders fog and ghost elements in the intro`** (skipped only if `VITE_FEATURE_SPOOKY === '0'`)
   - Verifies `html.gt-spooky` is present, taps `.gt-start-surface`, and asserts `[data-intro="fog"]` has count `1` and `[data-intro="ghost"], [data-testid="spooky-ghost"]` is attached inside `wake-intro`.
9. **`spooky off omits fog and ghost elements from the intro`**
   - Seeds `gt_spooky_enabled = "false"` via `addInitScript`, verifies `html` lacks `gt-spooky`, taps `.gt-start-surface`, and asserts `[data-intro="fog"]`, `[data-intro="ghost"]`, and `[data-testid="spooky-ghost"]` all have count `0`.
10. **`reduced motion runs zero animations throughout the intro`**
    - Calls `page.emulateMedia({ reducedMotion: 'reduce' })` before `goto('/')`, taps `.gt-start-surface`, samples `document.getAnimations().length` every 250 ms while `wake-intro` is mounted, asserts every sample is `0` (with at least 1 sample taken), and asserts landing on Capture within 8500 ms.
11. **`offline intro makes zero network requests between tap and Capture and still lands`**
    - Loads `/`, switches `context.setOffline(true)`, records all `page` `request` events between the `.gt-start-surface` tap and Capture landing within 8500 ms, and asserts the recorded request list is `[]` (resetting `setOffline(false)` in `finally`).
12. **`tap-to-intro latency is under 100 ms`**
    - Captures `.gt-start-surface` `pointerdown` `event.timeStamp` via `addInitScript`, taps `.gt-start-surface`, reads `performance.getEntriesByName('gt-intro-start')[0].startTime`, prints `startTime - tapTime` via `process.stdout.write`, and asserts `0 <= latencyMs < 100`.

## Command results
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: exited with code `0` (no errors). Note: `frontend/tsconfig.json` has `"include": ["src", "tests", "vite.config.ts"]`, so `frontend/e2e/` is outside that `tsconfig.json` and is not type-checked by that command.
- Playwright e2e (`playwright test e2e/intro.spec.ts ...`): not run in this lane because `playwright` is outside the headless run command allow-list (the planner runs Playwright once T99a and T99b are also landed).

## Contract requests
None. `INTRO_TEST_IDS` in `frontend/src/flow/introTypes.ts` and the existing selectors/strings in `src/i18n/index.ts` cover all selectors needed by the e2e spec.
