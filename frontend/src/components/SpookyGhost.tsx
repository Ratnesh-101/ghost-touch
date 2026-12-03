/**
 * SpookyGhost — decorative Frankenstein creature head for Halloween layer (Requirement 56, T105).
 *
 * Decorative only:
 *  - aria-hidden="true", focusable="false"
 *  - No text tags, no title, no desc, no focusable elements
 *  - Stroke and fill via currentColor and CSS tokens only (zero hex or rgb colour literals)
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
        viewBox="0 0 240 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        {/* Neck bolts */}
        <rect
          x="64"
          y="70"
          width="12"
          height="10"
          fill="var(--gt-spooky-bolt)"
          className="gt-spooky-ghost__bolt"
        />
        <rect
          x="164"
          y="68"
          width="12"
          height="10"
          fill="var(--gt-spooky-bolt)"
          className="gt-spooky-ghost__bolt"
        />

        {/* Crooked flat-topped head */}
        <path
          className="gt-spooky-ghost__head"
          d="M78 22 L162 14 L166 74 Q164 96 144 100 L98 100 Q78 96 76 76 Z"
          fill="var(--gt-spooky-silhouette)"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Jagged hair fringe */}
        <path
          d="M78 22 L90 34 L98 20 L110 32 L120 16 L132 30 L142 15 L152 28 L162 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Forehead scar with 5 perpendicular cross stitches */}
        <path
          className="gt-spooky-ghost__scar"
          d="M96 40 L148 34 M104 35 L105 43 M114 34 L115 42 M124 33 L125 41 M134 32 L135 40 M142 31 L143 39"
          stroke="var(--gt-spooky-stitch)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Eye sockets */}
        <path
          d="M86 68 Q100 58 114 68 Q100 77 86 68 Z"
          fill="var(--gt-spooky-socket)"
        />
        <path
          d="M131 66 Q141 60 151 66 Q141 71 131 66 Z"
          fill="var(--gt-spooky-socket)"
        />

        {/* Mismatched slit eyes */}
        <g className="gt-spooky-ghost__eyes">
          <circle cx="100" cy="68" r="6.2" fill="var(--gt-spooky-eyes)" />
          <ellipse cx="100" cy="68" rx="1.5" ry="5.4" fill="var(--gt-spooky-silhouette)" />
          <circle cx="141" cy="66" r="4.2" fill="var(--gt-spooky-eyes)" />
          <ellipse cx="141" cy="66" rx="1.1" ry="3.7" fill="var(--gt-spooky-silhouette)" />
        </g>

        {/* Stitched grimace mouth */}
        <path
          d="M104 86 Q120 82 138 87 M110 81 L110 89 M117 80 L117 88 M125 81 L125 89 M132 82 L132 90"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
