/** Decorative "back" chevron for top-bar Back buttons (T113). Never part of the accessible name. */
import type { JSX } from 'react';

export function BackChevron(): JSX.Element {
  return (
    <svg className="gt-topbar__chevron" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
