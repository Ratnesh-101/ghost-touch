/**
 * Ghost hunt (Requirement 55, task 95): "find it yourself" questions on a triangle or a bar chart.
 *
 * A hunt is a `Walk` of kind `hunt` that the Planchette reducer in `walk.ts` already drives: each
 * step asks the student to find one part, and when her finger reaches it the step says what she
 * found. It carries no number, no score and no model call, and adds no vibration, tone or earcon.
 * Every question is about the drawing itself ("drawn longest", "looks like a right angle in the
 * drawing"), never about a fact, and is asked only when a finger can actually find the answer.
 *
 * Pure core (tech.md rule 1): no DOM, React, browser API, i18n, `flow/` or `guide/` import. Every
 * function is total: junk input gives `null` or `false`, never an exception, and no input is mutated.
 */

import { makeInsetViewport, toScreen } from './geometry';
import type { NormPoint, ScreenPoint } from './geometry';
import { DEFAULT_RADII, hitTest } from './hitTest';
import type { Bar, DiagramScene, Point, Segment } from './scene';
import { isRenderableScene } from './sceneGuard';
import { speakableName } from './speakable';
import { parseFacts, verifyScene } from './verify';
import type { ParsedFactsResult } from './verify';
import { HUNT_MAX_STEPS, WALK_UNITS, anchorReached, printedSideLength, validateWalk } from './walk';
import type { Walk, WalkAnchor, WalkLine, WalkStep } from './walk';

// ---------------------------------------------------------------------------------------------
// Constants (none is a haptic value)
// ---------------------------------------------------------------------------------------------

export { HUNT_MAX_STEPS };

/** Two drawn sizes closer than this (normalised units) are a tie. PROPOSED, the lesson of `SPOT_TIE_EPS`. */
export const HUNT_TIE_EPS = 1e-9;
/** Canvas sides at which a target must be findable (`REACH_SCALES` of `walkAnchor`, copied). */
export const HUNT_SCALES: readonly number[] = [200, 360, 600];
/** A corner counts as a right angle in the drawing within this many degrees of 90. PROPOSED. */
const RIGHT_ANGLE_DRAWN_TOLERANCE_DEG = 8;

/** The keys the hunt reducer and the hunt's walk lines use. */
export const HUNT_KEYS: readonly string[] = [
  'walk.hunt.intro',
  'walk.hunt.prompt.vertex',
  'walk.hunt.prompt.longest',
  'walk.hunt.prompt.rightAngle',
  'walk.hunt.prompt.tallest',
  'walk.hunt.prompt.shortest',
  'walk.hunt.found',
  'walk.hunt.done',
  'walk.hunt.none',
];

/** `HUNT_KEYS` plus `hunt.start`, the label of the Explore button. */
export const HUNT_I18N_KEYS: readonly string[] = [...HUNT_KEYS, 'hunt.start'];

const GRID_FACT = /^\s*grid\s*:/i;
const UNIT_LIST: readonly string[] = WALK_UNITS;

// ---------------------------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------------------------

function line(key: string, params: WalkLine['params'] = {}): WalkLine {
  return { key: key as WalkLine['key'], params };
}

function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function sceneAspect(scene: DiagramScene): number {
  const a = scene.aspect;
  return isFiniteNum(a) && a > 0 ? a : 1;
}

function pointName(p: Point): string | null {
  return speakableName(p.label ?? undefined, p.id);
}

/** A segment's spoken name: its label or speakable id, else its two end names joined. */
function sideName(seg: Segment, a: Point, b: Point): string | null {
  const own = speakableName(seg.label ?? undefined, seg.id);
  if (own !== null) return own;
  const na = pointName(a);
  const nb = pointName(b);
  return na !== null && nb !== null ? `${na}${nb}` : null;
}

const key = (s: string): string => s.trim().toLowerCase();

// ---------------------------------------------------------------------------------------------
// Fair anchors (Requirement 55.4)
// ---------------------------------------------------------------------------------------------

/** Where a finger goes for this anchor: a corner, the middle of a side, the middle of a bar. */
export function huntAnchorPoint(scene: DiagramScene, anchor: WalkAnchor): NormPoint | null {
  try {
    if (anchor.kind === 'vertex') {
      const p = (scene.points ?? []).find((q) => q.id === anchor.id);
      return p === undefined ? null : { x: p.x, y: p.y };
    }
    if (anchor.kind === 'segment') {
      const s = (scene.segments ?? []).find((q) => q.id === anchor.id);
      if (s === undefined) return null;
      const a = (scene.points ?? []).find((q) => q.id === s.a);
      const b = (scene.points ?? []).find((q) => q.id === s.b);
      return a === undefined || b === undefined ? null : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }
    if (anchor.kind === 'bar') {
      const b = (scene.bars ?? []).find((q) => q.id === anchor.id);
      return b === undefined ? null : { x: (b.x0 + b.x1) / 2, y: (b.y_top + b.y_base) / 2 };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * A finger can find the anchor at every canvas side in `scales`: `hitTest` at the anchor point names
 * the anchor's element, `anchorReached` agrees, and no other corner is within the vertex radius.
 */
export function isFairAnchor(scene: DiagramScene, anchor: WalkAnchor, scales: readonly number[] = HUNT_SCALES): boolean {
  try {
    if (!(scales.length > 0)) return false;
    const at = huntAnchorPoint(scene, anchor);
    if (at === null || !isFiniteNum(at.x) || !isFiniteNum(at.y)) return false;
    for (const side of scales) {
      if (!(side > 0) || !Number.isFinite(side)) return false;
      const view = makeInsetViewport(side, side);
      const finger: ScreenPoint = toScreen(at, view);
      const target = hitTest(scene, finger, view);
      if (!anchorReached(anchor, target, finger, view)) return false;
      for (const p of scene.points ?? []) {
        if (anchor.kind === 'vertex' && p.id === anchor.id) continue;
        const sp = toScreen({ x: p.x, y: p.y }, view);
        const d = Math.hypot(sp.x - finger.x, sp.y - finger.y);
        if (!(d > DEFAULT_RADII.vertex)) return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------------------------
// Shapes
// ---------------------------------------------------------------------------------------------

interface Triangle {
  points: [Point, Point, Point];
  /** `sides[i]` joins two of the points; `ends[i]` are those two points. */
  sides: [Segment, Segment, Segment];
  ends: [[Point, Point], [Point, Point], [Point, Point]];
}

function asTriangle(scene: DiagramScene): Triangle | null {
  if (scene.kind !== 'geometry') return null;
  const pts = scene.points ?? [];
  const segs = scene.segments ?? [];
  if (pts.length !== 3 || segs.length !== 3) return null;
  if ((scene.bars ?? []).length > 0 || (scene.polylines ?? []).length > 0) return null;
  if (new Set(pts.map((p) => p.id)).size !== 3) return null;
  if (!pts.every((p) => isFiniteNum(p.x) && isFiniteNum(p.y))) return null;
  const byId = new Map(pts.map((p) => [p.id, p] as const));
  const pairs = new Set<string>();
  const ends: Array<[Point, Point]> = [];
  for (const s of segs) {
    const a = byId.get(s.a);
    const b = byId.get(s.b);
    if (a === undefined || b === undefined || a === b) return null;
    pairs.add([s.a, s.b].sort().join('\u0000'));
    ends.push([a, b]);
  }
  if (pairs.size !== 3) return null;
  return {
    points: [pts[0]!, pts[1]!, pts[2]!],
    sides: [segs[0]!, segs[1]!, segs[2]!],
    ends: [ends[0]!, ends[1]!, ends[2]!],
  };
}

function asBars(scene: DiagramScene): Bar[] | null {
  if (scene.kind !== 'bar_chart') return null;
  const bars = scene.bars ?? [];
  if (bars.length < 2 || bars.length > 8) return null;
  if ((scene.polylines ?? []).length > 0) return null;
  for (const b of bars) {
    if (!isFiniteNum(b.value)) return null;
    if (![b.x0, b.x1, b.y_top, b.y_base].every(isFiniteNum)) return null;
  }
  if (new Set(bars.map((b) => b.id)).size !== bars.length) return null;
  return bars;
}

/** The drawn length of a side, with the scene's aspect. */
function drawnLength(a: Point, b: Point, aspect: number): number {
  return Math.hypot((a.x - b.x) * aspect, a.y - b.y);
}

/** The drawn angle at `v` between `p` and `q`, in degrees, or null for a zero-length arm. */
function drawnAngle(v: Point, p: Point, q: Point, aspect: number): number | null {
  const ux = (p.x - v.x) * aspect;
  const uy = p.y - v.y;
  const wx = (q.x - v.x) * aspect;
  const wy = q.y - v.y;
  const lu = Math.hypot(ux, uy);
  const lw = Math.hypot(wx, wy);
  if (!(lu > 0) || !(lw > 0)) return null;
  const c = Math.max(-1, Math.min(1, (ux * wx + uy * wy) / (lu * lw)));
  return (Math.acos(c) * 180) / Math.PI;
}

/** The index of the one value that beats every other by more than the tie margin, or -1. */
function strictBest(values: number[], higher: boolean): number {
  if (values.length < 2) return -1;
  let best = -1;
  for (let i = 0; i < values.length; i++) {
    if (best === -1 || (higher ? values[i]! > values[best]! : values[i]! < values[best]!)) best = i;
  }
  for (let i = 0; i < values.length; i++) {
    if (i === best) continue;
    const gap = higher ? values[best]! - values[i]! : values[i]! - values[best]!;
    if (!(gap > HUNT_TIE_EPS)) return -1;
  }
  return best;
}

/**
 * Drawn-shape questions are skipped when the picture says it is not to scale, and, for a triangle,
 * when printed side lengths disagree with the drawing. A printed number is never spoken or compared
 * with in a hunt; it is used only to decide to skip.
 */
function drawingIsTrusted(scene: DiagramScene, pf: ParsedFactsResult, tri: Triangle | null, aspect: number): boolean {
  if (pf.hasNotToScale) return false;
  if (tri === null) return true;
  if (pf.lengths.some((l) => !UNIT_LIST.includes((l.unit ?? '').toLowerCase()) && (l.unit ?? '') !== '')) return false;
  const printed: Array<{ value: number; unit: string; drawn: number }> = [];
  tri.sides.forEach((s, i) => {
    const p = printedSideLength(scene, s, pf);
    if (p !== null) printed.push({ ...p, drawn: drawnLength(tri.ends[i]![0], tri.ends[i]![1], aspect) });
  });
  if (printed.length < 2) return true;
  if (!printed.every((p) => p.unit === printed[0]!.unit)) return false;
  const byPrinted = strictBest(printed.map((p) => p.value), true);
  const byDrawn = strictBest(printed.map((p) => p.drawn), true);
  return byPrinted !== -1 && byPrinted === byDrawn;
}

// ---------------------------------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------------------------------

function step(find: WalkLine, name: string, anchor: WalkAnchor): WalkStep {
  return { find, say: line('walk.hunt.found', { name }), anchor, numbers: [] };
}

function triangleSteps(scene: DiagramScene, tri: Triangle, trusted: boolean): WalkStep[] {
  const aspect = sceneAspect(scene);
  const names = tri.points.map(pointName);
  const askable = (i: number): boolean => {
    const n = names[i];
    return n !== null && n !== undefined && names.filter((m) => m !== null && key(m) === key(n)).length === 1;
  };

  // the one corner that looks like a right angle in the drawing
  let rightIndex = -1;
  if (trusted) {
    const hits: number[] = [];
    tri.points.forEach((v, i) => {
      const others = tri.points.filter((_, j) => j !== i);
      const deg = drawnAngle(v, others[0]!, others[1]!, aspect);
      if (deg !== null && Math.abs(deg - 90) <= RIGHT_ANGLE_DRAWN_TOLERANCE_DEG) hits.push(i);
    });
    if (hits.length === 1) rightIndex = hits[0]!;
  }

  const out: WalkStep[] = [];
  const used = new Set<string>();
  const push = (s: WalkStep): void => {
    const id = `${s.anchor.kind}:${'id' in s.anchor ? s.anchor.id : ''}`;
    const fair = isFairAnchor(scene, s.anchor);
    if (!fair || used.has(id) || out.length >= HUNT_MAX_STEPS) return;
    used.add(id);
    out.push(s);
  };

  // (a) a corner by its label, preferring one that is not the right-angle corner
  {
    const order = tri.points.map((_, i) => i).filter(askable).sort((i, j) => Number(i === rightIndex) - Number(j === rightIndex));
    const pick = order.find((i) => isFairAnchor(scene, { kind: 'vertex', id: tri.points[i]!.id }));
    if (pick !== undefined) {
      const name = names[pick]!;
      push(step(line('walk.hunt.prompt.vertex', { name }), name, { kind: 'vertex', id: tri.points[pick]!.id }));
    }
  }

  // (b) the side drawn longest
  if (trusted) {
    const lens = tri.ends.map(([a, b]) => drawnLength(a, b, aspect));
    const best = strictBest(lens, true);
    if (best !== -1) {
      const name = sideName(tri.sides[best]!, tri.ends[best]![0], tri.ends[best]![1]);
      if (name !== null) push(step(line('walk.hunt.prompt.longest'), name, { kind: 'segment', id: tri.sides[best]!.id }));
    }
  }

  // (c) the corner that looks like a right angle in the drawing
  if (rightIndex !== -1 && askable(rightIndex)) {
    const name = names[rightIndex]!;
    push(step(line('walk.hunt.prompt.rightAngle'), name, { kind: 'vertex', id: tri.points[rightIndex]!.id }));
  }
  return out;
}

function barSteps(scene: DiagramScene, bars: Bar[], trusted: boolean): WalkStep[] {
  if (!trusted) return [];
  const names = bars.map((b) => speakableName(b.label, b.id));
  const askable = (i: number): boolean => {
    const n = names[i];
    return n !== null && n !== undefined && names.filter((m) => m !== null && key(m) === key(n)).length === 1;
  };
  const heights = bars.map((b) => b.y_base - b.y_top);
  if (!heights.every((h) => h > 0)) return [];
  const out: WalkStep[] = [];
  const ask = (index: number, promptKey: string): void => {
    if (index === -1 || !askable(index)) return;
    const anchor: WalkAnchor = { kind: 'bar', id: bars[index]!.id };
    if (!isFairAnchor(scene, anchor)) return;
    out.push(step(line(promptKey), names[index]!, anchor));
  };
  ask(strictBest(heights, true), 'walk.hunt.prompt.tallest');
  ask(strictBest(heights, false), 'walk.hunt.prompt.shortest');
  return out.slice(0, HUNT_MAX_STEPS);
}

// ---------------------------------------------------------------------------------------------
// The hunt
// ---------------------------------------------------------------------------------------------

/**
 * The hunt for a scene, or `null` (Requirement 55.1 to 55.4). Only a triangle or a bar chart gets
 * one, never a Raw Mode scene, a graph, a polyline, a student's own plot or a scene the checks
 * dispute, and only when at least one fair question remains.
 */
export function huntWalk(scene: unknown, opts?: { raw?: boolean }): Walk | null {
  try {
    if (!isRenderableScene(scene)) return null;
    if (opts?.raw === true || scene.kind === 'unknown') return null;
    if (scene.kind === 'function_graph' || (scene.polylines ?? []).length > 0) return null;
    const ids: string[] = [];
    for (const p of scene.points ?? []) ids.push(p.id);
    for (const s of scene.segments ?? []) ids.push(s.id);
    for (const b of scene.bars ?? []) ids.push(b.id);
    if (ids.some((id) => /^raw_/i.test(id))) return null;
    if ((scene.facts ?? []).some((f) => typeof f === 'string' && GRID_FACT.test(f))) return null;
    if (verifyScene(scene).status === 'disagree') return null;

    const tri = asTriangle(scene);
    const bars = tri === null ? asBars(scene) : null;
    if (tri === null && bars === null) return null;

    const pf = parseFacts(scene.facts, scene);
    const trusted = drawingIsTrusted(scene, pf, tri, sceneAspect(scene));
    const steps = tri !== null ? triangleSteps(scene, tri, trusted) : barSteps(scene, bars!, trusted);
    if (steps.length < 1) return null;

    const walk: Walk = { kind: 'hunt', steps: steps.slice(0, HUNT_MAX_STEPS) };
    return validateWalk(scene, walk).ok ? walk : null;
  } catch {
    return null;
  }
}
