/**
 * Storage and per-launch driver for the Wake intro (Requirement 57.2, amended by T101).
 * Uses safeGet / safeSet / safeRemove so storage failures never crash the app.
 */
import { safeGet, safeRemove, safeSet } from './storage';

export const STORAGE_KEY_INTRO = 'gt_intro_seen';
export const STORAGE_KEY_INTRO_AUTOPLAY = 'gt_intro_autoplay';

let playedThisLaunch = false;

export function introPlayedThisLaunch(): boolean {
  return playedThisLaunch;
}

export function markIntroPlayedThisLaunch(): void {
  playedThisLaunch = true;
}

export function isIntroAutoplayOff(): boolean {
  return safeGet(STORAGE_KEY_INTRO_AUTOPLAY) === 'off';
}

export function hasSeenIntro(): boolean {
  return safeGet(STORAGE_KEY_INTRO) === 'true';
}

export function markIntroSeen(): void {
  safeSet(STORAGE_KEY_INTRO, 'true');
}

export function resetIntroSeen(): void {
  playedThisLaunch = false;
  safeRemove(STORAGE_KEY_INTRO);
}
