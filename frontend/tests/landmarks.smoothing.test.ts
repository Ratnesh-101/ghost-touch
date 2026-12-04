/**
 * Guards for the S1 fixes in core/landmarks.ts: smoothing short curves must not flatten real peaks,
 * and the sine sample keeps its counts with no "about".
 */
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { findLandmarks } from '../src/core/landmarks';
import type { DiagramScene } from '../src/core/scene';
import sineJson from '../public/samples/sine.json';
import { runs } from './support/runs';

const sine = sineJson as unknown as DiagramScene;

function graph(points: [number, number][]): DiagramScene {
  return {
    version: 1,
    kind: 'function_graph',
    title: 'test',
    points: [],
    segments: [],
    polylines: [{ id: 'c0', points }],
    bars: [],
    axes: { x_axis_y: 0.5, y_axis_x: 0.05 },
    facts: [],
  };
}

/** `periods` full sine periods from x = 0.05 to 0.95, amplitude 0.3, with per-sample noise. */
function wave(n: number, periods: number, noise: readonly number[]): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const x = 0.05 + (0.9 * i) / (n - 1);
    const y = 0.5 - 0.3 * Math.sin(((x - 0.05) / 0.9) * periods * 2 * Math.PI);
    return [x, i === 0 || i === n - 1 ? y : y + (noise[i] ?? 0)] as [number, number];
  });
}

describe('smoothing keeps real peaks', () => {
  it('sine.json still has exactly 1 peak, 1 trough, 3 crossings, all high confidence', () => {
    const lm = findLandmarks(sine)!;
    expect([lm.peaks.length, lm.troughs.length, lm.zeros?.length]).toEqual([1, 1, 3]);
    expect(lm.lowConfidence).toEqual({ peak: false, trough: false, zero: false });
  });

  it('three noisy periods in 36 points (about 12 per period) keep 3 peaks and 3 troughs', () => {
    fc.assert(
      fc.property(
        fc.array(fc.double({ min: -0.02, max: 0.02, noNaN: true }), { minLength: 36, maxLength: 36 }),
        (noise) => {
          const lm = findLandmarks(graph(wave(36, 3, noise)))!;
          return lm.peaks.length === 3 && lm.troughs.length === 3;
        },
      ),
      { numRuns: runs(200) },
    );
  });

  it('five noisy periods in 150 points keep 5 peaks, 5 troughs and 11 crossings', () => {
    fc.assert(
      fc.property(
        fc.array(fc.double({ min: -0.01, max: 0.01, noNaN: true }), { minLength: 150, maxLength: 150 }),
        (noise) => {
          const lm = findLandmarks(graph(wave(150, 5, noise)))!;
          return lm.peaks.length === 5 && lm.troughs.length === 5 && lm.zeros?.length === 11;
        },
      ),
      { numRuns: runs(200) },
    );
  });

  it('a clean 36-point sine says its crossings without "about"', () => {
    const lm = findLandmarks(graph(wave(36, 1, [])))!;
    expect(lm.zeros).toHaveLength(3);
    expect(lm.lowConfidence.zero).toBe(false);
  });
});
