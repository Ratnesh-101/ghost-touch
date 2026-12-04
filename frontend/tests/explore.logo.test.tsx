// @vitest-environment jsdom
/**
 * Brand mark in the Explore top bar tests (T111).
 */
// @ts-expect-error Node.js runtime fs module in Vitest
import fs from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { DiagramScene } from '../src/core/scene';
import { MemoryDiagramStore, type Drivers } from '../src/drivers';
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

function findRule(rules: ParsedRule[], selector: string): ParsedRule | undefined {
  return rules.find((r) => r.selectors.includes(selector));
}

const testDrivers: Drivers = {
  haptics: { supported: true, lastResult: null, vibrate: vi.fn(), stop: vi.fn() },
  audio: { unlock: vi.fn(), setTone: vi.fn(), beep: vi.fn(), playEarcon: vi.fn(), state: 'running' },
  speech: { speak: vi.fn(), listen: vi.fn(), canSpeak: true, canListen: true, getRate: () => 'normal' },
  diagramStore: new MemoryDiagramStore(),
};

const sampleScene: DiagramScene = {
  kind: 'geometry',
  title: 'Right Triangle ABC Long Specimen Title',
  points: [
    { id: 'A', x: 0.1, y: 0.9, label: 'A' },
    { id: 'B', x: 0.9, y: 0.9, label: 'B' },
    { id: 'C', x: 0.1, y: 0.1, label: 'C' },
  ],
  segments: [
    { id: 's1', a: 'A', b: 'B' },
    { id: 's2', a: 'A', b: 'C' },
    { id: 's3', a: 'C', b: 'B' },
  ],
};

function renderExplore(): string {
  return renderToStaticMarkup(
    createElement(Explore, {
      scene: sampleScene,
      announced: 'Right Triangle.',
      drivers: testDrivers,
      onBack: vi.fn(),
      onCorrect: vi.fn(),
    }),
  );
}

describe('Explore top bar brand mark (T111)', () => {
  it('renders exactly one decorative gt-logo-mark with expected attributes and no role or title', () => {
    const html = renderExplore();
    const matches = html.match(/data-testid="gt-logo-mark"/g) ?? [];
    expect(matches).toHaveLength(1);

    const svgMatch = html.match(/<svg[^>]*data-testid="gt-logo-mark"[^>]*>[\s\S]*?<\/svg>/);
    expect(svgMatch).not.toBeNull();
    const svgMarkup = svgMatch?.[0] ?? '';

    expect(svgMarkup).toContain('gt-explore__brand-mark');
    expect(svgMarkup).toContain('aria-hidden="true"');
    expect(svgMarkup).toContain('focusable="false"');
    expect(svgMarkup).not.toContain('role=');
    expect(svgMarkup).not.toContain('<title');
  });

  it('places the brand mark inside gt-toolbar before gt-settings-launcher__button and outside h1', () => {
    const html = renderExplore();
    const toolbarIdx = html.indexOf('class="gt-toolbar"');
    const settingsIdx = html.indexOf('gt-settings-launcher__button');
    const markIdx = html.indexOf('data-testid="gt-logo-mark"');
    const h1Start = html.indexOf('<h1');
    const h1End = html.indexOf('</h1>', h1Start);

    expect(toolbarIdx).toBeGreaterThan(-1);
    expect(markIdx).toBeGreaterThan(toolbarIdx);
    expect(settingsIdx).toBeGreaterThan(markIdx);
    expect(h1Start).toBeGreaterThan(settingsIdx);
    expect(h1End).toBeGreaterThan(h1Start);

    const h1Markup = html.slice(h1Start, h1End + '</h1>'.length);
    expect(h1Markup).not.toContain('gt-logo-mark');
  });

  it('keeps the h1 text as the scene title (not empty and not only an SVG)', () => {
    const html = renderExplore();
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    expect(h1Match).not.toBeNull();
    const h1Inner = h1Match?.[1] ?? '';
    expect(h1Inner.trim()).toBe(sampleScene.title);
    expect(h1Inner).not.toContain('<svg');
  });

  it('renders the mark both with and without html.gt-spooky', () => {
    document.documentElement.classList.remove('gt-spooky');
    const htmlWithoutSpooky = renderExplore();
    expect(htmlWithoutSpooky).toContain('data-testid="gt-logo-mark"');

    document.documentElement.classList.add('gt-spooky');
    try {
      const htmlWithSpooky = renderExplore();
      expect(htmlWithSpooky).toContain('data-testid="gt-logo-mark"');
    } finally {
      document.documentElement.classList.remove('gt-spooky');
    }
  });

  it('defines .gt-explore__brand-mark in explore.css with fixed px sizing, pointer-events: none, and no hex values', () => {
    const rules = parseCssRules(exploreCss);
    const rule = findRule(rules, '.gt-explore__brand-mark');
    expect(rule).toBeDefined();
    expect(rule?.declarations['pointer-events']).toBe('none');
    expect(rule?.declarations['height']).toBe('48px');
    expect(rule?.declarations['flex']).toBe('0 0 auto');

    for (const val of Object.values(rule?.declarations ?? {})) {
      expect(val).not.toContain('#');
    }
  });
});
