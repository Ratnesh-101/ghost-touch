# T127 — Photo pick sends the app back to Start and replays the intro

## Diagnosis (Claude Code, Playwright against frontend/dist; scripts in scratchpad/t127/)
| Cause | Status | Evidence |
|---|---|---|
| 1. Service worker auto-update reloads the page while the camera / picker is open | **PROVEN** | `registerType: 'autoUpdate'` → sw.js calls `skipWaiting()` + `clientsClaim()`. App.tsx counts `capture` as a "safe screen" (line ~413) and reloads 2.5 s after `controllerchange`, even when the page is hidden and even mid-upload. Repro: open the Take-photo chooser, serve a new build, `registration.update()` → page reloaded (`gt_reloaded=sw-update`). After a reload, `playedThisLaunch` (drivers/intro.ts) is false, so the next Start tap plays the intro: exactly the owner's report. Many deploys today = one update per tab session. |
| 2. Android discards the tab while the camera app is open (memory) | Plausible on a real phone only | Cannot reproduce in desktop Chromium. Same symptom (fresh load → Start → intro). No web app can prevent it; we can recover. |
| 3. T113 popstate on Capture | **Ruled out** as the cause | A popstate on Capture goes to Start with **no reload**, so the intro does not replay (module flag survives). |
| 4. Crash in downscale of a big photo | Not reproduced | 8000×6000 JPEG through Choose image: no page error, no reload. Phone memory may differ (that would end in cause 2). |

## Fix (verified in a scratch copy: new test passes, tests/hx7.swUpdate.test.ts passes unchanged, tsc clean)

### A. New file `frontend/src/drivers/captureSession.ts` (exact)
```ts
/**
 * T127: remembers that a photo pick or upload is in progress, so an app update never reloads
 * under it, and so a reload that happened anyway (Android discarding the tab while the camera
 * app was open) can land back on Capture and say the photo was lost.
 */
import { safeGet, safeRemove, safeSet } from './storage';

export const STORAGE_KEY_CAPTURE_PENDING = 'gt_capture_pending';
export const PENDING_MAX_AGE_MS = 10 * 60 * 1000;

let active = false;

export function setCaptureActive(on: boolean, now: number = Date.now()): void {
  active = on;
  if (on) safeSet(STORAGE_KEY_CAPTURE_PENDING, String(now));
  else safeRemove(STORAGE_KEY_CAPTURE_PENDING);
}

export function isCaptureActive(): boolean {
  return active;
}

/** Read once at startup: true when the last page died mid-capture (recently). Clears the mark. */
export function takeInterruptedCapture(now: number = Date.now()): boolean {
  const raw = safeGet(STORAGE_KEY_CAPTURE_PENDING);
  safeRemove(STORAGE_KEY_CAPTURE_PENDING);
  if (raw === null) return false;
  const at = Number(raw);
  return Number.isFinite(at) && now - at >= 0 && now - at <= PENDING_MAX_AGE_MS;
}
```

### B. `frontend/src/App.tsx` — update reload waits for idle + visible (exact)
- Add import: `import { isCaptureActive } from './drivers/captureSession';`
- Right after `const isSafeScreen = ...` add:
```ts
    // T127: never reload while a photo is being picked or uploaded, or while the page is hidden
    // (camera app open). Poll each second until idle and visible, then reload.
    const reloadWhenIdle = (): void => {
      const hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
      if (isCaptureActive() || hidden) {
        reloadTimerRef.current = setTimeout(reloadWhenIdle, 1000);
        return;
      }
      reloadTimerRef.current = null;
      if (!isSafeScreen(viewRef.current.screen)) {
        pendingUpdateRef.current = true;
        return;
      }
      activeWatcher.reloadOnce('sw-update');
    };
```
- Replace BOTH `reloadTimerRef.current = setTimeout(() => { reloadTimerRef.current = null; activeWatcher.reloadOnce('sw-update'); }, 2500);` with `reloadTimerRef.current = setTimeout(reloadWhenIdle, 2500);` (existing cleanup that clears the timer on leaving a safe screen still works).

### C. `frontend/src/screens/Capture.tsx` — mark the capture
- `openPicker`, non-busy branch: call `setCaptureActive(true)` before `picker.current?.click()`.
- `handleFile`: when `file === undefined` → `setCaptureActive(false)` before `handleCancel()`; after `processImageFile` resolves (both the aborted and normal paths) → `setCaptureActive(false)`.
- Unmount cleanup (the existing lifetime/abort effect): `setCaptureActive(false)`.
- Optional: `onCancel` on both inputs (Chrome 113+) → `setCaptureActive(false)`; if React types lack it, add a `cancel` listener via the input refs in an effect.

### D. Recovery after an unavoidable reload
- `frontend/src/drivers/intro.ts`: also store a session flag so the intro plays once per tab session, not per document load:
  `markIntroPlayedThisLaunch()` also does `try { sessionStorage.setItem('gt_intro_played', '1') } catch {}`;
  `introPlayedThisLaunch()` returns `playedThisLaunch || sessionStorage 'gt_intro_played' === '1'` (try/catch);
  `resetIntroSeen()` also removes `gt_intro_played`. (Replay intro uses `startInIntro`, unaffected.)
- `frontend/src/App.tsx` initial `useState<View>` : before `return { screen: 'start' }`, add
  `if (takeInterruptedCapture()) { markIntroPlayedThisLaunch(); return { screen: 'capture', announced: t('capture.photoLost') }; }`
  and in the mount effect, if the initial view is that capture view, attempt `drivers.speech.speak(announced, ...)` and, like the shareError cold-load pattern (`coldLoadSpeechRef`), on the first pointerdown anywhere call `drivers.audio.unlock()` once (Start's tap is skipped, so audio is still locked) and re-speak the line if the mount speech was blocked.
- `frontend/src/i18n/index.ts` new key `capture.photoLost` in en/hi/gu:
  - en: `The app restarted while the camera was open, so the photo was lost. Please try again, or use Choose image.`
  - hi: `कैमरा खुला होने पर ऐप फिर से शुरू हो गया, इसलिए फ़ोटो खो गई। कृपया फिर से कोशिश करें, या छवि चुनें का उपयोग करें।`
  - gu: `કેમેરા ખુલ્લો હતો ત્યારે એપ ફરી શરૂ થઈ, તેથી ફોટો ખોવાઈ ગયો. કૃપા કરીને ફરી પ્રયાસ કરો, અથવા ઇમેજ પસંદ કરો વાપરો.`
- Memory: `prepareImage` already downscales to 1600 px; also call `bitmap.close()` after drawing if not already done, and keep only the downscaled blob (drop the original `File` reference) — check drivers/camera.ts.

## Failing-first tests (write first, see them fail, then implement)
1. `frontend/tests/t127.captureReload.test.ts` (first line `// @vitest-environment jsdom`): setCaptureActive marks/clears; takeInterruptedCapture true once for a recent mark, false for stale (> 10 min) or garbage. (Verified passing in scratch.)
2. In the same file, App test with fake timers + a fake UpdateWatcher (copy the hx7 harness): on Capture, `setCaptureActive(true)`, fire update, advance 10 s → reload NOT called; `setCaptureActive(false)`, advance 1.1 s → reload called once. Same with `document.visibilityState` stubbed to `'hidden'`.
3. App test: `localStorage.gt_capture_pending = String(Date.now())` before render → Capture screen shown, status text is `t('capture.photoLost')`, Start/intro not rendered, key removed.
4. intro test: after `markIntroPlayedThisLaunch()` and a module reset (`vi.resetModules()` + re-import), `introPlayedThisLaunch()` is true; `resetIntroSeen()` clears it.
Never edit or weaken existing tests (hx7 must pass unchanged).

## Files agy may edit
`frontend/src/drivers/captureSession.ts` (new), `frontend/src/drivers/intro.ts`, `frontend/src/App.tsx`, `frontend/src/screens/Capture.tsx`, `frontend/src/drivers/camera.ts` (memory only), `frontend/src/i18n/index.ts`, `frontend/tests/t127.captureReload.test.ts` (new). No `core/`, no `.kiro/`, no new dependencies, no vite.config.ts change.

## DoD
- agy: `cd frontend && npx tsc --noEmit -p tsconfig.json` clean (two backend-fixture errors only appear outside the repo). Claude Code runs vitest and Playwright afterwards.
- Write `docs/handoffs/T127-report.md` (files changed, tests added, anything skipped). No commit.

## Owner, right now while filming
1. Open the app (or installed PWA), wait about 30 s on Start, then swipe it away from Recents and open it again: the newest version is now active, so no update will fire mid-shot. Do not deploy while filming.
2. Prefer **Choose image** with a photo already in the gallery over Take photo (no camera app, less memory pressure).
3. Close other heavy apps before recording.

## Runner note
Run only tsc. The reviewer runs the full suite, build and Playwright.
