import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  _resetNavigationState,
  createBrowserNavigation,
  leaveBuildEntry,
  leaveCaptureEntry,
  onCaptureBack,
  pushCaptureEntry,
  pushExploreEntry,
  replaceSavedEntryWithExplore,
} from '../src/drivers/navigation';

describe('T113: navigation driver — Capture system Back & stack fixes', () => {
  let listeners: Record<string, ((e?: unknown) => void)[]> = {};
  let pushStateMock = vi.fn();
  let replaceStateMock = vi.fn();
  let backMock = vi.fn();
  let currentState: Record<string, unknown> | null = null;
  let currentHash = '';

  beforeEach(() => {
    _resetNavigationState();
    listeners = {};
    currentState = null;
    currentHash = '';
    pushStateMock = vi.fn().mockImplementation((state: Record<string, unknown>) => {
      currentState = state;
    });
    replaceStateMock = vi.fn().mockImplementation((state: Record<string, unknown>) => {
      currentState = state;
    });
    backMock = vi.fn();

    (globalThis as unknown as Record<string, unknown>).window = {
      history: {
        get state() {
          return currentState;
        },
        pushState: pushStateMock,
        replaceState: replaceStateMock,
        back: backMock,
      },
      location: {
        href: 'http://localhost/',
        get hash() {
          return currentHash;
        },
        set hash(v: string) {
          currentHash = v;
        },
      },
      addEventListener: (event: string, cb: (e?: unknown) => void) => {
        listeners[event] = listeners[event] || [];
        listeners[event].push(cb);
      },
      removeEventListener: (event: string, cb: (e?: unknown) => void) => {
        if (listeners[event]) {
          listeners[event] = listeners[event].filter((fn) => fn !== cb);
        }
      },
      dispatchEvent: (e: { type: string; state?: unknown }) => {
        listeners[e.type]?.forEach((cb) => cb(e));
        return true;
      },
    };
  });

  afterEach(() => {
    _resetNavigationState();
    delete (globalThis as unknown as Record<string, unknown>).window;
  });

  it('pushCaptureEntry pushes { screen: "capture" } once and is StrictMode-safe', () => {
    pushCaptureEntry();
    expect(pushStateMock).toHaveBeenCalledTimes(1);
    expect(pushStateMock).toHaveBeenCalledWith(
      { screen: 'capture' },
      '',
      'http://localhost/',
    );

    // Second call is a no-op
    pushCaptureEntry();
    expect(pushStateMock).toHaveBeenCalledTimes(1);
  });

  it('pushCaptureEntry does not push when history.state.screen is already "capture"', () => {
    currentState = { screen: 'capture' };
    pushCaptureEntry();
    expect(pushStateMock).not.toHaveBeenCalled();
  });

  it('onCaptureBack calls handler on popstate with state: null and empty hash', () => {
    const handler = vi.fn();
    onCaptureBack(handler);

    const win = (globalThis as unknown as { window: { dispatchEvent: (e: { type: string; state?: unknown }) => boolean } }).window;
    win.dispatchEvent({ type: 'popstate', state: null });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('onCaptureBack calls handler on popstate with stale { screen: "capture" } state', () => {
    const handler = vi.fn();
    onCaptureBack(handler);

    const win = (globalThis as unknown as { window: { dispatchEvent: (e: { type: string; state?: unknown }) => boolean } }).window;
    win.dispatchEvent({ type: 'popstate', state: { screen: 'capture' } });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('onCaptureBack ignores popstate when location.hash is "#/teach" or state is another screen', () => {
    const handler = vi.fn();
    onCaptureBack(handler);
    const win = (globalThis as unknown as { window: { dispatchEvent: (e: { type: string; state?: unknown }) => boolean } }).window;

    currentHash = '#/teach';
    win.dispatchEvent({ type: 'popstate', state: null });
    expect(handler).not.toHaveBeenCalled();

    currentHash = '';
    win.dispatchEvent({ type: 'popstate', state: { screen: 'explore' } });
    expect(handler).not.toHaveBeenCalled();
  });

  it('leaveCaptureEntry calls history.back() once when on capture and swallows next popstate', () => {
    const handler = vi.fn();
    onCaptureBack(handler);

    pushCaptureEntry();
    leaveCaptureEntry();
    expect(backMock).toHaveBeenCalledTimes(1);

    // Second call is a no-op
    leaveCaptureEntry();
    expect(backMock).toHaveBeenCalledTimes(1);

    // Suppressed popstate does not trigger handler
    const win = (globalThis as unknown as { window: { dispatchEvent: (e: { type: string; state?: unknown }) => boolean } }).window;
    win.dispatchEvent({ type: 'popstate', state: null });
    expect(handler).not.toHaveBeenCalled();
  });

  it('replaceSavedEntryWithExplore replaces state with explore so pushExploreEntry does not push', () => {
    replaceSavedEntryWithExplore();
    expect(replaceStateMock).toHaveBeenCalledWith(
      { screen: 'explore' },
      '',
      'http://localhost/',
    );

    pushExploreEntry();
    expect(pushStateMock).not.toHaveBeenCalled();
  });

  it('leaveBuildEntry calls history.back() only when state.screen === "build"', () => {
    currentState = { screen: 'capture' };
    leaveBuildEntry();
    expect(backMock).not.toHaveBeenCalled();

    currentState = { screen: 'build' };
    leaveBuildEntry();
    expect(backMock).toHaveBeenCalledTimes(1);
  });

  it('_resetNavigationState clears the capture flag so pushCaptureEntry pushes again', () => {
    pushCaptureEntry();
    expect(pushStateMock).toHaveBeenCalledTimes(1);

    _resetNavigationState();
    currentState = null;
    pushCaptureEntry();
    expect(pushStateMock).toHaveBeenCalledTimes(2);
  });

  it('createBrowserNavigation exposes the five new functions', () => {
    const nav = createBrowserNavigation();
    expect(typeof nav.pushCaptureEntry).toBe('function');
    expect(typeof nav.leaveCaptureEntry).toBe('function');
    expect(typeof nav.onCaptureBack).toBe('function');
    expect(typeof nav.replaceSavedEntryWithExplore).toBe('function');
    expect(typeof nav.leaveBuildEntry).toBe('function');
  });
});
