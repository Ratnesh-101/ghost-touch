// @vitest-environment jsdom
/**
 * Spooky lab, lane S1 (Requirement 56.3, task 97): the flag, the Settings switch and the html class.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { LabSettings } from '../src/components/LabSettings';
import {
  _resetSpookySettingForTesting,
  getStoredSpookySetting,
  isSpookyActive,
  isSpookyEnvOn,
  setStoredSpookySetting,
  STORAGE_KEY_SPOOKY,
  subscribeSpooky,
} from '../src/config/features';
import { MemoryDiagramStore, type Drivers, type SpeechRateSetting } from '../src/drivers';
import { safeGet, safeSet } from '../src/drivers/storage';
import { getLang, setLang, t, type Lang } from '../src/i18n';

const KEYS = ['settings.spooky', 'settings.spooky.hint', 'settings.spooky.on', 'settings.spooky.off'] as const;

function createMockDrivers(): Drivers {
  return {
    haptics: { supported: true, lastResult: null, vibrate: vi.fn(), stop: vi.fn() },
    audio: { unlock: vi.fn(), setTone: vi.fn(), beep: vi.fn(), playEarcon: vi.fn(), state: 'locked' },
    speech: {
      speak: vi.fn(),
      listen: vi.fn(),
      canSpeak: true,
      canListen: true,
      getRate: vi.fn((): SpeechRateSetting => 'normal'),
      setRate: vi.fn(),
    },
    diagramStore: new MemoryDiagramStore(),
  };
}

describe('spooky flag truth table (56.3)', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    _resetSpookySettingForTesting();
  });

  it('the build flag is off only for the exact string "0"', () => {
    for (const value of ['', '1', 'false', 'true', ' 0', '0 ', '00', 'off']) {
      vi.stubEnv('VITE_FEATURE_SPOOKY', value);
      expect(isSpookyEnvOn(), `env ${JSON.stringify(value)}`).toBe(true);
    }
    vi.stubEnv('VITE_FEATURE_SPOOKY', '0');
    expect(isSpookyEnvOn()).toBe(false);
  });

  it('is on by default when the env is unset', () => {
    vi.stubEnv('VITE_FEATURE_SPOOKY', undefined as unknown as string);
    expect(isSpookyEnvOn()).toBe(true);
    expect(isSpookyActive(undefined)).toBe(true);
    expect(isSpookyActive(true)).toBe(true);
  });

  it('the setting is off only for false or "false"; anything else is on', () => {
    expect(isSpookyActive(false)).toBe(false);
    expect(isSpookyActive('false')).toBe(false);
    for (const value of [true, 'true', null, undefined, '', 0, 1, 'FALSE', {}, []]) {
      expect(isSpookyActive(value), `setting ${JSON.stringify(value)}`).toBe(true);
    }
  });

  it('env "0" wins over every setting', () => {
    vi.stubEnv('VITE_FEATURE_SPOOKY', '0');
    expect(isSpookyActive(true)).toBe(false);
    expect(isSpookyActive('true')).toBe(false);
    expect(isSpookyActive(undefined)).toBe(false);
  });

  it('storage: unset means on, only the exact string "false" means off, and a change is announced to subscribers', () => {
    _resetSpookySettingForTesting();
    expect(getStoredSpookySetting()).toBe(true);
    const listener = vi.fn();
    const unsubscribe = subscribeSpooky(listener);
    setStoredSpookySetting(false);
    expect(safeGet(STORAGE_KEY_SPOOKY)).toBe('false');
    expect(getStoredSpookySetting()).toBe(false);
    expect(isSpookyActive()).toBe(false);
    setStoredSpookySetting(true);
    expect(safeGet(STORAGE_KEY_SPOOKY)).toBe('true');
    expect(isSpookyActive()).toBe(true);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    setStoredSpookySetting(false);
    expect(listener).toHaveBeenCalledTimes(2);

    _resetSpookySettingForTesting();
    safeSet(STORAGE_KEY_SPOOKY, 'banana');
    expect(getStoredSpookySetting()).toBe(true);
    _resetSpookySettingForTesting();
  });
});

describe('spooky strings (56.3, 56.10)', () => {
  let prevLang: Lang;
  beforeEach(() => {
    prevLang = getLang();
  });
  afterEach(() => setLang(prevLang));

  it('English text is as specified', () => {
    setLang('en');
    expect(t('settings.spooky')).toBe('Spooky effects');
    expect(t('settings.spooky.hint')).toBe('Fog, glowing eyes and creature jokes.');
    expect(t('settings.spooky.on')).toBe('Spooky effects on.');
    expect(t('settings.spooky.off')).toBe('Spooky effects off.');
  });

  it('hi and gu have every key, differ from English and never fall back to the raw key', () => {
    setLang('en');
    const en = KEYS.map((k) => t(k));
    for (const lang of ['hi', 'gu'] as const) {
      setLang(lang);
      KEYS.forEach((k, i) => {
        const value = t(k);
        expect(value).not.toBe(k);
        expect(value).not.toBe(en[i]);
        expect(value.trim().length).toBeGreaterThan(0);
      });
    }
  });
});

describe('Settings switch and Simple preset (56.3b, 56.3c)', () => {
  let container: HTMLDivElement;
  let root: Root;
  let prevLang: Lang;
  const speak = vi.fn();

  const renderSettings = async (): Promise<void> => {
    await act(async () => {
      root.render(<LabSettings open={true} onClose={vi.fn()} speak={speak} drivers={createMockDrivers()} />);
    });
    speak.mockClear(); // drop the dialog's own opening announcement
  };
  const spookySwitch = (): HTMLInputElement | null =>
    container.querySelector<HTMLInputElement>('input[type="checkbox"][role="switch"]#lab-settings-spooky-switch');
  const preset = (name: string): HTMLButtonElement | null =>
    container.querySelector<HTMLButtonElement>(`button[role="radio"][aria-label="${name}"]`);

  beforeEach(() => {
    prevLang = getLang();
    setLang('en');
    _resetSpookySettingForTesting();
    speak.mockClear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    setLang(prevLang);
    vi.unstubAllEnvs();
    _resetSpookySettingForTesting();
  });

  it('shows a named, 48 px, checked-by-default switch with its hint', async () => {
    await renderSettings();
    const sw = spookySwitch();
    expect(sw).not.toBeNull();
    expect(sw?.checked).toBe(true);
    expect(sw?.style.width).toBe('48px');
    expect(sw?.style.height).toBe('48px');
    const label = container.querySelector('label[for="lab-settings-spooky-switch"]');
    expect(label?.textContent).toContain('Spooky effects');
    const hintId = sw?.getAttribute('aria-describedby') ?? '';
    expect(container.querySelector(`#${hintId}`)?.textContent).toBe('Fog, glowing eyes and creature jokes.');
  });

  it('announces on and off as one utterance each and stores the value', async () => {
    await renderSettings();
    await act(async () => {
      spookySwitch()?.click();
    });
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0]?.[0]).toBe('Spooky effects off.');
    expect(safeGet(STORAGE_KEY_SPOOKY)).toBe('false');
    expect(spookySwitch()?.checked).toBe(false);
    await act(async () => {
      spookySwitch()?.click();
    });
    expect(speak).toHaveBeenCalledTimes(2);
    expect(speak.mock.calls[1]?.[0]).toBe('Spooky effects on.');
    expect(safeGet(STORAGE_KEY_SPOOKY)).toBe('true');
  });

  it('is not rendered when VITE_FEATURE_SPOOKY is exactly "0"', async () => {
    vi.stubEnv('VITE_FEATURE_SPOOKY', '0');
    await renderSettings();
    expect(spookySwitch()).toBeNull();
    expect(container.textContent).not.toContain('Spooky effects');
  });

  it('Simple turns it off with only the existing preset line; Standard and Explorer do not turn it back on', async () => {
    await renderSettings();
    await act(async () => {
      preset('Simple')?.click();
    });
    expect(safeGet(STORAGE_KEY_SPOOKY)).toBe('false');
    expect(spookySwitch()?.checked).toBe(false);
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0]?.[0]).toBe(t('lab.settings.presetAppliedSimple'));

    await act(async () => {
      preset('Standard')?.click();
    });
    expect(safeGet(STORAGE_KEY_SPOOKY)).toBe('false');
    await act(async () => {
      preset('Explorer')?.click();
    });
    expect(safeGet(STORAGE_KEY_SPOOKY)).toBe('false');
    expect(spookySwitch()?.checked).toBe(false);
  });

  it('Standard and Explorer leave an on switch on', async () => {
    await renderSettings();
    await act(async () => {
      preset('Explorer')?.click();
    });
    expect(getStoredSpookySetting()).toBe(true);
    await act(async () => {
      preset('Standard')?.click();
    });
    expect(getStoredSpookySetting()).toBe(true);
  });
});

describe('html class gt-spooky (56.3d, 56.3e)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    window.location.hash = '';
    _resetSpookySettingForTesting();
    document.documentElement.classList.remove('gt-spooky');
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllEnvs();
    _resetSpookySettingForTesting();
  });

  const mount = async (): Promise<void> => {
    await act(async () => {
      root.render(<App drivers={createMockDrivers()} />);
    });
  };
  const has = (): boolean => document.documentElement.classList.contains('gt-spooky');

  it('is added at start by default and follows the switch at once, without a reload', async () => {
    await mount();
    expect(has()).toBe(true);
    await act(async () => {
      setStoredSpookySetting(false);
    });
    expect(has()).toBe(false);
    await act(async () => {
      setStoredSpookySetting(true);
    });
    expect(has()).toBe(true);
  });

  it('is never added when the stored setting is "false"', async () => {
    safeSet(STORAGE_KEY_SPOOKY, 'false');
    await mount();
    expect(has()).toBe(false);
  });

  it('is never added when the build flag is "0", even with the setting on', async () => {
    vi.stubEnv('VITE_FEATURE_SPOOKY', '0');
    await mount();
    expect(has()).toBe(false);
    await act(async () => {
      setStoredSpookySetting(true);
    });
    expect(has()).toBe(false);
  });

  it('is removed when the app unmounts', async () => {
    await mount();
    expect(has()).toBe(true);
    act(() => root.unmount());
    expect(has()).toBe(false);
    root = createRoot(container);
  });
});
