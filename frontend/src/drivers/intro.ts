/**
 * Storage driver for the Wake intro "seen" flag (Requirement 57.2).
 * Uses safeGet / safeSet / safeRemove so storage failures never crash the app.
 */
import { safeGet, safeRemove, safeSet } from './storage';

export const STORAGE_KEY_INTRO = 'gt_intro_seen';

export function hasSeenIntro(): boolean {
  return safeGet(STORAGE_KEY_INTRO) === 'true';
}

export function markIntroSeen(): void {
  safeSet(STORAGE_KEY_INTRO, 'true');
}

export function resetIntroSeen(): void {
  safeRemove(STORAGE_KEY_INTRO);
}
