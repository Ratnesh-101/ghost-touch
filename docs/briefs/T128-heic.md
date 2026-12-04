# T128 — Accept HEIC/HEIF photos (brief for Antigravity)

Apply AFTER T127. Describe-by-content: anchor on the code text quoted below, not line numbers. No commit, no push, no branch.

## Problem
Owner on Android picks a `.HEIC` photo and hears "That file type is not supported." Cause: `frontend/src/drivers/camera.ts` `validateImageFile` only lets through `ACCEPTED_IMAGE_TYPES = ['image/jpeg','image/png','image/webp']`, so it returns `'type'`. Even if it passed, Chrome cannot decode HEIC: `createImageBitmap` throws `InvalidStateError` (checked in Playwright Chromium), and so does `<img>`. The backend (`backend/app/image_utils.py` `sniff_image_format`) accepts only JPEG/PNG/WebP magic bytes. That is fine because the client always sends a re-encoded JPEG.

## Decision: (A) convert in the browser with a decoder that loads only when needed. The backend is not touched.
- **Why A:** the backend stays unchanged, so there is no Render rebuild and no new Python wheel. The magic-byte sniffing, the 12 MP cap, Raw Mode and its tests all stay as they are. Uploads stay at about 60–300 KB of 1600 px JPEG. JPEG/PNG/WebP/PDF users never download the decoder. If the decoder fails, the user hears the existing decode error and nothing else breaks.
- **Why not B (pillow-heif):** it needs a new native dependency plus Pillow on Render. `sniff_image_format`, `sniff_image_dimensions` and the 415/422 tests would all need changes, and so would the client (it would have to skip canvas decode for HEIC and upload the raw 2–10 MB file). The pillow-heif wheels also bundle libheif/libde265 (LGPL) and x265 (GPL), so B has the same licence question. It touches far more of the live app on deadline day.

## Dependency
`heic-to@1.6.7` (exact pin), **licence LGPL-3.0** (wraps libheif; every maintained browser HEIC decoder, `libheif-js` included, is LGPL. `heic2any` is MIT on paper but unmaintained since 2023 and bundles libheif anyway). The app is MIT. The LGPL code goes in its own lazy-loaded chunk that can be swapped out, which is the usual way to comply. **Owner approval needed** (CLAUDE.md §3.8 covers stack/dependency changes).
Import the **`heic-to/csp`** entry: the default entry uses `new Function` and the production CSP (`script-src 'self'`) blocks that. The CSP build ran under the exact production CSP without changes, so **`vercel.json` does not change**.
Size: chunk is 3.23 MB raw / 0.79 MB gzip (WASM is inlined). The main bundle grows by roughly 1 KB. The chunk is over the existing `maximumFileSizeToCacheInBytes: 3 MB`, so Workbox does **not** precache it. The PWA install size does not change. HEIC conversion needs a network connection, which is no loss because uploading the scene needs one anyway.
Memory: the decoder holds the full-resolution RGBA image (12 MP ≈ 48 MB, 50 MP ≈ 200 MB) before the canvas shrinks it. A low-RAM phone may fail on a 50 MP HEIC. That failure shows up as the existing CameraError message and nothing crashes.

**Reviewer runs (agy cannot):**
```
cd frontend && npm install --save-exact heic-to@1.6.7
```
This updates `frontend/package.json` and `frontend/package-lock.json`. Commit both.

## Files agy may edit
- `frontend/src/drivers/camera.ts` (diff below, apply exactly)
- `frontend/src/screens/Capture.tsx`: only the `accept` attribute of the "Choose image" `<input>` and its import line
- `frontend/tests/camera.test.ts`, `frontend/tests/flow.capture.test.ts` (add tests only, never edit or remove existing ones)
- `docs/handoffs/T128-report.md` (new)
Do not touch: backend/, vercel.json, vite.config.ts, i18n, package files (the reviewer does those).

## Exact diff: `frontend/src/drivers/camera.ts`
Verified in a scratch copy: Playwright Chromium, a real `sips`-made HEIC (512 px and 4000×3000) under the production CSP, `validateImageFile` → `prepareImage` → a `POST /api/v1/scene` with a JPEG body (1.1 s for 12 MP on desktop).
```diff
--- a/frontend/src/drivers/camera.ts
+++ b/frontend/src/drivers/camera.ts
@@ -10,6 +10,8 @@
  */
 
 export const ACCEPTED_IMAGE_TYPES: readonly string[] = ['image/jpeg', 'image/png', 'image/webp'];
+/** iPhone and some Android cameras save HEIC/HEIF; converted to JPEG in the browser (T128). */
+export const HEIC_IMAGE_TYPES: readonly string[] = ['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence'];
 /** Requirement 2.2: "Choose image" accepts files up to 10 MB. */
 export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
 /**
@@ -39,6 +41,15 @@
   return false;
 }
 
+/** HEIC/HEIF by MIME type, or by .heic/.heif name when the MIME is empty or generic. */
+export function isHeicFile(file: FileInfo): boolean {
+  const type = file.type.toLowerCase();
+  if (HEIC_IMAGE_TYPES.includes(type)) return true;
+  if (type !== '' && type !== 'application/octet-stream') return false;
+  const name = typeof file.name === 'string' ? file.name.toLowerCase() : '';
+  return name.endsWith('.heic') || name.endsWith('.heif');
+}
+
 /** Returns why the file cannot be used, or null when it is fine. */
 export function validateImageFile(
   file: FileInfo,
@@ -51,7 +62,7 @@
     if (!allowPdf) return 'pdf';
     return file.size > maxBytes ? 'size' : null;
   }
-  if (!ACCEPTED_IMAGE_TYPES.includes(type)) return 'type';
+  if (!ACCEPTED_IMAGE_TYPES.includes(type) && !isHeicFile(file)) return 'type';
   if (file.size > maxBytes) return 'size';
   return null;
 }
@@ -140,7 +151,32 @@
   });
 }
 
+/** Decode HEIC with a lazily loaded libheif build (separate chunk, loaded only for HEIC files). */
+async function decodeHeic(file: Blob): Promise<DecodedImage> {
+  let bitmap: ImageBitmap;
+  try {
+    const { heicTo } = await import('heic-to/csp');
+    bitmap = await heicTo({ blob: file, type: 'bitmap' });
+  } catch {
+    throw new CameraError();
+  }
+  return {
+    source: bitmap,
+    width: bitmap.width,
+    height: bitmap.height,
+    release: () => bitmap.close(),
+  };
+}
+
 export async function decode(file: Blob): Promise<DecodedImage> {
+  const name = (file as Blob & { name?: unknown }).name;
+  if (isHeicFile({ type: file.type, size: file.size, name: typeof name === 'string' ? name : undefined })) {
+    try {
+      return await decodeWithBitmap(file); // Safari and future Chrome decode HEIC natively.
+    } catch {
+      return decodeHeic(file);
+    }
+  }
   if (typeof createImageBitmap === 'function') {
     try {
       return await decodeWithBitmap(file);
```

## `frontend/src/screens/Capture.tsx`
- Import line: `import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_SIDE, prepareImage } from '../drivers/camera';` → add `HEIC_IMAGE_TYPES`.
- "Choose image" input: `accept={`${ACCEPTED_IMAGE_TYPES.join(',')},application/pdf,.pdf`}` →
  `accept={`${[...ACCEPTED_IMAGE_TYPES, ...HEIC_IMAGE_TYPES].join(',')},.heic,.heif,application/pdf,.pdf`}`
- "Take photo" input (`accept="image/*"`) stays as it is.
If T127 has restructured these inputs, change the same `accept` attribute wherever it now lives.

## Tests to write first (they must fail before the camera.ts change)
`tests/camera.test.ts`:
1. `validateImageFile({type:'image/heic',size:1000})` and `'image/heif'` → `null`.
2. `{type:'', name:'IMG_0001.HEIC', size:1000}` and `{type:'application/octet-stream', name:'a.heif', size:1000}` → `null`.
3. `{type:'image/heic', size: MAX_UPLOAD_BYTES+1}` → `'size'`; with `MAX_CAMERA_BYTES` → `null`.
4. `isHeicFile`: true for the cases above. False for `{type:'image/jpeg',name:'x.heic'}`, `{type:'',name:'x.txt'}` and `{type:''}`.
`tests/flow.capture.test.ts`:
5. `processImageFile(jpeg(1000,'image/heic'), deps)` with fake `prepare`/`request` → `{kind:'scene'}`, `prepare` called once, nothing rejected.
Existing tests that must keep passing unchanged: `image/gif`, `text/plain`, `''` (no name) and `diagram.txt` → `'type'`.

## Spec conflict (report, do not resolve)
`requirements.md` Req 2.2: "SHALL accept JPEG, PNG, WebP, or PDF". HEIC adds a format to that list. The spec should be amended (Kiro/owner) to "JPEG, PNG, WebP, HEIC/HEIF (converted to JPEG in the browser), or PDF". `capture.errorType` text (en/hi/gu) still lists only JPEG, PNG, WebP. That is still accurate for truly unsupported files, so it stays as it is.

## DoD
- `npm test` and `npx tsc -b` (or `npm run build`) pass. The new tests fail before the change and pass after.
- `npm run build`: dist contains a separate `heic-to`/`csp` chunk of about 3.2 MB. `dist/sw.js` does **not** list it. The entry chunk grows by at most 2 KB.
- Phone (owner): Choose image → the HEIC photo shows up in the picker (no longer greyed out) → "Reading your diagram" → Explore opens. A JPEG photo behaves as before. PDF still works.
- `docs/handoffs/T128-report.md`: files changed, test counts before/after, build chunk sizes, the sw.js check. No commit.

## Runner note
heic-to is already installed. Run only tsc. Another change (T127) already edited Capture.tsx: keep it. The reviewer runs the full suite, build and Playwright.
