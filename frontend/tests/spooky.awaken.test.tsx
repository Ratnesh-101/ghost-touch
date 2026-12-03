// @vitest-environment jsdom
/**
 * S1: Capture plays 'awaken' earcon when spooky is active and 'success' when spooky is off.
 */
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { _resetSpookySettingForTesting, setStoredSpookySetting } from '../src/config/features';
import { MemoryDiagramStore, type Drivers, type SpeechRateSetting } from '../src/drivers';
import { Capture } from '../src/screens/Capture';
import { setLang } from '../src/i18n';

vi.mock('../src/api/scene', () => ({
  loadSample: vi.fn(async () => ({
    kind: 'geometry',
    title: 'Triangle',
    points: [],
    segments: [],
  })),
}));

vi.mock('../src/api/health', () => ({
  warmBackend: vi.fn(),
  warmBackendOncePerSession: vi.fn(),
}));

function makeDrivers() {
  const playEarcon = vi.fn();
  const drivers: Drivers = {
    haptics: { supported: true, lastResult: null, vibrate: vi.fn(() => true), stop: vi.fn() },
    audio: {
      unlock: vi.fn(),
      setTone: vi.fn(),
      beep: vi.fn(),
      playEarcon,
      state: 'running',
    },
    speech: {
      speak: vi.fn(),
      listen: vi.fn(),
      canSpeak: true,
      canListen: true,
      getRate: (): SpeechRateSetting => 'normal',
    },
    diagramStore: new MemoryDiagramStore(),
  };
  return { drivers, playEarcon };
}

describe('Capture awaken earcon (S1)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    setLang('en');
    _resetSpookySettingForTesting();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    _resetSpookySettingForTesting();
    globalThis.IS_REACT_ACT_ENVIRONMENT = undefined;
  });

  it('plays awaken when spooky is active and success when spooky is off', async () => {
    const { drivers, playEarcon } = makeDrivers();
    setStoredSpookySetting(true);

    await act(async () => {
      root.render(
        createElement(Capture, {
          drivers,
          initialStatus: 'Ready',
          onScene: vi.fn(),
        }),
      );
    });

    const sampleBtn = container.querySelector<HTMLButtonElement>('.gt-capture__sample-btn');
    expect(sampleBtn).not.toBeNull();

    await act(async () => {
      sampleBtn?.click();
    });
    expect(playEarcon).toHaveBeenLastCalledWith('awaken');

    playEarcon.mockClear();
    setStoredSpookySetting(false);

    await act(async () => {
      sampleBtn?.click();
    });
    expect(playEarcon).toHaveBeenLastCalledWith('success');
  });
});
