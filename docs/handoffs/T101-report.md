# Lane T101 Report — Wake intro plays on every app launch

**Status:** DONE  
**Tool:** Antigravity  
**Brief:** `docs/briefs/T101-intro-every-launch.md`

## Files changed
1. `frontend/src/drivers/intro.ts`: added module-level `playedThisLaunch` flag with `introPlayedThisLaunch()` and `markIntroPlayedThisLaunch()`, added `STORAGE_KEY_INTRO_AUTOPLAY = 'gt_intro_autoplay'` and `isIntroAutoplayOff()`, updated `resetIntroSeen()` to also clear `playedThisLaunch`, and kept `hasSeenIntro` and `markIntroSeen`.
2. `frontend/src/screens/Start.tsx`: updated `begin()` to play the intro when `isIntroEnvOn() && !introPlayedThisLaunch() && !isIntroAutoplayOff()`, and to call `markIntroPlayedThisLaunch()` alongside `markIntroSeen()`. Replaced the unused `hasSeenIntro` import with `introPlayedThisLaunch`, `isIntroAutoplayOff`, and `markIntroPlayedThisLaunch`.
3. `frontend/playwright.config.ts`: seeded `gt_intro_autoplay` = `'off'` in `use.storageState` instead of `gt_intro_seen`.
4. `frontend/e2e/intro.spec.ts`: rewrote the reload test to assert that after a page reload, a Start tap replays the intro and Skip lands on Capture with `host.capture.next` spoken once.
5. `frontend/tests/intro.test.ts`: added a test rendering `Start`, tapping, skipping, unmounting, rendering `Start` again, and tapping to verify `onBegin` is called directly and no intro is shown.
6. `docs/briefs/T99-wake-intro.md`: updated Requirement 57 acceptance criteria 2 and 15 to reflect per-launch playback instead of first-visit-only playback.
7. `docs/handoffs/T101-report.md`: this report.

## Commands run and results
- `npm --prefix frontend exec -- tsc -p frontend --noEmit` -> exit 0 (0 errors)
- `npm --prefix frontend test` -> exit 0 (`Test Files 277 passed (277)`, `Tests 3576 passed | 1 todo (3577)`, `Duration 260.10s`)
- `npm --prefix frontend run build` -> exit 0 (`tsc --noEmit && vite build`, built in 583ms, PWA precache 24 entries)

## Not run
- Playwright E2E suite (not in allowlist; reviewer runs Playwright).
