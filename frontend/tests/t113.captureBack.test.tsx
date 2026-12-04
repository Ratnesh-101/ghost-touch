// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DiagramScene } from '../src/core/scene';
import { MemoryDiagramStore, type Drivers, type SpeechDriver } from '../src/drivers';
import { _resetNavigationState } from '../src/drivers/navigation';
import { LANG_BCP47, setLang, t } from '../src/i18n';

const sampleScene: DiagramScene = {
  version: 1,
  kind: 'geometry',
  title: 'Right Triangle',
  points: [
    { id: 'A', x: 0.2, y: 0.8, label: 'A' },
    { id: 'B', x: 0.8, y: 0.8, label: 'B' },
    { id: 'C', x: 0.2, y: 0.2, label: 'C' },
  ],
  segments: [
    { id: 's_ab', a: 'A', b: 'B', label: 'AB' },
    { id: 's_bc', a: 'B', b: 'C', label: 'BC' },
    { id: 's_ca', a: 'C', b: 'A', label: 'CA' },
  ],
  polylines: [],
  bars: [],
};

vi.mock('../src/screens/Capture', () => ({
  Capture: ({
    onSavedDiagrams,
    onBuild,
    onReplayIntro,
  }: {
    onSavedDiagrams?: () => void;
    onBuild?: () => void;
    onReplayIntro?: () => void;
  }) => (
    <div className="gt-capture">
      <button type="button" className="mock-saved-btn" onClick={() => onSavedDiagrams?.()}>
        Saved
      </button>
      <button type="button" className="mock-build-btn" onClick={() => onBuild?.()}>
        Build
      </button>
      <button type="button" className="mock-replay-btn" onClick={() => onReplayIntro?.()}>
        Replay
      </button>
    </div>
  ),
}));

vi.mock('../src/drivers/pdf', () => ({
  PdfError: class PdfError extends Error {
    readonly reason: string;
    constructor(reason: string, message?: string) {
      super(message ?? `PDF error: ${reason}`);
      this.name = 'PdfError';
      this.reason = reason;
    }
  },
  defaultPdfLoader: vi.fn(async () => ({})),
  renderFirstPage: vi.fn(async () => new Blob()),
}));

vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({
  default: '',
}));

let App!: typeof import('../src/App').App;
let appModulePromise: Promise<typeof import('../src/App')> | null = null;
function getAppModule(): Promise<typeof import('../src/App')> {
  if (!appModulePromise) {
    appModulePromise = import('../src/App');
  }
  return appModulePromise;
}

describe('T113: Capture system Back & history stack in App', () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;
  let testDrivers: Drivers;
  let speakMock: ReturnType<typeof vi.fn<SpeechDriver['speak']>>;
  let restoreRect: () => void;
  let restoreContext: () => void;

  beforeEach(() => {
    _resetNavigationState();
    window.history.replaceState(null, '', '/');
    setLang('en');
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    const proto = HTMLCanvasElement.prototype;
    const originalRect = proto.getBoundingClientRect;
    proto.getBoundingClientRect = function rect(): DOMRect {
      return {
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        right: 400,
        bottom: 400,
        width: 400,
        height: 400,
        toJSON: () => ({}),
      } as DOMRect;
    };
    restoreRect = () => {
      proto.getBoundingClientRect = originalRect;
    };

    const originalContext = proto.getContext;
    proto.getContext = (() => null) as typeof proto.getContext;
    restoreContext = () => {
      proto.getContext = originalContext;
    };

    speakMock = vi.fn<SpeechDriver['speak']>();
    testDrivers = {
      haptics: { supported: true, lastResult: null, vibrate: vi.fn(), stop: vi.fn() },
      audio: {
        unlock: vi.fn(),
        setTone: vi.fn(),
        setGuideTone: vi.fn(),
        beep: vi.fn(),
        playEarcon: vi.fn(),
        playClick: vi.fn(),
        state: 'locked',
      },
      speech: { speak: speakMock, listen: vi.fn(), canSpeak: true, canListen: true },
      diagramStore: new MemoryDiagramStore(),
    };
  });

  afterEach(async () => {
    restoreRect();
    restoreContext();
    if (root && container) {
      await act(async () => {
        root?.unmount();
      });
      container.remove();
    }
    container = null;
    root = null;
    window.history.replaceState(null, '', '/');
    _resetNavigationState();
    vi.restoreAllMocks();
  });

  async function renderAppAndGoToCapture(): Promise<void> {
    if (!App) {
      App = (await getAppModule()).App;
    }
    await act(async () => {
      root!.render(<App drivers={testDrivers} />);
    });
    const startBtn = container!.querySelector<HTMLElement>('.gt-start-surface');
    expect(startBtn).not.toBeNull();
    await act(async () => {
      startBtn!.click();
    });
  }

  it('Start -> Capture pushes { screen: "capture" }', async () => {
    await renderAppAndGoToCapture();
    expect(container!.querySelector('.gt-capture')).not.toBeNull();
    expect(window.history.state).toEqual({ screen: 'capture' });
  });

  it('System Back on Capture returns to Start and speaks host.start.next', async () => {
    await renderAppAndGoToCapture();
    speakMock.mockClear();

    await act(async () => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
    });

    expect(container!.querySelector('.gt-start-surface')).not.toBeNull();
    expect(container!.querySelector('.gt-capture')).toBeNull();
    expect(speakMock).toHaveBeenCalledWith(t('host.start.next'), LANG_BCP47.en);
  });

  it('System Back on Capture ignores popstate when hash is #/teach', async () => {
    await renderAppAndGoToCapture();
    window.history.replaceState(null, '', '/#/teach');

    await act(async () => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
    });

    expect(container!.querySelector('.gt-capture')).not.toBeNull();
    window.history.replaceState(null, '', '/');
  });

  it('Capture -> Saved -> on-screen Back stays on Capture after async pop', async () => {
    await renderAppAndGoToCapture();

    const savedBtn = container!.querySelector<HTMLButtonElement>('.mock-saved-btn');
    await act(async () => {
      savedBtn!.click();
    });
    expect(container!.querySelector('.gt-saved')).not.toBeNull();

    const backBtn = container!.querySelector<HTMLButtonElement>('.gt-saved__back');
    await act(async () => {
      backBtn!.click();
    });

    await act(() => new Promise<void>((r) => setTimeout(r, 30)));

    expect(container!.querySelector('.gt-capture')).not.toBeNull();
    expect(container!.querySelector('.gt-start-surface')).toBeNull();
  });

  it('Capture -> Saved -> Open sets history.state to { screen: "explore" }', async () => {
    await testDrivers.diagramStore.put({
      id: 'diag-1',
      createdAt: Date.now(),
      title: 'Right Triangle',
      thumbnailDataUrl: '',
      scene: sampleScene,
      pinned: false,
    });

    await renderAppAndGoToCapture();

    const savedBtn = container!.querySelector<HTMLButtonElement>('.mock-saved-btn');
    await act(async () => {
      savedBtn!.click();
    });
    // Wait for async diagramStore.list()
    await act(() => new Promise<void>((r) => setTimeout(r, 20)));

    const openBtn = container!.querySelector<HTMLButtonElement>('.gt-saved__btn--open');
    expect(openBtn).not.toBeNull();
    await act(async () => {
      openBtn!.click();
    });

    expect(window.history.state).toEqual({ screen: 'explore' });
  });

  it('Capture -> Build -> on-screen Back returns to Capture with state { screen: "capture" }', async () => {
    await renderAppAndGoToCapture();

    const buildBtn = container!.querySelector<HTMLButtonElement>('.mock-build-btn');
    await act(async () => {
      buildBtn!.click();
    });
    expect(container!.querySelector('[data-testid="build-root"]')).not.toBeNull();
    expect(window.history.state).toEqual({ screen: 'build' });

    const backBtn = container!.querySelector<HTMLButtonElement>('.gt-build__header .gt-build__button');
    await act(async () => {
      backBtn!.click();
    });

    await act(() => new Promise<void>((r) => setTimeout(r, 30)));

    expect(container!.querySelector('.gt-capture')).not.toBeNull();
    expect(window.history.state).toEqual({ screen: 'capture' });
  });
});
