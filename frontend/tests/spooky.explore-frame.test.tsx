// @vitest-environment jsdom
/**
 * SpookyExploreFrame unit tests (T105).
 * Decorative frame behind Explore content:
 *  - Returns null when spooky setting is off
 *  - aria-hidden="true", no text nodes, no focusable elements, no <title>
 *  - Zero colour literals
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SpookyExploreFrame } from '../src/components/SpookyExploreFrame';
import { _resetSpookySettingForTesting, setStoredSpookySetting } from '../src/config/features';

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

describe('SpookyExploreFrame component', () => {
  it('renders null when spooky setting is off', () => {
    _resetSpookySettingForTesting();
    setStoredSpookySetting(false);
    act(() => root.render(<SpookyExploreFrame />));
    expect(container.querySelector('[data-testid="spooky-explore-frame"]')).toBeNull();
    expect(container.innerHTML).toBe('');
  });

  it('renders with aria-hidden, no text nodes, no focusable elements and no <title> when on', () => {
    _resetSpookySettingForTesting();
    setStoredSpookySetting(true);
    act(() => root.render(<SpookyExploreFrame />));
    const frame = container.querySelector<HTMLElement>('[data-testid="spooky-explore-frame"]');
    expect(frame).not.toBeNull();
    expect(frame!.getAttribute('aria-hidden')).toBe('true');
    expect((frame!.textContent ?? '').trim()).toBe('');
    expect(frame!.querySelector('title, desc, a, button, input, select, textarea, [tabindex]')).toBeNull();
    for (const svg of frame!.querySelectorAll('svg')) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
    }
  });

  it('uses no colour literals (tokens only)', () => {
    _resetSpookySettingForTesting();
    setStoredSpookySetting(true);
    act(() => root.render(<SpookyExploreFrame />));
    const html = container.innerHTML;
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(html).not.toMatch(/rgba?\(|hsla?\(/);
  });
});
