# T131 — In-app camera (getUserMedia) so Android stops killing the page

**Builder:** Antigravity (agy). **Planner:** Claude Code. **No git commits. Never open `.env*`. Do not run the full test suite.**

## Bug
"Take photo" uses `<input type=file capture=environment>`. Android opens the camera app, discards the tab for memory, and on return the app shows `capture.photoLost`. Fix: capture inside the page with `getUserMedia` so the page stays in the foreground.

## Files agy may edit / create (nothing else)
- NEW `frontend/src/drivers/liveCamera.ts` (browser APIs: getUserMedia, canvas, tracks)
- NEW `frontend/src/components/InAppCamera.tsx`
- NEW `frontend/tests/inAppCamera.test.tsx`
- EDIT `frontend/src/screens/Capture.tsx`
- EDIT `frontend/src/i18n/index.ts` (add keys to `en`, `hi`, `gu`)
- EDIT `frontend/src/vite-env.d.ts` (add `VITE_FEATURE_CAMERA`)
- EDIT `frontend/src/styles/global.css` (overlay styles, append only)
- NEW `docs/handoffs/T131-report.md`

Do NOT edit `App.tsx`, `vercel.json`, `drivers/camera.ts`, `drivers/captureSession.ts`, or any existing test/e2e file.

## CSP check (done, no change needed)
`frontend/vercel.json` CSP has `media-src 'self' blob: data:` and `Permissions-Policy: camera=(self)`. Setting `video.srcObject = stream` (a MediaStream) is not governed by `media-src` (no URL is fetched), so nothing to change. Capture uses canvas → `toBlob` (no `img-src` needed). Do not add `mediastream:`.

## Design (smallest safe)
- `Take photo` → if `isLiveCameraAvailable()` (getUserMedia exists AND `import.meta.env.VITE_FEATURE_CAMERA !== '0'`) AND `useFileCameraRef.current === false` → open overlay. Otherwise exactly today's `openPicker(photoInput)`.
- Overlay: `role="dialog" aria-modal="true"`, live rear-camera `<video playsInline muted autoPlay>`, "Take picture" (primary, gets focus) and "Cancel". Escape = Cancel. Speaks `camera.open` once on open.
- **Back button: NOT handled via history** (avoids touching T113). System Back while open behaves as today on Capture; unmount stops tracks, so it is safe. Cancel + Escape only.
- On capture: frame → canvas (longest side 1600) → JPEG 0.9 → `File('camera.jpg', image/jpeg)` → the SAME path as a picked file via a new `processFile(file, 'camera')` extracted from `handleFile` (same upload, loading state, errors, earcons, onScene).
- On getUserMedia failure (denied / no camera / any error): close overlay, speak `camera.denied` or `camera.failed`, and set `useFileCameraRef.current = true` so the **next tap on Take photo** opens today's file input (user gesture preserved). No extra button → no change to Capture control counts.
- Tracks stopped on: close (cancel/escape), capture, unmount, `visibilitychange` → hidden (hidden also closes the overlay and refocuses Take photo).
- `setCaptureActive(true)` is set only when the upload starts (inside processFile path as today via handleFile? — see below), not while the overlay is open; the page is not at risk while the overlay is open.

## Code

### `frontend/src/drivers/liveCamera.ts`
```ts
/**
 * T131: in-page camera via getUserMedia, so Android does not discard the tab
 * the way it can when the separate camera app opens. Browser APIs live here (tech.md).
 */
import { computeTargetSize, MAX_IMAGE_SIDE } from './camera';

export const LIVE_JPEG_QUALITY = 0.9;

export function isLiveCameraAvailable(): boolean {
  if (import.meta.env.VITE_FEATURE_CAMERA === '0') return false;
  return typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function';
}

export type LiveCameraFailure = 'denied' | 'failed';

export function classifyCameraError(err: unknown): LiveCameraFailure {
  const name = (err as { name?: unknown } | null)?.name;
  return name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'failed';
}

export async function openRearCamera(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } },
  });
}

export function stopStream(stream: MediaStream | null): void {
  stream?.getTracks().forEach((track) => track.stop());
}

/** Grab the current video frame as a JPEG File, longest side <= 1600. */
export async function captureFrame(video: HTMLVideoElement): Promise<File> {
  const { width, height } = computeTargetSize(video.videoWidth, video.videoHeight, MAX_IMAGE_SIDE);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx === null) throw new Error('no-canvas');
  ctx.drawImage(video, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', LIVE_JPEG_QUALITY),
  );
  canvas.width = 0; // free canvas memory early
  canvas.height = 0;
  if (blob === null || blob.size === 0) throw new Error('no-blob');
  return new File([blob], 'camera.jpg', { type: 'image/jpeg' });
}
```

### `frontend/src/components/InAppCamera.tsx`
```tsx
/** T131: full-screen in-page camera. Eyes-closed usable: spoken on open, focus trapped to 2 big buttons. */
import { useEffect, useRef } from 'react';
import { AccessibleButton } from './AccessibleButton';
import { t } from '../i18n';
import {
  captureFrame, classifyCameraError, openRearCamera, stopStream, type LiveCameraFailure,
} from '../drivers/liveCamera';

export interface InAppCameraProps {
  onCapture: (file: File) => void;
  onCancel: () => void;
  onError: (why: LiveCameraFailure) => void;
  speak: (text: string) => void;
}

export function InAppCamera({ onCapture, onCancel, onError, speak }: InAppCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const takeRef = useRef<HTMLButtonElement>(null);
  const doneRef = useRef(false);

  const stop = (): void => {
    stopStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  useEffect(() => {
    let cancelled = false;
    takeRef.current?.focus();
    speak(t('camera.open'));
    openRearCamera().then(
      (stream) => {
        if (cancelled) { stopStream(stream); return; }
        streamRef.current = stream;
        const v = videoRef.current;
        if (v) { v.srcObject = stream; void v.play?.()?.catch?.(() => undefined); }
      },
      (err: unknown) => {
        if (cancelled) return;
        doneRef.current = true;
        onError(classifyCameraError(err));
      },
    );
    const onVis = (): void => {
      if (document.visibilityState === 'hidden' && !doneRef.current) {
        doneRef.current = true;
        stop();
        onCancel();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cancel = (): void => {
    if (doneRef.current) return;
    doneRef.current = true;
    stop();
    onCancel();
  };

  const take = async (): Promise<void> => {
    const v = videoRef.current;
    if (doneRef.current || !v || !streamRef.current || v.videoWidth === 0) {
      speak(t('camera.notReady'));
      return;
    }
    doneRef.current = true;
    try {
      const file = await captureFrame(v);
      stop();
      onCapture(file);
    } catch {
      stop();
      onError('failed');
    }
  };

  return (
    <div
      className="gt-camera"
      role="dialog"
      aria-modal="true"
      aria-label={t('camera.title')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') { e.preventDefault(); cancel(); }
        if (e.key === 'Tab') { // 2-button focus trap
          const take = takeRef.current;
          const btns = Array.from(e.currentTarget.querySelectorAll('button'));
          const first = btns[0], last = btns[btns.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); (first ?? take)?.focus(); }
        }
      }}
    >
      <video ref={videoRef} className="gt-camera__video" playsInline muted autoPlay aria-hidden="true" />
      <div className="gt-camera__controls">
        <AccessibleButton ref={takeRef} className="gt-capture__button gt-capture__button--primary gt-camera__take" onClick={() => void take()}>
          {t('camera.take')}
        </AccessibleButton>
        <AccessibleButton className="gt-capture__button gt-capture__button--secondary gt-camera__cancel" onClick={cancel}>
          {t('camera.cancel')}
        </AccessibleButton>
      </div>
    </div>
  );
}
```
(Check `AccessibleButton` forwards `ref` — Capture already passes `ref={takeButton}`, so it does.)

### `frontend/src/screens/Capture.tsx` edits
1. Imports:
```ts
import { InAppCamera } from '../components/InAppCamera';
import { isLiveCameraAvailable, type LiveCameraFailure } from '../drivers/liveCamera';
```
2. State/refs next to the others:
```ts
const [cameraOpen, setCameraOpen] = useState(false);
const useFileCameraRef = useRef(false); // after a getUserMedia failure, next Take photo uses the old input
```
3. **Refactor `handleFile`** — split into a thin event wrapper + `processFile(file, source)`. Move everything from `if (busy || busyRef.current)` to the end into `processFile` unchanged:
```ts
const handleFile = async (event: ChangeEvent<HTMLInputElement>, source: FileSource): Promise<void> => {
  void warmBackend();
  const input = event.target;
  const file = input.files?.[0];
  input.value = '';
  if (file === undefined) { setCaptureActive(false); handleCancel(); return; }
  await processFile(file, source);
};

const processFile = async (file: File, source: FileSource): Promise<void> => {
  if (busy || busyRef.current) { say(t('capture.busy')); return; }
  // ... existing body unchanged (signal, busyRef, setBusy, processImageFile, onScene, errors) ...
};
```
4. Take photo handler (replace `onClick={() => openPicker(photoInput)}` on the primary button with `onClick={openTakePhoto}`):
```ts
const openTakePhoto = (): void => {
  if (busy || busyRef.current) { say(t('capture.busy')); return; }
  if (!useFileCameraRef.current && isLiveCameraAvailable()) {
    void warmBackend();
    setCameraOpen(true);
    return;
  }
  openPicker(photoInput); // exactly today's behaviour
};

const closeCamera = (): void => {
  setCameraOpen(false);
  // focus back to Take photo after the overlay unmounts
  setTimeout(() => takeButton.current?.focus(), 0);
};

const handleLiveCapture = (file: File): void => {
  closeCamera();
  setCaptureActive(true);
  void processFile(file, 'camera');
};

const handleLiveCancel = (): void => {
  closeCamera();
  say(t('capture.cancelled'));
};

const handleLiveError = (why: LiveCameraFailure): void => {
  useFileCameraRef.current = true;
  closeCamera();
  say(t(why === 'denied' ? 'camera.denied' : 'camera.failed'));
};
```
Note: `processFile` already calls `setCaptureActive(false)` after `processImageFile` (existing line) — keep it.
5. Render, just before `<LabSettings`:
```tsx
{cameraOpen && (
  <InAppCamera onCapture={handleLiveCapture} onCancel={handleLiveCancel} onError={handleLiveError} speak={say} />
)}
```
Keep the hidden `photoInput` `<input capture="environment">` as-is (fallback + existing tests).

### i18n (`frontend/src/i18n/index.ts`) — add to all three tables (hi/gu machine-translated)
en:
```ts
'camera.title': 'Camera',
'camera.open': 'Camera open. Hold the phone above the diagram, then press Take picture at the bottom of the screen. Cancel is just above it.',
'camera.take': 'Take picture',
'camera.cancel': 'Cancel',
'camera.notReady': 'The camera is still starting. Try again in a moment.',
'camera.denied': 'Camera permission was blocked. Press Take photo again to use the phone camera app instead.',
'camera.failed': 'The camera could not start. Press Take photo again to use the phone camera app instead.',
```
hi:
```ts
'camera.title': 'कैमरा',
'camera.open': 'कैमरा खुला है। फ़ोन को चित्र के ऊपर रखें, फिर स्क्रीन के नीचे तस्वीर लें दबाएं। रद्द करें उसके ठीक ऊपर है।',
'camera.take': 'तस्वीर लें',
'camera.cancel': 'रद्द करें',
'camera.notReady': 'कैमरा अभी शुरू हो रहा है। थोड़ी देर में फिर कोशिश करें।',
'camera.denied': 'कैमरे की अनुमति रोकी गई। फ़ोन का कैमरा ऐप इस्तेमाल करने के लिए फोटो लें फिर से दबाएं।',
'camera.failed': 'कैमरा शुरू नहीं हो सका। फ़ोन का कैमरा ऐप इस्तेमाल करने के लिए फोटो लें फिर से दबाएं।',
```
gu:
```ts
'camera.title': 'કેમેરા',
'camera.open': 'કેમેરા ખુલ્લો છે. ફોનને આકૃતિની ઉપર રાખો, પછી સ્ક્રીનના નીચે તસવીર લો દબાવો. રદ કરો તેની બરાબર ઉપર છે.',
'camera.take': 'તસવીર લો',
'camera.cancel': 'રદ કરો',
'camera.notReady': 'કેમેરા હજી શરૂ થઈ રહ્યો છે. થોડી વારમાં ફરી પ્રયાસ કરો.',
'camera.denied': 'કેમેરાની પરવાનગી અવરોધિત છે. ફોનની કેમેરા એપ વાપરવા માટે ફરીથી ફોટો લો દબાવો.',
'camera.failed': 'કેમેરા શરૂ થઈ શક્યો નહીં. ફોનની કેમેરા એપ વાપરવા માટે ફરીથી ફોટો લો દબાવો.',
```
Use the exact existing hi/gu wording for "Take photo" (`capture.takePhoto` in each table) inside `camera.denied`/`camera.failed` — check and match it. If `tests/i18n.languages.test.ts` checks key parity or forbids English in hi/gu, all three tables must have every key.

### `frontend/src/vite-env.d.ts`
Add `readonly VITE_FEATURE_CAMERA?: string;` next to the other flags.

### CSS (append to `frontend/src/styles/global.css`)
```css
.gt-camera { position: fixed; inset: 0; z-index: 1000; background: #000; display: flex; flex-direction: column; }
.gt-camera__video { flex: 1; width: 100%; min-height: 0; object-fit: cover; }
.gt-camera__controls { display: flex; flex-direction: column-reverse; gap: 12px; padding: 16px 16px calc(16px + env(safe-area-inset-bottom)); }
.gt-camera__take, .gt-camera__cancel { min-height: 64px; min-width: 48px; width: 100%; }
```
(column-reverse puts Take picture at the bottom while it stays first in DOM/focus order — matches the spoken hint.)

### Tests — NEW `frontend/tests/inAppCamera.test.tsx` (jsdom, mocked getUserMedia)
Follow the render/act style of `tests/capture.cancel.test.tsx`. Cover:
1. `isLiveCameraAvailable()` false when `navigator.mediaDevices` undefined; true when mocked; false with `vi.stubEnv('VITE_FEATURE_CAMERA','0')` (then `vi.unstubAllEnvs()`).
2. `classifyCameraError({name:'NotAllowedError'})` → `'denied'`; `new Error()` → `'failed'`.
3. Render `<InAppCamera>` with `getUserMedia` resolving a fake stream `{ getTracks: () => [track] }` where `track.stop = vi.fn()`: speaks `t('camera.open')`; focus on Take picture; Escape → `onCancel` called and `track.stop` called.
4. Unmount → `track.stop` called. `visibilitychange` with `visibilityState` 'hidden' (`Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true})`) → stop + onCancel.
5. `getUserMedia` rejects `{name:'NotAllowedError'}` → `onError('denied')`.
6. Take picture: stub `videoWidth/videoHeight` (defineProperty 1920/1080), stub `HTMLCanvasElement.prototype.getContext` → `{ drawImage: vi.fn() }` and `toBlob` → `cb(new Blob(['x'],{type:'image/jpeg'}))` → `onCapture` gets a `File` with `type 'image/jpeg'`, and tracks stopped. Also assert canvas size 1600×900 (spy on drawImage args).
7. Capture screen: with mocked mediaDevices, clicking Take photo renders a `role=dialog` named `t('camera.title')`; without mediaDevices (default jsdom) clicking Take photo calls the hidden photo input's `click` (spy `HTMLInputElement.prototype.click`) — proves today's path is unchanged. After `onError`, a second Take photo tap uses the input.
Always restore `navigator.mediaDevices` (`Object.defineProperty(navigator,'mediaDevices',{value:undefined,configurable:true})`) in `afterEach`.

## What could break (checked)
- **Unit tests (jsdom):** jsdom has no `navigator.mediaDevices` → `isLiveCameraAvailable()` false → Take photo path identical. `capture.cancel.test.tsx` (refocus/cancel via input), `capture.lab.test.tsx`, `screens.render.test.ts` ('Take photo' text), `k7.perf.test.tsx` — unaffected: no new controls on Capture when the overlay is closed. Risk: a test that **counts buttons/dialogs** on Capture — overlay only renders after a tap, so none added.
- **i18n test:** missing a key in hi/gu, or English text left in hi/gu, will fail `tests/i18n.languages.test.ts` — add all 7 keys in all 3 tables.
- **e2e (Playwright Chromium):** no existing spec clicks "Take photo" (grep: only `Choose image` uses `filechooser`; `intro.spec.ts` asserts no file chooser opens on a sample tap; `explore.help-highlight.spec.ts:336` only checks visibility). So none should break. If any future/unseen spec clicks Take photo expecting a file chooser: in headless Chromium without camera permission `getUserMedia` rejects (NotAllowedError) → overlay closes, says denied, and the next tap opens the file input — such a spec would need a second tap. Mitigation if needed: run e2e with `VITE_FEATURE_CAMERA=0` (env flag, no test edits).
- **handleFile refactor:** must stay behaviour-identical for both inputs (`source` 'camera'/'file'). Do not move `void warmBackend()` or `input.value = ''`.
- **Back button:** not intercepted; App's T113 history unchanged. Pressing system Back with the overlay open leaves Capture as today; unmount stops tracks.

## DoD (agy)
1. `cd frontend && npx tsc -b --noEmit` (or `npx tsc --noEmit -p tsconfig.app.json`) — zero errors. **tsc only**; do not run the full suite. Optionally run only `npx vitest run tests/inAppCamera.test.tsx tests/i18n.languages.test.ts tests/capture.cancel.test.tsx` if time allows.
2. Write `docs/handoffs/T131-report.md`: files changed, tsc result, any deviation from this brief, anything unsure.
3. No commit, no push, no branch.

## Phone check (user)
Chrome on Android over HTTPS: Take photo → permission prompt → live rear camera, hears the hint → Take picture → "Reading your diagram" → Explore. Deny permission → hears "blocked…" → Take photo again opens the camera app as before. Lock screen while overlay open → camera light goes off.

## Runner note
Run only tsc. Deadline: be quick. The reviewer runs the full suite, build and Playwright.
