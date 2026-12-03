/**
 * SpookyScene — decorative Frankenstein laboratory night backdrop (Requirement 56, T100).
 *
 * Decorative only:
 *  - Returns null when isSpookyActive() is false (spooky off or VITE_FEATURE_SPOOKY="0").
 *  - aria-hidden="true", focusable="false", pointer-events: none (via CSS).
 *  - Phrasing content only (span + svg) so it is valid inside Start's <button>.
 *  - No text nodes, no title, no desc, no role, no focusable elements.
 *  - All colours via CSS custom properties (var(--gt-spooky-...)) — zero colour literals.
 */

import { useSyncExternalStore, type JSX } from 'react';
import { isSpookyActive, subscribeSpooky } from '../config/features';

export interface SpookySceneProps {
  className?: string;
}

const BAT_PATH =
  'M 32 16 C 29 10 26 9 25 12 C 23 11 21 12 20 14 C 14 7 6 7 1 13 C 6 14 9 17 10 21 C 14 18 18 19 21 22 C 24 19 28 19 30 22 C 31 20 31 18 32 18 C 33 18 33 20 34 22 C 36 19 40 19 43 22 C 46 19 50 18 54 21 C 55 17 58 14 63 13 C 58 7 50 7 44 14 C 43 12 41 11 39 12 C 38 9 35 10 32 16 Z';

export function SpookyScene({ className = '' }: SpookySceneProps): JSX.Element | null {
  const active = useSyncExternalStore(subscribeSpooky, isSpookyActive, isSpookyActive);
  if (!active) return null;

  const classes = className ? `gt-spooky-scene ${className}` : 'gt-spooky-scene';

  return (
    <span
      className={classes}
      aria-hidden="true"
      data-testid="spooky-scene"
      style={{ display: 'none' }}
    >
      {/* Night sky tint and darker edge vignette */}
      <span className="gt-spooky-scene__vignette" />

      {/* Large pale full moon with soft halo in upper corner */}
      <svg
        className="gt-spooky-scene__moon"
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

      {/* Top-left corner cobweb */}
      <svg
        className="gt-spooky-scene__web gt-spooky-scene__web--left"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M 0 0 L 112 18 M 0 0 L 96 56 M 0 0 L 66 94 M 0 0 L 22 114"
          stroke="var(--gt-spooky-web)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M 28 5 Q 24 18 16 24 Q 10 28 5 29 M 56 9 Q 46 32 33 44 Q 20 55 11 58 M 86 14 Q 72 48 52 68 Q 32 84 17 88"
          stroke="var(--gt-spooky-web)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      {/* Top-right corner cobweb */}
      <svg
        className="gt-spooky-scene__web gt-spooky-scene__web--right"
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

      {/* Three bats of different sizes */}
      <svg
        className="gt-spooky-scene__bat gt-spooky-scene__bat--1"
        data-ambient="ambBat1"
        viewBox="0 0 64 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d={BAT_PATH}
          fill="var(--gt-spooky-bat)"
          stroke="var(--gt-spooky-bat-edge)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        className="gt-spooky-scene__bat gt-spooky-scene__bat--2"
        data-ambient="ambBat2"
        viewBox="0 0 64 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d={BAT_PATH}
          fill="var(--gt-spooky-bat)"
          stroke="var(--gt-spooky-bat-edge)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        className="gt-spooky-scene__bat gt-spooky-scene__bat--3"
        data-ambient="ambBat3"
        viewBox="0 0 64 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d={BAT_PATH}
          fill="var(--gt-spooky-bat)"
          stroke="var(--gt-spooky-bat-edge)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>

      {/* Bottom silhouette: ragged hill, crooked lab tower with lightning-rod antenna, and plain tombstones */}
      <svg
        className="gt-spooky-scene__silhouette"
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        {/* Lightning-rod antenna (no lightning) */}
        <path
          d="M 46 28 L 48 6 M 43 13 L 52 12"
          stroke="var(--gt-spooky-silhouette-edge)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Crooked laboratory tower + ragged hill + crooked tombstones (no text) */}
        <path
          d="M 0 120 L 0 88 L 24 82 L 30 42 L 24 40 L 47 26 L 68 40 L 62 42 L 66 84 Q 115 72 175 88 Q 230 100 286 84 L 292 66 Q 299 58 306 66 L 310 83 L 324 82 L 328 62 L 336 61 L 341 80 L 355 78 L 359 64 Q 366 57 373 64 L 377 80 L 400 84 L 400 120 Z"
          fill="var(--gt-spooky-silhouette)"
          stroke="var(--gt-spooky-silhouette-edge)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Tiny arched lab window in the crooked tower */}
        <path
          d="M 43 60 L 43 52 Q 47 47 51 52 L 51 60 Z"
          fill="var(--gt-spooky-tower-window)"
        />
      </svg>

      {/* Two pairs of glowing eyes in the dark lower corners */}
      <svg
        className="gt-spooky-scene__eyes gt-spooky-scene__eyes--left"
        viewBox="0 0 44 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M 3 7 Q 10 3 18 10 Q 10 13 3 7 Z" fill="var(--gt-spooky-eyes)" />
        <path d="M 41 7 Q 34 3 26 10 Q 34 13 41 7 Z" fill="var(--gt-spooky-eyes)" />
      </svg>

      <svg
        className="gt-spooky-scene__eyes gt-spooky-scene__eyes--right"
        viewBox="0 0 44 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M 3 7 Q 10 3 18 10 Q 10 13 3 7 Z" fill="var(--gt-spooky-eyes)" />
        <path d="M 41 7 Q 34 3 26 10 Q 34 13 41 7 Z" fill="var(--gt-spooky-eyes)" />
      </svg>

      {/* Two-layer drifting fog near the bottom */}
      <span className="gt-spooky-scene__fog-back" />
      <span className="gt-spooky-scene__fog-front" />
    </span>
  );
}
