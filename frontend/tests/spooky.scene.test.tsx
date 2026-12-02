// @vitest-environment jsdom
/**
 * Spooky lab, decorative night scene backdrop (Requirement 56, T100).
 * Verifies SpookyScene renders nothing when off (Settings switch or VITE_FEATURE_SPOOKY="0"),
 * and when on is aria-hidden, text-free, focus-free, and free of colour literals on Start, Capture, and WakeIntro.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SpookyScene } from '../src/components/SpookyScene';
import { WakeIntro } from '../src/components/start/WakeIntro';
import { _resetSpookySettingForTesting, setStoredSpookySetting } from '../src/config/features';
import { MemoryDiagramStore, type Drivers, type SpeechRateSetting } from '../src/drivers';
import { Capture } from '../src/screens/Capture';
import { Start } from '../src/screens/Start';

function createMockDrivers(): Drivers {
  return {
    haptics: { supported: true, lastResult: null, vibrate: vi.fn(), stop: vi.fn() },
    audio: { unlock: vi.fn(), setTone: vi.fn(), beep: vi.fn(), playEarcon: vi.fn(), state: 'locked' },
    speech: {
      speak: vi.fn(),
      listen: vi.fn(),
      canSpeak: true,
      canListen: true,
      getRate: vi.fn((): SpeechRateSetting => 'normal'),
      setRate: vi.fn(),
    },
    diagramStore: new MemoryDiagramStore(),
  };
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  vi.unstubAllEnvs();
  _resetSpookySettingForTesting();
  act(() => root.unmount());
  container.remove();
});

describe('SpookyScene component', () => {
  it('is aria-hidden, text-free, has no focusable/role/title/desc elements, and is hidden by default', () => {
    act(() => root.render(<SpookyScene />));
    const scene = container.querySelector<HTMLElement>('[data-testid="spooky-scene"]');
    expect(scene).not.toBeNull();
    expect(scene!.getAttribute('aria-hidden')).toBe('true');
    expect(scene!.tagName).toBe('SPAN');
    expect(scene!.style.display).toBe('none');
    expect((scene!.textContent ?? '').trim()).toBe('');
    expect(scene!.querySelector('title, desc, [role], a, button, input, select, textarea, [tabindex]')).toBeNull();

    const svgs = scene!.querySelectorAll('svg');
    expect(svgs.length).toBeGreaterThanOrEqual(8);
    for (const svg of svgs) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
    }
  });

  it('renders nothing when the Settings switch is off or VITE_FEATURE_SPOOKY is "0", and follows the switch live', () => {
    act(() => root.render(<SpookyScene />));
    expect(container.querySelector('[data-testid="spooky-scene"]')).not.toBeNull();

    act(() => setStoredSpookySetting(false));
    expect(container.querySelector('[data-testid="spooky-scene"]')).toBeNull();
    expect(container.innerHTML).toBe('');

    act(() => setStoredSpookySetting(true));
    expect(container.querySelector('[data-testid="spooky-scene"]')).not.toBeNull();

    vi.stubEnv('VITE_FEATURE_SPOOKY', '0');
    act(() => root.render(<SpookyScene />));
    expect(container.querySelector('[data-testid="spooky-scene"]')).toBeNull();
    expect(container.innerHTML).toBe('');
  });

  it('uses no colour literals (all colours come from var(--gt-...) tokens)', () => {
    act(() => root.render(<SpookyScene />));
    const html = container.innerHTML;
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(html).not.toMatch(/rgba?\(|hsla?\(/);
  });
});

describe('SpookyScene integration on Start, Capture, and WakeIntro', () => {
  it('renders inside Start as aria-hidden phrasing content without adding controls', () => {
    act(() => root.render(<Start drivers={createMockDrivers()} onBegin={() => undefined} />));
    const buttons = container.querySelectorAll('button');
    expect(buttons.length).toBe(1);
    const scene = container.querySelector<HTMLElement>('[data-testid="spooky-scene"]');
    expect(scene).not.toBeNull();
    expect(scene!.getAttribute('aria-hidden')).toBe('true');
    expect(buttons[0]!.contains(scene!)).toBe(true);
    expect(container.querySelectorAll('a, input, select, textarea, [tabindex]').length).toBe(0);
  });

  it('renders inside Capture when spooky is active and renders nothing when off', () => {
    act(() =>
      root.render(
        <Capture
          drivers={createMockDrivers()}
          initialStatus="Ready"
          onScene={() => undefined}
        />,
      ),
    );
    const scene = container.querySelector<HTMLElement>('[data-testid="spooky-scene"]');
    expect(scene).not.toBeNull();
    expect(scene!.getAttribute('aria-hidden')).toBe('true');

    act(() => setStoredSpookySetting(false));
    expect(container.querySelector('[data-testid="spooky-scene"]')).toBeNull();
  });

  it('renders inside WakeIntro when spooky is active and renders nothing when off', () => {
    act(() =>
      root.render(
        <WakeIntro
          drivers={createMockDrivers()}
          greetingHeard={true}
          onDone={() => undefined}
        />,
      ),
    );
    const scene = container.querySelector<HTMLElement>('[data-testid="spooky-scene"]');
    expect(scene).not.toBeNull();
    expect(scene!.getAttribute('aria-hidden')).toBe('true');

    act(() => setStoredSpookySetting(false));
    expect(container.querySelector('[data-testid="spooky-scene"]')).toBeNull();
  });
});
