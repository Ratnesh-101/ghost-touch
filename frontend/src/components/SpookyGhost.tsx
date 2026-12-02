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
        {/* Soft moon halo behind the ghost sheet */}
        <circle
          className="gt-spooky-ghost__moon"
          cx="50"
          cy="52"
          r="44"
          fill="currentColor"
          fillOpacity="0.14"
        />

        {/* Ghost sheet shape: billowing arms and ragged tattered hem */}
        <path
          className="gt-spooky-ghost__sheet"
          d="M 50 18 C 34 18 25 32 24 52 C 20 55 15 61 16 67 C 17 71 22 69 25 66 L 24 94 L 33 85 L 41 96 L 50 86 L 59 96 L 67 85 L 76 94 L 75 66 C 78 69 83 71 84 67 C 85 61 80 55 76 52 C 75 32 66 18 50 18 Z"
          fill="currentColor"
          fillOpacity="0.38"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Characterful face: slanted brows/eyes, spooky mouth, tiny forehead stitch */}
        <ellipse cx="42" cy="44" rx="4.2" ry="5.5" fill="currentColor" fillOpacity="0.95" />
        <ellipse cx="58" cy="44" rx="4.2" ry="5.5" fill="currentColor" fillOpacity="0.95" />
        <path
          d="M 43 58 Q 50 66 57 58 Q 50 61 43 58 Z"
          fill="currentColor"
          fillOpacity="0.88"
        />
        <path
          d="M 56 28 L 64 33 M 58 32 L 62 29"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
      </svg>
    </span>
  );
}
