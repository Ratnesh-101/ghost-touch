# T127 — Photo pick reload guard and recovery

## Files changed
- `frontend/src/drivers/captureSession.ts` (new): tracks active photo pick/upload state (`setCaptureActive`, `isCaptureActive`) and persists `gt_capture_pending` in `localStorage` with a 10-minute expiry (`takeInterruptedCapture`).
- `frontend/src/App.tsx`:
  - Added `reloadWhenIdle()` to defer `sw-update` reloads (polling every 1 s) while `isCaptureActive()` or `document.visibilityState === 'hidden'`, and re-checking `isSafeScreen(viewRef.current.screen)` before calling `activeWatcher.reloadOnce('sw-update')`.
  - On cold load, checks `takeInterruptedCapture()`: if true, calls `markIntroPlayedThisLaunch()` and initializes on `capture` with `t('capture.photoLost')`.
  - Mount effect attempts to speak `capture.photoLost` and registers a one-time `pointerdown` listener to unlock audio and re-speak if mount speech was blocked.
- `frontend/src/screens/Capture.tsx`:
  - Calls `setCaptureActive(true)` in `openPicker` before opening the file input.
  - Clears `setCaptureActive(false)` on `handleCancel`, on `handleFile` when `file === undefined`, after `processImageFile` resolves, and in the unmount cleanup.
- `frontend/src/drivers/intro.ts`:
  - Persists `gt_intro_played` in `sessionStorage` in `markIntroPlayedThisLaunch()`, reads it in `introPlayedThisLaunch()`, and removes it in `resetIntroSeen()`.
- `frontend/src/i18n/index.ts`:
  - Added `capture.photoLost` translations for `en`, `hi`, and `gu`.
- `frontend/src/drivers/camera.ts`:
  - Checked; `prepareImage` already calls `decoded.release()` (`bitmap.close()`) in a `finally` block, so no changes were needed.
- `frontend/tests/t127.captureReload.test.ts` (new): unit and component tests covering `captureSession`, `App` reload deferral for active capture and hidden visibility, cold-load recovery to `Capture`, and `introPlayedThisLaunch()` persistence across `vi.resetModules()`.

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: passed (exit code 0).

## Skipped
- Full Vitest suite (`npm --prefix frontend test`), `npm --prefix frontend run build`, and Playwright tests were not run per the runner note ("Run only tsc. The reviewer runs the full suite, build and Playwright.").
