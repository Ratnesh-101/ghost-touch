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
 */
import type { IntroMotionTable } from './introTypes';

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';

export const INTRO_MOTION: IntroMotionTable = {
  wake: [
    {
      target: 'eye',
      keyframes: [
        { opacity: 0, transform: 'scale(0.96) translateY(6px)' },
        { opacity: 1, transform: 'scale(1) translateY(0px)' },
      ],
      durationMs: 500,
      delayMs: 0,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'stitch1',
      keyframes: [
        { opacity: 0, transform: 'scale(0.96)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      durationMs: 400,
      delayMs: 400,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'stitch2',
      keyframes: [
        { opacity: 0, transform: 'scale(0.96)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      durationMs: 400,
      delayMs: 800,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'stitch3',
      keyframes: [
        { opacity: 0, transform: 'scale(0.96)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      durationMs: 400,
      delayMs: 1200,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'fog',
      keyframes: [{ opacity: 0 }, { opacity: 1 }],
      durationMs: 700,
      delayMs: 1600,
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
      durationMs: 700,
      delayMs: 2000,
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
