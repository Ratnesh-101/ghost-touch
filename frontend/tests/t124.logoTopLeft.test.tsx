// @vitest-environment jsdom
/**
 * T124: Brand logo at the top left on every screen.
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
import { HomeLogo } from '../src/components/HomeLogo';
import { setStoredTeacherSetting, _resetTeacherSettingForTesting } from '../src/flow/teach';
import type { DiagramScene } from '../src/core/scene';
import { MemoryDiagramStore, type Drivers } from '../src/drivers';
import { _resetNavigationState } from '../src/drivers/navigation';
import { clearStoredLang, setLang, t } from '../src/i18n';
import { Build } from '../src/screens/Build';
import { Capture } from '../src/screens/Capture';
import { Correct } from '../src/screens/Correct';
import { Explore } from '../src/screens/Explore';
import { SavedDiagrams } from '../src/screens/SavedDiagrams';
import { Teach } from '../src/screens/Teach';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const exploreCss = fs.readFileSync(
  path.resolve(__dirname, '../src/styles/explore.css'),
  'utf-8',
) as string;
const topbarCss = fs.readFileSync(
  path.resolve(__dirname, '../src/styles/topbar.css'),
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
  return { drivers, speak };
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
      roundRect: vi.fn(),
      measureText: () => ({ width: 20 }),
      strokeStyle: '',
      fillStyle: '',
      lineWidth: 1,
      shadowColor: '',
      shadowBlur: 0,
      font: '',
      textAlign: 'start',
      textBaseline: 'alphabetic',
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

describe('T124: Brand logo at the top left on every screen', () => {
  let container: HTMLDivElement;
  let root: Root;
  let restoreCanvas: () => void;

  beforeEach(async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    _resetNavigationState();
    clearStoredLang();
    setLang('en');
    localStorage.clear();
    sessionStorage.clear();
    window.location.hash = '';
    window.history.replaceState(null, '', '/');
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
    _resetTeacherSettingForTesting();
    clearStoredLang();
    act(() => root.unmount());
    container.remove();
    restoreCanvas();
  });

  it('1. Explore with onHome: in .gt-toolbar, explore-home comes before gt-settings-launcher__button', () => {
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

    const toolbar = container.querySelector('.gt-toolbar')!;
    const homeBtn = toolbar.querySelector('[data-testid="explore-home"]')!;
    const settingsBtn = toolbar.querySelector('.gt-settings-launcher__button')!;
    expect(homeBtn).not.toBeNull();
    expect(settingsBtn).not.toBeNull();
    expect(
      homeBtn.compareDocumentPosition(settingsBtn) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('2. explore.css: .gt-explore__brand has no margin-left, and settings button has margin-left: auto', () => {
    const rules = parseCssRules(exploreCss);
    const brandRule = rules.find((r) => r.selectors.includes('.gt-explore__brand'));
    expect(brandRule).toBeDefined();
    expect(brandRule?.declarations['margin-left']).toBeUndefined();

    const settingsRule = rules.find((r) =>
      r.selectors.includes('.gt-explore .gt-toolbar .gt-settings-launcher__button'),
    );
    expect(settingsRule).toBeDefined();
    expect(settingsRule?.declarations['margin-left']).toBe('auto');
  });

  it('3. Saved: header first child is Home button with aria-hidden gt-logo-mark, clicks call onBack once, order logo -> h1 -> Back', async () => {
    const { drivers } = makeFakeDrivers();
    const onBack = vi.fn();
    await act(async () => {
      root.render(
        <SavedDiagrams
          diagramStore={drivers.diagramStore}
          speech={drivers.speech}
          onOpen={vi.fn()}
          onBack={onBack}
        />,
      );
    });

    const header = container.querySelector('header')!;
    const first = header.firstElementChild as HTMLButtonElement;
    expect(first.tagName.toLowerCase()).toBe('button');
    expect(first.classList.contains('gt-home-logo')).toBe(true);
    expect(first.getAttribute('aria-label')).toBe(t('explore.home'));
    expect(first.getAttribute('data-testid')).toBe('home-logo');

    const svg = first.querySelector('[data-testid="gt-logo-mark"]')!;
    expect(svg).not.toBeNull();
    expect(svg.getAttribute('aria-hidden')).toBe('true');

    const h1 = header.querySelector('h1')!;
    const backBtn = header.querySelector('.gt-topbar__back')!;
    expect(first.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(h1.compareDocumentPosition(backBtn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    act(() => {
      first.click();
    });
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('4. Build form: header first child is Home button with aria-hidden gt-logo-mark, clicks call onBack once, order logo -> h1 -> Back', () => {
    const { drivers } = makeFakeDrivers();
    const onBack = vi.fn();
    act(() => {
      root.render(<Build drivers={drivers} onBack={onBack} />);
    });

    const header = container.querySelector('header')!;
    const first = header.firstElementChild as HTMLButtonElement;
    expect(first.tagName.toLowerCase()).toBe('button');
    expect(first.getAttribute('aria-label')).toBe(t('explore.home'));

    const svg = first.querySelector('[data-testid="gt-logo-mark"]')!;
    expect(svg).not.toBeNull();
    expect(svg.getAttribute('aria-hidden')).toBe('true');

    const h1 = header.querySelector('h1')!;
    const backBtn = header.querySelector('.gt-topbar__back')!;
    expect(first.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(h1.compareDocumentPosition(backBtn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    act(() => {
      first.click();
    });
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('5. Correct: dirty confirm false stays and speaks stayingInEditor; dirty confirm true calls onHome; clean calls onHome without confirm', () => {
    const { drivers, speak } = makeFakeDrivers();
    const confirmSpy = vi.spyOn(window, 'confirm');

    // Clean case
    const onHomeClean = vi.fn();
    act(() => {
      root.render(
        <Correct
          scene={triangle}
          photoUrl={null}
          drivers={drivers}
          onSave={vi.fn()}
          onCancel={vi.fn()}
          onHome={onHomeClean}
        />,
      );
    });
    const cleanBtn = container.querySelector<HTMLButtonElement>('[data-testid="home-logo"]')!;
    expect(cleanBtn).not.toBeNull();
    act(() => {
      cleanBtn.click();
    });
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(onHomeClean).toHaveBeenCalledTimes(1);

    // Dirty cases
    const onHomeDirty = vi.fn();
    act(() => {
      root.render(
        <Correct
          scene={triangle}
          photoUrl={null}
          drivers={drivers}
          onSave={vi.fn()}
          onCancel={vi.fn()}
          onHome={onHomeDirty}
        />,
      );
    });
    // Select first point and delete it to make Correct dirty
    const firstPointBtn = container.querySelector<HTMLButtonElement>('.gt-correct__element-btn')!;
    act(() => {
      firstPointBtn.click();
    });
    const deleteBtn = container.querySelector<HTMLButtonElement>('.gt-correct__btn--danger')!;
    act(() => {
      deleteBtn.click();
    });

    const homeBtn = container.querySelector<HTMLButtonElement>('[data-testid="home-logo"]')!;
    confirmSpy.mockReturnValueOnce(false);
    speak.mockClear();
    act(() => {
      homeBtn.click();
    });
    expect(onHomeDirty).not.toHaveBeenCalled();
    expect(speak).toHaveBeenLastCalledWith(t('correct.stayingInEditor'), expect.any(String));

    confirmSpy.mockReturnValueOnce(true);
    act(() => {
      homeBtn.click();
    });
    expect(onHomeDirty).toHaveBeenCalledTimes(1);
  });

  it('6. Teach: dirty confirm false stays and speaks stayingInEditor; dirty confirm true calls onHome; clean calls onHome without confirm', () => {
    const { drivers, speak } = makeFakeDrivers();
    const confirmSpy = vi.spyOn(window, 'confirm');

    // Clean case
    const onHomeClean = vi.fn();
    act(() => {
      root.render(
        <Teach
          initialScene={triangle}
          drivers={drivers}
          onBack={vi.fn()}
          onHome={onHomeClean}
        />,
      );
    });
    const cleanBtn = container.querySelector<HTMLButtonElement>('[data-testid="home-logo"]')!;
    expect(cleanBtn).not.toBeNull();
    act(() => {
      cleanBtn.click();
    });
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(onHomeClean).toHaveBeenCalledTimes(1);

    // Dirty cases
    const onHomeDirty = vi.fn();
    act(() => {
      root.render(
        <Teach
          initialScene={triangle}
          drivers={drivers}
          onBack={vi.fn()}
          onHome={onHomeDirty}
        />,
      );
    });
    const elBtn = container.querySelector<HTMLButtonElement>('[data-testid="teach-element-list"] button')!;
    act(() => {
      elBtn.click();
    });
    const deleteBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === t('teach.delete'),
    )!;
    act(() => {
      deleteBtn.click();
    });

    const homeBtn = container.querySelector<HTMLButtonElement>('[data-testid="home-logo"]')!;
    confirmSpy.mockReturnValueOnce(false);
    speak.mockClear();
    act(() => {
      homeBtn.click();
    });
    expect(onHomeDirty).not.toHaveBeenCalled();
    expect(speak).toHaveBeenLastCalledWith(t('teach.stayingInEditor'), expect.any(String));

    confirmSpy.mockReturnValueOnce(true);
    act(() => {
      homeBtn.click();
    });
    expect(onHomeDirty).toHaveBeenCalledTimes(1);
  });

  it('7. Capture: .gt-capture__brand-logo is aria-hidden and no button is named explore.home', () => {
    const { drivers } = makeFakeDrivers();
    act(() => {
      root.render(
        <Capture
          drivers={drivers}
          initialStatus="Ready."
          onScene={vi.fn()}
          onSavedDiagrams={vi.fn()}
          onBuild={vi.fn()}
        />,
      );
    });

    const logo = container.querySelector('.gt-capture__brand-logo')!;
    expect(logo).not.toBeNull();
    expect(logo.getAttribute('aria-hidden')).toBe('true');

    const homeButtons = Array.from(container.querySelectorAll('button')).filter(
      (b) => b.getAttribute('aria-label') === t('explore.home') || b.textContent?.trim() === t('explore.home'),
    );
    expect(homeButtons).toHaveLength(0);
  });

  it('8. topbar.css: .gt-home-logo is 48x48, focus-visible has outline, __mark has pointer-events: none, no hex in T124 rules', () => {
    const rules = parseCssRules(topbarCss);
    const homeRule = rules.find((r) => r.selectors.includes('.gt-home-logo'));
    expect(homeRule).toBeDefined();
    expect(homeRule?.declarations['width']).toBe('48px');
    expect(homeRule?.declarations['height']).toBe('48px');

    const focusRule = rules.find((r) => r.selectors.includes('.gt-home-logo:focus-visible'));
    expect(focusRule).toBeDefined();
    expect(focusRule?.declarations['outline']).toBeTruthy();

    const markRule = rules.find((r) => r.selectors.includes('.gt-home-logo__mark'));
    expect(markRule).toBeDefined();
    expect(markRule?.declarations['pointer-events']).toBe('none');

    for (const r of [homeRule, focusRule, markRule]) {
      for (const val of Object.values(r?.declarations ?? {})) {
        expect(val).not.toContain('#');
      }
    }
  });

  it('9. App flow: Correct -> Home, Teach -> Home, Build with pin confirm false stays on Build', async () => {
    vi.stubEnv('VITE_FEATURE_INTRO', '0');
    vi.stubEnv('VITE_FEATURE_SHARE', '1');
    setStoredTeacherSetting(true);

    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(triangle),
        }),
      ),
    );

    const { drivers, speak } = makeFakeDrivers();
    const goSpy = vi.spyOn(window.history, 'go');
    const confirmSpy = vi.spyOn(window, 'confirm');

    act(() => {
      root.render(<App drivers={drivers} />);
    });

    // Start -> Capture -> Sample -> Explore
    act(() => {
      container.querySelector<HTMLButtonElement>('.gt-start-surface')!.click();
    });
    await act(async () => {
      container.querySelector<HTMLButtonElement>('.gt-capture__sample-btn--triangle')!.click();
      await new Promise((r) => setTimeout(r, 0));
    });

    // Explore -> Correct
    const correctBtn = container.querySelector<HTMLButtonElement>('.gt-explore__correct')!;
    expect(correctBtn).not.toBeNull();
    act(() => {
      correctBtn.click();
    });
    expect(container.querySelector('.gt-correct')).not.toBeNull();

    // Correct -> Home
    speak.mockClear();
    goSpy.mockClear();
    act(() => {
      container.querySelector<HTMLButtonElement>('[data-testid="home-logo"]')!.click();
    });
    expect(container.querySelector('.gt-capture')).not.toBeNull();
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0]?.[0]).toBe(t('host.capture.next'));
    expect(goSpy).toHaveBeenCalledTimes(1);
    expect(goSpy).toHaveBeenCalledWith(-2);

    // Open Teach via hash
    await act(async () => {
      window.location.hash = '#/teach';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(container.querySelector('.gt-teach')).not.toBeNull();

    // Teach -> Home
    speak.mockClear();
    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-testid="home-logo"]')!.click();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(container.querySelector('.gt-capture')).not.toBeNull();
    expect(window.location.hash).toBe('');
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0]?.[0]).toBe(t('host.capture.next'));

    // Capture -> Build form, add 1 pin, Home with confirm false stays on Build
    act(() => {
      container.querySelector<HTMLButtonElement>('.gt-capture__button--build')!.click();
    });
    act(() => {
      container.querySelector<HTMLButtonElement>('.gt-build__button--primary')!.click();
    });
    confirmSpy.mockReturnValueOnce(false);
    act(() => {
      container.querySelector<HTMLButtonElement>('[data-testid="home-logo"]')!.click();
    });
    expect(container.querySelector('[data-testid="build-root"]')).not.toBeNull();
    expect(container.querySelector('.gt-capture')).toBeNull();
  });

  it('10. HomeLogo without onHome renders no button and is aria-hidden', () => {
    act(() => {
      root.render(<HomeLogo />);
    });
    expect(container.querySelector('button')).toBeNull();
    const span = container.querySelector('.gt-home-logo')!;
    expect(span).not.toBeNull();
    expect(span.getAttribute('aria-hidden')).toBe('true');
  });
});
