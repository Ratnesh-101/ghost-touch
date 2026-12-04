import { useEffect, useState, useSyncExternalStore, type JSX } from 'react';
import { isSpookyActive, subscribeSpooky } from '../config/features';

export const HOST_IDLE_MS = 20000;
export const HOST_WAKE_MS = 2400;

export function SpookyHostEyes(): JSX.Element | null {
  const active = useSyncExternalStore(subscribeSpooky, isSpookyActive, isSpookyActive);
  const [state, setState] = useState<'wake' | 'rest'>('wake');

  useEffect(() => {
    if (!active) return;
    let down = 0;
    let idle = 0;
    let end = 0;
    const wake = () => {
      setState('wake');
      window.clearTimeout(end);
      end = window.setTimeout(() => setState('rest'), HOST_WAKE_MS);
    };
    const arm = () => {
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        if (down === 0) {
          wake();
          arm();
        }
      }, HOST_IDLE_MS);
    };
    const onDown = () => {
      down++;
      window.clearTimeout(end);
      setState('rest');
      window.clearTimeout(idle);
    };
    const onUp = () => {
      down = Math.max(0, down - 1);
      if (down === 0) arm();
    };
    wake();
    arm();
    document.addEventListener('pointerdown', onDown, { capture: true, passive: true });
    document.addEventListener('pointerup', onUp, { capture: true, passive: true });
    document.addEventListener('pointercancel', onUp, { capture: true, passive: true });
    return () => {
      window.clearTimeout(idle);
      window.clearTimeout(end);
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('pointerup', onUp, true);
      document.removeEventListener('pointercancel', onUp, true);
    };
  }, [active]);

  if (!active) return null;

  return (
    <svg
      className="gt-spooky-host-eyes"
      data-state={state}
      data-testid="spooky-host-eyes"
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse className="gt-spooky-host-eyes__eye" cx="15" cy="19" rx="7.5" ry="5.5" />
      <ellipse className="gt-spooky-host-eyes__eye" cx="33" cy="19" rx="7.5" ry="5.5" />
      <circle className="gt-spooky-host-eyes__pupil" cx="15" cy="19" r="2.8" />
      <circle className="gt-spooky-host-eyes__pupil" cx="33" cy="19" r="2.8" />
    </svg>
  );
}
