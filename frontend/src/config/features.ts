/**
 * Build-time feature flags.
 * Guide, Spooky, and Intro are ON by default (off only when their env value is "0").
 * Share and Hunt are ON only when their env value is exactly "1"; unset means OFF.
 * Feature-gated toggles are active only when the env flag AND the user's settings toggle are both on.
 */
import { safeGet, safeRemove, safeSet } from '../drivers/storage';

export const STORAGE_KEY_GUIDE = 'gt_guide_enabled';

let inMemoryGuideSetting: boolean | null = null;

export function getStoredGuideSetting(): boolean {
  if (inMemoryGuideSetting !== null) {
    return inMemoryGuideSetting;
  }
  const stored = safeGet(STORAGE_KEY_GUIDE);
  if (stored === 'true') {
    return true;
  }
  if (stored === 'false') {
    return false;
  }
  return false;
}

export function setStoredGuideSetting(enabled: boolean): void {
  safeSet(STORAGE_KEY_GUIDE, enabled ? 'true' : 'false');
  inMemoryGuideSetting = enabled;
}

export function _resetGuideSettingForTesting(): void {
  inMemoryGuideSetting = null;
  safeRemove(STORAGE_KEY_GUIDE);
}

/** Guide my finger: ON by default, off only when VITE_FEATURE_GUIDE is exactly "0". */
export function isGuideEnvOn(): boolean {
  return import.meta.env.VITE_FEATURE_GUIDE !== '0';
}

/** Ghost Hunt on Walk (Requirement 55): env only, no Settings switch. ON only when exactly "1". */
export function isHuntEnvOn(): boolean {
  return import.meta.env.VITE_FEATURE_HUNT === '1';
}

export function isShareEnvOn(): boolean {
  return import.meta.env.VITE_FEATURE_SHARE === '1';
}

/** Active = env flag on AND the user's setting on. */
export function isGuideActive(settingOn: boolean = getStoredGuideSetting()): boolean {
  return isGuideEnvOn() && settingOn;
}

export function isShareActive(settingOn: boolean): boolean {
  return isShareEnvOn() && settingOn;
}

/**
 * Spooky lab (Requirement 56.3). ON by default. The build flag is off only when
 * VITE_FEATURE_SPOOKY is exactly "0"; the stored setting is off only when it is exactly "false".
 */
export const STORAGE_KEY_SPOOKY = 'gt_spooky_enabled';

export function isSpookyEnvOn(): boolean {
  return import.meta.env.VITE_FEATURE_SPOOKY !== '0';
}

/** Wake intro (Requirement 57): ON by default, off only when VITE_FEATURE_INTRO is exactly "0". */
export function isIntroEnvOn(): boolean {
  return import.meta.env.VITE_FEATURE_INTRO !== '0';
}

/** Active = build flag on AND the setting not switched off (`false` or "false"; anything else is on). */
export function isSpookyActive(settingValue: unknown = getStoredSpookySetting()): boolean {
  return isSpookyEnvOn() && settingValue !== false && settingValue !== 'false';
}

let inMemorySpookySetting: boolean | null = null;
const spookyListeners = new Set<() => void>();

export function getStoredSpookySetting(): boolean {
  if (inMemorySpookySetting !== null) {
    return inMemorySpookySetting;
  }
  return safeGet(STORAGE_KEY_SPOOKY) !== 'false';
}

export function setStoredSpookySetting(enabled: boolean): void {
  safeSet(STORAGE_KEY_SPOOKY, enabled ? 'true' : 'false');
  inMemorySpookySetting = enabled;
  spookyListeners.forEach((listener) => listener());
}

/** Lets the app react at once when the switch changes (56.3e). Returns an unsubscribe function. */
export function subscribeSpooky(listener: () => void): () => void {
  spookyListeners.add(listener);
  return () => {
    spookyListeners.delete(listener);
  };
}

export function _resetSpookySettingForTesting(): void {
  inMemorySpookySetting = null;
  safeRemove(STORAGE_KEY_SPOOKY);
  spookyListeners.forEach((listener) => listener());
}
