/**
 * Motion driver — the only module that touches `window.matchMedia`, `Element.animate`,
 * and `performance.mark` for the Wake intro (Requirement 57).
 */
import type { IntroAnim, MotionDriver, MotionHandle } from '../flow/introTypes';

/** Returns true when the user prefers reduced motion; never throws. */
export function prefersReducedMotion(): boolean {
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches === true;
    }
  } catch {
    // matchMedia unavailable or restricted
  }
  return false;
}

const NOOP_HANDLE: MotionHandle = {
  cancel(): void {
    // no-op when Web Animations API is unavailable
  },
};

/** Web Animations API driver; a safe no-op when `el.animate` is missing or throws. */
export const webMotionDriver: MotionDriver = {
  animate(el: Element, anim: IntroAnim): MotionHandle {
    try {
      if (typeof el.animate !== 'function') {
        return NOOP_HANDLE;
      }
      const animation = el.animate(anim.keyframes, {
        duration: anim.durationMs,
        delay: anim.delayMs,
        iterations: 1,
        easing: anim.easing,
        fill: 'forwards',
      });
      return {
        cancel(): void {
          try {
            animation.cancel();
          } catch {
            // Animation already finished or unavailable
          }
        },
      };
    } catch {
      return NOOP_HANDLE;
    }
  },
};

/** Records a Performance mark when the Wake intro starts; never throws. */
export function markIntroStart(): void {
  try {
    if (typeof performance !== 'undefined' && typeof performance.mark === 'function') {
      performance.mark('gt-intro-start');
    }
  } catch {
    // performance.mark unavailable or restricted
  }
}
