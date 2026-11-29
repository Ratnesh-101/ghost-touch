// @vitest-environment jsdom
/**
 * Requirement 55 (Ghost Hunt on Walk), Lane L3 oracles on the real `Explore` screen.
 *
 * Flag off (VITE_FEATURE_HUNT unset or not "1"): no Ghost hunt button, the Walk button is as before.
 * Flag on: tap Ghost hunt, hear the intro and the first prompt, touch the asked part, hear the
 * found line, say "next step", and finish the hunt.
 *
 * Touch points come from the core (`huntWalk`, `huntAnchorPoint`) on the 400 x 400 unit-square
 * canvas, the same mapping the Walk oracles use. Wording is built with `tf()` from the English table.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import triangleJson from '../public/samples/triangle.json';
import { huntAnchorPoint, huntWalk } from '../src/core/hunt';
import type { DiagramScene } from '../src/core/scene';
import { tf } from '../src/i18n';
import { setupRigEnv, teardownRigEnv, withExplore, type Rig } from './support/exploreRig';

const triangle = triangleJson as unknown as DiagramScene;
const SIDE = 400;

function buttonByTestId(rig: Rig, id: string): HTMLButtonElement | null {
  return rig.container.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`);
}

async function say(rig: Rig, phrase: string): Promise<void> {
  rig.openAsk();
  await rig.resolveListen(phrase);
  await rig.flush();
}

function rest(rig: Rig, p: { x: number; y: number }): void {
  rig.down(p.x, p.y);
  rig.advance(700);
  rig.up(p.x, p.y);
  rig.advance(600);
}

describe('Requirement 55: Ghost hunt button on Explore (lane L3)', () => {
  beforeEach(setupRigEnv);
  afterEach(() => {
    vi.unstubAllEnvs();
    teardownRigEnv();
  });

  it('flag off: no Ghost hunt button, the Walk button is still there', async () => {
    vi.stubEnv('VITE_FEATURE_HUNT', '');
    await withExplore({ scene: triangle }, (rig) => {
      expect(buttonByTestId(rig, 'explore-hunt')).toBeNull();
      expect(buttonByTestId(rig, 'explore-walk')).not.toBeNull();
      expect(rig.container.textContent ?? '').not.toMatch(/ghost hunt/i);
    });
  });

  it('flag set to something other than "1": no button', async () => {
    vi.stubEnv('VITE_FEATURE_HUNT', 'true');
    await withExplore({ scene: triangle }, (rig) => {
      expect(buttonByTestId(rig, 'explore-hunt')).toBeNull();
    });
  });

  it('flag on, Raw scene: huntWalk is null, so no button', async () => {
    vi.stubEnv('VITE_FEATURE_HUNT', '1');
    await withExplore({ scene: triangle, isRaw: true }, (rig) => {
      expect(buttonByTestId(rig, 'explore-hunt')).toBeNull();
    });
  });

  it('flag on: a labelled 48 px button; tap, find, next step, done', async () => {
    vi.stubEnv('VITE_FEATURE_HUNT', '1');
    const hunt = huntWalk(triangle, { raw: false });
    expect(hunt).not.toBeNull();
    const steps = hunt!.steps;
    await withExplore({ scene: triangle }, async (rig) => {
      const btn = buttonByTestId(rig, 'explore-hunt');
      expect(btn).not.toBeNull();
      expect(btn!.getAttribute('aria-label')).toBe('Ghost hunt');
      expect(btn!.style.minWidth).toBe('48px');
      expect(btn!.style.minHeight).toBe('48px');

      rig.clearCalls();
      act(() => btn!.click());
      const opening = rig.spoken().join(' ');
      expect(opening).toContain(tf('walk.hunt.intro', { count: String(steps.length) }));
      // a running hunt hides both the Ghost hunt and the Walk buttons
      expect(buttonByTestId(rig, 'explore-hunt')).toBeNull();
      expect(buttonByTestId(rig, 'explore-walk')).toBeNull();

      for (let i = 0; i < steps.length; i += 1) {
        const at = huntAnchorPoint(triangle, steps[i]!.anchor);
        expect(at).not.toBeNull();
        rig.clearCalls();
        rest(rig, { x: at!.x * SIDE, y: at!.y * SIDE });
        const heard = rig.spoken().join(' ');
        expect(heard).toContain('You caught');
        if (i < steps.length - 1) {
          rig.clearCalls();
          await say(rig, 'next step');
          expect(rig.spoken().join(' ')).not.toBe('');
        } else {
          expect(heard).toContain(tf('walk.hunt.done', { count: String(steps.length) }));
        }
      }
      // after the hunt the buttons come back
      expect(buttonByTestId(rig, 'explore-hunt')).not.toBeNull();
    });
  });
});
