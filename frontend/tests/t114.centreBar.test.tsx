// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import barchartJson from '../public/samples/barchart.json';
import sineJson from '../public/samples/sine.json';
import type { DiagramScene } from '../src/core/scene';
import { SIZE, setupRigEnv, teardownRigEnv, withExplore } from './support/exploreRig';

const barchart = barchartJson as unknown as DiagramScene;
const sine = sineJson as unknown as DiagramScene;

const singleBarScene: DiagramScene = {
  version: 1,
  kind: 'bar_chart',
  title: 'Single bar',
  points: [],
  segments: [],
  polylines: [],
  bars: [
    {
      id: 'mid',
      x0: 0.35,
      x1: 0.65,
      y_top: 0.2,
      y_base: 0.9,
      label: 'Mid',
      value: 7,
    },
  ],
  axes: { x_axis_y: 0.95, y_axis_x: 0.05 },
};

describe('T114: first centre touch names the bar', () => {
  beforeEach(setupRigEnv);
  afterEach(teardownRigEnv);

  it('bar edge at centre: speaks "Q2, 25" first, never "Centre.", and does not repeat "Q2" on dwell', async () => {
    await withExplore({ scene: barchart }, (rig) => {
      rig.clearCalls();
      rig.down(SIZE / 2, SIZE / 2);

      const utterances = rig.spoken();
      expect(utterances[0]).toBe('Q2, 25');
      for (const u of utterances) {
        expect(u.startsWith('Centre')).toBe(false);
      }

      rig.advance(1500);
      const laterUtterances = rig.spoken().slice(utterances.length);
      expect(laterUtterances).not.toContain('Q2');
    });
  });

  it('inside a bar at centre: speaks "Mid, 7" first without "Centre."', async () => {
    await withExplore({ scene: singleBarScene }, (rig) => {
      rig.clearCalls();
      rig.down(SIZE / 2, SIZE / 2);

      expect(rig.spoken()[0]).toBe('Mid, 7');
    });
  });

  it('quick tap on bar sample still names the bar first and calls stopSpeaking after lift', async () => {
    await withExplore({ scene: barchart }, (rig) => {
      rig.clearCalls();
      rig.down(SIZE / 2, SIZE / 2);
      rig.setSpeaking(true);
      rig.advance(50);
      rig.up(SIZE / 2, SIZE / 2);
      rig.advance(400);

      expect(rig.spoken()[0]?.startsWith('Q2')).toBe(true);
      expect(rig.stopSpeaking).toHaveBeenCalled();
    });
  });

  it('regression guard: sine sample at centre speaks "Centre." on first hold and not on second hold', async () => {
    await withExplore({ scene: sine }, (rig) => {
      rig.clearCalls();
      rig.down(SIZE / 2, SIZE / 2);
      expect(rig.spoken()[0]?.startsWith('Centre.')).toBe(true);

      rig.up(SIZE / 2, SIZE / 2);
      rig.clearCalls();
      rig.down(SIZE / 2, SIZE / 2);
      for (const u of rig.spoken()) {
        expect(u.startsWith('Centre.')).toBe(false);
      }
    });
  });

  it('haptics unchanged: bar-edge and bar-interior centre holds emit the exact expected vibrate calls', async () => {
    await withExplore({ scene: barchart }, (rig) => {
      rig.clearCalls();
      rig.down(SIZE / 2, SIZE / 2);
      expect(rig.vibrations()).toEqual([[25], [80]]);
    });

    await withExplore({ scene: singleBarScene }, (rig) => {
      rig.clearCalls();
      rig.down(SIZE / 2, SIZE / 2);
      expect(rig.vibrations()).toEqual([[25]]);
    });
  });
});
