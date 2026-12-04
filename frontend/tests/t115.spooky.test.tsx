// @vitest-environment jsdom
/**
 * T115: Spookiness 7 to 8+ (Explore wake beat, edge strip, bats) unit tests.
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
import { HOST_IDLE_MS, HOST_WAKE_MS, SpookyHostEyes } from '../src/components/SpookyHostEyes';
import { _resetSpookySettingForTesting, setStoredSpookySetting } from '../src/config/features';
import type { DiagramScene } from '../src/core/scene';
import { setupRigEnv, teardownRigEnv, withExplore } from './support/exploreRig';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const stylesDir = path.resolve(__dirname, '../src/styles');
const spookyCss = fs.readFileSync(path.join(stylesDir, 'spooky.css'), 'utf-8') as string;
const introCss = fs.readFileSync(path.join(stylesDir, 'intro.css'), 'utf-8') as string;

const triangle = triangleJson as unknown as DiagramScene;

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function extractReducedMotionBlocks(css: string): string {
  const result: string[] = [];
  const clean = stripComments(css);
  let i = 0;
  while (i < clean.length) {
    const idx = clean.indexOf('prefers-reduced-motion', i);
    if (idx === -1) break;
    const braceStart = clean.indexOf('{', idx);
    if (braceStart === -1) break;
    let depth = 1;
    let j = braceStart + 1;
    while (j < clean.length && depth > 0) {
      if (clean[j] === '{') depth++;
      else if (clean[j] === '}') depth--;
      j++;
    }
    result.push(clean.slice(braceStart + 1, j - 1));
    i = j;
  }
  return result.join('\n');
}

interface CssRule {
  selector: string;
  body: string;
}

function parseTopLevelRules(css: string): CssRule[] {
  const clean = stripComments(css);
  const rules: CssRule[] = [];
  const re = /([^{}@]+)\{([^{}]+)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clean)) !== null) {
    const selector = (m[1] ?? '').trim();
    const body = (m[2] ?? '').trim();
    if (selector && body) rules.push({ selector, body });
  }
  return rules;
}

describe('SpookyHostEyes component (T115)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    _resetSpookySettingForTesting();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    _resetSpookySettingForTesting();
    act(() => root.unmount());
    container.remove();
  });
  it('renders an svg with aria-hidden, focusable=false, empty textContent, and no role, title or tabindex when spooky is on', () => {
    setStoredSpookySetting(true);
    act(() => root.render(<SpookyHostEyes />));

    const svg = container.querySelector<SVGSVGElement>('[data-testid="spooky-host-eyes"]');
    expect(svg).not.toBeNull();
    expect(svg!.tagName.toLowerCase()).toBe('svg');
    expect(svg!.getAttribute('aria-hidden')).toBe('true');
    expect(svg!.getAttribute('focusable')).toBe('false');
    expect((svg!.textContent ?? '').trim()).toBe('');
    expect(svg!.hasAttribute('role')).toBe(false);
    expect(svg!.hasAttribute('title')).toBe(false);
    expect(svg!.hasAttribute('tabindex')).toBe(false);
    expect(svg!.querySelector('title, [role], [title], [tabindex]')).toBeNull();
  });

  it('renders null when spooky is off or VITE_FEATURE_SPOOKY=0 is stubbed', () => {
    setStoredSpookySetting(false);
    act(() => root.render(<SpookyHostEyes />));
    expect(container.querySelector('[data-testid="spooky-host-eyes"]')).toBeNull();
    expect(container.innerHTML).toBe('');

    setStoredSpookySetting(true);
    vi.stubEnv('VITE_FEATURE_SPOOKY', '0');
    act(() => root.render(<SpookyHostEyes />));
    expect(container.querySelector('[data-testid="spooky-host-eyes"]')).toBeNull();
    expect(container.innerHTML).toBe('');
  });

  it('manages wake/rest timing and pauses while pointer is down', () => {
    vi.useFakeTimers();
    setStoredSpookySetting(true);
    act(() => root.render(<SpookyHostEyes />));

    const getEyes = () => container.querySelector<SVGSVGElement>('[data-testid="spooky-host-eyes"]');
    expect(getEyes()!.getAttribute('data-state')).toBe('wake');

    act(() => {
      vi.advanceTimersByTime(HOST_WAKE_MS);
    });
    expect(getEyes()!.getAttribute('data-state')).toBe('rest');

    // Trigger next wake at 20s, then interrupt with pointerdown at 500ms
    act(() => {
      vi.advanceTimersByTime(HOST_IDLE_MS - HOST_WAKE_MS);
    });
    expect(getEyes()!.getAttribute('data-state')).toBe('wake');

    act(() => {
      vi.advanceTimersByTime(500);
      document.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    });
    expect(getEyes()!.getAttribute('data-state')).toBe('rest');

    // While pointer is held for 60s, it never wakes
    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(getEyes()!.getAttribute('data-state')).toBe('rest');

    // After pointerup + 20s, it wakes
    act(() => {
      document.dispatchEvent(new Event('pointerup', { bubbles: true }));
      vi.advanceTimersByTime(HOST_IDLE_MS);
    });
    expect(getEyes()!.getAttribute('data-state')).toBe('wake');
  });
});

describe('Explore accessibility parity with spooky on/off (T115)', () => {
  beforeEach(() => {
    setupRigEnv();
  });

  afterEach(() => {
    teardownRigEnv();
  });

  it('keeps textContent and role/aria-label tree identical with spooky on vs off, adding only aria-hidden nodes', async () => {
    const snapshotExplore = async (spookyOn: boolean) => {
      _resetSpookySettingForTesting();
      setStoredSpookySetting(spookyOn);
      let text = '';
      let a11yNodes: Array<{ tag: string; role: string | null; ariaLabel: string | null }> = [];
      let nonHiddenCount = 0;
      await withExplore({ scene: triangle }, (rig) => {
        text = rig.container.textContent ?? '';
        a11yNodes = Array.from(rig.container.querySelectorAll('[role], [aria-label]'))
          .filter((el) => el.closest('[aria-hidden="true"]') === null)
          .map((el) => ({
            tag: el.tagName,
            role: el.getAttribute('role'),
            ariaLabel: el.getAttribute('aria-label'),
          }));
        nonHiddenCount = Array.from(rig.container.querySelectorAll('*')).filter(
          (el) => el.closest('[aria-hidden="true"]') === null,
        ).length;
      });
      return { text, a11yNodes, nonHiddenCount };
    };

    const off = await snapshotExplore(false);
    const on = await snapshotExplore(true);

    expect(on.text).toBe(off.text);
    expect(on.a11yNodes).toEqual(off.a11yNodes);
    expect(on.nonHiddenCount).toBe(off.nonHiddenCount);
  });
});

describe('CSS structural checks (T115)', () => {
  it('defines @keyframes gt-spooky-host-wake and a prefers-reduced-motion twin for .gt-spooky-host-eyes', () => {
    const cleanSpooky = stripComments(spookyCss);
    expect(cleanSpooky).toContain('@keyframes gt-spooky-host-wake');

    const reduced = extractReducedMotionBlocks(spookyCss);
    expect(reduced).toContain('.gt-spooky-host-eyes');
    expect(reduced).toContain('animation: none');
  });

  it('gives every moving fog layer negative left and right offsets', () => {
    const spookyRules = parseTopLevelRules(spookyCss);
    const introRules = parseTopLevelRules(introCss);

    const hasNegativeSides = (body: string): boolean => {
      const leftMatch = body.match(/(?:^|;)\s*left\s*:\s*([^;]+)/);
      const rightMatch = body.match(/(?:^|;)\s*right\s*:\s*([^;]+)/);
      if (!leftMatch || !rightMatch) return false;
      return leftMatch[1]!.trim().startsWith('-') && rightMatch[1]!.trim().startsWith('-');
    };

    const fogRuleSelectors = [
      '.gt-spooky-frame__fog',
      '.gt-spooky-scene__fog-back',
      '.gt-spooky-scene__fog-front',
      '.gt-start-surface::before',
      '.gt-capture::before',
    ];

    for (const selPart of fogRuleSelectors) {
      const matching = spookyRules.filter(
        (r) => r.selector.includes(selPart) && !r.body.includes('animation: none') && !r.selector.includes('--top') && !r.selector.includes('--bottom'),
      );
      expect(matching.length, `Expected rule for ${selPart} in spooky.css`).toBeGreaterThan(0);
      expect(
        matching.some((rule) => hasNegativeSides(rule.body)),
        `Rule for "${selPart}" must have negative left and right`,
      ).toBe(true);
    }

    const introFogRules = introRules.filter(
      (r) => r.selector.includes('.gt-intro__fog') && !r.body.includes('animation: none'),
    );
    expect(introFogRules.length).toBeGreaterThan(0);
    for (const rule of introFogRules) {
      expect(hasNegativeSides(rule.body), `Rule "${rule.selector}" in intro.css must have negative left and right`).toBe(true);
    }
  });

  it('does not place bats at top: 9% or top: 22%', () => {
    const spookyRules = parseTopLevelRules(spookyCss);
    const batRules = spookyRules.filter((r) => r.selector.includes('.gt-spooky-scene__bat'));
    expect(batRules.length).toBeGreaterThan(0);
    for (const rule of batRules) {
      expect(rule.body).not.toMatch(/top\s*:\s*9%/);
      expect(rule.body).not.toMatch(/top\s*:\s*22%/);
    }
  });
});
