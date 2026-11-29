/**
 * Properties P199 to P202 for Ghost hunt (task 95, Requirement 55).
 *
 * Every oracle is computed here from the scene: a local fairness check, a local name set, a local
 * model of the reducer and of the question order. The code under test is only called, never copied.
 * The pre-task-95 record for P201(b) was made by running this same drive against the unchanged
 * `walk.ts` (git HEAD e4e495a) and is stored below as OLD_RECORD.
 */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { makeInsetViewport, makeViewport } from '../src/core/geometry';
import { hitTest } from '../src/core/hitTest';
import type { Target } from '../src/core/hitTest';
import { initialState, step as engineStep } from '../src/core/hapticEngine';
import type { Input as EngineInput } from '../src/core/hapticEngine';
import { HUNT_I18N_KEYS, HUNT_KEYS, huntWalk } from '../src/core/hunt';
import type { DiagramScene } from '../src/core/scene';
import { speakableName } from '../src/core/speakable';
import { verifyScene } from '../src/core/verify';
import * as WALK from '../src/core/walk';
import { initialWalkState, startWalk, validateWalk, walkStep } from '../src/core/walk';
import type { Walk, WalkAnchor, WalkEffect, WalkInput, WalkLine, WalkState } from '../src/core/walk';
import barJson from '../public/samples/barchart.json';
import triangleJson from '../public/samples/triangle.json';
import sineJson from '../public/samples/sine.json';
import { barScene, deepFreeze, graphScene, scaleneScene, triangleScene } from './support/walkScenes';
import { runs } from './support/runs';

const triangleSample = triangleJson as unknown as DiagramScene;
const barSample = barJson as unknown as DiagramScene;
const sineSample = sineJson as unknown as DiagramScene;

const SCALES = [200, 360, 600];
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

// ---- old-walk record (P201b) -------------------------------------------------------------
type WalkModule = typeof import('../src/core/walk');

function fnv(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${h.toString(16)}:${text.length}`;
}

function anchorTarget(a: WalkAnchor): { target: Target; finger: { x: number; y: number } } {
  const view = makeViewport(400, 400);
  if (a.kind === 'vertex') return { target: { kind: 'vertex', id: a.id }, finger: { x: 10, y: 10 } };
  if (a.kind === 'segment') return { target: { kind: 'line', id: a.id, elementKind: 'segment' }, finger: { x: 10, y: 10 } };
  if (a.kind === 'bar') return { target: { kind: 'bar', id: a.id, label: 'x', value: 1, maxValue: 1 }, finger: { x: 10, y: 10 } };
  return {
    target: { kind: 'line', id: a.spot.acceptIds[0] ?? 'x', elementKind: 'polyline' },
    finger: { x: view.offsetX + a.spot.x * view.scale, y: view.offsetY + a.spot.y * view.scale },
  };
}

/** A fixed pseudo-random drive of one walk through the reducer; returns a hash of every state and effect. */
function driveHash(W: WalkModule, scene: DiagramScene, walk: Walk): string {
  let seed = 12345;
  const rnd = (): number => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return seed / 4294967296;
  };
  const view = makeViewport(400, 400);
  const log: unknown[] = [];
  // first a straight run: reach every anchor in order, then the turn (two dwelling misses, then the answer)
  {
    const first = W.startWalk(scene, walk as never, 0);
    log.push(first);
    let s = first.state;
    let clock = 0;
    const feed = (input: WalkInput): void => {
      const out = W.walkStep(s, input as never);
      log.push(out);
      s = out.state;
    };
    for (const st of walk.steps) {
      const at = anchorTarget(st.anchor);
      clock += 100;
      feed({ kind: 'touch', t: clock, target: at.target, finger: at.finger, view });
      clock += 100;
      feed({ kind: 'repeat', t: clock });
      clock += 100;
      feed({ kind: 'next', t: clock });
    }
    if (walk.turn) {
      const wrong: Target = { kind: 'vertex', id: 'zz' };
      for (let k = 0; k < 4; k++) {
        clock += 700;
        feed({ kind: 'touch', t: clock, target: wrong, finger: { x: 300, y: 300 }, view });
      }
      const at = anchorTarget(walk.turn.anchor);
      clock += 100;
      feed({ kind: 'touch', t: clock, target: at.target, finger: at.finger, view });
    }
    clock += 100;
    feed({ kind: 'repeat', t: clock });
    clock += 100;
    feed({ kind: 'stop' });
  }
  const started = W.startWalk(scene, walk as never, 0);
  log.push(started);
  let state = started.state;
  let t = 0;
  for (let i = 0; i < 80; i++) {
    t += rnd() < 0.05 ? 130_000 : Math.floor(rnd() * 700);
    const r = rnd();
    let input: WalkInput;
    if (r < 0.45) {
      const steps = walk.steps;
      const pick = steps[Math.floor(rnd() * steps.length)]!;
      const anchor = rnd() < 0.3 && walk.turn ? walk.turn.anchor : pick.anchor;
      const reach = anchorTarget(anchor);
      const miss = rnd() < 0.4;
      input = {
        kind: 'touch',
        t,
        target: miss ? { kind: 'vertex', id: 'zz' } : reach.target,
        finger: miss ? { x: 300, y: 300 } : reach.finger,
        view,
        held: rnd() < 0.2,
      };
    } else if (r < 0.6) input = { kind: 'next', t };
    else if (r < 0.7) input = { kind: 'repeat', t };
    else if (r < 0.8) input = { kind: 'guideMe', t };
    else if (r < 0.95) input = { kind: 'tick', t };
    else input = { kind: 'stop', silent: rnd() < 0.5 };
    const out = W.walkStep(state, input as never);
    log.push(out);
    state = out.state;
  }
  return fnv(JSON.stringify(log));
}

/** The record: for each scene, the JSON of its walk and a hash of a fixed drive through the reducer. */
function walkRecord(W: WalkModule, scenes: Array<[string, DiagramScene]>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, scene] of scenes) {
    const walks: Array<[string, Walk | null]> = [['template', W.templateWalk(scene) as Walk | null]];
    if (scene.kind === 'function_graph') walks.push(['curve', W.curveShape(scene) as Walk | null]);
    for (const [kind, walk] of walks) {
      out[`${name}/${kind}`] = walk === null ? 'null' : `${fnv(JSON.stringify(walk))} ${driveHash(W, scene, walk)}`;
    }
  }
  return out;
}

const RECORD_SCENES: Array<[string, DiagramScene]> = [
  ['triangle', triangleSample],
  ['barchart', barSample],
  ['sine', sineSample],
  ['pyth34', triangleScene({ a: 3, b: 4, unit: 'cm', hyp: 5 })],
  ['pyth512', triangleScene({ a: 5, b: 12, unit: 'm' })],
  ['pythDrawn', triangleScene({ a: 6, b: 8, rightAngleFact: false })],
  ['scalene', scaleneScene([3, 4, 6], 'cm')],
  ['bars3', barScene([{ label: 'Red', value: 12 }, { label: 'Blue', value: 7.5 }, { label: 'Green', value: 9 }])],
  ['bars2', barScene([{ label: 'One', value: 2 }, { label: 'Two', value: 9 }])],
  ['graph', graphScene([[[0.1, 0.5], [0.3, 0.2], [0.5, 0.5], [0.7, 0.8], [0.9, 0.5]]])],
];

const OLD_RECORD: Record<string, string> = {
  "triangle/template": "d421d49e:1488 a029597:55080",
  "barchart/template": "70809752:811 5d7be103:27620",
  "sine/template": "null",
  "sine/curve": "375d6163:734 ebf46448:23375",
  "pyth34/template": "38dcdd68:1488 d37d8146:55080",
  "pyth512/template": "989fe07d:1495 c0cf65ab:55309",
  "pythDrawn/template": "99909b36:1483 43d1e315:54914",
  "scalene/template": "37edf260:1023 d7201d84:36692",
  "bars3/template": "47c10e5b:835 cc5c92bd:28272",
  "bars2/template": "c33bc6d0:821 3b5d2a2f:27883",
  "graph/template": "null",
  "graph/curve": "dbdfbdae:704 69ecb476:22655"
};

// ---------------------------------------------------------------------------------------------
// Local oracles (nothing here calls the code under test except the pure reducer in P201/P202)
// ---------------------------------------------------------------------------------------------

type Pt2 = [number, number];
const MACHINE = /^(raw|point|pt|seg|line|poly|bar)_/i;

function anchorPt(scene: DiagramScene, a: WalkAnchor): { x: number; y: number } {
  if (a.kind === 'vertex') {
    const p = scene.points!.find((q) => q.id === a.id)!;
    return { x: p.x, y: p.y };
  }
  if (a.kind === 'segment') {
    const s = scene.segments!.find((q) => q.id === a.id)!;
    const p = scene.points!.find((q) => q.id === s.a)!;
    const q = scene.points!.find((r) => r.id === s.b)!;
    return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
  }
  const b = scene.bars!.find((q) => q.id === (a as { id: string }).id)!;
  return { x: (b.x0 + b.x1) / 2, y: (b.y_top + b.y_base) / 2 };
}

function reached(a: WalkAnchor, t: Target): boolean {
  if (a.kind === 'vertex') return t.kind === 'vertex' && t.id === a.id;
  if (a.kind === 'segment') return t.kind === 'line' && t.elementKind === 'segment' && t.id === a.id;
  if (a.kind === 'bar') {
    return (t.kind === 'bar' && t.id === a.id) || (t.kind === 'line' && t.elementKind === 'bar-edge' && t.id === a.id);
  }
  return false;
}

function fairAt(scene: DiagramScene, a: WalkAnchor, side: number): boolean {
  const view = makeInsetViewport(side, side);
  const p = anchorPt(scene, a);
  const f = { x: view.offsetX + p.x * view.scale, y: view.offsetY + p.y * view.scale };
  if (!reached(a, hitTest(scene, f, view))) return false;
  for (const q of scene.points ?? []) {
    if (a.kind === 'vertex' && q.id === a.id) continue;
    const d = Math.hypot(view.offsetX + q.x * view.scale - f.x, view.offsetY + q.y * view.scale - f.y);
    if (d <= 22) return false;
  }
  return true;
}

const anchorKeyOf = (a: WalkAnchor): string => `${a.kind}:${(a as { id: string }).id}`;

function dist(a: Pt2, b: Pt2, aspect = 1): number {
  return Math.hypot((a[0] - b[0]) * aspect, a[1] - b[1]);
}

function angleAt(v: Pt2, p: Pt2, q: Pt2, aspect: number): number {
  const ux = (p[0] - v[0]) * aspect;
  const uy = p[1] - v[1];
  const wx = (q[0] - v[0]) * aspect;
  const wy = q[1] - v[1];
  const c = (ux * wx + uy * wy) / (Math.hypot(ux, uy) * Math.hypot(wx, wy));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}

interface TriOpts {
  aspect?: number;
  ids?: [string, string, string];
  labels?: Array<string | null | undefined>;
  segIds?: [string, string, string];
  segLabels?: Array<string | null | undefined>;
  facts?: string[];
}

/** A triangle with corners p0, p1, p2 and sides p0p1, p1p2, p2p0. */
function triScene(pts: [Pt2, Pt2, Pt2], o: TriOpts = {}): DiagramScene {
  const ids = o.ids ?? ['A', 'B', 'C'];
  const segIds = o.segIds ?? ['AB', 'BC', 'CA'];
  const lab = (arr: TriOpts['labels'], i: number, fallback: string): string | null | undefined =>
    arr === undefined ? fallback : arr[i];
  return {
    version: 1,
    kind: 'geometry',
    title: 'T',
    points: pts.map((p, i) => ({ id: ids[i]!, x: p[0], y: p[1], label: lab(o.labels, i, ids[i]!) })) as never,
    segments: [0, 1, 2].map((i) => ({
      id: segIds[i]!,
      a: ids[i]!,
      b: ids[(i + 1) % 3]!,
      label: lab(o.segLabels, i, segIds[i]!),
    })) as never,
    polylines: [],
    bars: [],
    axes: null,
    facts: o.facts ?? [],
    aspect: o.aspect ?? 1,
  };
}

// ---------------------------------------------------------------------------------------------
// Generators
// ---------------------------------------------------------------------------------------------

const coord = fc.double({ min: 0.04, max: 0.96, noNaN: true });
const pt2 = fc.tuple(coord, coord) as fc.Arbitrary<Pt2>;
const aspectArb = fc.double({ min: 0.5, max: 2, noNaN: true });

/** Corners far apart and not close to a line: every corner and every side middle can be found at 200 px. */
function spaced(p: [Pt2, Pt2, Pt2], aspect = 1): boolean {
  const [a, b, c] = p;
  const sides = [dist(a, b, aspect), dist(b, c, aspect), dist(c, a, aspect)];
  if (Math.min(...sides) < 0.4) return false;
  const cross = Math.abs((b[0] - a[0]) * aspect * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) * aspect);
  return cross / Math.max(...sides) >= 0.2;
}

const spacedTri = fc.tuple(pt2, pt2, pt2).filter((p) => spaced(p)) as fc.Arbitrary<[Pt2, Pt2, Pt2]>;

/** Corner C with two legs, the angle at C is 90 degrees plus or minus a slant that is sometimes beyond 8. */
const rightishTri: fc.Arbitrary<[Pt2, Pt2, Pt2]> = fc
  .record({
    cx: fc.double({ min: 0.1, max: 0.4, noNaN: true }),
    cy: fc.double({ min: 0.7, max: 0.9, noNaN: true }),
    w: fc.double({ min: 0.45, max: 0.55, noNaN: true }),
    h: fc.double({ min: 0.5, max: 0.6, noNaN: true }),
    slant: fc.double({ min: -0.2, max: 0.2, noNaN: true }),
  })
  .map(({ cx, cy, w, h, slant }): [Pt2, Pt2, Pt2] => [[cx + slant * h, cy - h], [cx + w, cy], [cx, cy]])
  .filter((p) => spaced(p));

const anyTri = fc.oneof(spacedTri, rightishTri);

/** Isosceles with the apex on x = 0.5: the two legs tie, up to one rounding step. */
const isoTri: fc.Arbitrary<[Pt2, Pt2, Pt2]> = fc
  .record({
    d: fc.double({ min: 0.2, max: 0.45, noNaN: true }),
    top: fc.double({ min: 0.1, max: 0.5, noNaN: true }),
  })
  .map(({ d, top }): [Pt2, Pt2, Pt2] => [[0.5 - d, 0.88], [0.5 + d, 0.88], [0.5, top]])
  .filter((p) => spaced(p));

const barValues = fc.uniqueArray(fc.integer({ min: 1, max: 200 }), { minLength: 2, maxLength: 8 });
const barsOf = (vals: number[]): DiagramScene => barScene(vals.map((v, i) => ({ label: `Bar ${i + 1}`, value: v })));

/** Which prompts a triangle should get, by an independent model (Requirement 55.3.1 and 55.3.3). */
function modelTriangle(p: [Pt2, Pt2, Pt2], aspect: number, trusted: boolean): Array<{ key: string; name: string }> {
  const out: Array<{ key: string; name: string }> = [];
  const ids = ['A', 'B', 'C'];
  const sideIds = ['AB', 'BC', 'CA'];
  const lens = [dist(p[0], p[1], aspect), dist(p[1], p[2], aspect), dist(p[2], p[0], aspect)];
  const longest = lens.indexOf(Math.max(...lens));
  const strictLongest = lens.every((l, i) => i === longest || lens[longest]! - l > 1e-9);
  const rights = [0, 1, 2].filter((i) => Math.abs(angleAt(p[i]!, p[(i + 1) % 3]!, p[(i + 2) % 3]!, aspect) - 90) <= 8);
  const right = trusted && rights.length === 1 ? rights[0]! : -1;
  const vertex = [0, 1, 2].find((i) => i !== right)!;
  out.push({ key: 'walk.hunt.prompt.vertex', name: ids[vertex]! });
  if (trusted && strictLongest) out.push({ key: 'walk.hunt.prompt.longest', name: sideIds[longest]! });
  if (right !== -1) out.push({ key: 'walk.hunt.prompt.rightAngle', name: ids[right]! });
  return out;
}

const stepsOf = (w: Walk): Array<{ key: string; name: string }> =>
  w.steps.map((s) => ({ key: s.find.key, name: String(s.say.params.name) }));

// ---------------------------------------------------------------------------------------------
// P199
// ---------------------------------------------------------------------------------------------

describe('P199 hunt targets are fair', () => {
  function checkFair(scene: DiagramScene, w: Walk): void {
    const seen = new Set<string>();
    for (const s of w.steps) {
      for (const side of SCALES) expect(fairAt(scene, s.anchor, side)).toBe(true);
      const k = anchorKeyOf(s.anchor);
      expect(seen.has(k)).toBe(false);
      seen.add(k);
    }
  }

  it('every step of a triangle hunt is findable at 200, 360 and 600, and no two steps share an anchor', () => {
    let offered = 0;
    fc.assert(
      fc.property(anyTri, aspectArb, (p, aspect) => {
        const scene = triScene(p, { aspect });
        const w = huntWalk(scene);
        if (w === null) return;
        offered++;
        checkFair(scene, w);
      }),
      { numRuns: runs(300) },
    );
    expect(offered).toBeGreaterThan(runs(300) * 0.3);
  });

  it('every step of a bar chart hunt is findable at 200, 360 and 600', () => {
    let offered = 0;
    fc.assert(
      fc.property(barValues, (vals) => {
        const scene = barsOf(vals);
        const w = huntWalk(scene);
        if (w === null) return;
        offered++;
        checkFair(scene, w);
      }),
      { numRuns: runs(300) },
    );
    expect(offered).toBeGreaterThan(runs(300) * 0.3);
  });

  it('control: corners that crowd each other at 200 px are never asked for, and a hunt needs a fair question', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 0.1, noNaN: true }), fc.double({ min: 0.3, max: 0.9, noNaN: true }), (gap, far) => {
        // A and B are at most 0.1 apart: under 22 px at the 152 px square of a 200 px canvas
        const scene = triScene([[0.5, 0.5], [0.5 + gap, 0.5], [far, 0.92]]);
        const w = huntWalk(scene);
        if (w === null) return;
        for (const s of w.steps) {
          expect(anchorKeyOf(s.anchor)).not.toBe('vertex:A');
          expect(anchorKeyOf(s.anchor)).not.toBe('vertex:B');
          expect(anchorKeyOf(s.anchor)).not.toBe('segment:AB');
        }
        checkFair(scene, w);
      }),
      { numRuns: runs(300) },
    );
    // all three corners inside one finger: nothing is fair, so no hunt
    fc.assert(
      fc.property(fc.double({ min: 0.3, max: 0.6, noNaN: true }), fc.double({ min: 0, max: 0.04, noNaN: true }), (x, e) => {
        expect(huntWalk(triScene([[x, 0.5], [x + e, 0.5], [x, 0.5 + e]]))).toBeNull();
      }),
      { numRuns: runs(300) },
    );
  });

  it('boundary: another corner exactly 22 px away (at 200) is within the radius, so that corner is not asked for', () => {
    // 0.25 and 0.39473684210526316 map to screen x 62 and 84 on the 152 px square of a 200 px canvas
    const scene = triScene([[0.25, 0.3], [0.39473684210526316, 0.3], [0.6, 0.9]]);
    const view = makeInsetViewport(200, 200);
    expect(Math.hypot(view.offsetX + 0.39473684210526316 * view.scale - (view.offsetX + 0.25 * view.scale), 0)).toBe(22);
    const w = huntWalk(scene);
    expect(w).not.toBeNull();
    for (const s of w!.steps) {
      expect(anchorKeyOf(s.anchor)).not.toBe('vertex:A');
      expect(anchorKeyOf(s.anchor)).not.toBe('vertex:B');
    }
    checkFair(scene, w!);
  });

  it('the shipped samples give hunts whose steps are all fair', () => {
    for (const scene of [triangleSample, barSample]) {
      const w = huntWalk(scene);
      expect(w).not.toBeNull();
      checkFair(scene, w!);
    }
  });
});

// ---------------------------------------------------------------------------------------------
// P200
// ---------------------------------------------------------------------------------------------

describe('P200 a hunt names only names', () => {
  const labelArb = fc.constantFrom<string | null | undefined>(
    undefined,
    null,
    '',
    '   ',
    'P',
    ' Q ',
    'Alpha',
    'a very long label that is far over twelve characters',
  );
  const idsArb = fc.tuple(fc.boolean(), fc.boolean(), fc.boolean()).map(([a, b, c]): [string, string, string] => [
    a ? 'point_1' : 'A',
    b ? 'point_2' : 'B',
    c ? 'point_3' : 'C',
  ]);
  const segIdsArb = fc.tuple(fc.boolean(), fc.boolean(), fc.boolean()).map(([a, b, c]): [string, string, string] => [
    a ? 'seg_7' : 'AB',
    b ? 'seg_8' : 'BC',
    c ? 'seg_9' : 'CA',
  ]);

  /** The spoken name of the element an anchor points at, by the rule of Requirement 43. */
  function nameOfAnchor(scene: DiagramScene, a: WalkAnchor): string | null {
    const label = (l: string | null | undefined): string | undefined => (typeof l === 'string' ? l : undefined);
    if (a.kind === 'vertex') {
      const p = scene.points!.find((q) => q.id === a.id)!;
      return speakableName(label(p.label), p.id);
    }
    if (a.kind === 'segment') {
      const s = scene.segments!.find((q) => q.id === a.id)!;
      const own = speakableName(label(s.label), s.id);
      if (own !== null) return own;
      const pa = scene.points!.find((q) => q.id === s.a)!;
      const pb = scene.points!.find((q) => q.id === s.b)!;
      const na = speakableName(label(pa.label), pa.id);
      const nb = speakableName(label(pb.label), pb.id);
      return na !== null && nb !== null ? na + nb : null;
    }
    const b = scene.bars!.find((q) => q.id === (a as { id: string }).id)!;
    return speakableName(b.label, b.id);
  }

  /** Every line a hunt speaks from the start to the end, found by driving it with touches that reach each anchor. */
  function allSpoken(scene: DiagramScene, w: Walk): WalkLine[] {
    const view = makeViewport(400, 400);
    const lines: WalkLine[] = [];
    const take = (effects: WalkEffect[]): void => {
      for (const e of effects) if (e.kind === 'speak') lines.push(e.line);
    };
    const started = startWalk(scene, w, 0);
    take(started.effects);
    let state = started.state;
    let t = 0;
    for (let i = 0; i < w.steps.length; i++) {
      t += 100;
      const reach = anchorTarget(w.steps[i]!.anchor);
      let out = walkStep(state, { kind: 'touch', t, target: reach.target, finger: reach.finger, view });
      take(out.effects);
      state = out.state;
      t += 100;
      out = walkStep(state, { kind: 'next', t });
      take(out.effects);
      state = out.state;
    }
    return lines;
  }

  function checkNames(scene: DiagramScene, w: Walk): void {
    const allowed = new Set<string>();
    for (const s of w.steps) {
      const n = nameOfAnchor(scene, s.anchor);
      expect(n).not.toBeNull(); // an element with no name is never a step
      allowed.add(n!);
    }
    for (const line of allSpoken(scene, w)) {
      for (const [k, v] of Object.entries(line.params)) {
        if (k === 'count') {
          expect(typeof v).toBe('number');
          expect(v).toBe(w.steps.length);
          expect(['walk.hunt.intro', 'walk.hunt.done']).toContain(line.key);
        } else {
          expect(k).toBe('name');
          expect(typeof v).toBe('string');
          expect(allowed.has(v as string)).toBe(true);
          if (!allowed.has(v as string)) continue;
          // a machine id is only ever spoken when it is somebody's own trimmed label
          if (MACHINE.test(v as string)) {
            const own = [...(scene.points ?? []), ...(scene.segments ?? []), ...(scene.bars ?? [])].some(
              (e) => typeof e.label === 'string' && e.label.trim() === v,
            );
            expect(own).toBe(true);
          }
        }
      }
      // the longest, tallest, shortest and right angle prompts carry no name, so they never give the answer
      if (/prompt\.(longest|rightAngle|tallest|shortest)$/.test(line.key)) expect(line.params).toEqual({});
    }
  }

  it('triangles with labelled, unlabelled, machine-id and long names speak only names', () => {
    let offered = 0;
    fc.assert(
      fc.property(
        anyTri,
        idsArb,
        segIdsArb,
        fc.array(labelArb, { minLength: 3, maxLength: 3 }),
        fc.array(labelArb, { minLength: 3, maxLength: 3 }),
        (p, ids, segIds, labels, segLabels) => {
          const scene = triScene(p, { ids, segIds, labels, segLabels });
          const w = huntWalk(scene);
          if (w === null) return;
          offered++;
          checkNames(scene, w);
        },
      ),
      { numRuns: runs(300) },
    );
    expect(offered).toBeGreaterThan(runs(300) * 0.3);
  });

  it('bar charts with blank, long, repeated and machine-id names speak only names', () => {
    let offered = 0;
    const barLabel = fc.constantFrom<string>('', '  ', 'Red', 'Blue', ' Red ', 'a very long label that is far over twelve characters');
    const barId = fc.boolean();
    fc.assert(
      fc.property(barValues, fc.array(barLabel, { minLength: 8, maxLength: 8 }), fc.array(barId, { minLength: 8, maxLength: 8 }), (vals, labels, machine) => {
        const scene = barsOf(vals);
        scene.bars!.forEach((b, i) => {
          b.label = labels[i]!;
          if (machine[i]) b.id = `bar_${i + 2}`;
        });
        const w = huntWalk(scene);
        if (w === null) return;
        offered++;
        checkNames(scene, w);
      }),
      { numRuns: runs(300) },
    );
    expect(offered).toBeGreaterThan(runs(300) * 0.2);
  });

  it('a scene whose every element has a machine id and no label has no hunt', () => {
    fc.assert(
      fc.property(anyTri, (p) => {
        const scene = triScene(p, {
          ids: ['point_1', 'point_2', 'point_3'],
          segIds: ['seg_7', 'seg_8', 'seg_9'],
          labels: [undefined, '', '  '],
          segLabels: [null, '', undefined],
        });
        expect(huntWalk(scene)).toBeNull();
      }),
      { numRuns: runs(300) },
    );
    fc.assert(
      fc.property(barValues, (vals) => {
        const scene = barsOf(vals);
        scene.bars!.forEach((b, i) => {
          b.label = i % 2 === 0 ? '' : '   ';
          b.id = `bar_${i + 2}`;
        });
        expect(huntWalk(scene)).toBeNull();
      }),
      { numRuns: runs(300) },
    );
  });
});

// ---------------------------------------------------------------------------------------------
// P201
// ---------------------------------------------------------------------------------------------

describe('P201 haptics and old walks are unchanged', () => {
  const view = makeInsetViewport(400, 400);
  const fingerArb = fc.record({
    x: fc.double({ min: 0, max: 400, noNaN: true }),
    y: fc.double({ min: 0, max: 400, noNaN: true }),
    dt: fc.integer({ min: 1, max: 300 }),
    lift: fc.integer({ min: 0, max: 9 }),
    other: fc.constantFrom('touch', 'next', 'repeat', 'guideMe', 'tick', 'stop'),
  });

  it('(a) the engine effects are the same with a hunt running and without, and the hunt asks only for speech and guidance', () => {
    for (const scene of [triangleSample, barSample]) {
      const w = huntWalk(scene)!;
      expect(w).not.toBeNull();
      fc.assert(
        fc.property(fc.array(fingerArb, { minLength: 1, maxLength: 40 }), (moves) => {
          let alone = initialState();
          let withHunt = initialState();
          const started = startWalk(scene, w, 0);
          let hunt: WalkState = started.state;
          let t = 0;
          for (const m of moves) {
            t += m.dt;
            const finger = { x: m.x, y: m.y };
            const target = hitTest(scene, finger, view);
            const yNorm = (m.y - view.offsetY) / view.scale;
            const input: EngineInput = m.lift === 0 ? { kind: 'lift', t } : { kind: 'move', t, target, yNorm };
            const a = engineStep(alone, input);
            const b = engineStep(withHunt, input);
            alone = a.state;
            withHunt = b.state;
            expect(JSON.stringify(b.effects)).toBe(JSON.stringify(a.effects));
            for (const e of a.effects) expect(['vibrate', 'tone', 'speak', 'speakKey']).toContain(e.kind);

            const wi: WalkInput =
              m.other === 'touch'
                ? { kind: 'touch', t, target, finger, view }
                : m.other === 'stop'
                  ? { kind: 'stop', silent: m.dt % 2 === 0 }
                  : ({ kind: m.other, t } as WalkInput);
            const out = walkStep(hunt, wi);
            hunt = out.state;
            for (const e of out.effects) {
              expect(['speak', 'guideTo']).toContain(e.kind);
              if (e.kind === 'speak') expect([...HUNT_KEYS, 'walk.stopped']).toContain(e.line.key);
            }
          }
        }),
        { numRuns: runs(250) },
      );
    }
  });

  it('(b) every old walk kind gives the same walks and the same reducer trace as before task 95', () => {
    expect(walkRecord(WALK as unknown as WalkModule, RECORD_SCENES)).toEqual(OLD_RECORD);
  });

  it('(b) random old walks never carry a hunt key, and random scenes never get kind hunt from templateWalk', () => {
    const tri = fc.record({ a: fc.integer({ min: 1, max: 20 }), b: fc.integer({ min: 1, max: 20 }), unit: fc.constantFrom('cm', 'm', undefined) });
    fc.assert(
      fc.property(tri, barValues, (t, vals) => {
        for (const scene of [triangleScene({ a: t.a, b: t.b, unit: t.unit }), barsOf(vals)]) {
          const w = WALK.templateWalk(scene);
          if (w === null) continue;
          expect(w.kind).not.toBe('hunt');
          const lines = w.steps.flatMap((s) => [s.find, s.say]);
          if (w.turn) lines.push(w.turn.prompt);
          for (const l of lines) expect(l.key.startsWith('walk.hunt.')).toBe(false);
        }
      }),
      { numRuns: runs(250) },
    );
  });

  it('(c) a hunt with a walk key and a walk with a hunt key are refused', () => {
    const hunts: Array<[DiagramScene, Walk]> = [[triangleSample, huntWalk(triangleSample)!], [barSample, huntWalk(barSample)!]];
    const olds: Array<[DiagramScene, Walk]> = [
      [triangleSample, WALK.templateWalk(triangleSample)!],
      [barSample, WALK.templateWalk(barSample)!],
    ];
    for (const [scene, w] of hunts) expect(validateWalk(scene, w)).toEqual({ ok: true });
    for (const [scene, w] of olds) expect(validateWalk(scene, w)).toEqual({ ok: true });
    fc.assert(
      fc.property(fc.nat(1), fc.nat(2), fc.boolean(), fc.constantFrom('find', 'say'), (si, stepPick, useFind, which) => {
        const [scene, w] = hunts[si]!;
        const walkKey = useFind ? 'walk.find.vertex' : 'walk.done';
        const bad = clone(w);
        const target = bad.steps[stepPick % bad.steps.length]!;
        target[which as 'find' | 'say'] = { key: walkKey as WalkLine['key'], params: { name: 'A' } };
        expect(validateWalk(scene, bad)).toEqual({ ok: false, reason: 'key' });

        const [oscene, ow] = olds[si]!;
        const worse = clone(ow);
        worse.steps[stepPick % worse.steps.length]![which as 'find' | 'say'] = { key: 'walk.hunt.found', params: { name: 'A' } };
        expect(validateWalk(oscene, worse)).toEqual({ ok: false, reason: 'key' });
      }),
      { numRuns: runs(250) },
    );
    // a walk may not be of kind hunt with a turn, a conclusion, a number or more than three steps
    const [scene, w] = hunts[0]!;
    expect(validateWalk(scene, { ...clone(w), turn: clone(olds[0]![1].turn!) }).ok).toBe(false);
    expect(validateWalk(scene, { ...clone(w), conclusion: { numberName: 'x' } }).ok).toBe(false);
    const four = clone(w);
    four.steps.push(clone(w.steps[0]!), clone(w.steps[0]!));
    expect(validateWalk(scene, four).ok).toBe(false);
  });
});

// ---------------------------------------------------------------------------------------------
// P202
// ---------------------------------------------------------------------------------------------

describe('P202 a hunt is total, pure and well formed', () => {
  function wellFormed(scene: DiagramScene, w: Walk): void {
    expect(w.kind).toBe('hunt');
    expect(w.steps.length).toBeGreaterThanOrEqual(1);
    expect(w.steps.length).toBeLessThanOrEqual(3);
    expect(w.turn).toBeUndefined();
    expect(w.conclusion).toBeUndefined();
    for (const s of w.steps) expect(s.numbers).toEqual([]);
    expect(validateWalk(scene, w)).toEqual({ ok: true });
  }

  const junkNumber = fc.constantFrom(NaN, Infinity, -Infinity, 1e308, -1e308, 0, -1, 2, 0.5);
  const junkOp = fc.record({
    kind: fc.integer({ min: 0, max: 9 }),
    index: fc.nat(7),
    num: junkNumber,
    which: fc.nat(3),
  });

  /** A well-spaced base scene with random damage: junk coordinates, missing arrays, odd ids, blank labels. */
  function damage(base: DiagramScene, ops: Array<{ kind: number; index: number; num: number; which: number }>): unknown {
    const s = clone(base) as unknown as Record<string, unknown[] & Record<string, unknown>>;
    const pts = (s.points ?? []) as Array<Record<string, unknown>>;
    const segs = (s.segments ?? []) as Array<Record<string, unknown>>;
    const bars = (s.bars ?? []) as Array<Record<string, unknown>>;
    for (const op of ops) {
      const any = [pts, segs, bars][op.which % 3]!;
      const el = any[op.index % Math.max(1, any.length)];
      switch (op.kind) {
        case 0: if (pts[0]) pts[op.index % pts.length]!.x = op.num; break;
        case 1: if (pts[0]) pts[op.index % pts.length]!.y = op.num; break;
        case 2: if (bars[0]) bars[op.index % bars.length]!.y_top = op.num; break;
        case 3: delete (s as Record<string, unknown>)[['points', 'segments', 'bars', 'facts'][op.which]!]; break;
        case 4: if (el) el.id = op.index % 2 === 0 ? '__proto__' : 'dup'; break;
        case 5: if (el) el.label = ['', '   ', null][op.which % 3]; break;
        case 6: (s as Record<string, unknown>).aspect = op.num; break;
        case 7: (s as Record<string, unknown>).facts = [null, 7, {}, 'Grid: x'][op.which]; break;
        case 8: if (bars[0]) bars[op.index % bars.length]!.value = op.num; break;
        default: if (segs[0]) segs[op.index % segs.length]!.a = 'nowhere'; break;
      }
    }
    return s;
  }

  it('never throws, never mutates, is deterministic, and returns only well formed hunts, even for junk', () => {
    fc.assert(
      fc.property(fc.constantFrom(triangleSample, barSample, sineSample), fc.array(junkOp, { minLength: 0, maxLength: 6 }), (base, ops) => {
        const scene = damage(base, ops);
        const before = JSON.stringify(scene);
        const frozen = deepFreeze(scene);
        let a: Walk | null = null;
        expect(() => {
          a = huntWalk(frozen);
        }).not.toThrow();
        expect(JSON.stringify(frozen)).toBe(before);
        expect(JSON.stringify(huntWalk(frozen))).toBe(JSON.stringify(a));
        if (a !== null) wellFormed(frozen as DiagramScene, a);
      }),
      { numRuns: runs(400) },
    );
    fc.assert(
      fc.property(fc.anything(), fc.boolean(), (junk, raw) => {
        const before = (() => {
          try {
            return JSON.stringify(junk);
          } catch {
            return 'unserialisable';
          }
        })();
        expect(() => huntWalk(junk, { raw })).not.toThrow();
        expect(huntWalk(junk, { raw })).toBeNull();
        const after = (() => {
          try {
            return JSON.stringify(junk);
          } catch {
            return 'unserialisable';
          }
        })();
        expect(after).toBe(before);
      }),
      { numRuns: runs(400) },
    );
    for (const odd of [null, undefined, 0, 'x', [], {}, NaN]) expect(huntWalk(odd)).toBeNull();
    expect(huntWalk(triangleSample, null as never)).not.toBeNull();
  });

  it('is null for each cause, and each of those scenes gives a hunt without its cause', () => {
    for (const base of [triangleSample, barSample]) expect(huntWalk(base)).not.toBeNull();
    const withFacts = (s: DiagramScene, facts: string[]): DiagramScene => ({ ...clone(s), facts });
    expect(huntWalk(triangleSample, { raw: true })).toBeNull();
    expect(huntWalk(barSample, { raw: true })).toBeNull();
    expect(huntWalk(triangleSample, { raw: false })).not.toBeNull();

    fc.assert(
      fc.property(fc.constantFrom(triangleSample, barSample), fc.nat(5), fc.constantFrom('Grid:', 'grid :', 'GRID: x=1', ' Grid: x'), (base, at, grid) => {
        const facts = [...(base.facts ?? [])];
        facts.splice(Math.min(at, facts.length), 0, grid);
        expect(huntWalk(withFacts(base, facts))).toBeNull();
        expect(huntWalk(withFacts(base, facts.filter((f) => f !== grid)))).not.toBeNull();
      }),
      { numRuns: runs(300) },
    );

    fc.assert(
      fc.property(fc.constantFrom('raw_p1', 'RAW_p1', 'Raw_x'), fc.constantFrom(0, 1, 2), (rawId, which) => {
        const t = clone(triangleSample);
        const old = t.points![which]!.id;
        t.points![which]!.id = rawId;
        for (const s of t.segments!) {
          if (s.a === old) s.a = rawId;
          if (s.b === old) s.b = rawId;
        }
        expect(huntWalk(t)).toBeNull();
        const b = clone(barSample);
        b.bars![which]!.id = rawId;
        expect(huntWalk(b)).toBeNull();
      }),
      { numRuns: runs(300) },
    );

    const unknown = { ...clone(triangleSample), kind: 'unknown' as const };
    expect(huntWalk(unknown)).toBeNull();
    const graph = graphScene([[[0.1, 0.5], [0.3, 0.2], [0.5, 0.5], [0.7, 0.8], [0.9, 0.5]]]);
    expect(huntWalk(graph)).toBeNull();
    expect(huntWalk(sineSample)).toBeNull();
    const asGraph = { ...clone(barSample), kind: 'function_graph' as const };
    expect(huntWalk(asGraph)).toBeNull();
    const withCurve = clone(barSample);
    withCurve.polylines = [{ id: 'c', points: [[0.1, 0.1], [0.9, 0.9]], label: null }];
    expect(huntWalk(withCurve)).toBeNull();
    const withCurveTri = clone(triangleSample);
    withCurveTri.polylines = [{ id: 'c', points: [[0.1, 0.1], [0.9, 0.9]], label: null }];
    expect(huntWalk(withCurveTri)).toBeNull();

    // a printed length that the drawing contradicts is Spec Ghost's, so no hunt
    const disputed = withFacts(triangleSample, ['AB = 5 cm', 'BC = 3 in']);
    expect(verifyScene(disputed).status).toBe('disagree');
    expect(huntWalk(disputed)).toBeNull();

    // neither a triangle nor a bar chart
    const twoPoints = clone(triangleSample);
    twoPoints.points = twoPoints.points!.slice(0, 2);
    twoPoints.segments = [twoPoints.segments![0]!];
    expect(huntWalk(twoPoints)).toBeNull();
    const extraSeg = clone(triangleSample);
    extraSeg.segments!.push({ id: 'XX', a: 'A', b: 'B', label: 'XX' });
    expect(huntWalk(extraSeg)).toBeNull();
    const oneBar = clone(barSample);
    oneBar.bars = [oneBar.bars![0]!];
    expect(huntWalk(oneBar)).toBeNull();
    const manyBars = barsOf([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(huntWalk(manyBars)).toBeNull();
    expect(huntWalk(barsOf([1, 2, 3, 4, 5, 6, 7, 8]))).not.toBeNull();
    const geometryWithBars = clone(triangleSample);
    geometryWithBars.bars = clone(barSample).bars;
    expect(huntWalk(geometryWithBars)).toBeNull();
    const inf = clone(barSample);
    inf.bars![0]!.value = Infinity;
    expect(huntWalk(inf)).toBeNull();
  });

  it('asks the questions of Requirement 55.3 in order, and skips the drawn ones when told not to trust the drawing', () => {
    let offered = 0;
    fc.assert(
      fc.property(anyTri, (p) => {
        const w = huntWalk(triScene(p));
        if (w === null) return;
        offered++;
        expect(stepsOf(w)).toEqual(modelTriangle(p, 1, true));
      }),
      { numRuns: runs(300) },
    );
    expect(offered).toBeGreaterThan(runs(300) * 0.3);

    fc.assert(
      fc.property(anyTri, aspectArb, (p, aspect) => {
        const w = huntWalk(triScene(p, { aspect }));
        if (w === null) return;
        // aspect changes the drawn sizes and angles, not where anything sits on the screen
        expect(stepsOf(w)).toEqual(modelTriangle(p, aspect, true));
      }),
      { numRuns: runs(300) },
    );

    // not to scale, or a unit nobody can compare: only the label question remains
    const skipFacts = [['The figure is not drawn to scale'], ['it is NOT TO SCALE'], ['AB = 5 furlong', 'BC = 3 furlong']];
    fc.assert(
      fc.property(anyTri, fc.constantFrom(...skipFacts), (p, facts) => {
        const scene = triScene(p, { facts });
        if (verifyScene(scene).status === 'disagree') return;
        const w = huntWalk(scene);
        if (w === null) return;
        expect(stepsOf(w)).toEqual(modelTriangle(p, 1, false));
        expect(w.steps.map((s) => s.find.key)).toEqual(['walk.hunt.prompt.vertex']);
      }),
      { numRuns: runs(300) },
    );
    // and the sample says the same
    expect(stepsOf(huntWalk({ ...clone(triangleSample), facts: ['The figure is not drawn to scale'] })!)).toEqual([
      { key: 'walk.hunt.prompt.vertex', name: 'A' },
    ]);
    expect(stepsOf(huntWalk(triangleSample)!)).toEqual([
      { key: 'walk.hunt.prompt.vertex', name: 'A' },
      { key: 'walk.hunt.prompt.longest', name: 'AB' },
      { key: 'walk.hunt.prompt.rightAngle', name: 'C' },
    ]);
  });

  it('a tie is not a question: two legs of equal drawn length have no longest side', () => {
    let offered = 0;
    fc.assert(
      fc.property(isoTri, (p) => {
        const w = huntWalk(triScene(p));
        if (w === null) return;
        offered++;
        expect(stepsOf(w)).toEqual(modelTriangle(p, 1, true));
        const base = dist(p[0], p[1]);
        const leg = dist(p[1], p[2]);
        if (base < leg) expect(w.steps.map((s) => s.find.key)).not.toContain('walk.hunt.prompt.longest');
      }),
      { numRuns: runs(300) },
    );
    expect(offered).toBeGreaterThan(runs(300) * 0.2);

    // bars: the tallest and the shortest must each be strictly so
    fc.assert(
      fc.property(fc.uniqueArray(fc.integer({ min: 2, max: 150 }), { minLength: 3, maxLength: 6 }), (vals) => {
        const tied = [...vals, Math.max(...vals), Math.min(...vals)];
        const scene = barsOf(tied);
        const w = huntWalk(scene);
        if (w === null) return;
        const keys = w.steps.map((s) => s.find.key);
        expect(keys).not.toContain('walk.hunt.prompt.tallest');
        expect(keys).not.toContain('walk.hunt.prompt.shortest');
      }),
      { numRuns: runs(300) },
    );
    // and when they are strict, they name the right bars
    fc.assert(
      fc.property(barValues, (vals) => {
        const scene = barsOf(vals);
        const w = huntWalk(scene);
        if (w === null) return;
        const tall = vals.indexOf(Math.max(...vals));
        const short = vals.indexOf(Math.min(...vals));
        for (const s of w.steps) {
          if (s.find.key === 'walk.hunt.prompt.tallest') expect(s.say.params.name).toBe(`Bar ${tall + 1}`);
          else if (s.find.key === 'walk.hunt.prompt.shortest') expect(s.say.params.name).toBe(`Bar ${short + 1}`);
          else throw new Error(`unexpected prompt ${s.find.key}`);
        }
      }),
      { numRuns: runs(300) },
    );
  });

  type Op = { k: 'hit' | 'miss' | 'none' | 'next' | 'repeat' | 'guideMe' | 'tick' | 'stop' | 'stopSilent' };
  const opArb = fc.constantFrom<Op['k']>('hit', 'hit', 'hit', 'miss', 'none', 'next', 'next', 'repeat', 'guideMe', 'tick', 'stop', 'stopSilent');

  /** The order in which a hunt may speak, as a small model of Requirement 55.6. */
  function modelRun(w: Walk, ops: Op['k'][]): { expected: WalkEffect[][]; inputs: WalkInput[] } {
    const n = w.steps.length;
    const view = makeViewport(400, 400);
    const say = (l: WalkLine): WalkEffect => ({ kind: 'speak', line: { key: l.key, params: { ...l.params } } });
    const done: WalkLine = { key: 'walk.hunt.done', params: { count: n } };
    let phase: 'find' | 'said' | 'done' | 'idle' = 'find';
    let idx = 0;
    const expected: WalkEffect[][] = [];
    const inputs: WalkInput[] = [];
    let t = 0;
    for (const k of ops) {
      t += 40;
      let input: WalkInput;
      if (k === 'hit' || k === 'miss' || k === 'none') {
        const at = anchorTarget(w.steps[Math.min(idx, n - 1)]!.anchor);
        input =
          k === 'hit'
            ? { kind: 'touch', t, target: at.target, finger: at.finger, view }
            : k === 'miss'
              ? { kind: 'touch', t, target: { kind: 'vertex', id: 'elsewhere' }, finger: { x: 5, y: 5 }, view }
              : { kind: 'touch', t, target: { kind: 'none' }, finger: { x: 5, y: 5 }, view };
      } else if (k === 'stop' || k === 'stopSilent') input = { kind: 'stop', silent: k === 'stopSilent' };
      else input = { kind: k, t } as WalkInput;
      inputs.push(input);

      let eff: WalkEffect[] = [];
      if (phase === 'idle') {
        expected.push([]);
        continue;
      }
      if (k === 'stop' || k === 'stopSilent') {
        phase = 'idle';
        eff = k === 'stop' ? [say({ key: 'walk.stopped', params: {} })] : [];
      } else if (k === 'hit' && phase === 'find') {
        if (idx < n - 1) {
          eff = [say(w.steps[idx]!.say)];
          phase = 'said';
        } else {
          eff = [say(done)];
          phase = 'done';
        }
      } else if (k === 'next') {
        if (phase === 'find') eff = [say(w.steps[idx]!.find)];
        else if (phase === 'said') {
          idx++;
          phase = 'find';
          eff = [say(w.steps[idx]!.find)];
        }
      } else if (k === 'repeat') {
        eff = [say(phase === 'find' ? w.steps[idx]!.find : phase === 'said' ? w.steps[idx]!.say : done)];
      } else if (k === 'guideMe' && phase === 'find') {
        eff = [{ kind: 'guideTo', anchor: w.steps[idx]!.anchor }];
      }
      expected.push(eff);
    }
    return { expected, inputs };
  }

  it('speaks a step only for the touch that reaches its anchor, ends with the closing line and then stays quiet', () => {
    fc.assert(
      fc.property(fc.constantFrom(0, 1, 2), anyTri, barValues, fc.array(opArb, { minLength: 1, maxLength: 40 }), (pick, p, vals, ops) => {
        const scene = pick === 0 ? triangleSample : pick === 1 ? barsOf(vals) : triScene(p);
        const w = huntWalk(scene);
        if (w === null) return;
        const n = w.steps.length;
        const started = startWalk(scene, w, 0);
        expect(started.effects).toEqual([
          { kind: 'speak', line: { key: 'walk.hunt.intro', params: { count: n } } },
          { kind: 'speak', line: w.steps[0]!.find },
        ]);
        const { expected, inputs } = modelRun(w, ops);
        let state = started.state;
        inputs.forEach((input, i) => {
          const out = walkStep(state, input);
          expect(out.effects).toEqual(expected[i]);
          state = out.state;
        });
      }),
      { numRuns: runs(300) },
    );
  });

  it('a hunt that has been idle for two minutes ends silently', () => {
    const w = huntWalk(triangleSample)!;
    const started = startWalk(triangleSample, w, 0);
    const out = walkStep(started.state, { kind: 'next', t: WALK.WALK_IDLE_MS + 1 });
    expect(out.effects).toEqual([]);
    expect(out.state).toEqual(initialWalkState());
  });

  it('exports the keys the core can emit, and every emitted key is among them', () => {
    expect(HUNT_I18N_KEYS).toEqual([...HUNT_KEYS, 'hunt.start']);
    const emitted = new Set<string>();
    fc.assert(
      fc.property(fc.constantFrom(0, 1, 2), anyTri, barValues, fc.array(opArb, { minLength: 1, maxLength: 30 }), (pick, p, vals, ops) => {
        const scene = pick === 0 ? triangleSample : pick === 1 ? barsOf(vals) : triScene(p);
        const w = huntWalk(scene);
        if (w === null) return;
        const started = startWalk(scene, w, 0);
        for (const e of started.effects) if (e.kind === 'speak') emitted.add(e.line.key);
        let state = started.state;
        for (const input of modelRun(w, ops).inputs) {
          const out = walkStep(state, input);
          state = out.state;
          for (const e of out.effects) if (e.kind === 'speak') emitted.add(e.line.key);
        }
      }),
      { numRuns: runs(300) },
    );
    for (const k of emitted) expect([...HUNT_KEYS, 'walk.stopped']).toContain(k);
    for (const k of ['walk.hunt.intro', 'walk.hunt.prompt.vertex', 'walk.hunt.prompt.longest', 'walk.hunt.prompt.rightAngle', 'walk.hunt.prompt.tallest', 'walk.hunt.prompt.shortest', 'walk.hunt.found', 'walk.hunt.done']) {
      expect(HUNT_KEYS).toContain(k);
    }
  });
});
