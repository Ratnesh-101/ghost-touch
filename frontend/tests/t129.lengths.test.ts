import { describe, expect, it } from 'vitest';
import type { DiagramScene } from '../src/core/scene';
import { lineName } from '../src/flow/explore';
import { buildOverview } from '../src/flow/overview';
import { tables } from '../src/i18n';

const baseTriangle: DiagramScene = {
  kind: 'geometry',
  title: 'Right triangle',
  points: [
    { id: 'A', x: 0.2, y: 0.2, label: 'A' },
    { id: 'B', x: 0.7, y: 0.7, label: 'B' },
    { id: 'C', x: 0.2, y: 0.7, label: 'C' },
  ],
  segments: [
    { id: 'AB', a: 'A', b: 'B', label: 'AB' },
    { id: 'BC', a: 'B', b: 'C', label: 'BC' },
    { id: 'AC', a: 'A', b: 'C', label: 'AC' },
  ],
};

describe('T129 printed side lengths in explore lineName and overview', () => {
  it('speaks printed side length in lineName while preserving Side prefix', () => {
    const scene: DiagramScene = {
      ...baseTriangle,
      facts: ['AB = 3 cm', 'BC = 4 cm', 'AC = 5 cm'],
    };
    const spoken = lineName(scene, 'AB');
    expect(spoken.startsWith('Side AB')).toBe(true);
    expect(spoken).toContain('3 centimetres');
    expect(spoken).toBe('Side AB, 3 centimetres. Up-left to A, down-right to B.');
  });

  it('keeps exact old lineName output when scene has no facts', () => {
    expect(lineName(baseTriangle, 'AB')).toBe('Side AB. Up-left to A, down-right to B.');
  });

  it('speaks no number when facts conflict on the same side', () => {
    const scene: DiagramScene = {
      ...baseTriangle,
      facts: ['AB = 3 cm', 'AB = 4 cm'],
    };
    const spoken = lineName(scene, 'AB');
    expect(spoken).toBe('Side AB. Up-left to A, down-right to B.');
    expect(spoken).not.toMatch(/\d/);
  });

  it('lists printed side lengths in buildOverview and leaves no-facts output unchanged', () => {
    const withFacts: DiagramScene = {
      ...baseTriangle,
      facts: ['AB = 3 cm', 'BC = 4 cm', 'AC = 5 cm'],
    };
    const overviewWithFacts = buildOverview(withFacts);
    expect(overviewWithFacts).toContain('AB 3 centimetres');
    expect(overviewWithFacts).toContain('BC 4 centimetres');
    expect(overviewWithFacts).toContain('AC 5 centimetres');

    const overviewWithoutFacts = buildOverview(baseTriangle);
    expect(overviewWithoutFacts).not.toContain('Sides:');
    expect(overviewWithoutFacts).not.toContain('centimetres');
    expect(overviewWithFacts.startsWith(overviewWithoutFacts)).toBe(true);
  });

  it('speaks no length text for a raw scene (raw_* ids, unknown kind)', () => {
    const rawScene: DiagramScene = {
      kind: 'unknown',
      points: [
        { id: 'raw_p1', x: 0.2, y: 0.2 },
        { id: 'raw_p2', x: 0.7, y: 0.7 },
      ],
      segments: [{ id: 'raw_s1', a: 'raw_p1', b: 'raw_p2' }],
    };
    expect(lineName(rawScene, 'raw_s1')).not.toMatch(/\d/);
    expect(buildOverview(rawScene)).toBe('');
  });

  it('provides en, hi, and gu i18n keys with matching placeholders', () => {
    for (const lang of ['en', 'hi', 'gu'] as const) {
      expect(tables[lang]['compass.sideLength']).toContain('{side}');
      expect(tables[lang]['compass.sideLength']).toContain('{length}');
      expect(tables[lang]['overview.geometry.lengths']).toContain('{items}');
    }
  });
});
