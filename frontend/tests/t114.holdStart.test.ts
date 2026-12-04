import { describe, expect, it } from 'vitest';
import barchartJson from '../public/samples/barchart.json';
import type { Target } from '../src/core/hitTest';
import type { DiagramScene } from '../src/core/scene';
import { barWords, holdStartWords } from '../src/flow/explore';

const barchart = barchartJson as unknown as DiagramScene;

describe('T114: holdStartWords & barWords', () => {
  it('omits "Centre." when the first centre hold lands inside a bar', () => {
    const target: Target = {
      kind: 'bar',
      id: 'q2',
      label: 'Q2',
      value: 25,
      maxValue: 32,
    };
    expect(holdStartWords(barchart, target, ['Centre.'])).toEqual([]);
  });

  it('omits "Centre." when the first centre hold lands on a vertex', () => {
    const target: Target = { kind: 'vertex', id: 'A', label: 'A' };
    expect(holdStartWords(barchart, target, ['Centre.'])).toEqual([]);
  });

  it('replaces "Centre." with the bar sentence when the first centre hold lands on a bar-edge', () => {
    const target: Target = { kind: 'line', elementKind: 'bar-edge', id: 'q2' };
    expect(holdStartWords(barchart, target, ['Centre.'])).toEqual(['Q2, 25']);
  });

  it('keeps "Centre." on segment, polyline, axis, and none targets', () => {
    const targets: Target[] = [
      { kind: 'line', elementKind: 'segment', id: 's1' },
      { kind: 'line', elementKind: 'polyline', id: 'sine_curve' },
      { kind: 'line', elementKind: 'axis', id: 'x-axis' },
      { kind: 'none' },
    ];
    for (const target of targets) {
      expect(holdStartWords(barchart, target, ['Centre.'])).toEqual(['Centre.']);
    }
  });

  it('returns [] for any target when centreWords is empty (no new speech on later holds)', () => {
    const targets: Target[] = [
      { kind: 'bar', id: 'q2', label: 'Q2', value: 25, maxValue: 32 },
      { kind: 'vertex', id: 'A', label: 'A' },
      { kind: 'line', elementKind: 'bar-edge', id: 'q2' },
      { kind: 'line', elementKind: 'segment', id: 's1' },
      { kind: 'line', elementKind: 'polyline', id: 'sine_curve' },
      { kind: 'line', elementKind: 'axis', id: 'x-axis' },
      { kind: 'none' },
    ];
    for (const target of targets) {
      expect(holdStartWords(barchart, target, [])).toEqual([]);
    }
  });

  it('barWords returns null for missing or non-finite bars, and the engine sentence for valid bars', () => {
    expect(barWords(barchart, 'nope')).toBeNull();
    const nanScene: DiagramScene = {
      version: 1,
      kind: 'bar_chart',
      title: 'NaN bar',
      points: [],
      segments: [],
      polylines: [],
      bars: [
        { id: 'bad', x0: 0.2, x1: 0.4, y_top: 0.3, y_base: 0.9, label: 'Bad', value: Number.NaN },
      ],
    };
    expect(barWords(nanScene, 'bad')).toBeNull();
    expect(barWords(barchart, 'q4')).toBe('Q4, 32');
  });
});
