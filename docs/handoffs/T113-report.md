# T113 Report: App shell — themed Saved and Build headers, one Back style, system Back from Capture

**Builder:** Antigravity
**Date:** 2026-12-04

## Summary of Changes

### Part 1 — B3: System Back from Capture
- `frontend/src/drivers/navigation.ts`: Added `capturePushed` flag (reset in `_resetNavigationState`) and exported `pushCaptureEntry`, `leaveCaptureEntry`, `onCaptureBack`, `replaceSavedEntryWithExplore`, and `leaveBuildEntry`; added all five to `NavigationDriver` and `createBrowserNavigation()`. Existing functions (`replaceSavedEntry`, etc.) were left untouched.
- `frontend/src/App.tsx`:
  - Imported the five new navigation helpers (removed `replaceSavedEntry`).
  - Added a `view.screen === 'capture'` branch at the top of the navigation `useEffect` calling `pushCaptureEntry()` and returning `onCaptureBack(...)` which calls `leaveByBack('capture', { dirty: false, fromShare: false })`, speaks `t(step.announceKey)` (`host.start.next`), and navigates to `start`.
  - Called `leaveCaptureEntry()` in `handleReplayIntro`.
  - Replaced `replaceSavedEntry()` with `replaceSavedEntryWithExplore()` in `handleSavedOpen`.
  - Called `leaveBuildEntry()` in `handleBuildBack` only in the final branch returning to Capture.
  - Preserved all required markers (`const openBuild`, `const handleBuildBack`, `const handleTeachBack`, `// Every hook`).

### Part 2 — B1/B2: Themed Saved and Build Headers, One Back Style
- `frontend/src/components/BackChevron.tsx` (new): Decorative 20×20 SVG chevron (`aria-hidden="true"`, `focusable="false"`).
- `frontend/src/styles/topbar.css` (new): Token-only `.gt-topbar`, `.gt-topbar__logo`, `.gt-topbar > h1, .gt-topbar .gt-topbar__title`, `.gt-topbar .gt-topbar__back` (48×48 min target, Explore Back surface/border/hover/focus-visible skin, `forced-colors` border), and `.gt-topbar__chevron`.
- `frontend/src/screens/SavedDiagrams.tsx`: Added `Logo`, `BackChevron`, and `topbar.css` imports; updated `<header>` to `gt-saved__header gt-topbar` with `<Logo variant="mark" decorative height={32} className="gt-topbar__logo" />`, existing `<h1>`, and `<AccessibleButton className="gt-saved__back gt-control gt-topbar__back">` containing `<BackChevron />` + `{t('saved.back')}`.
- `frontend/src/screens/Build.tsx`: Added `Logo`, `BackChevron`, and `topbar.css` imports; updated form `<header>` to `gt-build__header gt-topbar` with `<Logo variant="mark" decorative height={32} className="gt-topbar__logo" />`, `<h1 className="gt-build__title gt-topbar__title" ...>`, and `<button className="gt-control gt-build__button gt-topbar__back">` containing `<BackChevron />` + `{t('common.back')}`.
- `frontend/src/styles/saved.css` and `frontend/src/styles/build.css`: Removed `background-color: var(--gt-bg, #0b0e0c);` from `.gt-saved` and `.gt-build` so the body lab grid and radial glow show through.

### Tests
- `frontend/tests/t113.navCapture.test.ts` (10 tests)
- `frontend/tests/t113.captureBack.test.tsx` (6 tests)
- `frontend/tests/t113.topbar.test.tsx` (4 tests)
- `frontend/e2e/app.system-back.spec.ts` (new Playwright spec for reviewer; not run by builder)

## Red-then-Green Test Evidence

Before implementation, `npm --prefix frontend test` failed on all three T113 test files:
- `tests/t113.navCapture.test.ts` (10 tests | 10 failed):
  - `pushCaptureEntry pushes { screen: "capture" } once and is StrictMode-safe`
  - `pushCaptureEntry does not push when history.state.screen is already "capture"`
  - `onCaptureBack calls handler on popstate with state: null and empty hash`
  - `onCaptureBack calls handler on popstate with stale { screen: "capture" } state`
  - `onCaptureBack ignores popstate when location.hash is "#/teach" or state is another screen`
  - `leaveCaptureEntry calls history.back() once when on capture and swallows next popstate`
  - `replaceSavedEntryWithExplore replaces state with explore so pushExploreEntry does not push`
  - `leaveBuildEntry calls history.back() only when state.screen === "build"`
  - `_resetNavigationState clears the capture flag so pushCaptureEntry pushes again`
  - `createBrowserNavigation exposes the five new functions`
- `tests/t113.topbar.test.tsx` (4 tests | 4 failed):
  - `SavedDiagrams header has gt-topbar, decorative logo, h1 before Back, and gt-saved__back`
  - `Build header has gt-topbar, decorative logo, h1 before Back, and gt-build__button`
  - `topbar.css defines >= 48px Back target, :focus-visible rule, and no bare hex`
  - `saved.css .gt-saved and build.css .gt-build contain no background-color`
- `tests/t113.captureBack.test.tsx` (6 tests | 3 failed):
  - `Start -> Capture pushes { screen: "capture" }`
  - `System Back on Capture returns to Start and speaks host.start.next`
  - `Capture -> Build -> on-screen Back returns to Capture with state { screen: "capture" }`

After implementation, all 20 tests across these three files passed.

## Verification

- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: clean (exit 0).
- `npm --prefix frontend run build`: succeeded (exit 0; `vite v8.3.8`, 176 modules transformed in 246ms, PWA `generateSW` 24 precache entries).
- `npm --prefix frontend test`: passed (exit 0; `286 passed (286)` test files, `3640 passed | 1 todo (3641)` tests in `202.56s`).
- Playwright (`frontend/e2e/app.system-back.spec.ts`): not run by builder (reserved for reviewer).

## History Stacks Checked by Hand

1. **Start → Capture → system Back → Start:** `[launch]` → `pushCaptureEntry()` pushes `{ screen: 'capture' }` (`[launch, capture]`). System Back pops `capture`; `onCaptureBack` calls `leaveByBack('capture', ...)` → speaks `t('host.start.next')` and shows Start. Back again on Start leaves the app.
2. **Capture → Explore → Back (system or UI) → Capture → Back → Start:** Explore pushes `{ screen: 'explore' }` (`[launch, capture, explore]`). UI Back calls `leaveExploreEntry()` (suppressed `back()`) and returns to Capture; `pushCaptureEntry()` sees `history.state.screen === 'capture'` and does not push again. System Back on Capture pops `capture` and returns to Start.
3. **Capture → Saved → Back → Capture → Back → Start; Saved → Open → Explore → Back → Capture → Back → Start:** Saved pushes `{ screen: 'saved' }`. Back returns to Capture cleanly. Saved → Open calls `replaceSavedEntryWithExplore()` (`[launch, capture, explore]`); Explore's `pushExploreEntry()` sees `state.screen === 'explore'` and does not push again, so Back from Explore returns to Capture and Back from Capture returns to Start with no duplicate entry.
4. **Capture → Build (no pins) → on-screen Back → Capture → system Back → Start:** Build pushes `{ screen: 'build' }`. On-screen Back calls `leaveBuildEntry()` (suppressed `back()`), popping the Build entry so no stale entry remains above Capture; system Back on Capture returns to Start.
5. **Capture → Settings → Open Teacher (`#/teach`):** Hash change fires `popstate` with `location.hash === '#/teach'`. `onCaptureBack` ignores non-empty hashes, and `App`'s hash effect opens Teach.

## Known Limits

- System Back while the Settings sheet is open on Capture returns to Start instead of closing the Settings sheet (closing the sheet on Back belongs to Planner A's Settings work; previously it exited the app).
- After a stale-entry popstate where `event.state?.screen === 'capture'`, `onCaptureBack` still returns to Start; pressing Back on Start then exits the app (one silent extra Back on Start).

## Deviations from Brief

1. **`SavedDiagrams.tsx` `<h1>` class:** Kept `className="gt-saved__heading"` without adding `gt-topbar__title` because existing `frontend/tests/saved.lab.test.tsx:92` asserts the exact markup `<h1 class="gt-saved__heading" tabindex="-1">`. Styled `.gt-topbar > h1, .gt-topbar .gt-topbar__title` in `frontend/src/styles/topbar.css` so both `SavedDiagrams` and `Build` share the exact same topbar heading styles.
2. **Pre-existing untracked T113 test files:** `t113.navCapture.test.ts`, `t113.captureBack.test.tsx`, and `t113.topbar.test.tsx` were already present in the workspace before this run. Fixed two TypeScript errors in `t113.captureBack.test.tsx` (`speakMock` typing and `<App drivers={testDrivers} />`), updated `toHaveBeenLastCalledWith(t('host.start.next'), 'en-US')` to `toHaveBeenCalledWith(t('host.start.next'), LANG_BCP47.en)` (since `Start` speaks `speakIntro` + `speakLangOffer` on mount and `LANG_BCP47.en` is `'en-IN'`), and used `fileURLToPath(import.meta.url)` + `path.resolve` in `t113.topbar.test.tsx` so CSS file reads work in both Vitest jsdom and `tsc`.
