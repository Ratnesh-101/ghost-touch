/**
 * Graph landmarks (core/landmarks.ts): peaks, troughs and x-axis crossings of a function_graph.
 *
 * Written before the module. Oracles are independent of the implementation: the sine sample is
 * y = sin(x) over one period drawn from x = 0.1 to 0.9 with the x-axis at y = 0.5, so it has one
 * peak near x = 0.3, one trough near x = 0.7 and meets the axis at x = 0.1, 0.5 and 0.9.
 */
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { DiagramScene } from '../src/core/scene';
import {
  findLandmarks,
  landmarkFacts,
  nextLandmark,
  withLandmarkFacts,
  type Landmark,
} from '../src/core/landmarks';
import sineJson from '../public/samples/sine.json';
import triangleJson from '../public/samples/triangle.json';
import { runs } from './support/runs';

const sine = sineJson as unknown as DiagramScene;
const triangle = triangleJson as unknown as DiagramScene;
const SINE_POINTS = sine.polylines![0]!.points;

function graph(points: [number, number][][], axes: DiagramScene['axes'] = { x_axis_y: 0.5, y_axis_x: 0.08 }): DiagramScene {
  return {
    version: 1,
    kind: 'function_graph',
    title: 'test',
    points: [],
    segments: [],
    polylines: points.map((p, i) => ({ id: `c${i}`, points: p })),
    bars: [],
    axes,
    facts: [],
  };
}

/** Every landmark is a real sample of the polyline it names. */
function onSample(scene: DiagramScene, l: Landmark): boolean {
  const poly = scene.polylines?.find((p) => p.id === l.polylineId);
  const pt = poly?.points[l.index];
  return pt !== undefined && pt[0] === l.x && pt[1] === l.y;
}

function all(lm: NonNullable<ReturnType<typeof findLandmarks>>): Landmark[] {
  return [...lm.peaks, ...lm.troughs, ...(lm.zeros ?? [])];
}

describe('findLandmarks on the sine sample', () => {
  const lm = findLandmarks(sine)!;

  it('finds exactly one peak and one trough, in the right places', () => {
    expect(lm.peaks).toHaveLength(1);
    expect(lm.troughs).toHaveLength(1);
    expect(lm.peaks[0]!.x).toBeCloseTo(0.3, 1);
    expect(lm.peaks[0]!.y).toBeCloseTo(0.2, 2);
    expect(lm.troughs[0]!.x).toBeCloseTo(0.7, 1);
    expect(lm.troughs[0]!.y).toBeCloseTo(0.8, 2);
  });

  it('finds the three x-axis crossings at 0.1, 0.5 and 0.9', () => {
    expect(lm.zeros).not.toBeNull();
    expect(lm.zeros!.map((z) => Math.round(z.x * 10) / 10)).toEqual([0.1, 0.5, 0.9]);
  });

  it('every landmark lies on a polyline sample', () => {
    for (const l of all(lm)) expect(onSample(sine, l)).toBe(true);
  });

  it('is high confidence on the clean sample', () => {
    expect(lm.lowConfidence).toEqual({ peak: false, trough: false, zero: false });
  });
});

describe('findLandmarks edge cases', () => {
  it('a flat line gives no peaks, troughs or crossings (off the axis, on the axis, no axis)', () => {
    const flat = (y: number): [number, number][] =>
      Array.from({ length: 60 }, (_, i) => [0.1 + (0.8 * i) / 59, y] as [number, number]);
    for (const scene of [graph([flat(0.3)]), graph([flat(0.5)]), graph([flat(0.3)], null)]) {
      const lm = findLandmarks(scene)!;
      expect(lm.peaks).toEqual([]);
      expect(lm.troughs).toEqual([]);
      expect(lm.zeros ?? []).toEqual([]);
    }
  });

  it('with no x-axis, crossings are unknown (null), never guessed from mid-height', () => {
    const lm = findLandmarks({ ...sine, axes: null })!;
    expect(lm.zeros).toBeNull();
    expect(lm.peaks).toHaveLength(1);
  });

  it('is null for a scene that is not a function graph or has no usable curve', () => {
    expect(findLandmarks(triangle)).toBeNull();
    expect(findLandmarks(graph([]))).toBeNull();
    expect(findLandmarks(null as unknown as DiagramScene)).toBeNull();
  });

  it('a small wiggle below the prominence threshold is ignored', () => {
    // A gentle rise with a 0.01-high bump in the middle: not a peak.
    const pts = Array.from({ length: 80 }, (_, i) => {
      const x = 0.1 + (0.8 * i) / 79;
      const bump = Math.abs(i - 40) < 3 ? -0.01 : 0;
      return [x, 0.7 - 0.2 * ((x - 0.1) / 0.8) + bump] as [number, number];
    });
    const lm = findLandmarks(graph([pts], null))!;
    expect(lm.peaks).toEqual([]);
    expect(lm.troughs).toEqual([]);
  });

  it('a sine split into two polylines still has one peak, one trough and three crossings', () => {
    const lm = findLandmarks(graph([SINE_POINTS.slice(0, 31), SINE_POINTS.slice(30)]))!;
    expect(lm.peaks).toHaveLength(1);
    expect(lm.troughs).toHaveLength(1);
    expect(lm.zeros).toHaveLength(3);
  });

  it('a split curve given right to left is still read left to right', () => {
    const reversed = [...SINE_POINTS].reverse();
    const lm = findLandmarks(graph([reversed]))!;
    expect(lm.peaks).toHaveLength(1);
    expect(lm.zeros!.map((z) => Math.round(z.x * 10) / 10)).toEqual([0.1, 0.5, 0.9]);
  });

  it('two periods give two peaks and two troughs, ordered by x', () => {
    const pts = Array.from({ length: 150 }, (_, i) => {
      const x = 0.05 + (0.9 * i) / 149;
      return [x, 0.5 - 0.3 * Math.sin(((x - 0.05) / 0.9) * 4 * Math.PI)] as [number, number];
    });
    const lm = findLandmarks(graph([pts]))!;
    expect(lm.peaks).toHaveLength(2);
    expect(lm.troughs).toHaveLength(2);
    expect(lm.zeros).toHaveLength(5);
    expect(lm.peaks[0]!.x).toBeLessThan(lm.peaks[1]!.x);
  });
});

describe('noise property', () => {
  it('noise up to +/-0.01 on every sine sample keeps 1 peak, 1 trough and 3 crossings', () => {
    fc.assert(
      fc.property(
        fc.array(fc.double({ min: -0.01, max: 0.01, noNaN: true }), {
          minLength: SINE_POINTS.length,
          maxLength: SINE_POINTS.length,
        }),
        (noise) => {
          const pts = SINE_POINTS.map(([x, y], i) => [x, y + noise[i]!] as [number, number]);
          const scene = graph([pts]);
          const lm = findLandmarks(scene)!;
          return (
            lm.peaks.length === 1 &&
            lm.troughs.length === 1 &&
            lm.zeros !== null &&
            lm.zeros.length === 3 &&
            all(lm).every((l) => onSample(scene, l))
          );
        },
      ),
      { numRuns: runs(200) },
    );
  });
});

describe('nextLandmark', () => {
  const list = [0.2, 0.4, 0.6, 0.8].map(
    (x, i): Landmark => ({ kind: 'peak', x, y: 0.2, polylineId: 'c0', index: i, confidence: 'high' }),
  );

  it('next is the first landmark strictly to the right of the finger, previous the last to the left', () => {
    expect(nextLandmark(list, 0.3, 'next')?.x).toBe(0.4);
    expect(nextLandmark(list, 0.3, 'previous')?.x).toBe(0.2);
    expect(nextLandmark(list, 0.4, 'next')?.x).toBe(0.6); // standing on one moves on
    expect(nextLandmark(list, 0.9, 'next')).toBeNull(); // no more peaks
    expect(nextLandmark(list, 0.1, 'previous')).toBeNull();
    expect(nextLandmark([], 0.5, 'next')).toBeNull();
  });

  it('with no finger yet, next is the leftmost and previous the rightmost', () => {
    expect(nextLandmark(list, null, 'next')?.x).toBe(0.2);
    expect(nextLandmark(list, null, 'previous')?.x).toBe(0.8);
  });

  it('property: next is always right of the finger and no landmark lies between them', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(fc.double({ min: 0, max: 1, noNaN: true }), { maxLength: 8 }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (xs, from) => {
          const sorted = [...xs].sort((a, b) => a - b).map(
            (x, i): Landmark => ({ kind: 'trough', x, y: 0.5, polylineId: 'c0', index: i, confidence: 'high' }),
          );
          const n = nextLandmark(sorted, from, 'next');
          if (n === null) return sorted.every((l) => l.x <= from + 0.005);
          return n.x > from && sorted.every((l) => l.x <= from + 0.005 || l.x >= n.x);
        },
      ),
      { numRuns: runs(200) },
    );
  });
});

describe('landmark facts for Ask', () => {
  it('states counts and order but never coordinates or values', () => {
    const facts = landmarkFacts(findLandmarks(sine)!);
    const text = facts.join(' ');
    expect(text).toMatch(/1 peak/);
    expect(text).toMatch(/1 trough/);
    expect(text).toMatch(/3 times/);
    expect(text).toMatch(/crossing, peak, crossing, trough, crossing/);
    expect(text).not.toMatch(/0\.\d/); // no normalised coordinates
  });

  it('says crossings are unknown when there is no x-axis', () => {
    const text = landmarkFacts(findLandmarks({ ...sine, axes: null })!).join(' ');
    expect(text).toMatch(/no x-axis/i);
    expect(text).not.toMatch(/times/);
  });

  it('withLandmarkFacts appends to the scene facts without mutating, and leaves other scenes alone', () => {
    const out = withLandmarkFacts(sine);
    expect(out.facts!.slice(0, sine.facts!.length)).toEqual(sine.facts);
    expect(out.facts!.length).toBeGreaterThan(sine.facts!.length);
    expect(sine.facts).toHaveLength(3);
    expect(withLandmarkFacts(triangle)).toBe(triangle);
  });
});
