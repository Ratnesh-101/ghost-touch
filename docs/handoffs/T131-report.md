# T131 — In-app camera (`getUserMedia`) Report

**Builder:** Antigravity (agy)  
**Planner:** Claude Code  

## Files Created / Edited
- NEW `frontend/src/drivers/liveCamera.ts` — `isLiveCameraAvailable`, `classifyCameraError`, `openRearCamera`, `stopStream`, `captureFrame`.
- NEW `frontend/src/components/InAppCamera.tsx` — full-screen `role="dialog"` `aria-modal="true"` overlay with live rear-camera `<video>`, spoken open prompt, focus trap between "Take picture" and "Cancel", Escape/visibilitychange/unmount track cleanup.
- NEW `frontend/tests/inAppCamera.test.tsx` — jsdom unit/component tests covering `isLiveCameraAvailable`, `classifyCameraError`, `InAppCamera` open/focus/Escape/unmount/visibilitychange/error/frame-capture (1600×900 JPEG), and `Capture` live-camera vs fallback input behaviour.
- EDIT `frontend/src/screens/Capture.tsx` — extracted `processFile(file, source)` from `handleFile`, added `openTakePhoto` / `closeCamera` / `handleLiveCapture` / `handleLiveCancel` / `handleLiveError` and `useFileCameraRef` fallback after `getUserMedia` error, rendered `<InAppCamera>` when `cameraOpen`.
- EDIT `frontend/src/i18n/index.ts` — added the 7 `camera.*` keys to `en`, `hi`, and `gu` (matching each language's `capture.takePhoto` wording).
- EDIT `frontend/src/vite-env.d.ts` — added `readonly VITE_FEATURE_CAMERA?: string;`.
- EDIT `frontend/src/styles/global.css` — appended `.gt-camera`, `.gt-camera__video`, `.gt-camera__controls`, `.gt-camera__take`, `.gt-camera__cancel` styles.

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit` — passed (exit code 0, zero errors).
- `git status --short` — confirmed only the allowed files were created or modified.
- Unit tests (`vitest`), full test suite, build, and Playwright were not run per the headless runner brief ("Run only tsc. Deadline: be quick. The reviewer runs the full suite, build and Playwright.").

## Deviations from Brief
- None. Followed the brief's code and design verbatim, adding explicit `: JSX.Element` return type on `InAppCamera` to match `Capture.tsx`.

## Notes / Unsure
- `frontend/tests/inAppCamera.test.tsx` was typechecked by `tsc` but not executed via `vitest` in this run per the runner note.
