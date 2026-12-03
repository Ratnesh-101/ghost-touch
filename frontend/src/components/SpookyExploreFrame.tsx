/**
 * SpookyExploreFrame — decorative Halloween frame behind Explore content (T105).
 *
 * Decorative only:
 *  - Returns null when isSpookyActive() is false (spooky off or VITE_FEATURE_SPOOKY="0").
 *  - aria-hidden="true", focusable="false", pointer-events: none (via CSS).
 *  - Sits behind Explore content (z-index: -1) and outside the canvas rectangle.
 *  - No text nodes, no title, no desc, no role, no focusable elements.
 *  - All colours via CSS custom properties (var(--gt-spooky-...)) — zero colour literals.
 */

import { useSyncExternalStore, type JSX } from 'react';
import { isSpookyActive, subscribeSpooky } from '../config/features';

export function SpookyExploreFrame(): JSX.Element | null {
  const active = useSyncExternalStore(subscribeSpooky, isSpookyActive, isSpookyActive);
  if (!active) return null;

  return (
    <div
      className="gt-spooky-frame"
      aria-hidden="true"
      data-testid="spooky-explore-frame"
      style={{ display: 'none' }}
    >
      <span className="gt-spooky-frame__fog gt-spooky-frame__fog--top" />
      <span className="gt-spooky-frame__fog gt-spooky-frame__fog--bottom" />

      <svg
        className="gt-spooky-frame__moon"
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="80" cy="80" r="76" fill="var(--gt-spooky-moon-halo)" />
        <circle cx="80" cy="80" r="56" fill="var(--gt-spooky-moon-halo)" />
        <circle cx="80" cy="80" r="42" fill="var(--gt-spooky-moon-disc)" />
        <circle cx="66" cy="68" r="7" fill="var(--gt-spooky-moon-crater)" />
        <circle cx="93" cy="76" r="5" fill="var(--gt-spooky-moon-crater)" />
        <circle cx="76" cy="96" r="6" fill="var(--gt-spooky-moon-crater)" />
      </svg>

      <svg
        className="gt-spooky-frame__web"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M 120 0 L 8 18 M 120 0 L 24 56 M 120 0 L 54 94 M 120 0 L 98 114"
          stroke="var(--gt-spooky-web)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M 92 5 Q 96 18 104 24 Q 110 28 115 29 M 64 9 Q 74 32 87 44 Q 100 55 109 58 M 34 14 Q 48 48 68 68 Q 88 84 103 88"
          stroke="var(--gt-spooky-web)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      <svg
        className="gt-spooky-frame__eyes"
        viewBox="0 0 40 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <ellipse cx="10" cy="6" rx="4" ry="2.4" fill="var(--gt-spooky-eyes)" />
        <ellipse cx="30" cy="6" rx="4" ry="2.4" fill="var(--gt-spooky-eyes)" />
      </svg>
    </div>
  );
}
