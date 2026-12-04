import { afterEach, describe, expect, it, vi } from 'vitest';
import { isGuideActive, isGuideEnvOn, isShareActive, isShareEnvOn } from '../src/config/features';

describe('feature flags', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('defaults Guide to ON when unset and Share to OFF when unset', () => {
    vi.stubEnv('VITE_FEATURE_GUIDE', '');
    vi.stubEnv('VITE_FEATURE_SHARE', '');
    expect(isGuideEnvOn()).toBe(true);
    expect(isShareEnvOn()).toBe(false);
  });

  it('disables Guide only for "0" and enables Share only for "1"', () => {
    vi.stubEnv('VITE_FEATURE_GUIDE', '0');
    expect(isGuideEnvOn()).toBe(false);
    vi.stubEnv('VITE_FEATURE_GUIDE', '1');
    expect(isGuideEnvOn()).toBe(true);
    vi.stubEnv('VITE_FEATURE_SHARE', 'true');
    expect(isShareEnvOn()).toBe(false);
    vi.stubEnv('VITE_FEATURE_SHARE', '1');
    expect(isShareEnvOn()).toBe(true);
  });

  it('need the env flag AND the setting', () => {
    vi.stubEnv('VITE_FEATURE_SHARE', '1');
    expect(isShareActive(true)).toBe(true);
    expect(isShareActive(false)).toBe(false);
    vi.stubEnv('VITE_FEATURE_GUIDE', '');
    expect(isGuideActive(true)).toBe(true);
    expect(isGuideActive(false)).toBe(false);
    vi.stubEnv('VITE_FEATURE_GUIDE', '0');
    expect(isGuideActive(true)).toBe(false);
  });
});
