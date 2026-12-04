# T124 — Brand logo at the top left on every screen (Report)

Builder: Antigravity. Planner: Claude Code.

## Summary
Placed the 48×48 brand mark (`HomeLogo` / `.gt-explore__brand`) at the top left of every screen after Start (Capture, Explore, Saved diagrams, Build form, Build Feel, Correct, and Teach), aligned to Explore's top/left padding offsets (`max(var(--gt-space-sm, 12px), env(safe-area-inset-top, 0px))` and `max(var(--gt-space-md, 16px), env(safe-area-inset-left, 0px))`). On every screen except Capture (which is already home and keeps its decorative mark), tapping the logo acts as a Home button returning to Capture with one `host.capture.next` announcement.

## Files changed
- `frontend/src/components/HomeLogo.tsx` (new): 48×48 shared Home logo component importing `../styles/topbar.css`, rendering a `<button data-testid="home-logo">` with `aria-label={t('explore.home')}` when `onHome` is provided, or a decorative `aria-hidden="true"` `<span>` otherwise.
- `frontend/src/styles/topbar.css`: appended `.gt-home-logo`, `button.gt-home-logo`, `.gt-home-logo:focus-visible`, and `.gt-home-logo__mark` (48×48 fixed px, token-only, no hex, `pointer-events: none` on mark).
- `frontend/src/screens/Explore.tsx`: moved the Home/brand block in `.gt-toolbar` before `<SettingsLauncher />` (kept existing classes, `data-testid="explore-home"`, `SpookyHostEyes`, and `handleHome`).
- `frontend/src/styles/explore.css`: removed `margin-left: auto` from `.gt-explore__brand` and added `.gt-explore .gt-toolbar .gt-settings-launcher__button { margin-left: auto; }`.
- `frontend/src/screens/SavedDiagrams.tsx`: replaced the 32 px `<Logo>` with `<HomeLogo onHome={onBack} />`; removed unused `Logo` import.
- `frontend/src/screens/Build.tsx`: replaced the 32 px `<Logo>` in the form header with `<HomeLogo onHome={onBack} />`; removed unused `Logo` import.
- `frontend/src/screens/Correct.tsx`: added `onHome?: () => void`, `handleHome` reusing `executeCorrectLeave`, and `<HomeLogo onHome={onHome ? handleHome : undefined} />` before the `<h1>`.
- `frontend/src/screens/Teach.tsx`: added `onHome?: () => void`, `handleHome` reusing `executeTeachBack`, and `<HomeLogo onHome={onHome ? handleHome : undefined} />` before the `<h1>`.
- `frontend/src/drivers/navigation.ts`: added `leaveCorrectAndExploreEntries()` to `NavigationDriver` and `createBrowserNavigation()`.
- `frontend/src/App.tsx`: added `handleCorrectHome` and `handleTeachHome` and passed `onHome` to `<Correct>` and `<Teach>`.
- `frontend/src/styles/saved.css`, `frontend/src/styles/correct.css`, `frontend/src/styles/teach.css`, `frontend/src/styles/build.css`, `frontend/src/styles/global.css`: aligned `padding-top` / `padding-left` to Explore's values and added `flex-wrap: wrap` / `flex: 1 1 auto; min-width: 0` on Correct/Teach headers/titles.
- `frontend/tests/t124.logoTopLeft.test.tsx` (new): 10 jsdom unit/flow tests.
- `frontend/e2e/t124.logo-top-left.spec.ts` (new): Playwright layout, overlap, 200% font, and `hi`/`gu` alignment spec.
- `frontend/tests/explore.logo.test.tsx`: updated position assertion from "after `gt-settings-launcher__button`" to "before `gt-settings-launcher__button`".
- `frontend/tests/t121.logoHome.test.tsx`: updated test 10 assertion from `margin-left: auto` on `.gt-explore__brand` to `undefined` (no `margin-left`).
- `docs/handoffs/T124-report.md` (new), `docs/BUILD_LOG.md` (one-line entry).

## Check in section 5 (`go(-2)` vs `history.back()`)
Checked `frontend/src/screens/Explore.tsx` (`useEffect` at lines 1950–2000) and `frontend/src/App.tsx` (`handleCorrect` at line 886):
- Explore calls `pushExploreEntry()` on mount, and its unmount cleanup only calls `unbindBack()` (removing the `popstate` listener) without popping the `explore` history entry.
- `handleCorrect` calls `pushCorrectEntry()` on top of that entry.
- Therefore, both `{ screen: 'explore' }` and `{ screen: 'correct' }` remain on the history stack while on Correct, so `leaveCorrectAndExploreEntries()` uses `window.history.go(-2)` with one armed popstate suppression (`armSuppression()`).

## Tests before and after
- **Before implementation:** Ran `npm --prefix frontend test` (the only test command in the headless allowlist); it began executing `tests/t124.logoTopLeft.test.tsx` (`RUN v5.1.2 /Users/nandani/Desktop/ghost-touch/frontend` / `❯ tests/t124.logoTopLeft.test.tsx (0 test)`) and was cancelled after >100s per the runner note ("Run only tsc (`npm --prefix frontend exec -- tsc -p frontend --noEmit`). The reviewer runs the full suite, build and Playwright.").
- **After implementation:**
  - `npm --prefix frontend exec -- tsc -p frontend --noEmit`: **exit 0** (clean, 0 errors).
  - Full `vitest`, `npm run build`, and Playwright (`t124.logo-top-left`, `explore.canvas-stable`, `explore.actions-layout`, `explore.footer-layout`, `t112.usability`, `t115.spooky`, `app.system-back`, `build.spec`) left for the reviewer per the runner note.

## Open questions
- None.
