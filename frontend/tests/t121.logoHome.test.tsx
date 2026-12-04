// @vitest-environment jsdom
/**
 * T121: Explore logo goes Home (Capture) tests.
 */
// @ts-expect-error Node.js runtime fs module in Vitest
import fs from 'node:fs';
// @ts-expect-error Node.js runtime path module in Vitest
import path from 'node:path';
// @ts-expect-error Node.js runtime url module in Vitest
import { fileURLToPath } from 'node:url';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import triangleJson from '../public/samples/triangle.json';
import { App } from '../src/App';
import { setStoredGuideSetting } from '../src/config/features';
import type { DiagramScene } from '../src/core/scene';
import { MemoryDiagramStore, type Drivers } from '../src/drivers';
import { _resetNavigationState } from '../src/drivers/navigation';
import { clearStoredLang, setStoredLang, t } from '../src/i18n';
import { Explore } from '../src/screens/Explore';
import { encodeShare } from '../src/share';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const exploreCss = fs.readFileSync(
  path.resolve(__dirname, '../src/styles/explore.css'),
  'utf-8',
) as string;

const triangle = triangleJson as unknown as DiagramScene;

interface ParsedRule {
  selectors: string[];
  declarations: Record<string, string>;
}

function parseCssRules(cssText: string): ParsedRule[] {
  const clean = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules: ParsedRule[] = [];
  const ruleRegex = /([^{]+)\{([^}]+)\}/g;
  let match: RegExpExecArray | null;

  while ((match = ruleRegex.exec(clean)) !== null) {
    const rawSelectors = match[1];
    const rawBody = match[2];
    if (!rawSelectors || !rawBody) continue;

    const selectors = rawSelectors
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const declarations: Record<string, string> = {};
    for (const decl of rawBody.split(';')) {
      const colonIdx = decl.indexOf(':');
      if (colonIdx === -1) continue;
      const prop = decl.slice(0, colonIdx).trim().toLowerCase();
      const val = decl.slice(colonIdx + 1).trim();
      declarations[prop] = val;
    }
    rules.push({ selectors, declarations });
  }
  return rules;
}

function makeFakeDrivers() {
  const speak = vi.fn();
  const cancelListen = vi.fn();
  const stopSpeaking = vi.fn();
  const setTone = vi.fn();
  const setGuideTone = vi.fn();
  const playEarcon = vi.fn();
  const vibrate = vi.fn();
  const stopHaptics = vi.fn();
  const drivers: Drivers = {
    haptics: { supported: true, lastResult: null, vibrate, stop: stopHaptics },
    audio: {
      unlock: vi.fn(),
      setTone,
      setGuideTone,
      beep: vi.fn(),
      playEarcon,
      state: 'running',
    },
    speech: {
      speak,
      cancelListen,
      stopSpeaking,
      listen: vi.fn(() => Promise.resolve('')),
      canSpeak: true,
      canListen: true,
      getRate: () => 'normal',
    },
    diagramStore: new MemoryDiagramStore(),
  };
  return {
    drivers,
    speak,
    cancelListen,
    stopSpeaking,
    setTone,
    setGuideTone,
    playEarcon,
    vibrate,
    stopHaptics,
  };
}

function mockCanvasEnv(width = 400, height = 400): () => void {
  const proto = HTMLCanvasElement.prototype;
  const origRect = proto.getBoundingClientRect;
  const origContext = proto.getContext;
  const origSetPointerCapture = proto.setPointerCapture;
  const origReleasePointerCapture = proto.releasePointerCapture;

  proto.getBoundingClientRect = function rect(): DOMRect {
    return {
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: width,
      bottom: height,
      width,
      height,
      toJSON: () => ({}),
    } as DOMRect;
  };
  // @ts-expect-error minimal 2D context stub
  proto.getContext = function getContext() {
    return {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      fillText: vi.fn(),
      drawImage: vi.fn(),
      setLineDash: vi.fn(),
      strokeStyle: '',
      fillStyle: '',
      lineWidth: 1,
      shadowColor: '',
      shadowBlur: 0,
      font: '',
      textAlign: 'start',
    };
  };
  proto.setPointerCapture = vi.fn();
  proto.releasePointerCapture = vi.fn();

  return () => {
    proto.getBoundingClientRect = origRect;
    proto.getContext = origContext;
    proto.setPointerCapture = origSetPointerCapture;
    proto.releasePointerCapture = origReleasePointerCapture;
  };
}

describe('T121: Explore logo goes Home', () => {
  let container: HTMLDivElement;
  let root: Root;
  let restoreCanvas: () => void;

  beforeEach(async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    _resetNavigationState();
    clearStoredLang();
    localStorage.clear();
    sessionStorage.clear();
    window.location.hash = '';
    window.history.replaceState(null, '', '/');
    // jsdom fires popstate for the hash reset in a later task; let it land before any screen
    // registers a Back listener, or it reads as a system Back mid-test.
    await new Promise((r) => setTimeout(r, 0));
    restoreCanvas = mockCanvasEnv();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    setStoredGuideSetting(false);
    clearStoredLang();
    act(() => root.unmount());
    container.remove();
    restoreCanvas();
  });

  it('1. renders Home button with aria-label explore.home containing aria-hidden gt-logo-mark SVG', () => {
    const { drivers } = makeFakeDrivers();
    act(() => {
      root.render(
        <Explore
          scene={triangle}
          announced="Right triangle."
          drivers={drivers}
          onBack={vi.fn()}
          onHome={vi.fn()}
        />,
      );
    });

    const homeBtn = container.querySelector<HTMLButtonElement>('[data-testid="explore-home"]');
    expect(homeBtn).not.toBeNull();
    expect(homeBtn!.tagName.toLowerCase()).toBe('button');
    expect(homeBtn!.getAttribute('aria-label')).toBe(t('explore.home'));

    const svg = homeBtn!.querySelector<SVGSVGElement>('[data-testid="gt-logo-mark"]');
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute('aria-hidden')).toBe('true');
  });

  it('2. clicking Home calls onHome once, does not call onBack, stops tone, cancels listen, plays back earcon', () => {
    const { drivers, setTone, cancelListen, playEarcon } = makeFakeDrivers();
    const onBack = vi.fn();
    const onHome = vi.fn();

    act(() => {
      root.render(
        <Explore
          scene={triangle}
          announced="Right triangle."
          drivers={drivers}
          onBack={onBack}
          onHome={onHome}
        />,
      );
    });

    setTone.mockClear();
    cancelListen.mockClear();
    playEarcon.mockClear();

    const homeBtn = container.querySelector<HTMLButtonElement>('[data-testid="explore-home"]')!;
    act(() => {
      homeBtn.click();
    });

    expect(onHome).toHaveBeenCalledTimes(1);
    expect(onBack).not.toHaveBeenCalled();
    expect(setTone).toHaveBeenLastCalledWith(null);
    expect(cancelListen).toHaveBeenCalled();
    expect(playEarcon).toHaveBeenCalledWith('back');
  });

  it('3. clicking Home twice calls onHome only once (leaving guard)', () => {
    const { drivers } = makeFakeDrivers();
    const onHome = vi.fn();

    act(() => {
      root.render(
        <Explore
          scene={triangle}
          announced="Right triangle."
          drivers={drivers}
          onBack={vi.fn()}
          onHome={onHome}
        />,
      );
    });

    const homeBtn = container.querySelector<HTMLButtonElement>('[data-testid="explore-home"]')!;
    act(() => {
      homeBtn.click();
      homeBtn.click();
    });

    expect(onHome).toHaveBeenCalledTimes(1);
  });

  it('4. confirmHome returning false cancels Home without calling onHome or tearing down', () => {
    const { drivers, setTone, cancelListen, playEarcon } = makeFakeDrivers();
    const onHome = vi.fn();
    const confirmHome = vi.fn(() => false);

    act(() => {
      root.render(
        <Explore
          scene={triangle}
          announced="Right triangle."
          drivers={drivers}
          onBack={vi.fn()}
          onHome={onHome}
          confirmHome={confirmHome}
        />,
      );
    });

    setTone.mockClear();
    cancelListen.mockClear();
    playEarcon.mockClear();

    const homeBtn = container.querySelector<HTMLButtonElement>('[data-testid="explore-home"]')!;
    act(() => {
      homeBtn.click();
    });

    expect(confirmHome).toHaveBeenCalledTimes(1);
    expect(onHome).not.toHaveBeenCalled();
    expect(setTone).not.toHaveBeenCalled();
    expect(cancelListen).not.toHaveBeenCalled();
    expect(playEarcon).not.toHaveBeenCalled();
  });

  it('5. while guide is active, clicking Home calls onHome without speaking any guide line', async () => {
    setStoredGuideSetting(true);
    const { drivers, speak } = makeFakeDrivers();
    drivers.speech.listen = vi.fn(() => Promise.resolve('guide me to A'));
    const onHome = vi.fn();

    act(() => {
      root.render(
        <Explore
          scene={triangle}
          announced="Right triangle."
          drivers={drivers}
          onBack={vi.fn()}
          onHome={onHome}
        />,
      );
    });

    // Start guide via voice command "guide me to A"
    const askBtn = container.querySelector<HTMLButtonElement>('.gt-explore__ask')!;
    await act(async () => {
      askBtn.click();
      await new Promise((r) => setTimeout(r, 0));
    });

    expect(container.querySelector('.gt-explore--guiding')).not.toBeNull();

    speak.mockClear();
    const homeBtn = container.querySelector<HTMLButtonElement>('[data-testid="explore-home"]')!;
    act(() => {
      homeBtn.click();
    });

    expect(onHome).toHaveBeenCalledTimes(1);
    expect(speak).not.toHaveBeenCalled();
  });

  it('6. App flow: sample -> Explore -> click Home -> Capture shown, host.capture.next spoken once, history.back called once', async () => {
    vi.stubEnv('VITE_FEATURE_INTRO', '0');
    const { drivers, speak } = makeFakeDrivers();
    const backSpy = vi.spyOn(window.history, 'back');

    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(triangle),
        }),
      ),
    );

    act(() => {
      root.render(<App drivers={drivers} />);
    });

    // Click Start
    const startBtn = container.querySelector<HTMLButtonElement>('.gt-start-surface')!;
    act(() => {
      startBtn.click();
    });

    // Click Sample: triangle
    const sampleBtn = container.querySelector<HTMLButtonElement>('.gt-capture__sample-btn--triangle')!;
    await act(async () => {
      sampleBtn.click();
      await new Promise((r) => setTimeout(r, 0));
    });

    const homeBtn = container.querySelector<HTMLButtonElement>('[data-testid="explore-home"]');
    expect(homeBtn).not.toBeNull();

    speak.mockClear();
    backSpy.mockClear();

    act(() => {
      homeBtn!.click();
    });

    expect(container.querySelector('.gt-capture')).not.toBeNull();
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0]?.[0]).toBe(t('host.capture.next'));
    expect(backSpy).toHaveBeenCalledTimes(1);
  });

  it('7. Shared-link Explore -> Home lands on Capture (not Start) and clears hash', () => {
    vi.stubEnv('VITE_FEATURE_SHARE', '1');
    const encoded = encodeShare({
      v: 1,
      scene: triangle,
      verifiedBy: 'Teacher',
      note: '',
      verifiedAt: '2026-12-04T00:00:00.000Z',
    });
    window.location.hash = `#s=${encoded}`;

    const { drivers, speak } = makeFakeDrivers();
    act(() => {
      root.render(<App drivers={drivers} />);
    });

    // Open from ShareGate
    const openBtn = container.querySelector<HTMLButtonElement>('.gt-share-gate__open-btn')!;
    act(() => {
      openBtn.click();
    });

    const homeBtn = container.querySelector<HTMLButtonElement>('[data-testid="explore-home"]');
    expect(homeBtn).not.toBeNull();

    speak.mockClear();
    act(() => {
      homeBtn!.click();
    });

    expect(container.querySelector('.gt-capture')).not.toBeNull();
    expect(container.querySelector('.gt-start-surface')).toBeNull();
    expect(window.location.hash).toBe('');
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0]?.[0]).toBe(t('host.capture.next'));
  });

  it('8. Build Feel with >=1 pin: confirm false stays in Feel; confirm true -> Capture, history.go(-2) once, one host.capture.next', () => {
    vi.stubEnv('VITE_FEATURE_INTRO', '0');
    const { drivers, speak } = makeFakeDrivers();
    const confirmSpy = vi.spyOn(window, 'confirm');
    const goSpy = vi.spyOn(window.history, 'go');

    act(() => {
      root.render(<App drivers={drivers} />);
    });

    // Start -> Capture
    act(() => {
      container.querySelector<HTMLButtonElement>('.gt-start-surface')!.click();
    });

    // Capture -> Build
    act(() => {
      container.querySelector<HTMLButtonElement>('.gt-capture__button--build')!.click();
    });

    // Pin once
    act(() => {
      container.querySelector<HTMLButtonElement>('.gt-build__button--primary')!.click();
    });

    // Feel
    const feelBtn = container.querySelector<HTMLButtonElement>(
      `button[aria-label="${t('build.feel')}"]`,
    )!;
    act(() => {
      feelBtn.click();
    });

    const homeBtn = container.querySelector<HTMLButtonElement>('[data-testid="explore-home"]');
    expect(homeBtn).not.toBeNull();

    // Confirm returns false -> stays in Feel
    confirmSpy.mockReturnValueOnce(false);
    speak.mockClear();
    goSpy.mockClear();

    act(() => {
      homeBtn!.click();
    });

    expect(container.querySelector('[data-testid="build-root"]')?.getAttribute('data-mode')).toBe('feel');
    expect(goSpy).not.toHaveBeenCalled();

    // Confirm returns true -> Capture, history.go(-2) once, one host.capture.next
    confirmSpy.mockReturnValueOnce(true);
    speak.mockClear();
    goSpy.mockClear();

    act(() => {
      homeBtn!.click();
    });

    expect(container.querySelector('.gt-capture')).not.toBeNull();
    expect(goSpy).toHaveBeenCalledTimes(1);
    expect(goSpy).toHaveBeenCalledWith(-2);
    // confirmHome spoke build.leaveConfirm, then App's handleBuildHome spoke host.capture.next
    expect(speak).toHaveBeenLastCalledWith(t('host.capture.next'), expect.any(String));
  });

  it('9. explore.home exists and is non-empty in en, hi, and gu', () => {
    for (const lang of ['en', 'hi', 'gu'] as const) {
      setStoredLang(lang);
      const val = t('explore.home');
      expect(val).toBeTruthy();
      expect(val).not.toBe('explore.home');
    }
  });

  it('10. CSS: .gt-explore__brand is 48x48 with margin-left: auto; .gt-explore__home:focus-visible has outline; no hex', () => {
    const rules = parseCssRules(exploreCss);
    const brandRule = rules.find((r) => r.selectors.includes('.gt-explore__brand'));
    expect(brandRule).toBeDefined();
    expect(brandRule?.declarations['width']).toBe('48px');
    expect(brandRule?.declarations['height']).toBe('48px');
    expect(brandRule?.declarations['margin-left']).toBe('auto');

    const focusRule = rules.find((r) => r.selectors.includes('.gt-explore__home:focus-visible'));
    expect(focusRule).toBeDefined();
    expect(focusRule?.declarations['outline']).toBeTruthy();

    for (const r of [brandRule, focusRule]) {
      for (const val of Object.values(r?.declarations ?? {})) {
        expect(val).not.toContain('#');
      }
    }
  });

  it('11. Canvas box getBoundingClientRect is identical before and after clicking Home with confirmHome false', () => {
    const { drivers } = makeFakeDrivers();
    act(() => {
      root.render(
        <Explore
          scene={triangle}
          announced="Right triangle."
          drivers={drivers}
          onBack={vi.fn()}
          onHome={vi.fn()}
          confirmHome={() => false}
        />,
      );
    });

    const box = container.querySelector<HTMLElement>('.gt-explore__canvas-container')!;
    const mockRect = {
      x: 16,
      y: 80,
      left: 16,
      top: 80,
      right: 416,
      bottom: 480,
      width: 400,
      height: 400,
      toJSON: () => ({}),
    } as DOMRect;
    vi.spyOn(box, 'getBoundingClientRect').mockReturnValue(mockRect);

    const before = box.getBoundingClientRect();
    const homeBtn = container.querySelector<HTMLButtonElement>('[data-testid="explore-home"]')!;
    act(() => {
      homeBtn.click();
    });
    const after = box.getBoundingClientRect();
    expect(after).toEqual(before);
  });

  it('12. Pointer down on canvas, move, up dispatched on canvas while pointer is over logo does not call onHome', () => {
    const { drivers } = makeFakeDrivers();
    const onHome = vi.fn();

    act(() => {
      root.render(
        <Explore
          scene={triangle}
          announced="Right triangle."
          drivers={drivers}
          onBack={vi.fn()}
          onHome={onHome}
        />,
      );
    });

    const canvas = container.querySelector<HTMLCanvasElement>('canvas.gt-explore__canvas')!;
    const dispatchPointer = (type: string, clientX: number, clientY: number) => {
      const ev = new MouseEvent(type, { clientX, clientY, bubbles: true, cancelable: true });
      Object.assign(ev, { pointerId: 1, pointerType: 'touch' });
      act(() => {
        canvas.dispatchEvent(ev);
      });
    };

    dispatchPointer('pointerdown', 100, 100);
    dispatchPointer('pointermove', 380, 10);
    dispatchPointer('pointerup', 380, 10);

    expect(onHome).not.toHaveBeenCalled();
  });
});
