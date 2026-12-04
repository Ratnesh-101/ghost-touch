// @vitest-environment jsdom
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import triangleJson from '../public/samples/triangle.json';
import type { DiagramScene } from '../src/core/scene';
import { setLang } from '../src/i18n';
import { setupRigEnv, teardownRigEnv, withExplore } from './support/exploreRig';

const triangle = triangleJson as unknown as DiagramScene;
const FORBIDDEN_WORDS = /\b(verified|correct|checked|approved)\b/i;

describe('T114: Help explains touch, TalkBack, and tactile legend', () => {
  beforeEach(() => {
    setupRigEnv();
    setLang('en');
  });

  afterEach(() => {
    setLang('en');
    teardownRigEnv();
  });

  it('en Help speaks TalkBack gesture and tactile legend without haptics or tone', async () => {
    await withExplore({ scene: triangle }, (rig) => {
      const helpBtn = rig.container.querySelector<HTMLButtonElement>('.gt-explore__help');
      expect(helpBtn).not.toBeNull();
      rig.clearCalls();

      act(() => {
        helpBtn!.click();
      });

      const spoken = rig.spoken();
      expect(spoken).toHaveLength(1);
      const text = spoken[0]!;
      expect(text).toContain('double-tap and hold');
      expect(text).toContain('buzz');
      expect(text).toContain('corner');
      expect(text).toContain('tone');
      expect(text).not.toMatch(FORBIDDEN_WORDS);

      expect(rig.vibrations()).toHaveLength(0);
      expect(rig.tones()).toHaveLength(0);
    });
  });

  it('hi Help includes TalkBack guidance and no forbidden words', async () => {
    setLang('hi');
    await withExplore({ scene: triangle }, (rig) => {
      const helpBtn = rig.container.querySelector<HTMLButtonElement>('.gt-explore__help');
      expect(helpBtn).not.toBeNull();
      rig.clearCalls();

      act(() => {
        helpBtn!.click();
      });

      const spoken = rig.spoken();
      expect(spoken).toHaveLength(1);
      const text = spoken[0]!;
      expect(text).toContain('स्क्रीन रीडर');
      expect(text).not.toMatch(FORBIDDEN_WORDS);
    });
  });

  it('gu Help includes TalkBack guidance and no forbidden words', async () => {
    setLang('gu');
    await withExplore({ scene: triangle }, (rig) => {
      const helpBtn = rig.container.querySelector<HTMLButtonElement>('.gt-explore__help');
      expect(helpBtn).not.toBeNull();
      rig.clearCalls();

      act(() => {
        helpBtn!.click();
      });

      const spoken = rig.spoken();
      expect(spoken).toHaveLength(1);
      const text = spoken[0]!;
      expect(text).toContain('સ્ક્રીન રીડર');
      expect(text).not.toMatch(FORBIDDEN_WORDS);
    });
  });
});
