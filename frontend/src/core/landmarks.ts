/**
 * Graph landmarks: the peaks, troughs and x-axis crossings ("zeros") of a function_graph curve.
 *
 * A photographed or AI-drawn curve is noisy, so each curve is smoothed with a small centred moving
 * average and a bump only counts as a peak or trough when its topographic prominence (how far it
 * stands above the higher of the two valleys beside it) is at least `minProminence`. Crossings use a
 * dead band around the x-axis so a curve that jitters on the axis is one crossing, not many.
 *
 * Zeros are measured against `scene.axes.x_axis_y` only. When the scene has no x-axis they are
 * `null` (unknown): mid-height is never used as a stand-in, because a graph need not be centred.
 *
 * A curve split into several polylines is joined back into one when a piece starts where the
 * previous one ended. Pieces that do not join are separate curves; their landmarks are merged and
 * ordered by x, and the counts are marked low confidence.
 *
 * Every landmark is a real sample of a polyline (its id and index are given), so the Guide can lead
 * a finger to a point that is on the drawn line.
 *
 * Pure core (tech.md rule 1): no DOM, React, browser API or i18n import. Total: junk input gives
 * `null` or empty lists, never an exception.
 */

import type { DiagramScene } from './scene';

export type LandmarkKind = 'peak' | 'trough' | 'zero';
export type LandmarkConfidence = 'high' | 'low';

export interface Landmark {
  kind: LandmarkKind;
  /** Normalised position of the sample (y grows downwards, so a peak has a small y). */
  x: number;
  y: number;
  polylineId: string;
  /** Index of the sample in that polyline's `points`. */
  index: number;
  confidence: LandmarkConfidence;
}

export interface GraphLandmarks {
  /** Ordered by x. */
  peaks: Landmark[];
  troughs: Landmark[];
  /** Ordered by x; `null` when the scene has no x-axis, so crossings are unknown. */
  zeros: Landmark[] | null;
  /** The count of this kind is uncertain: say "about". */
  lowConfidence: Record<LandmarkKind, boolean>;
}

export interface LandmarkConfig {
  /**
   * Least prominence (normalised height) of a peak or trough. 0.04 is about the 14 px line hit
   * radius on a 360 px canvas: a smaller bump cannot be felt as a separate hill.
   */
  minProminence: number;
  /** Half-width of the dead band around the x-axis. Same tolerance as the backend coordinate clamp. */
  zeroBand: number;
  /** Two pieces join when the gap between one's end and the next's start is within these. */
  joinGapX: number;
  joinGapY: number;
  /** A curve with fewer samples than this gives low-confidence landmarks. */
  minSamples: number;
}

export const DEFAULT_LANDMARKS: LandmarkConfig = {
  minProminence: 0.04,
  zeroBand: 0.02,
  joinGapX: 0.03,
  joinGapY: 0.05,
  minSamples: 20,
};

/** A finger this close (normalised x) to a landmark is "on" it, so "next" moves past it. */
export const LANDMARK_X_EPS = 0.005;

interface Sample {
  x: number;
  y: number;
  polylineId: string;
  index: number;
}

function isUnit(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;
}

/** Usable samples of each polyline, each sorted left to right. */
function pieces(scene: DiagramScene): Sample[][] {
  const out: Sample[][] = [];
  if (!Array.isArray(scene.polylines)) return out;
  for (const poly of scene.polylines) {
    if (poly === null || typeof poly !== 'object' || typeof poly.id !== 'string') continue;
    if (!Array.isArray(poly.points)) continue;
    const s: Sample[] = [];
    poly.points.forEach((pt, index) => {
      if (Array.isArray(pt) && isUnit(pt[0]) && isUnit(pt[1])) {
        s.push({ x: pt[0], y: pt[1], polylineId: poly.id, index });
      }
    });
    if (s.length < 2) continue;
    if (s[s.length - 1]!.x < s[0]!.x) s.reverse();
    // A graph is a function of x: a vision model sometimes lists a few points out of order. The
    // stable sort keeps the drawn order of samples that share an x (a vertical step).
    s.sort((a, b) => a.x - b.x);
    out.push(s);
  }
  return out;
}

/** Join pieces that continue one another into curves. */
function chains(ps: Sample[][], cfg: LandmarkConfig): Sample[][] {
  const sorted = [...ps].sort((a, b) => a[0]!.x - b[0]!.x);
  const out: Sample[][] = [];
  for (const piece of sorted) {
    const start = piece[0]!;
    // The chain whose end is nearest this piece's start, within the gaps. Any chain, not only the
    // last one: another curve may start between two pieces of a split curve.
    let prev: Sample[] | undefined;
    let bestGap = Infinity;
    for (const chain of out) {
      const end = chain[chain.length - 1]!;
      const gap = Math.hypot(start.x - end.x, start.y - end.y);
      if (Math.abs(start.x - end.x) <= cfg.joinGapX && Math.abs(start.y - end.y) <= cfg.joinGapY && gap < bestGap) {
        prev = chain;
        bestGap = gap;
      }
    }
    if (prev !== undefined) {
      const end = prev[prev.length - 1]!;
      // A shared join sample is kept once.
      const skip = start.x === end.x && start.y === end.y ? 1 : 0;
      prev.push(...piece.slice(skip));
    } else {
      out.push([...piece]);
    }
  }
  return out;
}

/** Centred moving average of half-width `k`, shrinking symmetrically at the ends (ends stay raw). */
export function smooth(ys: readonly number[], k: number): number[] {
  const n = ys.length;
  const out: number[] = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    const m = Math.max(0, Math.min(k, i, n - 1 - i));
    let sum = 0;
    for (let j = i - m; j <= i + m; j++) sum += ys[j]!;
    out[i] = sum / (2 * m + 1);
  }
  return out;
}

/**
 * Half-width of the smoothing window for a curve of `n` samples: 0 below 25 (too few to smooth
 * without flattening real hills), 1 from 25, then `n / 40`, at most 3.
 */
function halfWindow(n: number): number {
  if (n < 25) return 0;
  return Math.max(1, Math.min(3, Math.floor(n / 40)));
}

interface Hill {
  index: number;
  prominence: number;
}

/** Interior local maxima of `h` (plateaus count once, at their middle) with their prominence. */
function hills(h: readonly number[]): Hill[] {
  const n = h.length;
  const out: Hill[] = [];
  let i = 1;
  while (i < n - 1) {
    if (h[i]! > h[i - 1]!) {
      let j = i;
      while (j + 1 < n && h[j + 1] === h[i]) j++;
      if (j + 1 < n && h[j + 1]! < h[i]!) {
        const peak = Math.floor((i + j) / 2);
        const top = h[peak]!;
        let leftMin = top;
        for (let l = peak - 1; l >= 0 && h[l]! <= top; l--) leftMin = Math.min(leftMin, h[l]!);
        let rightMin = top;
        for (let r = peak + 1; r < n && h[r]! <= top; r++) rightMin = Math.min(rightMin, h[r]!);
        out.push({ index: peak, prominence: top - Math.max(leftMin, rightMin) });
      }
      i = j + 1;
    } else {
      i++;
    }
  }
  return out;
}

function toLandmark(kind: LandmarkKind, s: Sample, confidence: LandmarkConfidence): Landmark {
  return { kind, x: s.x, y: s.y, polylineId: s.polylineId, index: s.index, confidence };
}

function extremes(
  chain: Sample[],
  sm: number[],
  kind: 'peak' | 'trough',
  cfg: LandmarkConfig,
  k: number,
): { found: Landmark[]; nearMiss: boolean } {
  // Height grows upwards on screen for a peak (small y), downwards for a trough.
  const h = kind === 'peak' ? sm.map((y) => -y) : sm;
  const sparse = chain.length < cfg.minSamples;
  const found: Landmark[] = [];
  let nearMiss = false;
  for (const hill of hills(h)) {
    if (hill.prominence < cfg.minProminence) {
      if (hill.prominence >= cfg.minProminence / 2) nearMiss = true;
      continue;
    }
    // The raw sample inside the smoothing window that is most extreme.
    let best = hill.index;
    for (let j = Math.max(0, hill.index - k); j <= Math.min(chain.length - 1, hill.index + k); j++) {
      const better = kind === 'peak' ? chain[j]!.y < chain[best]!.y : chain[j]!.y > chain[best]!.y;
      if (better) best = j;
    }
    const low = sparse || hill.prominence < 2 * cfg.minProminence;
    found.push(toLandmark(kind, chain[best]!, low ? 'low' : 'high'));
  }
  return { found, nearMiss };
}

function crossings(chain: Sample[], sm: number[], axisY: number, cfg: LandmarkConfig): Landmark[] {
  const n = chain.length;
  const side = sm.map((y) => (Math.abs(y - axisY) <= cfg.zeroBand ? 0 : y < axisY ? 1 : -1));
  const nearest = (a: number, b: number): Sample => {
    let best = a;
    for (let j = a + 1; j <= b; j++) {
      if (Math.abs(chain[j]!.y - axisY) < Math.abs(chain[best]!.y - axisY)) best = j;
    }
    return chain[best]!;
  };
  const out: Landmark[] = [];
  const sparse = n < cfg.minSamples;
  let i = 0;
  while (i < n) {
    if (side[i] === 0) {
      let j = i;
      while (j + 1 < n && side[j + 1] === 0) j++;
      if (!(i === 0 && j === n - 1)) {
        // A curve lying on the axis all along has no single crossing.
        const before = i > 0 ? side[i - 1] : 0;
        const after = j < n - 1 ? side[j + 1] : 0;
        const s = nearest(i, j);
        if (before === 0 || after === 0 || before !== after) {
          out.push(toLandmark('zero', s, sparse ? 'low' : 'high'));
        } else if (Math.abs(s.y - axisY) <= cfg.zeroBand / 2) {
          // Touches the axis and turns back (like y = x^2 at its vertex).
          out.push(toLandmark('zero', s, 'low'));
        }
      }
      i = j + 1;
    } else {
      if (i + 1 < n && side[i + 1] !== 0 && side[i + 1] !== side[i]) {
        // Jumps across the band between two samples: a steep curve. Only uncertain when sparse.
        out.push(toLandmark('zero', nearest(i, i + 1), sparse ? 'low' : 'high'));
      }
      i++;
    }
  }
  return out;
}

/**
 * Landmarks of a function_graph's curves, or `null` when the scene is not a function graph or has
 * no usable polyline (two or more in-range samples).
 */
export function findLandmarks(
  scene: DiagramScene,
  cfg: LandmarkConfig = DEFAULT_LANDMARKS,
): GraphLandmarks | null {
  try {
    if (scene === null || typeof scene !== 'object' || scene.kind !== 'function_graph') return null;
    const cs = chains(pieces(scene), cfg);
    if (cs.length === 0) return null;
    const axisY = scene.axes?.x_axis_y;
    const hasAxis = isUnit(axisY);
    const peaks: Landmark[] = [];
    const troughs: Landmark[] = [];
    const zeros: Landmark[] = [];
    const nearMiss = { peak: false, trough: false };
    for (const chain of cs) {
      const k = halfWindow(chain.length);
      const sm = smooth(
        chain.map((s) => s.y),
        k,
      );
      const p = extremes(chain, sm, 'peak', cfg, k);
      const tr = extremes(chain, sm, 'trough', cfg, k);
      peaks.push(...p.found);
      troughs.push(...tr.found);
      nearMiss.peak ||= p.nearMiss;
      nearMiss.trough ||= tr.nearMiss;
      if (hasAxis) zeros.push(...crossings(chain, sm, axisY, cfg));
    }
    const byX = (a: Landmark, b: Landmark): number => a.x - b.x;
    peaks.sort(byX);
    troughs.sort(byX);
    zeros.sort(byX);
    const several = cs.length > 1;
    const anyLow = (ls: Landmark[]): boolean => ls.some((l) => l.confidence === 'low');
    return {
      peaks,
      troughs,
      zeros: hasAxis ? zeros : null,
      lowConfidence: {
        peak: several || nearMiss.peak || anyLow(peaks),
        trough: several || nearMiss.trough || anyLow(troughs),
        zero: hasAxis && (several || anyLow(zeros)),
      },
    };
  } catch {
    return null;
  }
}

/**
 * The next landmark to the right of `fromX` (or the previous one to the left), skipping one the
 * finger is already on. With no finger position, next is the leftmost and previous the rightmost.
 * `list` must be ordered by x, as `findLandmarks` gives it. `null` when there is no more.
 */
export function nextLandmark(
  list: readonly Landmark[],
  fromX: number | null,
  direction: 'next' | 'previous',
): Landmark | null {
  if (!Array.isArray(list) || list.length === 0) return null;
  if (fromX === null || !Number.isFinite(fromX)) {
    return (direction === 'next' ? list[0] : list[list.length - 1]) ?? null;
  }
  if (direction === 'next') return list.find((l) => l.x > fromX + LANDMARK_X_EPS) ?? null;
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i]!.x < fromX - LANDMARK_X_EPS) return list[i]!;
  }
  return null;
}

function countPhrase(n: number, low: boolean, one: string, many: string): string {
  return `${low && n > 0 ? 'about ' : ''}${n} ${n === 1 ? one : many}`;
}

/**
 * Short English sentences for the Ask model. Counts and left-to-right order only: the scene has no
 * axis scale, so no x or y value is ever stated.
 */
export function landmarkFacts(lm: GraphLandmarks): string[] {
  const out: string[] = [];
  const lc = lm.lowConfidence;
  out.push(
    `Traced from the drawn curve: it has ${countPhrase(lm.peaks.length, lc.peak, 'peak (local maximum)', 'peaks (local maxima)')} and ${countPhrase(lm.troughs.length, lc.trough, 'trough (local minimum)', 'troughs (local minima)')}.`,
  );
  if (lm.zeros === null) {
    out.push('The graph has no x-axis marked, so where the curve crosses it is not known.');
  } else {
    const z = lm.zeros.length;
    out.push(
      z === 0
        ? 'The curve does not meet the x-axis.'
        : `The curve meets the x-axis ${countPhrase(z, lc.zero, 'time', 'times')}.`,
    );
  }
  const ordered = [...lm.peaks, ...lm.troughs, ...(lm.zeros ?? [])].sort((a, b) => a.x - b.x);
  if (ordered.length > 1 && ordered.length <= 12) {
    const word = { peak: 'peak', trough: 'trough', zero: 'crossing' } as const;
    out.push(`From left to right: ${ordered.map((l) => word[l.kind]).join(', ')}.`);
  }
  return out;
}

/** The scene with landmark facts appended for Ask; the same object when there is no curve. */
export function withLandmarkFacts(scene: DiagramScene): DiagramScene {
  const lm = findLandmarks(scene);
  if (lm === null) return scene;
  return { ...scene, facts: [...(Array.isArray(scene.facts) ? scene.facts : []), ...landmarkFacts(lm)] };
}
