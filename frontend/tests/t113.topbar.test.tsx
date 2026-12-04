// @vitest-environment jsdom
// @ts-expect-error Node.js runtime fs module in Vitest node environment
import fs from 'node:fs';
// @ts-expect-error Node.js runtime path module in Vitest node environment
import path from 'node:path';
// @ts-expect-error Node.js runtime url module in Vitest node environment
import { fileURLToPath } from 'node:url';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryDiagramStore, type Drivers, type SpeechDriver } from '../src/drivers';
import { setLang, t } from '../src/i18n';
import { Build } from '../src/screens/Build';
import { SavedDiagrams } from '../src/screens/SavedDiagrams';

function makeMockSpeech(): SpeechDriver {
  return {
    speak: vi.fn(),
    listen: vi.fn(),
    canSpeak: true,
    canListen: true,
  };
}

function makeMockDrivers(): Drivers {
  return {
    haptics: { supported: true, lastResult: null, vibrate: vi.fn(), stop: vi.fn() },
    audio: {
      unlock: vi.fn(),
      setTone: vi.fn(),
      setGuideTone: vi.fn(),
      beep: vi.fn(),
      playEarcon: vi.fn(),
      playClick: vi.fn(),
      state: 'running',
    },
    speech: makeMockSpeech(),
    diagramStore: new MemoryDiagramStore(),
  };
}

describe('T113: Saved and Build themed topbar, Back button, and background', () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(() => {
    setLang('en');
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    if (root && container) {
      await act(async () => {
        root?.unmount();
      });
      container.remove();
    }
    container = null;
    root = null;
    vi.restoreAllMocks();
  });

  function assertTopbarStructure(expectedOldBackClass: string, expectedBackLabel: string): void {
    const header = container!.querySelector('header');
    expect(header).not.toBeNull();
    expect(header!.classList.contains('gt-topbar')).toBe(true);

    const logo = header!.querySelector('[data-testid="gt-logo-mark"]');
    expect(logo).not.toBeNull();
    expect(logo!.getAttribute('aria-hidden')).toBe('true');

    const headings = container!.querySelectorAll('h1');
    expect(headings.length).toBe(1);
    const h1 = headings[0]!;
    expect(header!.contains(h1)).toBe(true);

    const backBtn = header!.querySelector<HTMLButtonElement>('.gt-topbar__back');
    expect(backBtn).not.toBeNull();
    expect(backBtn!.classList.contains(expectedOldBackClass)).toBe(true);
    expect(backBtn!.getAttribute('aria-label')).toBe(expectedBackLabel);
    expect(backBtn!.textContent?.trim()).toBe(expectedBackLabel);

    const chevron = backBtn!.querySelector('svg');
    expect(chevron).not.toBeNull();
    expect(chevron!.getAttribute('aria-hidden')).toBe('true');

    // DOM order: logo -> h1 -> Back
    expect(
      logo!.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      h1.compareDocumentPosition(backBtn!) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  }

  it('SavedDiagrams header has gt-topbar, decorative logo, h1 before Back, and gt-saved__back', async () => {
    const store = new MemoryDiagramStore();
    const speech = makeMockSpeech();
    await act(async () => {
      root!.render(
        createElement(SavedDiagrams, {
          diagramStore: store,
          speech,
          onOpen: vi.fn(),
          onBack: vi.fn(),
        }),
      );
    });

    assertTopbarStructure('gt-saved__back', t('saved.back'));
  });

  it('Build header has gt-topbar, decorative logo, h1 before Back, and gt-build__button', async () => {
    const drivers = makeMockDrivers();
    await act(async () => {
      root!.render(
        createElement(Build, {
          drivers,
          onBack: vi.fn(),
        }),
      );
    });

    assertTopbarStructure('gt-build__button', t('common.back'));
  });

  it('topbar.css defines >= 48px Back target, :focus-visible rule, and no bare hex', () => {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const cssPath = path.resolve(dir, '../src/styles/topbar.css');
    const css = fs.readFileSync(cssPath, 'utf-8') as string;

    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).toMatch(/\.gt-topbar\s+\.gt-topbar__back\s*\{[^}]*min-width:\s*var\(--gt-target,\s*48px\)/);
    expect(css).toMatch(/\.gt-topbar\s+\.gt-topbar__back\s*\{[^}]*min-height:\s*var\(--gt-target,\s*48px\)/);
    expect(css).toContain('.gt-topbar .gt-topbar__back:focus-visible');
  });

  it('saved.css .gt-saved and build.css .gt-build contain no background-color', () => {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const savedCss = fs.readFileSync(path.resolve(dir, '../src/styles/saved.css'), 'utf-8') as string;
    const buildCss = fs.readFileSync(path.resolve(dir, '../src/styles/build.css'), 'utf-8') as string;

    const savedRootMatch = savedCss.match(/\.gt-saved\s*\{([^}]+)\}/);
    expect(savedRootMatch).not.toBeNull();
    expect(savedRootMatch![1]).not.toContain('background-color');

    const buildRootMatch = buildCss.match(/\.gt-build\s*\{([^}]+)\}/);
    expect(buildRootMatch).not.toBeNull();
    expect(buildRootMatch![1]).not.toContain('background-color');
  });
});
