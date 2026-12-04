/**
 * Independent robustness tests for graph landmarks (core/landmarks.ts, guide/semantic.ts, flow/commands.ts).
 *
 * Tests realistic vision-model polylines: uneven point spacing, jitter, 25-40 points,
 * 3-piece split polylines, right-to-left ordering, overlapping curves, vertical segments,
 * duplicate points, and NaN-free out-of-order points.
 * Asserts what a student hears (counts, left-to-right order, confidence wording).
 */
import { describe, expect, it } from 'vitest';
import { makeInsetViewport } from '../src/core/geometry';
import { findLandmarks, landmarkFacts } from '../src/core/landmarks';
import type { DiagramScene } from '../src/core/scene';
import { executeExploreCommand, parseExploreCommand, type ExploreCommandContext } from '../src/flow/commands';
import { landmarkCountSpeech, resolveLandmarkStep } from '../src/guide/semantic';

type Pt = [number, number];

function graph(
  polylines: Pt[][],
  axes: DiagramScene['axes'] = { x_axis_y: 0.5, y_axis_x: 0.08 },
): DiagramScene {
  return {
    version: 1,
    kind: 'function_graph',
    title: 'robust test',
    points: [],
    segments: [],
    polylines: polylines.map((points, i) => ({ id: `c${i}`, points })),
    bars: [],
    axes,
    facts: [],
  };
}

function sineY(x: number): number {
  return 0.5 - 0.3 * Math.sin(((x - 0.1) / 0.8) * 2 * Math.PI);
}

function twoPeriodSineY(x: number): number {
  return 0.5 - 0.3 * Math.sin(((x - 0.05) / 0.9) * 4 * Math.PI);
}

function ctx(scene: DiagramScene, x: number | null, isGuideActive = false): ExploreCommandContext {
  return {
    scene,
    view: makeInsetViewport(360, 360),
    cursorNorm: x === null ? null : { x, y: 0.5 },
    lastSpoken: '',
    currentCornerIndex: 0,
    currentRate: 'normal',
    isGuiding: false,
    isGuideActive,
  };
}

describe('landmarks robustness on vision-model-like polylines', () => {
  it('uneven point spacing on a 32-point sine wave still yields 1 peak, 1 trough, 3 crossings in order', () => {
    // Dense near the peak (0.25..0.35), sparse across the trough.
    const xs: number[] = [
      0.1, 0.15, 0.2, 0.24, 0.26, 0.27, 0.28, 0.29, 0.3, 0.31, 0.32, 0.33, 0.34, 0.36, 0.39, 0.43,
      0.47, 0.5, 0.53, 0.57, 0.62, 0.67, 0.7, 0.73, 0.77, 0.8, 0.83, 0.85, 0.87, 0.885, 0.895, 0.9,
    ];
    expect(xs.length).toBe(32);
    const scene = graph([xs.map((x) => [x, sineY(x)])]);

    expect(landmarkCountSpeech(scene, 'peak')).toBe('There is 1 peak.');
    expect(landmarkCountSpeech(scene, 'trough')).toBe('There is 1 trough.');
    expect(landmarkCountSpeech(scene, 'zero')).toBe('The curve crosses the x-axis 3 times.');

    const lm = findLandmarks(scene)!;
    const facts = landmarkFacts(lm).join(' ');
    expect(facts).toMatch(/From left to right: crossing, peak, crossing, trough, crossing\./);
  });

  it('30-point sine wave with small (+/-0.012) jitter keeps 1 peak, 1 trough, 3 crossings', () => {
    const pts: Pt[] = Array.from({ length: 30 }, (_, i) => {
      const x = 0.1 + (0.8 * i) / 29;
      const jitter = i % 2 === 0 ? 0.012 : -0.012;
      // Keep endpoints on the axis so crossings at 0.1 and 0.9 are clean.
      const y = i === 0 || i === 29 ? 0.5 : sineY(x) + jitter;
      return [x, y];
    });
    const scene = graph([pts]);

    expect(landmarkCountSpeech(scene, 'peak')).toMatch(/\b1 peak\b/);
    expect(landmarkCountSpeech(scene, 'trough')).toMatch(/\b1 trough\b/);
    expect(landmarkCountSpeech(scene, 'zero')).toMatch(/\b3 times\b/);
    expect(landmarkFacts(findLandmarks(scene)!).join(' ')).toMatch(
      /From left to right: crossing, peak, crossing, trough, crossing\./,
    );
  });

  // halfWindow(n) is 0 for n < 40, so +/-0.025 jitter on a 28-point curve is unsmoothed and creates 0.05 > 0.04 phantom peaks.
  it.fails('28-point sine wave with +/-0.025 vision-model jitter does not invent phantom peaks', () => {
    const pts: Pt[] = Array.from({ length: 28 }, (_, i) => {
      const x = 0.1 + (0.8 * i) / 27;
      const jitter = i % 2 === 0 ? 0.025 : -0.025;
      const y = i === 0 || i === 27 ? 0.5 : sineY(x) + jitter;
      return [x, y];
    });
    const scene = graph([pts]);

    expect(landmarkCountSpeech(scene, 'peak')).toBe('There is 1 peak.');
    expect(landmarkCountSpeech(scene, 'trough')).toBe('There is 1 trough.');
  });

  it('one 36-point curve split into three polylines (middle piece reversed, small gaps) joins cleanly', () => {
    const allPts: Pt[] = Array.from({ length: 36 }, (_, i) => {
      const x = 0.1 + (0.8 * i) / 35;
      return [x, sineY(x)];
    });
    const p0 = allPts.slice(0, 12);
    const p1 = allPts.slice(12, 24).reverse(); // middle piece listed right-to-left
    const p2 = allPts.slice(24);
    const scene = graph([p0, p1, p2]);

    expect(landmarkCountSpeech(scene, 'peak')).toBe('There is 1 peak.');
    expect(landmarkCountSpeech(scene, 'trough')).toBe('There is 1 trough.');
    // Even-sample 36-point curve steps across zeroBand at x=0.5, so "about 3 times" is expected.
    expect(landmarkCountSpeech(scene, 'zero')).toMatch(/\b3 times\b/);
  });

  it('35-point two-period sine wave listed right-to-left is still spoken and stepped left-to-right', () => {
    const pts: Pt[] = Array.from({ length: 35 }, (_, i): Pt => {
      const x = 0.05 + (0.9 * i) / 34;
      return [x, twoPeriodSineY(x)];
    }).reverse();
    const scene = graph([pts]);

    expect(landmarkCountSpeech(scene, 'peak')).toBe('There are 2 peaks.');
    expect(landmarkCountSpeech(scene, 'trough')).toBe('There are 2 troughs.');
    // Steep 35-point two-period curve steps across zeroBand, so "about 5 times" is expected.
    expect(landmarkCountSpeech(scene, 'zero')).toMatch(/\b5 times\b/);

    const first = resolveLandmarkStep(scene, 'peak', null, 'next');
    expect(first.status).toBe('ok');
    if (first.status !== 'ok') return;
    expect(first.n).toBe(1);
    const second = resolveLandmarkStep(scene, 'peak', first.target.x, 'next');
    expect(second.status).toBe('ok');
    if (second.status !== 'ok') return;
    expect(second.n).toBe(2);
    expect(second.target.x).toBeGreaterThan(first.target.x);
  });

  it('two overlapping curves merge landmarks left-to-right with "about" wording', () => {
    const sinePts: Pt[] = Array.from({ length: 30 }, (_, i) => {
      const x = 0.1 + (0.8 * i) / 29;
      return [x, sineY(x)];
    });
    // Downward-opening parabola peaking at x = 0.5, crossing y = 0.5 near 0.23 and 0.77.
    const paraPts: Pt[] = Array.from({ length: 30 }, (_, i) => {
      const x = 0.1 + (0.8 * i) / 29;
      const t = (x - 0.5) / 0.4;
      return [x, 0.75 - 0.55 * (1 - t * t)];
    });
    const scene = graph([sinePts, paraPts]);

    expect(landmarkCountSpeech(scene, 'peak')).toBe('There are about 2 peaks.');
    expect(landmarkCountSpeech(scene, 'trough')).toBe('There is about 1 trough.');
    expect(landmarkCountSpeech(scene, 'zero')).toBe('The curve crosses the x-axis about 5 times.');

    const step1 = executeExploreCommand(parseExploreCommand('next peak'), ctx(scene, null, true));
    expect(step1.guideTarget?.label).toBe('peak 1 of about 2');
    expect(step1.guideTarget?.x).toBeCloseTo(0.3, 1);

    const step2 = executeExploreCommand(
      parseExploreCommand('next peak'),
      ctx(scene, step1.guideTarget!.x, true),
    );
    expect(step2.guideTarget?.label).toBe('peak 2 of about 2');
    expect(step2.guideTarget?.x).toBeCloseTo(0.5, 1);
  });

  // chains() sorts all pieces by start x, so an overlapping curve between two halves of a split curve blocks chaining and drops a peak at the split.
  it.fails('two overlapping curves where one is split at its peak still preserve that peak', () => {
    const sinePts: Pt[] = Array.from({ length: 31 }, (_, i) => {
      const x = 0.1 + (0.8 * i) / 30;
      return [x, sineY(x)];
    });
    // Split sine right at its peak (index 7, x ~ 0.287)
    const p0 = sinePts.slice(0, 8);
    const p1 = sinePts.slice(7);
    const linePts: Pt[] = Array.from({ length: 25 }, (_, i) => {
      const x = 0.12 + (0.76 * i) / 24;
      return [x, 0.8 - 0.6 * ((x - 0.12) / 0.76)];
    });
    const scene = graph([p0, linePts, p1]);

    expect(landmarkCountSpeech(scene, 'peak')).toBe('There is about 1 peak.');
  });

  it('a step curve with a vertical segment has 0 peaks, 0 troughs, and 1 crossing', () => {
    const pts: Pt[] = [
      ...Array.from({ length: 12 }, (_, i): Pt => [0.1 + (0.4 * i) / 11, 0.25]),
      [0.5, 0.35],
      [0.5, 0.5],
      [0.5, 0.65],
      ...Array.from({ length: 12 }, (_, i): Pt => [0.5 + (0.4 * i) / 11, 0.75]),
    ];
    const scene = graph([pts]);

    expect(landmarkCountSpeech(scene, 'peak')).toBe('This graph has no peaks.');
    expect(landmarkCountSpeech(scene, 'trough')).toBe('This graph has no troughs.');
    expect(landmarkCountSpeech(scene, 'zero')).toBe('The curve crosses the x-axis once.');
  });

  it('duplicate consecutive points at peak, trough, and crossing are not double-counted', () => {
    const base: Pt[] = Array.from({ length: 29 }, (_, i) => {
      const x = 0.1 + (0.8 * i) / 28;
      return [x, sineY(x)];
    });
    // Duplicate samples at peak (index 7), middle crossing (index 14), and trough (index 21).
    const pts: Pt[] = [];
    base.forEach((pt, idx) => {
      pts.push(pt);
      if (idx === 7 || idx === 14 || idx === 21) {
        pts.push([pt[0], pt[1]]);
        pts.push([pt[0], pt[1]]);
      }
    });
    const scene = graph([pts]);

    expect(landmarkCountSpeech(scene, 'peak')).toMatch(/\b1 peak\b/);
    expect(landmarkCountSpeech(scene, 'trough')).toMatch(/\b1 trough\b/);
    expect(landmarkCountSpeech(scene, 'zero')).toMatch(/\b3 times\b/);
    expect(landmarkFacts(findLandmarks(scene)!).join(' ')).toMatch(
      /From left to right: crossing, peak, crossing, trough, crossing\./,
    );
  });

  // pieces() only reverses when s[last].x < s[0].x and never sorts by x, so interior out-of-order points create phantom peaks/troughs.
  it.fails('NaN-free rising line with two interior points out of x-order has 0 peaks and 0 troughs', () => {
    const pts: Pt[] = Array.from({ length: 28 }, (_, i) => {
      const x = 0.1 + (0.8 * i) / 27;
      return [x, 0.85 - 0.7 * ((x - 0.1) / 0.8)];
    });
    // Swap two interior points (indices 10 and 15) so x is out of order while endpoints remain 0.1 -> 0.9.
    const swapped = [...pts];
    [swapped[10], swapped[15]] = [swapped[15]!, swapped[10]!];
    const scene = graph([swapped]);

    expect(landmarkCountSpeech(scene, 'peak')).toBe('This graph has no peaks.');
    expect(landmarkCountSpeech(scene, 'trough')).toBe('This graph has no troughs.');
    expect(landmarkCountSpeech(scene, 'zero')).toBe('The curve crosses the x-axis once.');
  });

  // pieces() does not sort by x, so two swapped points near an x-axis crossing trigger extra crossings.
  it.fails('NaN-free sine wave with two swapped points near the middle crossing still has 3 crossings', () => {
    const pts: Pt[] = Array.from({ length: 30 }, (_, i) => {
      const x = 0.1 + (0.8 * i) / 29;
      return [x, sineY(x)];
    });
    // Swap indices 13 and 16 on opposite sides of x = 0.5.
    const swapped = [...pts];
    [swapped[13], swapped[16]] = [swapped[16]!, swapped[13]!];
    const scene = graph([swapped]);

    expect(landmarkCountSpeech(scene, 'zero')).toBe('The curve crosses the x-axis 3 times.');
  });
});
