// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { InAppCamera } from '../src/components/InAppCamera';
import { MemoryDiagramStore, type Drivers, type SpeechRateSetting } from '../src/drivers';
import { classifyCameraError, isLiveCameraAvailable } from '../src/drivers/liveCamera';
import { getLang, setLang, t, type Lang } from '../src/i18n';
import { Capture } from '../src/screens/Capture';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

let container: HTMLDivElement;
let testRoot: Root;

function createMockDrivers(): Drivers {
  return {
    haptics: { supported: true, lastResult: null, vibrate: vi.fn(), stop: vi.fn() },
    audio: {
      unlock: vi.fn(),
      setTone: vi.fn(),
      beep: vi.fn(),
      playEarcon: vi.fn(),
      state: 'locked',
    },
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

function mockMediaDevices(getUserMedia: ReturnType<typeof vi.fn>): void {
  Object.defineProperty(navigator, 'mediaDevices', {
    value: { getUserMedia },
    configurable: true,
  });
}

async function flushPromises(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe('InAppCamera (T131)', () => {
  let prevLang: Lang;

  beforeEach(() => {
    prevLang = getLang();
    setLang('en');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    testRoot = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      testRoot.unmount();
    });
    container.remove();
    setLang(prevLang);
    Object.defineProperty(navigator, 'mediaDevices', {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(document, 'visibilityState', {
      value: 'visible',
      configurable: true,
    });
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    globalThis.IS_REACT_ACT_ENVIRONMENT = undefined;
  });

  it('checks isLiveCameraAvailable across mediaDevices and VITE_FEATURE_CAMERA', () => {
    expect(isLiveCameraAvailable()).toBe(false);
    mockMediaDevices(vi.fn());
    expect(isLiveCameraAvailable()).toBe(true);
    vi.stubEnv('VITE_FEATURE_CAMERA', '0');
    expect(isLiveCameraAvailable()).toBe(false);
  });

  it('classifies camera errors as denied or failed', () => {
    expect(classifyCameraError({ name: 'NotAllowedError' })).toBe('denied');
    expect(classifyCameraError({ name: 'SecurityError' })).toBe('denied');
    expect(classifyCameraError(new Error('boom'))).toBe('failed');
  });

  it('speaks on open, focuses Take picture, and cancels with Escape while stopping tracks', async () => {
    const track = { stop: vi.fn() };
    const stream = { getTracks: () => [track] } as unknown as MediaStream;
    mockMediaDevices(vi.fn().mockResolvedValue(stream));

    const speak = vi.fn();
    const onCancel = vi.fn();
    const onCapture = vi.fn();
    const onError = vi.fn();

    act(() => {
      testRoot.render(
        createElement(InAppCamera, { onCapture, onCancel, onError, speak }),
      );
    });
    await flushPromises();

    expect(speak).toHaveBeenCalledWith(t('camera.open'));
    const takeBtn = container.querySelector('.gt-camera__take') as HTMLButtonElement | null;
    expect(takeBtn).not.toBeNull();
    expect(document.activeElement).toBe(takeBtn);

    const dialog = container.querySelector('[role="dialog"]') as HTMLElement | null;
    expect(dialog).not.toBeNull();

    act(() => {
      dialog!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(track.stop).toHaveBeenCalledTimes(1);
  });

  it('stops tracks on unmount and on visibilitychange hidden', async () => {
    const track1 = { stop: vi.fn() };
    const stream1 = { getTracks: () => [track1] } as unknown as MediaStream;
    mockMediaDevices(vi.fn().mockResolvedValue(stream1));

    const onCancel = vi.fn();
    act(() => {
      testRoot.render(
        createElement(InAppCamera, {
          onCapture: vi.fn(),
          onCancel,
          onError: vi.fn(),
          speak: vi.fn(),
        }),
      );
    });
    await flushPromises();

    act(() => {
      Object.defineProperty(document, 'visibilityState', {
        value: 'hidden',
        configurable: true,
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(track1.stop).toHaveBeenCalledTimes(1);

    const track2 = { stop: vi.fn() };
    const stream2 = { getTracks: () => [track2] } as unknown as MediaStream;
    mockMediaDevices(vi.fn().mockResolvedValue(stream2));

    // A fresh mount, so the camera is opened again (re-rendering the same element would not).
    act(() => {
      testRoot.unmount();
    });
    testRoot = createRoot(container);

    act(() => {
      testRoot.render(
        createElement(InAppCamera, {
          onCapture: vi.fn(),
          onCancel: vi.fn(),
          onError: vi.fn(),
          speak: vi.fn(),
        }),
      );
    });
    await flushPromises();

    act(() => {
      testRoot.unmount();
    });

    expect(track2.stop).toHaveBeenCalledTimes(1);
    testRoot = createRoot(container);
  });

  it('calls onError(denied) when getUserMedia rejects with NotAllowedError', async () => {
    mockMediaDevices(vi.fn().mockRejectedValue({ name: 'NotAllowedError' }));
    const onError = vi.fn();

    act(() => {
      testRoot.render(
        createElement(InAppCamera, {
          onCapture: vi.fn(),
          onCancel: vi.fn(),
          onError,
          speak: vi.fn(),
        }),
      );
    });
    await flushPromises();

    expect(onError).toHaveBeenCalledWith('denied');
  });

  it('captures a 1600x900 JPEG frame and stops tracks on Take picture', async () => {
    const track = { stop: vi.fn() };
    const stream = { getTracks: () => [track] } as unknown as MediaStream;
    mockMediaDevices(vi.fn().mockResolvedValue(stream));

    const drawImage = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage,
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb) => {
      cb(new Blob(['x'], { type: 'image/jpeg' }));
    });

    const onCapture = vi.fn();
    act(() => {
      testRoot.render(
        createElement(InAppCamera, {
          onCapture,
          onCancel: vi.fn(),
          onError: vi.fn(),
          speak: vi.fn(),
        }),
      );
    });
    await flushPromises();

    const video = container.querySelector('video') as HTMLVideoElement | null;
    expect(video).not.toBeNull();
    Object.defineProperty(video!, 'videoWidth', { value: 1920, configurable: true });
    Object.defineProperty(video!, 'videoHeight', { value: 1080, configurable: true });

    const takeBtn = container.querySelector('.gt-camera__take') as HTMLButtonElement | null;
    await act(async () => {
      takeBtn!.click();
      await Promise.resolve();
    });

    expect(drawImage).toHaveBeenCalledWith(video, 0, 0, 1600, 900);
    expect(onCapture).toHaveBeenCalledTimes(1);
    const file = onCapture.mock.calls[0]?.[0] as File;
    expect(file).toBeInstanceOf(File);
    expect(file.type).toBe('image/jpeg');
    expect(track.stop).toHaveBeenCalledTimes(1);
  });

  it('Capture opens dialog when mediaDevices exists, falls back to input when absent or after error', async () => {
    const drivers = createMockDrivers();
    const clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => undefined);

    // 1. Without mediaDevices (default jsdom), Take photo clicks hidden input
    act(() => {
      testRoot.render(
        createElement(Capture, {
          drivers,
          initialStatus: t('capture.prompt'),
          onScene: vi.fn(),
        }),
      );
    });

    const takePhotoBtn = container.querySelector('.gt-capture__button--primary') as HTMLButtonElement;
    act(() => {
      takePhotoBtn.click();
    });
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[role="dialog"]')).toBeNull();

    // 2. With mediaDevices, Take photo opens the camera dialog
    const getUserMedia = vi.fn().mockRejectedValue({ name: 'NotAllowedError' });
    mockMediaDevices(getUserMedia);

    act(() => {
      takePhotoBtn.click();
    });
    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.getAttribute('aria-label')).toBe(t('camera.title'));

    // 3. After getUserMedia fails, next Take photo tap uses the file input
    await flushPromises();
    expect(container.querySelector('[role="dialog"]')).toBeNull();

    act(() => {
      takePhotoBtn.click();
    });
    expect(clickSpy).toHaveBeenCalledTimes(2);
  });
});
