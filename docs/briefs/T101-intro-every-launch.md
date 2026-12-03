# Lane T101: the Wake intro plays on every app launch

Planned by an Opus agent for Claude Code (2026-12-03). Amends Requirement 57 (docs/briefs/T99-wake-intro.md), criteria 2 and 15: "first visit only" becomes "first Start tap of each app launch". Not Kiro's work.

Owner's request: the intro should be what happens at the start of the app. Android Chrome blocks speech and vibration before a tap, so it stays behind the Start tap; do not try to autoplay.

Read `AGENTS.md`, then these files before editing: `frontend/src/drivers/intro.ts`, `frontend/src/screens/Start.tsx`, `frontend/playwright.config.ts`, `frontend/e2e/intro.spec.ts`, `frontend/e2e/support/intro.ts`, `frontend/tests/intro.test.ts`. Never open `.env*`.

## You own only these files
1. `frontend/src/drivers/intro.ts`: add a module-level `playedThisLaunch` flag with `introPlayedThisLaunch()` and `markIntroPlayedThisLaunch()` (a page load is one launch). Add `STORAGE_KEY_INTRO_AUTOPLAY = 'gt_intro_autoplay'` and `isIntroAutoplayOff()` (true only when the stored value is `'off'`; never throws when storage throws). `resetIntroSeen()` also clears the flag. Keep `hasSeenIntro` and `markIntroSeen`.
2. `frontend/src/screens/Start.tsx`, `begin()`: play the intro when `isIntroEnvOn() && !introPlayedThisLaunch() && !isIntroAutoplayOff()`; call `markIntroPlayedThisLaunch()` next to `markIntroSeen()`. Change nothing else. Remove an import only if your change leaves it unused.
3. `frontend/playwright.config.ts`: seed `gt_intro_autoplay` = `off` instead of `gt_intro_seen`.
4. `frontend/e2e/intro.spec.ts` (and `e2e/support/intro.ts` only if needed): rewrite "reload after the intro does not replay" to assert the opposite: after a reload, a Start tap shows the intro again, and Skip lands on Capture with the next-step line spoken once.
5. `frontend/tests/intro.test.ts`: add one test: render Start, tap, skip, unmount, render Start again, tap: `onBegin` is called directly and no intro shows. Do not weaken existing tests.
6. `docs/briefs/T99-wake-intro.md`: update criteria 2 and 15 only.
7. Report to `docs/handoffs/T101-report.md`: files changed, commands run, results.

Do not touch `core/`, `.kiro/`, `*.prop.test.ts`, `App.tsx`, `WakeIntro.tsx`, haptic values, or package files. No new dependency or string. `VITE_FEATURE_INTRO=0` stays the full off switch. Do not commit or push.

## Done when
`npm --prefix frontend exec -- tsc -p frontend --noEmit`, `npm --prefix frontend test` and `npm --prefix frontend run build` pass. The reviewer runs Playwright.
