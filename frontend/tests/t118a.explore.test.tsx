// @vitest-environment jsdom
/**
 * T118a Explore screen fixes (UX + a11y) tests.
 */
// @ts-expect-error Node.js runtime fs module in Vitest
import fs from 'node:fs';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AskRequestError } from '../src/api/ask';
import { StatusSheet } from '../src/components/StatusSheet';
import type { DiagramScene } from '../src/core/scene';
import { MemoryDiagramStore, type Drivers } from '../src/drivers';
import { askErrorMessage } from '../src/flow/ask';
import { t } from '../src/i18n';
import { Explore } from '../src/screens/Explore';

const exploreCssPath = fs.existsSync('src/styles/explore.css')
  ? 'src/styles/explore.css'
  : 'frontend/src/styles/explore.css';
const exploreCss = fs.readFileSync(exploreCssPath, 'utf-8') as string;

interface ParsedRule {
  selectors: string[];
  declarations: Record<string, string>;
}

function parseCssRules(cssText: string): ParsedRule[] {
  const clean = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules: ParsedRule[] = [];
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
      stopSpeaking: vi.fn(),
      canSpeak: true,
      canListen: over?.canListen ?? true,
      getRate: () => 'normal',
    },
    diagramStore: new MemoryDiagramStore(),
  };
}

describe('T118a CSS rules', () => {
  const rules = parseCssRules(exploreCss);

  it('sets position: static on .gt-explore__status-open in every rule that sets position', () => {
    const openRules = rules.filter((r) =>
      r.selectors.some((s) => s.endsWith('.gt-explore__status-open')),
    );
    expect(openRules.length).toBeGreaterThan(0);
    for (const rule of openRules) {
      if ('position' in rule.declarations) {
        expect(rule.declarations['position']).toBe('static');
      }
    }
  });

  it('gives .gt-explore__ask-input flex: 1 1 auto and min-width: 0', () => {
    const inputRule = rules.find((r) => r.selectors.includes('.gt-explore__ask-input'));
    expect(inputRule).toBeDefined();
    expect(inputRule?.declarations['flex']).toBe('1 1 auto');
    expect(inputRule?.declarations['min-width']).toBe('0');
  });

  it('gives the ask form height: 48px', () => {
    const formRule = rules.find((r) =>
      r.selectors.includes('.gt-explore .gt-explore__footer .gt-explore__ask-form'),
    );
    expect(formRule).toBeDefined();
    expect(formRule?.declarations['height']).toBe('48px');
  });
});

describe('T118a StatusSheet focus trap and document Escape', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('keeps Tab focus inside the dialog and closes on document Escape', async () => {
    const onClose = vi.fn();
    await act(async () => {
      root.render(
        createElement(StatusSheet, {
          text: 'Full status message.',
          title: 'Status',
          closeLabel: 'Close',
          onClose,
        }),
      );
    });

    const closeBtn = container.querySelector<HTMLButtonElement>('.gt-explore__sheet-close');
    const panel = container.querySelector<HTMLDivElement>('.gt-explore__sheet-panel');
    expect(closeBtn).not.toBeNull();
    expect(panel).not.toBeNull();

    closeBtn?.focus();
    expect(document.activeElement).toBe(closeBtn);

    await act(async () => {
      closeBtn?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    });
    expect(panel?.contains(document.activeElement)).toBe(true);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('T118a askErrorMessage typed option', () => {
  it('returns typed key without joke for timeout, differs from untyped, and keeps offline unchanged', () => {
    const untyped = askErrorMessage(new AskRequestError('timeout'), undefined, () => false);
    const typed = askErrorMessage(
      new AskRequestError('timeout'),
      undefined,
      () => false,
      { typed: true },
    );

    expect(typed).toBe(t('ask.errorTimeout.typed'));
    expect(typed).not.toContain('or type your question');
    expect(typed).not.toBe(untyped);

    const offline = askErrorMessage(
      new AskRequestError('network'),
      undefined,
      () => true,
      { typed: true },
    );
    expect(offline).toBe(t('ask.errorOffline'));
  });
});

describe('T118a Explore Ask form Escape', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('closes the Ask form and returns focus to Ask when Escape is pressed on the form', async () => {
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

    const form = container.querySelector<HTMLFormElement>('form.gt-explore__ask-form');
    expect(form).not.toBeNull();

    await act(async () => {
      form?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });

    expect(container.querySelector('form.gt-explore__ask-form')).toBeNull();
    const askBtn = container.querySelector<HTMLButtonElement>('.gt-explore__ask');
    expect(document.activeElement).toBe(askBtn);
  });
});
