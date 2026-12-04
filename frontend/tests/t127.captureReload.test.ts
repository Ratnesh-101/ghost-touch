// @vitest-environment jsdom
import { act, createElement, type FC } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App, type AppProps } from '../src/App';
import {
  isCaptureActive,
  PENDING_MAX_AGE_MS,
  setCaptureActive,
  STORAGE_KEY_CAPTURE_PENDING,
  takeInterruptedCapture,
} from '../src/drivers/captureSession';
import {
  introPlayedThisLaunch,
  resetIntroSeen,
} from '../src/drivers/intro';
import { type UpdateWatcher } from '../src/drivers/swUpdate';
import { t } from '../src/i18n';

vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({
  default: 'mock-worker-url',
}));
vi.mock('pdfjs-dist/build/pdf.worker.min.mjs', () => ({
  default: 'mock-worker-url',
}));

class MockUtterance {
  text: string;
  lang = '';
  constructor(text: string) {
    this.text = text;
  }
}

describe('T127: Photo pick reload guard and recovery', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    setCaptureActive(false);
    resetIntroSeen();
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);
    vi.stubGlobal('speechSynthesis', {
      speak: vi.fn(),
      cancel: vi.fn(),
    });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async () => ({
        ok: true,
        status: 200,
        json: async () => ({ status: 'ok' }),
      })),
    );
  });

  afterEach(() => {
    setCaptureActive(false);
    resetIntroSeen();
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  describe('1. captureSession storage & active state', () => {
    it('marks and clears active state and pending storage key', () => {
      expect(isCaptureActive()).toBe(false);
      expect(localStorage.getItem(STORAGE_KEY_CAPTURE_PENDING)).toBeNull();

      setCaptureActive(true, 1000);
      expect(isCaptureActive()).toBe(true);
      expect(localStorage.getItem(STORAGE_KEY_CAPTURE_PENDING)).toBe('1000');

      setCaptureActive(false);
      expect(isCaptureActive()).toBe(false);
      expect(localStorage.getItem(STORAGE_KEY_CAPTURE_PENDING)).toBeNull();
    });

    it('takeInterruptedCapture returns true once for a recent mark and clears it', () => {
      const now = 1_700_000_000_000;
      localStorage.setItem(STORAGE_KEY_CAPTURE_PENDING, String(now - 5000));

      expect(takeInterruptedCapture(now)).toBe(true);
      expect(localStorage.getItem(STORAGE_KEY_CAPTURE_PENDING)).toBeNull();
      expect(takeInterruptedCapture(now)).toBe(false);
    });

    it('takeInterruptedCapture returns false for stale or invalid marks and clears them', () => {
      const now = 1_700_000_000_000;

      localStorage.setItem(STORAGE_KEY_CAPTURE_PENDING, String(now - PENDING_MAX_AGE_MS - 1));
      expect(takeInterruptedCapture(now)).toBe(false);
      expect(localStorage.getItem(STORAGE_KEY_CAPTURE_PENDING)).toBeNull();

      localStorage.setItem(STORAGE_KEY_CAPTURE_PENDING, 'not-a-timestamp');
      expect(takeInterruptedCapture(now)).toBe(false);
      expect(localStorage.getItem(STORAGE_KEY_CAPTURE_PENDING)).toBeNull();
    });
  });

  describe('2. App update reload waits for capture idle and visible page', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
      vi.useFakeTimers();
      container = document.createElement('div');
      document.body.appendChild(container);
      root = createRoot(container);
    });

    afterEach(() => {
      act(() => {
        root.unmount();
      });
      container.remove();
      vi.useRealTimers();
    });

    it('defers sw-update reload while capture is active, then reloads once idle', async () => {
      let updateCallback: (() => void) | null = null;
      const reloadMock = vi.fn();
      const fakeWatcher: UpdateWatcher = {
        onUpdate: (cb) => {
          updateCallback = cb;
          return () => {
            updateCallback = null;
          };
        },
        reloadOnce: reloadMock,
      };

      await act(async () => {
        root.render(createElement<AppProps>(App as FC<AppProps>, { watcher: fakeWatcher }));
      });

      const startButton = container.querySelector<HTMLButtonElement>('.gt-start-surface');
      expect(startButton).not.toBeNull();
      await act(async () => {
        startButton?.click();
      });
      expect(container.querySelector('.gt-capture')).not.toBeNull();

      setCaptureActive(true);
      expect(updateCallback).not.toBeNull();
      await act(async () => {
        updateCallback!();
      });

      await act(async () => {
        vi.advanceTimersByTime(10_000);
      });
      expect(reloadMock).not.toHaveBeenCalled();

      setCaptureActive(false);
      await act(async () => {
        vi.advanceTimersByTime(1_100);
      });
      expect(reloadMock).toHaveBeenCalledTimes(1);
      expect(reloadMock).toHaveBeenCalledWith('sw-update');
    });

    it('defers sw-update reload while document.visibilityState is hidden, then reloads once visible', async () => {
      let updateCallback: (() => void) | null = null;
      const reloadMock = vi.fn();
      const fakeWatcher: UpdateWatcher = {
        onUpdate: (cb) => {
          updateCallback = cb;
          return () => {
            updateCallback = null;
          };
        },
        reloadOnce: reloadMock,
      };

      let visState: DocumentVisibilityState = 'hidden';
      const origDescriptor = Object.getOwnPropertyDescriptor(document, 'visibilityState');
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => visState,
      });

      try {
        await act(async () => {
          root.render(createElement<AppProps>(App as FC<AppProps>, { watcher: fakeWatcher }));
        });

        const startButton = container.querySelector<HTMLButtonElement>('.gt-start-surface');
        expect(startButton).not.toBeNull();
        await act(async () => {
          startButton?.click();
        });
        expect(container.querySelector('.gt-capture')).not.toBeNull();

        expect(updateCallback).not.toBeNull();
        await act(async () => {
          updateCallback!();
        });

        await act(async () => {
          vi.advanceTimersByTime(10_000);
        });
        expect(reloadMock).not.toHaveBeenCalled();

        visState = 'visible';
        await act(async () => {
          vi.advanceTimersByTime(1_100);
        });
        expect(reloadMock).toHaveBeenCalledTimes(1);
        expect(reloadMock).toHaveBeenCalledWith('sw-update');
      } finally {
        if (origDescriptor) {
          Object.defineProperty(document, 'visibilityState', origDescriptor);
        } else {
          delete (document as { visibilityState?: DocumentVisibilityState }).visibilityState;
        }
      }
    });
  });

  describe('3. Recovery to Capture after an interrupted capture reload', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
      container = document.createElement('div');
      document.body.appendChild(container);
      root = createRoot(container);
    });

    afterEach(() => {
      act(() => {
        root.unmount();
      });
      container.remove();
    });

    it('lands on Capture with photoLost status, skips Start/intro, and clears storage key', async () => {
      localStorage.setItem(STORAGE_KEY_CAPTURE_PENDING, String(Date.now()));

      await act(async () => {
        root.render(createElement<AppProps>(App as FC<AppProps>));
      });

      expect(container.querySelector('.gt-capture')).not.toBeNull();
      expect(container.querySelector('.gt-start-surface')).toBeNull();
      const statusEl = container.querySelector('.gt-capture__status');
      expect(statusEl?.textContent).toBe(t('capture.photoLost'));
      expect(localStorage.getItem(STORAGE_KEY_CAPTURE_PENDING)).toBeNull();
      expect(introPlayedThisLaunch()).toBe(true);
    });
  });
});
