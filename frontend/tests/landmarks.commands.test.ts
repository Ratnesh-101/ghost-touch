/**
 * Graph landmark commands: "next peak", "previous trough", "next zero", "how many peaks" in
 * en / hi / gu, parsed for Ask, voice and typed input alike, and resolved from the finger's x.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { makeInsetViewport } from '../src/core/geometry';
import type { DiagramScene } from '../src/core/scene';
import {
  executeExploreCommand,
  parseExploreCommand,
  type ExploreCommandContext,
} from '../src/flow/commands';
import { matchLandmarkCommand, resolveLandmarkStep } from '../src/guide/semantic';
import { setLang, t, tf } from '../src/i18n';
import sineJson from '../public/samples/sine.json';
import triangleJson from '../public/samples/triangle.json';

const sine = sineJson as unknown as DiagramScene;
const triangle = triangleJson as unknown as DiagramScene;

/** Two periods of a sine: peaks near x = 0.27 and 0.72, troughs near 0.50 and 0.95. */
const twoPeriods: DiagramScene = {
  ...sine,
  polylines: [
    {
      id: 'w',
      points: Array.from({ length: 150 }, (_, i) => {
        const x = 0.05 + (0.9 * i) / 149;
        return [x, 0.5 - 0.3 * Math.sin(((x - 0.05) / 0.9) * 4 * Math.PI)] as [number, number];
      }),
    },
  ],
};

function ctx(scene: DiagramScene, x: number | null, over: Partial<ExploreCommandContext> = {}): ExploreCommandContext {
  return {
    scene,
    view: makeInsetViewport(360, 360),
    cursorNorm: x === null ? null : { x, y: 0.5 },
    lastSpoken: '',
    currentCornerIndex: 0,
    currentRate: 'normal',
    isGuiding: false,
    isGuideActive: false,
    ...over,
  };
}

afterEach(() => setLang('en'));

describe('matchLandmarkCommand / parseExploreCommand', () => {
  const table: ReadonlyArray<[string, string, 'next' | 'previous' | 'count', 'peak' | 'trough' | 'zero']> = [
    ['en', 'next peak', 'next', 'peak'],
    ['en', 'Next peak.', 'next', 'peak'],
    ['en', 'go to the next peak', 'next', 'peak'],
    ['en', 'previous peak', 'previous', 'peak'],
    ['en', 'next trough', 'next', 'trough'],
    ['en', 'previous trough', 'previous', 'trough'],
    ['en', 'next zero', 'next', 'zero'],
    ['en', 'next zero crossing', 'next', 'zero'],
    ['en', 'previous zero', 'previous', 'zero'],
    ['en', 'how many peaks', 'count', 'peak'],
    ['en', 'How many peaks are there?', 'count', 'peak'],
    ['en', 'how many troughs', 'count', 'trough'],
    ['en', 'how many zeros', 'count', 'zero'],
    ['hi', 'अगला शिखर', 'next', 'peak'],
    ['hi', 'पिछला शिखर', 'previous', 'peak'],
    ['hi', 'अगला गर्त', 'next', 'trough'],
    ['hi', 'अगला शून्य', 'next', 'zero'],
    ['hi', 'कितने शिखर हैं', 'count', 'peak'],
    ['hi', 'कितने शून्य हैं', 'count', 'zero'],
    ['gu', 'આગલું શિખર', 'next', 'peak'],
    ['gu', 'પાછલું શિખર', 'previous', 'peak'],
    ['gu', 'આગલો ગર્ત', 'next', 'trough'],
    ['gu', 'આગલું શૂન્ય', 'next', 'zero'],
    ['gu', 'કેટલા શિખર છે', 'count', 'peak'],
    ['gu', 'કેટલા ગર્ત છે', 'count', 'trough'],
  ];

  it('every phrase in the table maps to its action and kind, with Guide on or off', () => {
    const wrong = table.flatMap(([lang, text, action, kind]) => {
      const m = matchLandmarkCommand(text);
      const off = parseExploreCommand(text);
      const on = parseExploreCommand(text, { isGuideActive: true });
      const ok =
        m?.action === action &&
        m.kind === kind &&
        [off, on].every((p) => p.type === 'landmark' && p.landmark?.action === action && p.landmark.kind === kind);
      return ok ? [] : [`${lang} "${text}" -> ${JSON.stringify(m)} / ${off.type} / ${on.type}`];
    });
    expect(wrong).toEqual([]);
  });

  it('questions about peaks and crossings still go to Ask, and old commands are unchanged', () => {
    for (const q of [
      'What is the peak height of this sine wave?',
      'Where does the line cross the x-axis?',
      'Is the curve rising slower after the peak?',
      'where is the top of the curve',
    ]) {
      expect(parseExploreCommand(q).type).toBe('unknown');
    }
    expect(parseExploreCommand('next corner').type).toBe('next_corner');
    expect(parseExploreCommand('peak', { isGuideActive: true })).toMatchObject({
      type: 'guide_semantic',
      semanticTarget: 'peak',
    });
  });
});

describe('resolveLandmarkStep', () => {
  it('next/previous peaks follow the finger x and run out', () => {
    const a = resolveLandmarkStep(twoPeriods, 'peak', 0.1, 'next');
    expect(a.status).toBe('ok');
    if (a.status !== 'ok') return;
    expect(a.n).toBe(1);
    expect(a.total).toBe(2);
    const b = resolveLandmarkStep(twoPeriods, 'peak', a.target.x, 'next');
    expect(b.status === 'ok' && b.n === 2 && b.target.x > a.target.x).toBe(true);
    expect(resolveLandmarkStep(twoPeriods, 'peak', 0.9, 'next').status).toBe('noMore');
    const back = resolveLandmarkStep(twoPeriods, 'peak', 0.9, 'previous');
    expect(back.status === 'ok' && back.n === 2).toBe(true);
  });

  it('reports none, no axis and not a graph', () => {
    const flat: DiagramScene = { ...sine, polylines: [{ id: 'f', points: [[0.1, 0.3], [0.5, 0.3], [0.9, 0.3]] }] };
    expect(resolveLandmarkStep(flat, 'peak', null, 'next').status).toBe('none');
    expect(resolveLandmarkStep({ ...sine, axes: null }, 'zero', null, 'next').status).toBe('noAxis');
    expect(resolveLandmarkStep(triangle, 'peak', null, 'next').status).toBe('notGraph');
  });
});

describe('executeExploreCommand for landmarks', () => {
  it('"how many peaks" on the sine speaks one peak; zeros speak three', () => {
    const peaks = executeExploreCommand(parseExploreCommand('how many peaks'), ctx(sine, null));
    expect(peaks.speech).toBe(t('landmark.count.peak.one'));
    const zeros = executeExploreCommand(parseExploreCommand('how many zeros'), ctx(sine, null));
    expect(zeros.speech).toBe(tf('landmark.count.zero.many', { n: '3' }));
  });

  it('"next peak" with Guide on hands the peak to the Guide; off, it says where it is', () => {
    const on = executeExploreCommand(parseExploreCommand('next peak'), ctx(sine, 0.1, { isGuideActive: true }));
    expect(on.guideTarget).toBeDefined();
    expect(on.guideTarget!.x).toBeCloseTo(0.3, 1);
    expect(on.guideTarget!.label).toBe(tf('landmark.label', { kind: t('landmark.kind.peak'), n: '1', total: '1' }));
    expect(on.nextCursor).toBeDefined();

    const off = executeExploreCommand(parseExploreCommand('next peak'), ctx(sine, 0.1));
    expect(off.guideTarget).toBeUndefined();
    expect(off.speech).toContain(tf('landmark.label', { kind: t('landmark.kind.peak'), n: '1', total: '1' }));
  });

  it('says "no more peaks" past the last one and explains a missing x-axis', () => {
    const r = executeExploreCommand(parseExploreCommand('next peak'), ctx(sine, 0.8));
    expect(r.speech).toBe(t('landmark.noMore.peak'));
    const z = executeExploreCommand(parseExploreCommand('next zero'), ctx({ ...sine, axes: null }, null));
    expect(z.speech).toBe(t('landmark.noAxis'));
  });

  it('uses "about" wording when the count is uncertain', () => {
    // Two separate curves: counts are low confidence.
    const two: DiagramScene = {
      ...sine,
      polylines: [
        { id: 'a', points: sine.polylines![0]!.points.slice(0, 40) },
        { id: 'b', points: sine.polylines![0]!.points.slice(60).map(([x, y]) => [x, y] as [number, number]) },
      ],
    };
    const r = executeExploreCommand(parseExploreCommand('how many troughs'), ctx(two, null));
    expect(r.speech).toBe(t('landmark.count.trough.aboutOne'));
  });

  it('speaks Hindi and Gujarati strings', () => {
    setLang('hi');
    expect(executeExploreCommand(parseExploreCommand('कितने शिखर हैं'), ctx(sine, null)).speech).toBe(
      t('landmark.count.peak.one'),
    );
    expect(t('landmark.count.peak.one')).not.toBe('There is 1 peak.');
    setLang('gu');
    expect(t('landmark.noMore.peak')).not.toMatch(/[a-z]/);
  });
});
