// @vitest-environment jsdom
/**
 * T112 usability judge fixes (A1 to A5) unit tests.
 */
// @ts-expect-error Node.js runtime fs module in Vitest
import fs from 'node:fs';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DiagramScene } from '../src/core/scene';
import { SpookyExploreFrame } from '../src/components/SpookyExploreFrame';
import { MemoryDiagramStore, type Drivers } from '../src/drivers';
import { setLang, t, type Lang } from '../src/i18n';
import { Explore } from '../src/screens/Explore';

function readStyle(rel: string): string {
  const path = fs.existsSync(`src/styles/${rel}`)
    ? `src/styles/${rel}`
    : `frontend/src/styles/${rel}`;
  return fs.readFileSync(path, 'utf-8') as string;
}

const spookyCss = readStyle('spooky.css');
const exploreCss = readStyle('explore.css');
const tokensCss = readStyle('tokens.css');

const strippedSpooky = spookyCss.replace(/\/\*[\s\S]*?\*\//g, '');
const strippedExplore = exploreCss.replace(/\/\*[\s\S]*?\*\//g, '');

interface ParsedRule {
  selectors: string[];
  declarations: Record<string, string>;
}

function parseCssRules(cssText: string): ParsedRule[] {
  const clean = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules: ParsedRule[] = [];
  // Strip @media / @keyframes wrappers by matching leaf blocks
  const ruleRegex = /([^{}]+)\{([^{}]+)\}/g;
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

function findRule(rules: ParsedRule[], selector: string): ParsedRule | undefined {
  return rules.find((r) => r.selectors.includes(selector));
}

function parseHexTokens(cssText: string): Record<string, string> {
  const out: Record<string, string> = {};
  const regex = /(--gt-[a-zA-Z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\b/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(cssText)) !== null) {
    if (match[1] && match[2]) {
      out[match[1]] = match[2];
    }
  }
  return out;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const sampleScene: DiagramScene = {
  kind: 'geometry',
  title: 'Right Triangle ABC',
  points: [
    { id: 'A', x: 0.2, y: 0.8, label: 'A' },
    { id: 'B', x: 0.8, y: 0.8, label: 'B' },
    { id: 'C', x: 0.2, y: 0.2, label: 'C' },
  ],
  segments: [
    { id: 's1', a: 'A', b: 'B' },
    { id: 's2', a: 'A', b: 'C' },
    { id: 's3', a: 'C', b: 'B' },
  ],
};

function makeDrivers(over?: { canListen?: boolean }): Drivers {
  return {
    haptics: { supported: true, lastResult: null, vibrate: vi.fn(() => true), stop: vi.fn() },
    audio: {
      unlock: vi.fn(),
      setTone: vi.fn(),
      beep: vi.fn(),
      playEarcon: vi.fn(),
      state: 'running',
    },
    speech: {
      speak: vi.fn(),
      listen: vi.fn(),
      canSpeak: true,
      canListen: over?.canListen ?? true,
      getRate: () => 'normal',
    },
    diagramStore: new MemoryDiagramStore(),
  };
}

let container: HTMLDivElement;
let root: Root;
let origGetContext: typeof HTMLCanvasElement.prototype.getContext;
let origFetch: typeof globalThis.fetch;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  setLang('en');
  origGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = (() => null) as typeof origGetContext;
  origFetch = globalThis.fetch;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  HTMLCanvasElement.prototype.getContext = origGetContext;
  globalThis.fetch = origFetch;
  globalThis.IS_REACT_ACT_ENVIRONMENT = undefined;
  setLang('en');
});

describe('T112 A1: Capture Settings popup specificity in spooky.css', () => {
  it('excludes .gt-lab-settings from .gt-capture > * lift rule', () => {
    expect(strippedSpooky).toContain('.gt-capture > *:not(.gt-lab-settings)');
    const rules = parseCssRules(strippedSpooky);
    const exactMatch = rules.some((r) =>
      r.selectors.some((sel) => sel.endsWith('.gt-capture > *')),
    );
    expect(exactMatch).toBe(false);
  });
});

describe('T112 A2: Typing box overlay on Back row', () => {
  it('places ask form inside footer with --typing modifier after .gt-explore__actions', async () => {
    const drivers = makeDrivers({ canListen: false });
    await act(async () => {
      root.render(
        createElement(Explore, {
          scene: sampleScene,
          announced: 'Right Triangle.',
          drivers,
          onBack: vi.fn(),
        }),
      );
    });

    const input = container.querySelector<HTMLInputElement>('#gt-ask-input');
    expect(input).not.toBeNull();
    const footer = input?.closest('footer.gt-explore__footer');
    expect(footer).not.toBeNull();
    expect(footer?.classList.contains('gt-explore__footer--typing')).toBe(true);

    const actions = footer?.querySelector('.gt-explore__actions');
    const form = footer?.querySelector('form.gt-explore__ask-form');
    expect(actions).not.toBeNull();
    expect(form).not.toBeNull();
    if (actions && form) {
      const relation = actions.compareDocumentPosition(form);
      expect(relation & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('closes the form and focuses Ask when Close box is clicked', async () => {
    const drivers = makeDrivers({ canListen: false });
    await act(async () => {
      root.render(
        createElement(Explore, {
          scene: sampleScene,
          announced: 'Right Triangle.',
          drivers,
          onBack: vi.fn(),
        }),
      );
    });

    const closeBtn = container.querySelector<HTMLButtonElement>('.gt-explore__ask-close');
    expect(closeBtn).not.toBeNull();
    await act(async () => {
      closeBtn?.click();
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });

    expect(container.querySelector('form.gt-explore__ask-form')).toBeNull();
    const askBtn = container.querySelector<HTMLButtonElement>('.gt-explore__ask');
    expect(document.activeElement).toBe(askBtn);
  });

  it('closes the form after a successful Send', async () => {
    globalThis.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ answer: 'AB is 3 cm.', source: 'ai' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    ) as typeof fetch;

    const drivers = makeDrivers({ canListen: false });
    await act(async () => {
      root.render(
        createElement(Explore, {
          scene: sampleScene,
          announced: 'Right Triangle.',
          drivers,
          onBack: vi.fn(),
        }),
      );
    });

    const input = container.querySelector<HTMLInputElement>('#gt-ask-input');
    const form = container.querySelector<HTMLFormElement>('form.gt-explore__ask-form');
    expect(input).not.toBeNull();
    expect(form).not.toBeNull();

    // Update React controlled input value
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(input, 'How long is AB?');
      input?.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await act(async () => {
      form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });

    expect(container.querySelector('form.gt-explore__ask-form')).toBeNull();
  });

  it('defines overlay positioning and Back hiding rules in explore.css', () => {
    const rules = parseCssRules(strippedExplore);
    const footerRule = findRule(rules, '.gt-explore__footer');
    expect(footerRule?.declarations['position']).toBe('relative');

    const overlayRule = findRule(rules, '.gt-explore .gt-explore__footer .gt-explore__ask-form');
    expect(overlayRule?.declarations['position']).toBe('absolute');
    expect(overlayRule?.declarations['bottom']).toBe('0');

    const backHiddenRule = findRule(
      rules,
      '.gt-explore__footer--typing .gt-explore__actions .gt-explore__back',
    );
    expect(backHiddenRule?.declarations['visibility']).toBe('hidden');
  });
});

describe('T112 A3: SpookyExploreFrame has no moon', () => {
  it('renders no .gt-spooky-frame__moon and spooky.css does not reference it', () => {
    const html = renderToStaticMarkup(createElement(SpookyExploreFrame));
    expect(html).not.toContain('gt-spooky-frame__moon');
    expect(strippedSpooky).not.toContain('gt-spooky-frame__moon');
  });
});

describe('T112 A4: Clipped status card Read all chip and StatusSheet', () => {
  it('shows Read all chip when clipped, opens dialog with full text, and closes on Escape', async () => {
    const origScrollHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');
    const origClientHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight');

    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get(this: HTMLElement) {
        return this.classList?.contains('gt-explore__status') ? 200 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get(this: HTMLElement) {
        return this.classList?.contains('gt-explore__status') ? 60 : 0;
      },
    });

    try {
      const fullText =
        'Right triangle ABC. Swipe down with two fingers, or press Back, to leave.';
      const drivers = makeDrivers();
      await act(async () => {
        root.render(
          createElement(Explore, {
            scene: sampleScene,
            announced: fullText,
            drivers,
            onBack: vi.fn(),
          }),
        );
      });

      const chip = container.querySelector<HTMLButtonElement>('button.gt-explore__status-open');
      expect(chip).not.toBeNull();
      expect(chip?.textContent?.trim()).toBe('Read all');

      await act(async () => {
        chip?.click();
      });

      const dialog = container.querySelector<HTMLElement>('[role="dialog"]');
      expect(dialog).not.toBeNull();
      expect(dialog?.textContent).toContain(fullText);

      const sheetText = dialog?.querySelector<HTMLElement>('.gt-explore__sheet-text');
      expect(sheetText).not.toBeNull();
      expect(document.activeElement).toBe(sheetText);

      await act(async () => {
        dialog?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      });
      await act(async () => {
        await new Promise((r) => setTimeout(r, 20));
      });

      expect(container.querySelector('[role="dialog"]')).toBeNull();
      expect(document.activeElement).toBe(chip);

      // In Help mode there is no chip
      const helpBtn = container.querySelector<HTMLButtonElement>('.gt-explore__help');
      expect(helpBtn).not.toBeNull();
      await act(async () => {
        helpBtn?.click();
      });
      expect(container.querySelector('button.gt-explore__status-open')).toBeNull();
    } finally {
      if (origScrollHeight) {
        Object.defineProperty(HTMLElement.prototype, 'scrollHeight', origScrollHeight);
      } else {
        delete (HTMLElement.prototype as unknown as Record<string, unknown>)['scrollHeight'];
      }
      if (origClientHeight) {
        Object.defineProperty(HTMLElement.prototype, 'clientHeight', origClientHeight);
      } else {
        delete (HTMLElement.prototype as unknown as Record<string, unknown>)['clientHeight'];
      }
    }
  });

  it('renders no Read all chip in renderToStaticMarkup', () => {
    const html = renderToStaticMarkup(
      createElement(Explore, {
        scene: sampleScene,
        announced: 'Right triangle.',
        drivers: makeDrivers(),
        onBack: vi.fn(),
      }),
    );
    expect(html).not.toContain('gt-explore__status-open');
  });
});

describe('T112 A5: Disabled footer button hatch and contrast', () => {
  it('defines hatched disabled rule with tokens only and no opacity below 1', () => {
    const rules = parseCssRules(strippedExplore);
    const selector = '.gt-explore .gt-explore__actions .gt-control:disabled:not([aria-pressed="true"])';
    const rule = findRule(rules, selector);
    expect(rule).toBeDefined();
    expect(rule?.declarations['color']).toBe('var(--gt-text-muted)');

    const opacity = rule?.declarations['opacity'];
    if (opacity !== undefined) {
      expect(Number(opacity)).toBeGreaterThanOrEqual(1);
    }

    const bg = rule?.declarations['background'] ?? '';
    expect(bg).toContain('repeating-linear-gradient');
    expect(bg).not.toContain('#');
    expect(bg.toLowerCase()).not.toContain('rgb');
    expect(bg).toContain('var(--gt-');
  });

  it('meets >= 7:1 contrast for --gt-text-muted against --gt-border-subtle and --gt-bg', () => {
    const tokens = parseHexTokens(tokensCss);
    const muted = tokens['--gt-text-muted'];
    const borderSubtle = tokens['--gt-border-subtle'];
    const bg = tokens['--gt-bg'];

    expect(muted).toBeDefined();
    expect(borderSubtle).toBeDefined();
    expect(bg).toBeDefined();

    if (muted && borderSubtle && bg) {
      expect(contrastRatio(muted, borderSubtle)).toBeGreaterThanOrEqual(7.0);
      expect(contrastRatio(muted, bg)).toBeGreaterThanOrEqual(7.0);
    }
  });
});

describe('T112 i18n keys in en, hi, and gu', () => {
  const keys = ['ask.closeBox', 'explore.readAll', 'explore.readAllTitle', 'explore.readAllClose'];
  const langs: Lang[] = ['en', 'hi', 'gu'];

  for (const lang of langs) {
    it(`provides non-empty translations for ${lang}`, () => {
      setLang(lang);
      for (const key of keys) {
        const val = t(key);
        expect(val.trim().length).toBeGreaterThan(0);
        expect(val).not.toBe(key);
      }
    });
  }
});
