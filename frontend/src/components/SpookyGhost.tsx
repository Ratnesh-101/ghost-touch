/**
 * SpookyGhost — small decorative inline SVG ghost for Halloween layer (Requirement 56).
 *
 * Decorative only:
 *  - aria-hidden="true", focusable="false"
 *  - No text tags, no title, no desc, no focusable elements
 *  - Stroke and fill via currentColor only (zero hex or rgb colour literals)
 *  - Rendered with data-testid="spooky-ghost" and className="gt-spooky-ghost"
 *  - Hidden by default via inline style display: none, overridden by html.gt-spooky rule
 */

import { useSyncExternalStore, type JSX } from 'react';
import { isSpookyActive, subscribeSpooky } from '../config/features';

export interface SpookyGhostProps {
  className?: string;
}

export function SpookyGhost({ className = '' }: SpookyGhostProps): JSX.Element | null {
  // Rendered only while the spooky layer is active, so with it off no decorative element exists.
  const active = useSyncExternalStore(subscribeSpooky, isSpookyActive, isSpookyActive);
  if (!active) return null;
  const classes = className ? `gt-spooky-ghost ${className}` : 'gt-spooky-ghost';

  return (
    <span
      className={classes}
      aria-hidden="true"
      data-testid="spooky-ghost"
      style={{ display: 'none' }}
    >
      <svg
        className="gt-spooky-ghost__svg"
        viewBox="0 0 100 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        {/* Faint moon disc behind the ghost sheet */}
        <circle
          className="gt-spooky-ghost__moon"
          cx="50"
          cy="50"
          r="42"
          fill="currentColor"
          fillOpacity="0.08"
        />

        {/* Ghost sheet shape: rounded head and wavy hem */}
        <path
          className="gt-spooky-ghost__sheet"
          d="M 28 80 C 28 42 38 24 50 24 C 62 24 72 42 72 80 C 66 76 62 82 57 78 C 52 74 48 82 43 78 C 38 74 34 81 28 80 Z"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Two eyes */}
        <circle cx="43" cy="44" r="3.5" fill="currentColor" />
        <circle cx="57" cy="44" r="3.5" fill="currentColor" />
      </svg>
    </span>
  );
}
