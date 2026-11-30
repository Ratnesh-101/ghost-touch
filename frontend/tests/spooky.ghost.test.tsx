// @vitest-environment jsdom
/**
 * Spooky lab, decorative ghost on Start (Requirement 56, task 97).
 * The ghost is decoration only: hidden from assistive technology, never focusable, no text,
 * hidden unless html.gt-spooky is active, and it must not change any accessible name.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SpookyGhost } from '../src/components/SpookyGhost';
import { _resetSpookySettingForTesting, setStoredSpookySetting } from '../src/config/features';
import { MemoryDiagramStore, type Drivers, type SpeechRateSetting } from '../src/drivers';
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
  _resetSpookySettingForTesting();
  act(() => root.unmount());
  container.remove();
});

describe('SpookyGhost component', () => {
  it('is aria-hidden, text-free, has no focusable element and is hidden by default', () => {
    act(() => root.render(<SpookyGhost />));
    const ghost = container.querySelector<HTMLElement>('[data-testid="spooky-ghost"]');
    expect(ghost).not.toBeNull();
    expect(ghost!.getAttribute('aria-hidden')).toBe('true');
    expect(ghost!.tagName).toBe('SPAN');
    expect(ghost!.style.display).toBe('none');
    expect((ghost!.textContent ?? '').trim()).toBe('');
    expect(ghost!.querySelector('title, desc, a, button, input, [tabindex]')).toBeNull();
    const svg = ghost!.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('focusable')).toBe('false');
  });

  it('renders nothing when the Settings switch is off, and follows the switch live', () => {
    act(() => root.render(<SpookyGhost />));
    expect(container.querySelector('[data-testid="spooky-ghost"]')).not.toBeNull();
    act(() => setStoredSpookySetting(false));
    expect(container.querySelector('[data-testid="spooky-ghost"]')).toBeNull();
    expect(container.innerHTML).toBe('');
    act(() => setStoredSpookySetting(true));
    expect(container.querySelector('[data-testid="spooky-ghost"]')).not.toBeNull();
  });

  it('uses no colour literals (colour comes from currentColor and tokens)', () => {
    act(() => root.render(<SpookyGhost />));
    const html = container.innerHTML;
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(html).not.toMatch(/rgba?\(|hsla?\(/);
  });
});

describe('Start screen with the ghost', () => {
  it('renders the ghost as aria-hidden decoration without adding a control or changing names', () => {
    act(() => root.render(<Start drivers={createMockDrivers()} onBegin={() => undefined} />));
    const buttons = container.querySelectorAll('button');
    expect(buttons.length).toBe(1);
    const label = buttons[0]!.getAttribute('aria-label') ?? '';
    expect(label.length).toBeGreaterThan(0);
    const ghost = container.querySelector<HTMLElement>('[data-testid="spooky-ghost"]');
    expect(ghost).not.toBeNull();
    expect(ghost!.getAttribute('aria-hidden')).toBe('true');
    // The ghost sits inside the single Start button, so it must be valid phrasing content.
    expect(buttons[0]!.contains(ghost!)).toBe(true);
    expect(ghost!.tagName).toBe('SPAN');
    // No new focusable element anywhere on Start.
    expect(container.querySelectorAll('a, input, select, textarea, [tabindex]').length).toBe(0);
  });
});
