/**
 * Wake intro pure logic and controller (Requirement 57).
 * No DOM or browser globals; only Drivers types, motion mark helper, and i18n.
 */
import { DEFAULT_HAPTICS } from '../core/hapticEngine';
import type { Drivers } from '../drivers';
import { markIntroStart } from '../drivers/motion';
import { getLang, LANG_BCP47, t, tables, type Lang } from '../i18n';
import { INTRO_MOTION } from './introMotion';
import type {
  IntroBeat,
  IntroBeatId,
  IntroElementId,
  IntroMotionTable,
  IntroPlan,
  IntroPlanOptions,
  MotionDriver,
  MotionHandle,
} from './introTypes';

export const INTRO_TOTAL_MS = 8000;
const NERVE_DRAW_MS = 900;

interface BeatSpec {
  id: IntroBeatId;
  startMs: number;
  endMs: number;
  captionTitleKey: string | null;
  captionLineKey: string | null;
  speakKey: string | null;
  elements: IntroElementId[];
  hasNervesHaptics?: boolean;
}

const BEAT_SPECS: readonly BeatSpec[] = [
  {
    id: 'wake',
    startMs: 0,
    endMs: 3200,
    captionTitleKey: null,
    captionLineKey: null,
    speakKey: 'host.intro.greeting',
    elements: ['eye', 'stitch1', 'stitch2', 'stitch3', 'fog', 'ghost'],
  },
  {
    id: 'nerves',
    startMs: 3200,
    endMs: 4800,
    captionTitleKey: 'lab.organ.nerves.title',
    captionLineKey: 'lab.organ.nerves.line',
    speakKey: null,
    elements: [
      'eye',
      'stitch1',
      'stitch2',
      'stitch3',
      'triangle',
      'nerveLine',
      'caption',
      'fog',
      'ghost',
    ],
    hasNervesHaptics: true,
  },
  {
    id: 'eyes',
    startMs: 4800,
    endMs: 6400,
    captionTitleKey: 'lab.organ.eyes.title',
    captionLineKey: 'lab.organ.eyes.line',
    speakKey: null,
    elements: [
      'eye',
      'stitch1',
      'stitch2',
      'stitch3',
      'triangle',
      'nerveLine',
      'beam',
      'cornerA',
      'cornerB',
      'cornerC',
      'caption',
      'fog',
      'ghost',
    ],
  },
  {
    id: 'voice',
    startMs: 6400,
    endMs: 8000,
    captionTitleKey: 'lab.organ.voice.title',
    captionLineKey: 'lab.organ.voice.line',
    speakKey: null,
    elements: [
      'eye',
      'stitch1',
      'stitch2',
      'stitch3',
      'triangle',
      'nerveLine',
      'cornerA',
      'cornerB',
      'cornerC',
      'wave1',
      'wave2',
      'wave3',
      'labelA',
      'caption',
      'fog',
      'ghost',
    ],
  },
];

function buildNervesHaptics(): Array<{ atMs: number; pattern: number | number[] }> {
  const haptics: Array<{ atMs: number; pattern: number | number[] }> = [];
  for (let tMs = 0; tMs < NERVE_DRAW_MS; tMs += DEFAULT_HAPTICS.retriggerMs) {
    haptics.push({ atMs: tMs, pattern: DEFAULT_HAPTICS.lineMs });
  }
  haptics.push({ atMs: NERVE_DRAW_MS, pattern: [...DEFAULT_HAPTICS.cornerPattern] });
  return haptics;
}

function isSpookyElement(id: IntroElementId): boolean {
  return id === 'fog' || id === 'ghost';
}

/** Build the declarative 4-beat Wake intro plan for the given options. */
export function introPlan(opts: IntroPlanOptions): IntroPlan {
  const motionTable: IntroMotionTable = INTRO_MOTION;
  const beats: IntroBeat[] = BEAT_SPECS.map((spec) => {
    const rawAnims = opts.reducedMotion ? [] : (motionTable[spec.id] ?? []);
    const animations = rawAnims
      .filter((anim) => opts.spooky || !isSpookyElement(anim.target))
      .map((anim) => ({
        ...anim,
        keyframes: anim.keyframes.map((kf) => ({ ...kf })),
      }));

    const elements = opts.spooky
      ? [...spec.elements]
      : spec.elements.filter((el) => !isSpookyElement(el));

    return {
      id: spec.id,
      startMs: spec.startMs,
      endMs: spec.endMs,
      captionTitleKey: spec.captionTitleKey,
      captionLineKey: spec.captionLineKey,
      speakKey: spec.speakKey,
      haptics: spec.hasNervesHaptics ? buildNervesHaptics() : [],
      animations,
      elements,
    };
  });

  return {
    beats,
    totalMs: INTRO_TOTAL_MS,
  };
}

function translateKey(key: string, lang: Lang): string {
  if (getLang() === lang) {
    return t(key);
  }
  return tables[lang]?.[key] ?? t(key);
}

export interface IntroControllerDeps<TTimer = ReturnType<typeof setTimeout>> {
  drivers: Drivers;
  motion: MotionDriver;
  plan: IntroPlan;
  lang: Lang;
  greetingHeard: boolean;
  resolveTarget: (id: IntroElementId) => Element | null;
  onBeat: (index: number) => void;
  onDone: () => void;
  setTimer?: (fn: () => void, ms: number) => TTimer;
  clearTimer?: (id: TTimer) => void;
}

export interface IntroController {
  start(): void;
  skip(): void;
  dispose(): void;
}

/**
 * Orchestrates Wake intro beat timers, haptics, speech, motion handles,
 * once-only skip, once-only landing, and unmount disposal.
 */
export function createIntroController<TTimer = ReturnType<typeof setTimeout>>(
  deps: IntroControllerDeps<TTimer>,
): IntroController {
  const schedule =
    deps.setTimer ??
    ((fn: () => void, ms: number): TTimer => setTimeout(fn, ms) as unknown as TTimer);
  const cancelTimer =
    deps.clearTimer ??
    ((id: TTimer): void => {
      clearTimeout(id as unknown as ReturnType<typeof setTimeout>);
    });

  let started = false;
  let ended = false;
  const timers: TTimer[] = [];
  const animHandles: MotionHandle[] = [];

  const clearAll = (): void => {
    while (timers.length > 0) {
      const id = timers.pop();
      if (id !== undefined) {
        cancelTimer(id);
      }
    }
    while (animHandles.length > 0) {
      const handle = animHandles.pop();
      handle?.cancel();
    }
  };

  const addTimer = (fn: () => void, ms: number): void => {
    const id = schedule(fn, ms);
    timers.push(id);
  };

  const runBeat = (beat: IntroBeat, index: number): void => {
    if (ended) return;
    deps.onBeat(index);

    if (beat.speakKey !== null && !(beat.id === 'wake' && deps.greetingHeard)) {
      deps.drivers.speech.speak(translateKey(beat.speakKey, deps.lang), LANG_BCP47[deps.lang]);
    }

    for (const anim of beat.animations) {
      const el = deps.resolveTarget(anim.target);
      if (el !== null) {
        animHandles.push(deps.motion.animate(el, anim));
      }
    }

    for (const h of beat.haptics) {
      if (h.atMs <= 0) {
        if (!ended) {
          deps.drivers.haptics.vibrate(h.pattern);
        }
      } else {
        addTimer(() => {
          if (ended) return;
          deps.drivers.haptics.vibrate(h.pattern);
        }, h.atMs);
      }
    }
  };

  return {
    start(): void {
      if (started || ended) return;
      started = true;
      markIntroStart();

      deps.plan.beats.forEach((beat, index) => {
        if (beat.startMs <= 0) {
          runBeat(beat, index);
        } else {
          addTimer(() => runBeat(beat, index), beat.startMs);
        }
      });

      addTimer(() => {
        if (ended) return;
        ended = true;
        clearAll();
        deps.onDone();
      }, deps.plan.totalMs);
    },

    skip(): void {
      if (ended) return;
      ended = true;
      clearAll();
      deps.drivers.speech.stopSpeaking?.();
      deps.drivers.haptics.stop();
      deps.onDone();
    },

    dispose(): void {
      if (ended) return;
      ended = true;
      clearAll();
      deps.drivers.speech.stopSpeaking?.();
      deps.drivers.haptics.stop();
    },
  };
}
