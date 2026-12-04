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
