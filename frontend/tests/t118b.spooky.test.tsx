// @vitest-environment jsdom
/**
 * T118b: Spooky past Start, Settings switch, Build preview tests.
 */
// @ts-expect-error Node.js runtime fs module in Vitest
import fs from 'node:fs';
// @ts-expect-error Node.js runtime path module in Vitest
import path from 'node:path';
// @ts-expect-error Node.js runtime url module in Vitest
import { fileURLToPath } from 'node:url';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LabSettings } from '../src/components/LabSettings';
import { _resetSpookySettingForTesting, setStoredSpookySetting } from '../src/config/features';
import { MemoryDiagramStore, type Drivers } from '../src/drivers';
import { t } from '../src/i18n';
import { Build } from '../src/screens/Build';
import { SavedDiagrams } from '../src/screens/SavedDiagrams';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const stylesDir = path.resolve(__dirname, '../src/styles');
const spookyCss = fs.readFileSync(path.join(stylesDir, 'spooky.css'), 'utf-8') as string;
const settingsCss = fs.readFileSync(path.join(stylesDir, 'settings.css'), 'utf-8') as string;

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function makeDrivers(): Drivers {
  return {
    haptics: { supported: false, lastResult: null, vibrate: () => false, stop: () => {} },
    audio: { unlock: () => {}, setTone: () => {}, beep: () => {}, playEarcon: () => {}, state: 'locked' },
    speech: {
      speak: () => {},
      listen: () => Promise.reject(new Error('unsupported')),
      canSpeak: false,
      canListen: false,
    },
    diagramStore: new MemoryDiagramStore(),
  };
}

function snapshotA11y(container: HTMLElement) {
  const text = container.textContent ?? '';
  const a11yNodes = Array.from(container.querySelectorAll('[role], [aria-label]'))
    .filter((el) => el.closest('[aria-hidden="true"]') === null)
    .map((el) => ({
      tag: el.tagName,
      role: el.getAttribute('role'),
      ariaLabel: el.getAttribute('aria-label'),
    }));
  const nonHiddenCount = Array.from(container.querySelectorAll('*')).filter(
    (el) => el.closest('[aria-hidden="true"]') === null,
  ).length;
  return { text, a11yNodes, nonHiddenCount };
}

describe('T118b: Spooky past Start, Settings switch, Build preview', () => {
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
    _resetSpookySettingForTesting();
    act(() => root.unmount());
    container.remove();
  });

  it('SavedDiagrams renders aria-hidden spooky-scene only when spooky is on, with identical a11y tree', async () => {
    const renderSaved = async (spookyOn: boolean) => {
      _resetSpookySettingForTesting();
      setStoredSpookySetting(spookyOn);
      const drivers = makeDrivers();
      await act(async () => {
        root.render(
          <SavedDiagrams
            diagramStore={drivers.diagramStore}
            speech={drivers.speech}
            onOpen={() => {}}
            onBack={() => {}}
          />,
        );
        await Promise.resolve();
        await Promise.resolve();
      });
      const scene = container.querySelector('[data-testid="spooky-scene"]');
      const snap = snapshotA11y(container);
      return { scene, snap };
    };

    const off = await renderSaved(false);
    expect(off.scene).toBeNull();

    const on = await renderSaved(true);
    expect(on.scene).not.toBeNull();
    expect(on.scene!.getAttribute('aria-hidden')).toBe('true');

    expect(on.snap.text).toBe(off.snap.text);
    expect(on.snap.a11yNodes).toEqual(off.snap.a11yNodes);
    expect(on.snap.nonHiddenCount).toBe(off.snap.nonHiddenCount);
  });

  it('LabSettings spooky switch has role="switch" and appearance: none in settings.css', () => {
    setStoredSpookySetting(true);
    act(() => {
      root.render(<LabSettings open onClose={() => {}} />);
    });

    const sw = container.querySelector<HTMLInputElement>('#lab-settings-spooky-switch');
    expect(sw).not.toBeNull();
    expect(sw!.getAttribute('role')).toBe('switch');

    const cleanSettings = stripComments(settingsCss);
    expect(cleanSettings).toMatch(/#lab-settings-spooky-switch\s*\{[^}]*appearance\s*:\s*none/s);
  });

  it('Build renders one aria-hidden svg.gt-build__preview and adds a circle when pinning a point', () => {
    const drivers = makeDrivers();
    act(() => {
      root.render(<Build drivers={drivers} onBack={() => {}} />);
    });

    const svgs = container.querySelectorAll<SVGSVGElement>('svg.gt-build__preview');
    expect(svgs.length).toBe(1);
    const svg = svgs[0]!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect((svg.textContent ?? '').trim()).toBe('');

    const beforeCircles = svg.querySelectorAll('circle').length;

    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('button'));
    const pinBtn = buttons.find((b) => b.getAttribute('aria-label') === t('build.pin'));
    expect(pinBtn).toBeDefined();

    act(() => {
      pinBtn!.click();
    });

    const afterCircles = svg.querySelectorAll('circle').length;
    expect(afterCircles).toBe(beforeCircles + 1);
  });

  it('spooky.css sets .gt-spooky-host-eyes width to 48px and contains no hex or functional colour literals', () => {
    const cleanSpooky = stripComments(spookyCss);
    expect(cleanSpooky).toMatch(/\.gt-spooky-host-eyes\s*\{[^}]*width\s*:\s*48px/s);
    expect(cleanSpooky).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(cleanSpooky).not.toMatch(/\b(?:rgb|rgba|hsl|hsla|oklch|oklab)\s*\(/i);
  });
});
