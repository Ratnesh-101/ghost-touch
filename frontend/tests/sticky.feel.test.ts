/**
 * Feel tests for Stay on line (T120 Lane B).
 *
 * Replays realistic finger traces along side CA of a triangle in a 392x600 inset viewport
 * through the real `processPointerMove` + `hapticEngine` pipeline:
 * 1. ±18 px, 2 Hz wobble (leaves 14 px line band within ~80 ms of crossing centre).
 * 2. 60 px/s perpendicular drift out to 30 px after holding on the line.
 *
 * With sticky ON, neither trace should emit a `vibrate(0)` stop while within 30 px.
 * With sticky OFF, both traces leave the 14 px line band and emit at least one stop.
 */
import { describe, expect, it } from 'vitest';
import { makeInsetViewport, toScreen, type ScreenPoint } from '../src/core/geometry';
import type { DiagramScene } from '../src/core/scene';
import { DEFAULT_HAPTICS, initialState, type Effect } from '../src/core/hapticEngine';
import { DEFAULT_RADII, type Target } from '../src/core/hitTest';
import {
  getHeldMs,
  initialAxisState,
  initialCentreTickState,
  initialPageEdgeState,
  initialStickyHoldState,
  processPointerMove,
  updateStickyHoldState,
} from '../src/flow/explore';
import { DEFAULT_PROXIMITY, initialProximityState } from '../src/core/proximity';

const TRIANGLE: DiagramScene = {
  version: 1,
  kind: 'geometry',
  points: [
    { id: 'A', x: 0.5, y: 0.15, label: 'A' },
    { id: 'B', x: 0.15, y: 0.85, label: 'B' },
    { id: 'C', x: 0.85, y: 0.85, label: 'C' },
  ],
  segments: [
    { id: 'AB', a: 'A', b: 'B', label: 'AB' },
    { id: 'BC', a: 'B', b: 'C', label: 'BC' },
    { id: 'CA', a: 'C', b: 'A', label: 'CA' },
  ],
  polylines: [],
  bars: [],
};

const VIEW = makeInsetViewport(392, 600);
const DT_MS = 16;

interface TracePoint {
  t: number;
  finger: ScreenPoint;
}

function pointAlongCA(u: number, perpOffsetPx: number): ScreenPoint {
  const c = toScreen(TRIANGLE.points![2]!, VIEW);
  const a = toScreen(TRIANGLE.points![0]!, VIEW);
  const dx = a.x - c.x;
  const dy = a.y - c.y;
  const len = Math.hypot(dx, dy);
  // Unit normal perpendicular to CA
  const nx = -dy / len;
  const ny = dx / len;
  return {
    x: c.x + u * dx + perpOffsetPx * nx,
    y: c.y + u * dy + perpOffsetPx * ny,
  };
}

function replayTrace(trace: TracePoint[], stickyEnabled: boolean): { pulses: number; stops: number } {
  let engineState = initialState();
  let centreState = initialCentreTickState();
  let axisState = initialAxisState();
  let proxState = initialProximityState();
  const pageEdgeState = initialPageEdgeState();
  let holdState = initialStickyHoldState();
  let prevTarget: Target = { kind: 'none' };

  let pulses = 0;
  let stops = 0;

  for (const { t, finger } of trace) {
    const heldMs = getHeldMs(holdState, prevTarget, t);
    const res = processPointerMove(
      TRIANGLE,
      finger,
      VIEW,
      t,
      engineState,
      centreState,
      axisState,
      DEFAULT_RADII,
      DEFAULT_HAPTICS,
      proxState,
      DEFAULT_PROXIMITY,
      undefined,
      null,
      pageEdgeState,
      {
        enabled: stickyEnabled,
        prevTarget,
        heldMs,
      },
    );

    for (const eff of res.effects) {
      countVibrateEffect(eff);
    }

    engineState = res.nextEngineState;
    centreState = res.centreCheck.nextState;
    axisState = res.nextAxisState;
    proxState = res.proximityState;
    holdState = updateStickyHoldState(holdState, res.target, t);
    prevTarget = res.target;
  }

  function countVibrateEffect(eff: Effect): void {
    if (eff.kind !== 'vibrate') return;
    if (eff.pattern === 0) {
      stops++;
    } else if (typeof eff.pattern === 'number' && eff.pattern > 0) {
      pulses++;
    }
  }

  return { pulses, stops };
}

describe('Stay on line feel (T120 Lane B)', () => {
  it('±18 px 2 Hz wobble along side CA: zero vibrate(0) stops with sticky ON, at least one with sticky OFF', () => {
    const trace: TracePoint[] = [];
    const totalMs = 1500;
    for (let t = 0; t <= totalMs; t += DT_MS) {
      const frac = t / totalMs;
      const u = 0.25 + 0.5 * frac;
      const offset = 18 * Math.sin(2 * Math.PI * 2 * (t / 1000));
      trace.push({ t, finger: pointAlongCA(u, offset) });
    }

    const on = replayTrace(trace, true);
    const off = replayTrace(trace, false);

    expect(on.pulses).toBeGreaterThan(0);
    expect(on.stops).toBe(0);
    expect(off.stops).toBeGreaterThan(0);
  });

  it('60 px/s drift off side CA up to 30 px: zero vibrate(0) stops with sticky ON, at least one with sticky OFF', () => {
    const trace: TracePoint[] = [];
    const holdMs = 240;
    const driftMs = 500; // 60 px/s * 0.5 s = 30 px
    const totalMs = holdMs + driftMs;

    for (let t = 0; t <= totalMs; t += DT_MS) {
      const frac = t / totalMs;
      const u = 0.25 + 0.5 * frac;
      const offset = t <= holdMs ? 0 : ((t - holdMs) / 1000) * 60;
      trace.push({ t, finger: pointAlongCA(u, offset) });
    }

    const on = replayTrace(trace, true);
    const off = replayTrace(trace, false);

    expect(on.pulses).toBeGreaterThan(0);
    expect(on.stops).toBe(0);
    expect(off.stops).toBeGreaterThan(0);
  });
});
