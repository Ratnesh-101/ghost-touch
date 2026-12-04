# T128 Report — Accept HEIC/HEIF photos

## Files Changed
- `frontend/src/drivers/camera.ts`: Added `HEIC_IMAGE_TYPES`, `isHeicFile`, updated `validateImageFile` to accept HEIC/HEIF, added lazy `decodeHeic` (importing `heic-to/csp`), and updated `decode` to try native `decodeWithBitmap` first for HEIC/HEIF files and fall back to `decodeHeic`.
- `frontend/src/screens/Capture.tsx`: Imported `HEIC_IMAGE_TYPES` and updated the "Choose image" `<input>` `accept` attribute to include `HEIC_IMAGE_TYPES`, `.heic`, and `.heif` while preserving existing T127 edits.
- `frontend/tests/camera.test.ts`: Added unit tests for `validateImageFile` with HEIC/HEIF MIME types, `.heic`/`.heif` fallback filenames (empty and `application/octet-stream` MIME), size limits, and `isHeicFile`.
- `frontend/tests/flow.capture.test.ts`: Added test for `processImageFile` accepting `image/heic` and calling `prepare` once before uploading.
- `docs/handoffs/T128-report.md`: This report.

## Checks Run
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: passed (exit code 0, no output).
- Per runner instructions ("Run only tsc. The reviewer runs the full suite, build and Playwright."), `vitest`, `npm run build` (`dist` chunk sizes / `dist/sw.js` check), and Playwright were not run in this session.

## Spec Conflict (for Kiro / Owner)
- `requirements.md` Requirement 2.2 currently states: `"SHALL accept JPEG, PNG, WebP, or PDF"`. Supporting HEIC/HEIF adds a format (converted to JPEG in the browser via `heic-to/csp`), so Requirement 2.2 should be amended by Kiro/owner to include HEIC/HEIF.
- `heic-to@1.6.7` carries an LGPL-3.0 licence (loaded in a separate lazy chunk via `heic-to/csp`).
