/**
 * Wake intro contract (Requirement 57, brief T99). Types only, no logic.
 * Written by Claude Code (planner) so the parallel agy lanes T99a (logic), T99b (visuals)
 * and T99c (e2e) build against one shape. Change it only through the planner.
 */
import type { Lang } from '../i18n';

export type IntroBeatId = 'wake' | 'nerves' | 'eyes' | 'voice';

/** SVG / DOM parts the visuals lane renders with `data-intro="<id>"`. */
export type IntroElementId =
  | 'eyeA'
  | 'eyeB'
  | 'stitch1'
  | 'stitch2'
  | 'stitch3'
  | 'triangle'
  | 'nerveLine'
  | 'beam'
  | 'cornerA'
  | 'cornerB'
  | 'cornerC'
  | 'wave1'
  | 'wave2'
  | 'wave3'
  | 'labelA'
  | 'fog'
  | 'ghost'
  /** The caption paragraph, so a beat change can cross-fade (added in fix round r3). */
  | 'caption'
  | 'ambHead'
  | 'ambIrisA'
  | 'ambIrisB'
  | 'ambDiagram'
  | 'ambHaloA'
  | 'ambHaloB'
  | 'ambHaloC'
  | 'ambWaves'
  | 'ambGhost'
  | 'ambBat1'
  | 'ambBat2'
  | 'ambBat3';

export interface IntroAnim {
  target: IntroElementId;
  keyframes: Array<Record<string, string | number>>;
  /** At most 1200 (P18). */
  durationMs: number;
  /** Offset from the beat's start. */
  delayMs: number;
  iterations: 1;
  easing: string;
  /** 'rise' = luminance only goes up (a glow or fade-in); 'none' = no luminance change. */
  luminance: 'rise' | 'none';
}

export interface IntroBeat {
  id: IntroBeatId;
  startMs: number;
  endMs: number;
  /** i18n keys; caption is shown in the live region (beats 2 to 4). */
  captionTitleKey: string | null;
  captionLineKey: string | null;
  /** Spoken once at the beat start (only beat 1: 'host.intro.greeting'). */
  speakKey: string | null;
  /** Offsets from the beat start. Tuned values only (tech.md). */
  haptics: Array<{ atMs: number; pattern: number | number[] }>;
  animations: IntroAnim[];
  /** Elements visible at the END of the beat (used for the still card under reduced motion). */
  elements: IntroElementId[];
}

export interface IntroPlanOptions {
  spooky: boolean;
  reducedMotion: boolean;
  lang: Lang;
}

/** One endless idle loop: segments play in order, wrap, and the last ends where the first starts. */
export interface IntroAmbientLoop {
  target: IntroElementId;
  startSegment: number;
  segments: IntroAnim[];
}

export interface IntroPlan {
  beats: IntroBeat[];
  ambient: IntroAmbientLoop[];
  totalMs: number;
}

/** Motion data for one beat, supplied by lane T99b in `flow/introMotion.ts`. */
export type IntroMotionTable = Record<IntroBeatId, IntroAnim[]>;

export interface MotionHandle {
  cancel(): void;
}

export interface MotionDriver {
  animate(el: Element, anim: IntroAnim): MotionHandle;
}

/** DOM hooks shared by WakeIntro.tsx (T99b), Start.tsx (T99a) and e2e/intro.spec.ts (T99c). */
export const INTRO_TEST_IDS = {
  root: 'wake-intro',
  skip: 'wake-intro-skip',
  caption: 'wake-intro-caption',
  greeting: 'wake-intro-greeting',
  stage: 'wake-intro-stage',
} as const;
