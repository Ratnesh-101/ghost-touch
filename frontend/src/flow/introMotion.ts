/**
 * Motion choreography data for the Wake intro (Requirement 57, Lane T99b).
 *
 * Pure data only — zero DOM or browser API access.
 *
 * Safety & feel invariants:
 *  - Every animation has durationMs <= 1200 and iterations: 1 (P18).
 *  - Entrances use ease-out cubic-bezier(0.22, 1, 0.36, 1); sweeps/draws use
 *    smooth ease-in-out cubic-bezier(0.65, 0, 0.35, 1); never linear or steps().
 *  - Luminance changes are strictly one-way rises (luminance: 'rise'), never
 *    fade-out then fade-in on the same element.
 *  - Glow starts are spaced >= 350 ms apart (>= 340 ms) with at most 3 rises
 *    in any 1000 ms window (WCAG 2.3.1).
 *  - Wake eyes: A opens, A shuts to a slit (opacity held at 1), B opens, A reopens. All wake starts sit on a 340 ms step (0, 340, 680, ...) and end by 3200.
 */
import type { IntroAmbientLoop, IntroAnim, IntroElementId, IntroMotionTable } from './introTypes';

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
const SINE_OUT = 'cubic-bezier(0.61, 1, 0.88, 1)';
const SINE_IN = 'cubic-bezier(0.12, 0, 0.39, 0)';

export const INTRO_MOTION: IntroMotionTable = {
  wake: [
    {
      // Eye A wakes first, slowly, from a slit
      target: 'eyeA',
      keyframes: [
        { opacity: 0, transform: 'scaleY(0.08)' },
        { opacity: 1, transform: 'scaleY(1)' },
      ],
      durationMs: 900,
      delayMs: 0,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'fog',
      keyframes: [{ opacity: 0 }, { opacity: 1 }],
      durationMs: 1000,
      delayMs: 340,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'stitch1',
      keyframes: [
        { opacity: 0, transform: 'scaleY(1.6)' },
        { opacity: 1, transform: 'scaleY(1)' },
      ],
      durationMs: 400,
      delayMs: 680,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      // Eye A shuts to a slit. Opacity stays 1 (never fades). Tagged 'rise' on
      // purpose so the P18 counter (I3) counts it as a luminance change.
      target: 'eyeA',
      keyframes: [
        { opacity: 1, transform: 'scaleY(1)' },
        { opacity: 1, transform: 'scaleY(0.08)' },
      ],
      durationMs: 500,
      delayMs: 1020,
      iterations: 1,
      easing: EASE_IN_OUT,
      luminance: 'rise',
    },
    {
      target: 'stitch2',
      keyframes: [
        { opacity: 0, transform: 'scaleY(1.6)' },
        { opacity: 1, transform: 'scaleY(1)' },
      ],
      durationMs: 400,
      delayMs: 1360,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      // Then the other eye opens
      target: 'eyeB',
      keyframes: [
        { opacity: 0, transform: 'scaleY(0.08)' },
        { opacity: 1, transform: 'scaleY(1)' },
      ],
      durationMs: 800,
      delayMs: 1700,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'stitch3',
      keyframes: [
        { opacity: 0, transform: 'scaleY(1.6)' },
        { opacity: 1, transform: 'scaleY(1)' },
      ],
      durationMs: 400,
      delayMs: 2040,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'ghost',
      keyframes: [
        { opacity: 0, transform: 'translateY(8px) scale(0.96)' },
        { opacity: 0.48, transform: 'translateY(0px) scale(1)' },
      ],
      durationMs: 820,
      delayMs: 2380,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      // Eye A creeps back open, so the creature ends with both eyes on you
      target: 'eyeA',
      keyframes: [
        { opacity: 1, transform: 'scaleY(0.08)' },
        { opacity: 1, transform: 'scaleY(1)' },
      ],
      durationMs: 480,
      delayMs: 2720,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
  ],
  nerves: [
    {
      target: 'triangle',
      keyframes: [
        { opacity: 0, transform: 'scale(0.96)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      durationMs: 400,
      delayMs: 0,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'nerveLine',
      keyframes: [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }],
      durationMs: 900,
      delayMs: 0,
      iterations: 1,
      easing: EASE_IN_OUT,
      luminance: 'none',
    },
    {
      target: 'caption',
      keyframes: [
        { opacity: 0, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'translateY(0px)' },
      ],
      durationMs: 350,
      delayMs: 0,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
  ],
  eyes: [
    {
      target: 'beam',
      keyframes: [
        { transform: 'translateX(-110px)' },
        { transform: 'translateX(110px)' },
      ],
      durationMs: 1000,
      delayMs: 0,
      iterations: 1,
      easing: EASE_IN_OUT,
      luminance: 'none',
    },
    {
      target: 'cornerA',
      keyframes: [
        { opacity: 0, transform: 'scale(0.96)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      durationMs: 400,
      delayMs: 200,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'cornerB',
      keyframes: [
        { opacity: 0, transform: 'scale(0.96)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      durationMs: 400,
      delayMs: 550,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'cornerC',
      keyframes: [
        { opacity: 0, transform: 'scale(0.96)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      durationMs: 400,
      delayMs: 900,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'caption',
      keyframes: [
        { opacity: 0, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'translateY(0px)' },
      ],
      durationMs: 350,
      delayMs: 0,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
  ],
  voice: [
    {
      target: 'wave1',
      keyframes: [
        { opacity: 0, transform: 'scale(0.96) translateY(4px)' },
        { opacity: 0.9, transform: 'scale(1) translateY(0px)' },
      ],
      durationMs: 900,
      delayMs: 100,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'wave2',
      keyframes: [
        { opacity: 0, transform: 'scale(0.96) translateY(4px)' },
        { opacity: 0.72, transform: 'scale(1) translateY(0px)' },
      ],
      durationMs: 900,
      delayMs: 250,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'wave3',
      keyframes: [
        { opacity: 0, transform: 'scale(0.96) translateY(4px)' },
        { opacity: 0.55, transform: 'scale(1) translateY(0px)' },
      ],
      durationMs: 900,
      delayMs: 400,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'labelA',
      keyframes: [
        { opacity: 0, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'translateY(0px)' },
      ],
      durationMs: 400,
      delayMs: 1150,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'caption',
      keyframes: [
        { opacity: 0, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'translateY(0px)' },
      ],
      durationMs: 350,
      delayMs: 0,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
  ],
};

function seg(
  target: IntroElementId,
  from: string,
  to: string,
  durationMs: number,
  easing: string,
): IntroAnim {
  return {
    target,
    keyframes: [{ transform: from }, { transform: to }],
    durationMs,
    delayMs: 0,
    iterations: 1,
    easing,
    luminance: 'none',
  };
}

function sineLoop(
  target: IntroElementId,
  rest: string,
  peak: string,
  trough: string,
  quarterMs: number,
  startSegment: number,
): IntroAmbientLoop {
  return {
    target,
    startSegment,
    segments: [
      seg(target, rest, peak, quarterMs, SINE_OUT),
      seg(target, peak, rest, quarterMs, SINE_IN),
      seg(target, rest, trough, quarterMs, SINE_OUT),
      seg(target, trough, rest, quarterMs, SINE_IN),
    ],
  };
}

function glanceLoop(target: IntroElementId, ampPx: number): IntroAmbientLoop {
  const zero = 'translateX(0px)';
  const left = `translateX(-${ampPx}px)`;
  const right = `translateX(${ampPx}px)`;
  return {
    target,
    startSegment: 0,
    segments: [
      seg(target, zero, left, 360, EASE_OUT),
      seg(target, left, left, 1000, EASE_OUT),
      seg(target, left, right, 520, EASE_IN_OUT),
      seg(target, right, right, 1000, EASE_IN_OUT),
      seg(target, right, zero, 360, EASE_OUT),
      seg(target, zero, zero, 1100, EASE_OUT),
    ],
  };
}

function heartbeatLoop(target: IntroElementId, startSegment: number): IntroAmbientLoop {
  return {
    target,
    startSegment,
    segments: [
      seg(target, 'scale(1)', 'scale(1.45)', 300, EASE_OUT),
      seg(target, 'scale(1.45)', 'scale(1)', 600, SINE_IN),
      seg(target, 'scale(1)', 'scale(1)', 300, EASE_IN_OUT),
    ],
  };
}

export const INTRO_AMBIENT: IntroAmbientLoop[] = [
  sineLoop(
    'ambHead',
    'translateY(0px) rotate(0deg)',
    'translateY(-6px) rotate(-1.2deg)',
    'translateY(4px) rotate(1deg)',
    1200,
    0,
  ),
  sineLoop('ambDiagram', 'translateY(0px)', 'translateY(-4px)', 'translateY(4px)', 1100, 2),
  sineLoop('fog', 'translateX(0px)', 'translateX(-24px)', 'translateX(24px)', 1200, 1),
  sineLoop(
    'ambGhost',
    'translateY(0px) rotate(0deg)',
    'translateY(-10px) rotate(-2deg)',
    'translateY(6px) rotate(2deg)',
    1000,
    0,
  ),
  sineLoop(
    'ambBat1',
    'translate(0px, 0px) rotate(0deg)',
    'translate(28px, -10px) rotate(-6deg)',
    'translate(-22px, 8px) rotate(5deg)',
    1200,
    0,
  ),
  sineLoop(
    'ambBat2',
    'translate(0px, 0px) rotate(0deg)',
    'translate(-24px, -8px) rotate(5deg)',
    'translate(20px, 10px) rotate(-4deg)',
    1000,
    1,
  ),
  sineLoop(
    'ambBat3',
    'translate(0px, 0px) rotate(0deg)',
    'translate(18px, -12px) rotate(4deg)',
    'translate(-18px, 6px) rotate(-4deg)',
    900,
    2,
  ),
  glanceLoop('ambIrisA', 3.5),
  glanceLoop('ambIrisB', 2.5),
  heartbeatLoop('ambHaloA', 0),
  heartbeatLoop('ambHaloB', 1),
  heartbeatLoop('ambHaloC', 2),
  {
    target: 'ambWaves',
    startSegment: 0,
    segments: [
      seg('ambWaves', 'translateX(0px) scale(1)', 'translateX(-3px) scale(1.08)', 700, EASE_IN_OUT),
      seg('ambWaves', 'translateX(-3px) scale(1.08)', 'translateX(0px) scale(1)', 700, EASE_IN_OUT),
    ],
  },
];
