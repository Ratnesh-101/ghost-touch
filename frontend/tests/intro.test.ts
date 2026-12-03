// @vitest-environment jsdom
/**
 * Wake intro unit, wiring, and property tests (Requirement 57, Lane T99a).
 * Properties I1-I4 use fast-check with numRuns >= 200.
 */
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import fc from 'fast-check';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LabSettings } from '../src/components/LabSettings';
import { WakeIntro } from '../src/components/start/WakeIntro';
import {
  _resetSpookySettingForTesting,
  isIntroEnvOn,
  setStoredSpookySetting,
} from '../src/config/features';
import { DEFAULT_HAPTICS } from '../src/core/hapticEngine';
import { MemoryDiagramStore, type Drivers } from '../src/drivers';
import {
  hasSeenIntro,
  markIntroSeen,
  resetIntroSeen,
  STORAGE_KEY_INTRO,
} from '../src/drivers/intro';
import {
  markIntroStart,
  prefersReducedMotion,
  webMotionDriver,
} from '../src/drivers/motion';
import { createIntroController, INTRO_TOTAL_MS, introPlan, WAKE_HEARD_MS } from '../src/flow/intro';
import type { IntroAnim, IntroElementId, MotionDriver } from '../src/flow/introTypes';
import {
  capturePrompt,
  CONFIRM_VIBRATION_MS,
  handleStartTap,
  speakIntro,
} from '../src/flow/start';
import {
  ENGLISH_ONLY,
  englishOnly,
  getLang,
  LANG_BCP47,
  setLang,
  t,
  tables,
  type Lang,
} from '../src/i18n';
import { Start } from '../src/screens/Start';

interface FakeDriversRig {
  drivers: Drivers;
  vibrations: Array<number | number[]>;
  hapticStops: number;
  utterances: Array<{ text: string; lang?: string; onEnd?: () => void }>;
  stopSpeakingCalls: number;
  unlocks: number;
  earcons: string[];
}

function makeFakeDrivers(supported = true): FakeDriversRig {
  const vibrations: Array<number | number[]> = [];
  let hapticStops = 0;
  const utterances: Array<{ text: string; lang?: string; onEnd?: () => void }> = [];
  let stopSpeakingCalls = 0;
  let unlocks = 0;
  const earcons: string[] = [];

  const drivers: Drivers = {
    haptics: {
      supported,
      lastResult: null,
      vibrate: (pattern) => {
        vibrations.push(pattern);
        return supported;
      },
      stop: () => {
        hapticStops += 1;
      },
    },
    audio: {
      unlock: () => {
        unlocks += 1;
      },
      setTone: vi.fn(),
      beep: vi.fn(),
      playEarcon: (kind) => {
        earcons.push(kind);
      },
      state: 'running',
    },
    speech: {
      speak: (text, lang, options) => {
        utterances.push({ text, lang, onEnd: options?.onEnd });
      },
      listen: vi.fn(() => Promise.reject(new Error('unused'))),
      stopSpeaking: () => {
        stopSpeakingCalls += 1;
      },
      canSpeak: true,
      canListen: true,
      getRate: () => 'normal',
    },
    diagramStore: new MemoryDiagramStore(),
  };

  return {
    drivers,
    get vibrations() {
      return vibrations;
    },
    get hapticStops() {
      return hapticStops;
    },
    get utterances() {
      return utterances;
    },
    get stopSpeakingCalls() {
      return stopSpeakingCalls;
    },
    get unlocks() {
      return unlocks;
    },
    get earcons() {
      return earcons;
    },
  };
}

function makeFakeMotion(): {
  motion: MotionDriver;
  calls: Array<{ target: IntroElementId; anim: IntroAnim }>;
  cancelled: () => number;
} {
  const calls: Array<{ target: IntroElementId; anim: IntroAnim }> = [];
  let cancelCount = 0;
  const motion: MotionDriver = {
    animate(_el, anim) {
      calls.push({ target: anim.target, anim });
      let cancelled = false;
      return {
        cancel() {
          if (!cancelled) {
            cancelled = true;
            cancelCount += 1;
          }
        },
      };
    },
  };
  return {
    motion,
    calls,
    cancelled: () => cancelCount,
  };
}

const ALL_INTRO_ELEMENTS = new Map<IntroElementId, Element>();
function fakeResolveTarget(id: IntroElementId): Element {
  let el = ALL_INTRO_ELEMENTS.get(id);
  if (!el) {
    el = document.createElement('div');
    ALL_INTRO_ELEMENTS.set(id, el);
  }
  return el;
}

describe('Wake intro properties (Requirement 57)', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    resetIntroSeen();
  });

  it('I1 (skip): for any skip time in [0, 9000] and extra skips, onDone and Capture line fire once and no activity follows', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 9000 }),
        fc.integer({ min: 0, max: 3 }),
        fc.boolean(),
        fc.constantFrom<Lang>('en', 'hi', 'gu'),
        (skipAtMs, extraSkips, spooky, lang) => {
          vi.useFakeTimers();
          try {
            const rig = makeFakeDrivers(true);
            const fakeMotion = makeFakeMotion();
            const plan = introPlan({ spooky, reducedMotion: false, lang });
            let doneCount = 0;
            const captureText = capturePrompt(rig.drivers.haptics.supported);

            const controller = createIntroController({
              drivers: rig.drivers,
              motion: fakeMotion.motion,
              plan,
              lang,
              greetingHeard: false,
              resolveTarget: fakeResolveTarget,
              onBeat: () => {},
              onDone: () => {
                doneCount += 1;
                rig.drivers.speech.speak(captureText, LANG_BCP47[lang]);
              },
            });

            controller.start();
            vi.advanceTimersByTime(skipAtMs);

            controller.skip();
            for (let i = 0; i < extraSkips; i++) {
              controller.skip();
            }

            const vibAfterSkip = rig.vibrations.length;
            const uttAfterSkip = rig.utterances.length;
            const animAfterSkip = fakeMotion.calls.length;

            vi.advanceTimersByTime(10_000);

            expect(doneCount).toBe(1);
            expect(rig.utterances.filter((u) => u.text === captureText)).toHaveLength(1);
            expect(rig.vibrations.length).toBe(vibAfterSkip);
            expect(rig.utterances.length).toBe(uttAfterSkip);
            expect(fakeMotion.calls.length).toBe(animAfterSkip);

            if (skipAtMs < INTRO_TOTAL_MS) {
              expect(rig.stopSpeakingCalls).toBe(1);
              expect(rig.hapticStops).toBe(1);
              expect(fakeMotion.cancelled()).toBe(animAfterSkip);
            }
          } finally {
            vi.useRealTimers();
          }
        },
      ),
      { numRuns: 200 },
    );
  });

  it('I2 (reduced motion): zero motion-driver calls and empty animations for all {spooky, lang}', () => {
    fc.assert(
      fc.property(
        fc.boolean(),
        fc.constantFrom<Lang>('en', 'hi', 'gu'),
        fc.boolean(),
        (spooky, lang, greetingHeard) => {
          vi.useFakeTimers();
          try {
            const rig = makeFakeDrivers(true);
            const fakeMotion = makeFakeMotion();
            const plan = introPlan({ spooky, reducedMotion: true, lang });
            const beatsSeen: number[] = [];
            let doneCount = 0;

            for (const beat of plan.beats) {
              expect(beat.animations).toHaveLength(0);
            }

            const controller = createIntroController({
              drivers: rig.drivers,
              motion: fakeMotion.motion,
              plan,
              lang,
              greetingHeard,
              resolveTarget: fakeResolveTarget,
              onBeat: (i) => beatsSeen.push(i),
              onDone: () => {
                doneCount += 1;
              },
            });

            controller.start();
            // This fake voice never reports `end`, so each line runs to its fallback cap.
            vi.advanceTimersByTime(60_000);

            expect(fakeMotion.calls).toHaveLength(0);
            expect(doneCount).toBe(1);
            expect(beatsSeen).toEqual([0, 1, 2, 3]);
            expect(rig.utterances).toHaveLength(greetingHeard ? 3 : 4);
          } finally {
            vi.useRealTimers();
          }
        },
      ),
      { numRuns: 200 },
    );
  });

  it('I3 (P18 bounds): animations <= 1200ms, iterations === 1, <= 3 luminance rises per 1s window per element', () => {
    fc.assert(
      fc.property(
        fc.boolean(),
        fc.constantFrom<Lang>('en', 'hi', 'gu'),
        (spooky, lang) => {
          const plan = introPlan({ spooky, reducedMotion: false, lang });
          expect(plan.beats.some((b) => b.animations.length > 0)).toBe(true);
          const risesByTarget = new Map<IntroElementId, number[]>();

          for (const beat of plan.beats) {
            for (const anim of beat.animations) {
              expect(anim.durationMs).toBeGreaterThan(0);
              expect(anim.durationMs).toBeLessThanOrEqual(1200);
              expect(anim.iterations).toBe(1);
              if (anim.luminance === 'rise') {
                const list = risesByTarget.get(anim.target) ?? [];
                list.push(beat.startMs + anim.delayMs);
                risesByTarget.set(anim.target, list);
              }
            }
          }

          for (const starts of risesByTarget.values()) {
            const sorted = [...starts].sort((a, b) => a - b);
            for (const t0 of sorted) {
              const inWindow = sorted.filter((tMs) => tMs >= t0 && tMs < t0 + 1000);
              expect(inWindow.length).toBeLessThanOrEqual(3);
            }
          }
        },
      ),
      { numRuns: 200 },
    );
  });

  it('I4 (spooky off, plan): no fog/ghost elements and no .joke or englishOnly keys', () => {
    fc.assert(
      fc.property(
        fc.boolean(),
        fc.constantFrom<Lang>('en', 'hi', 'gu'),
        (reducedMotion, lang) => {
          const plan = introPlan({ spooky: false, reducedMotion, lang });
          for (const beat of plan.beats) {
            expect(beat.elements).not.toContain('fog');
            expect(beat.elements).not.toContain('ghost');
            for (const anim of beat.animations) {
              expect(anim.target).not.toBe('fog');
              expect(anim.target).not.toBe('ghost');
            }
            for (const key of [beat.captionTitleKey, beat.captionLineKey, beat.speakKey]) {
              if (key !== null) {
                expect(key.endsWith('.joke')).toBe(false);
                expect(englishOnly(key)).toBeNull();
              }
            }
          }
        },
      ),
      { numRuns: 200 },
    );
  });

  it('I4 (spooky off, jsdom render): WakeIntro renders no spooky-ghost, .gt-intro__fog, or joke text', async () => {
    _resetSpookySettingForTesting();
    setStoredSpookySetting(false);
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root: Root = createRoot(container);
    const rig = makeFakeDrivers(true);

    try {
      await act(async () => {
        root.render(
          createElement(WakeIntro, {
            drivers: rig.drivers,
            greetingHeard: false,
            onDone: vi.fn(),
          }),
        );
      });

      expect(container.querySelector('[data-testid="wake-intro"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="spooky-ghost"]')).toBeNull();
      expect(container.querySelector('.gt-intro__fog')).toBeNull();
      const text = container.textContent ?? '';
      for (const [k, joke] of Object.entries(ENGLISH_ONLY)) {
        if (k.endsWith('.joke')) {
          expect(text).not.toContain(joke);
        }
      }
    } finally {
      act(() => root.unmount());
      container.remove();
      _resetSpookySettingForTesting();
    }
  });
});

describe('Wake intro plan, controller, drivers, and wiring (Requirement 57)', () => {
  let prevLang: Lang;

  beforeEach(() => {
    prevLang = getLang();
    setLang('en');
    resetIntroSeen();
    vi.stubEnv('VITE_FEATURE_INTRO', '1');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    resetIntroSeen();
    setLang(prevLang);
  });

  it('introPlan matches beat windows, captions, speech, and tuned haptics', () => {
    const plan = introPlan({ spooky: true, reducedMotion: false, lang: 'en' });
    expect(plan.totalMs).toBe(8000);
    expect(plan.beats.map((b) => [b.id, b.startMs, b.endMs])).toEqual([
      ['wake', 0, 3200],
      ['nerves', 3200, 4800],
      ['eyes', 4800, 6400],
      ['voice', 6400, 8000],
    ]);

    expect(plan.beats[0]?.speakKey).toBe('host.intro.greeting');
    expect(plan.beats[0]?.captionTitleKey).toBeNull();
    expect(plan.beats[0]?.captionLineKey).toBeNull();

    expect(plan.beats[1]?.captionTitleKey).toBe('lab.organ.nerves.title');
    expect(plan.beats[1]?.captionLineKey).toBe('lab.organ.nerves.line');
    expect(plan.beats[2]?.captionTitleKey).toBe('lab.organ.eyes.title');
    expect(plan.beats[2]?.captionLineKey).toBe('lab.organ.eyes.line');
    expect(plan.beats[3]?.captionTitleKey).toBe('lab.organ.voice.title');
    expect(plan.beats[3]?.captionLineKey).toBe('lab.organ.voice.line');

    const nervesHaptics = plan.beats[1]?.haptics ?? [];
    const lineBuzzes = nervesHaptics.filter((h) => h.pattern === DEFAULT_HAPTICS.lineMs);
    expect(lineBuzzes.map((h) => h.atMs)).toEqual([
      0, 70, 140, 210, 280, 350, 420, 490, 560, 630, 700, 770, 840,
    ]);
    const cornerHit = nervesHaptics.find((h) => Array.isArray(h.pattern));
    expect(cornerHit).toEqual({ atMs: 900, pattern: DEFAULT_HAPTICS.cornerPattern });

    // Beats 2-4 preserve creature eye & stitches and include caption (fix round r3)
    for (const beat of plan.beats.slice(1)) {
      expect(beat.elements).toEqual(
        expect.arrayContaining(['eyeA', 'eyeB', 'stitch1', 'stitch2', 'stitch3', 'caption']),
      );
      const captionAnim = beat.animations.find((a) => a.target === 'caption');
      expect(captionAnim).toBeDefined();
      expect(captionAnim?.durationMs).toBe(350);
    }
  });

  it('controller skips beat 1 speech when greetingHeard is true and marks gt-intro-start', () => {
    vi.useFakeTimers();
    const markSpy = vi.spyOn(performance, 'mark');
    const rig = makeFakeDrivers(true);
    const fakeMotion = makeFakeMotion();
    const plan = introPlan({ spooky: true, reducedMotion: true, lang: 'en' });
    let done = 0;

    const controller = createIntroController({
      drivers: rig.drivers,
      motion: fakeMotion.motion,
      plan,
      lang: 'en',
      greetingHeard: true,
      resolveTarget: fakeResolveTarget,
      onBeat: () => {},
      onDone: () => {
        done += 1;
      },
    });

    controller.start();
    expect(markSpy).toHaveBeenCalledWith('gt-intro-start');
    expect(rig.utterances).toHaveLength(0);

    vi.advanceTimersByTime(WAKE_HEARD_MS);
    // Beat 2 starts early: nerve line buzz and its spoken line
    expect(rig.vibrations[0]).toBe(DEFAULT_HAPTICS.lineMs);
    expect(rig.utterances).toHaveLength(1);

    vi.advanceTimersByTime(900);
    expect(rig.vibrations[rig.vibrations.length - 1]).toEqual(DEFAULT_HAPTICS.cornerPattern);
    const countAtCorner = rig.vibrations.length;

    vi.advanceTimersByTime(DEFAULT_HAPTICS.quietMs);
    // Quiet window: no buzzes for 450ms after corner
    expect(rig.vibrations.length).toBe(countAtCorner);

    vi.advanceTimersByTime(60_000);
    expect(done).toBe(1);
    expect(rig.utterances).toHaveLength(3);
  });

  it('speaks all four lines, and never starts the next before the last one ended', () => {
    vi.useFakeTimers();
    const rig = makeFakeDrivers(true);
    const plan = introPlan({ spooky: false, reducedMotion: true, lang: 'en' });
    let done = 0;
    const controller = createIntroController({
      drivers: rig.drivers,
      motion: makeFakeMotion().motion,
      plan,
      lang: 'en',
      greetingHeard: false,
      resolveTarget: fakeResolveTarget,
      onBeat: () => {},
      onDone: () => {
        done += 1;
      },
    });

    controller.start();
    for (let i = 0; i < 4; i += 1) {
      expect(rig.utterances).toHaveLength(i + 1);
      // Minimum time passes, but the line is still being spoken: no advance.
      vi.advanceTimersByTime(3300);
      expect(rig.utterances).toHaveLength(i + 1);
      expect(done).toBe(0);
      rig.utterances[i]?.onEnd?.();
    }
    expect(done).toBe(1);
    expect(rig.utterances.map((u) => u.text.split(':')[0])).toEqual([
      expect.stringContaining('Ghost Host'),
      'Nerves',
      'Eyes',
      'Voice',
    ]);
  });

  it('controller.dispose() clears timers, stops speech/haptics, and does NOT call onDone', () => {
    vi.useFakeTimers();
    const rig = makeFakeDrivers(true);
    const fakeMotion = makeFakeMotion();
    const plan = introPlan({ spooky: true, reducedMotion: true, lang: 'en' });
    let done = 0;

    const controller = createIntroController({
      drivers: rig.drivers,
      motion: fakeMotion.motion,
      plan,
      lang: 'en',
      greetingHeard: false,
      resolveTarget: fakeResolveTarget,
      onBeat: () => {},
      onDone: () => {
        done += 1;
      },
    });

    controller.start();
    vi.advanceTimersByTime(1000);
    controller.dispose();
    vi.advanceTimersByTime(10_000);

    expect(done).toBe(0);
    expect(rig.stopSpeakingCalls).toBe(1);
    expect(rig.hapticStops).toBe(1);
    expect(rig.vibrations).toHaveLength(0);
  });

  it('drivers/intro: manages gt_intro_seen and never throws when storage throws', () => {
    expect(STORAGE_KEY_INTRO).toBe('gt_intro_seen');
    expect(hasSeenIntro()).toBe(false);
    markIntroSeen();
    expect(hasSeenIntro()).toBe(true);
    resetIntroSeen();
    expect(hasSeenIntro()).toBe(false);

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage full');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });

    expect(() => hasSeenIntro()).not.toThrow();
    expect(hasSeenIntro()).toBe(false);
    expect(() => markIntroSeen()).not.toThrow();
    expect(() => resetIntroSeen()).not.toThrow();
  });

  it('drivers/motion: prefersReducedMotion, webMotionDriver, and markIntroStart are safe', () => {
    const origMatchMedia = window.matchMedia;
    try {
      window.matchMedia = vi.fn(() => {
        throw new Error('broken matchMedia');
      }) as unknown as typeof window.matchMedia;
      expect(prefersReducedMotion()).toBe(false);

      window.matchMedia = vi.fn(() => ({ matches: true }) as MediaQueryList);
      expect(prefersReducedMotion()).toBe(true);
    } finally {
      window.matchMedia = origMatchMedia;
    }

    const anim: IntroAnim = {
      target: 'eyeA',
      keyframes: [{ opacity: 0 }, { opacity: 1 }],
      durationMs: 500,
      delayMs: 100,
      iterations: 1,
      easing: 'ease-out',
      luminance: 'rise',
    };

    const elWithoutAnimate = document.createElement('div');
    const noopHandle = webMotionDriver.animate(elWithoutAnimate, anim);
    expect(() => noopHandle.cancel()).not.toThrow();

    const cancelMock = vi.fn();
    const animateMock = vi.fn(() => ({ cancel: cancelMock }) as unknown as Animation);
    const elWithAnimate = document.createElement('div');
    elWithAnimate.animate = animateMock;
    const handle = webMotionDriver.animate(elWithAnimate, anim);
    expect(animateMock).toHaveBeenCalledWith(anim.keyframes, {
      duration: 500,
      delay: 100,
      iterations: 1,
      easing: 'ease-out',
      fill: 'forwards',
    });
    handle.cancel();
    expect(cancelMock).toHaveBeenCalledTimes(1);

    const markSpy = vi.spyOn(performance, 'mark');
    markIntroStart();
    expect(markSpy).toHaveBeenCalledWith('gt-intro-start');
  });

  it('handleStartTap(..., { speakNext: false }) unlocks, plays earcon, buzzes 50ms, and speaks nothing', () => {
    const rig = makeFakeDrivers(true);
    handleStartTap(rig.drivers, 'en-IN', { speakNext: false });
    expect(rig.unlocks).toBe(1);
    expect(rig.earcons).toEqual(['start']);
    expect(rig.vibrations).toEqual([CONFIRM_VIBRATION_MS]);
    expect(rig.utterances).toHaveLength(0);
  });

  it('speakIntro forwards onEnd callback', () => {
    const rig = makeFakeDrivers(true);
    const onEnd = vi.fn();
    speakIntro(rig.drivers, 'en-IN', { onEnd });
    expect(rig.utterances).toHaveLength(1);
    rig.utterances[0]?.onEnd?.();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('Start with VITE_FEATURE_INTRO="0" keeps today path (speaks Capture line and calls onBegin)', async () => {
    vi.stubEnv('VITE_FEATURE_INTRO', '0');
    expect(isIntroEnvOn()).toBe(false);

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const rig = makeFakeDrivers(true);
    const onBegin = vi.fn();
    const onIntroDone = vi.fn();

    try {
      await act(async () => {
        root.render(createElement(Start, { drivers: rig.drivers, onBegin, onIntroDone }));
      });
      const btn = container.querySelector<HTMLButtonElement>('.gt-start-surface');
      expect(btn).not.toBeNull();

      await act(async () => {
        btn?.click();
      });

      expect(onBegin).toHaveBeenCalledTimes(1);
      expect(onIntroDone).not.toHaveBeenCalled();
      expect(hasSeenIntro()).toBe(false);
      expect(rig.utterances.some((u) => u.text === t('host.capture.next'))).toBe(true);
    } finally {
      act(() => root.unmount());
      container.remove();
    }
  });

  it('Start still enters intro on first tap when localStorage throws', async () => {
    vi.stubEnv('VITE_FEATURE_INTRO', '1');
    expect(isIntroEnvOn()).toBe(true);

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const rig = makeFakeDrivers(true);
    const onBegin = vi.fn();
    const onIntroDone = vi.fn();

    try {
      await act(async () => {
        root.render(createElement(Start, { drivers: rig.drivers, onBegin, onIntroDone }));
      });
      const btn = container.querySelector<HTMLButtonElement>('.gt-start-surface');
      await act(async () => {
        btn?.click();
      });

      expect(onBegin).not.toHaveBeenCalled();
      expect(container.querySelector('.gt-start-surface')).toBeNull();
      expect(rig.unlocks).toBe(1);
      expect(rig.vibrations).toEqual([CONFIRM_VIBRATION_MS]);
      expect(rig.utterances.some((u) => u.text === t('host.capture.next'))).toBe(false);
    } finally {
      act(() => root.unmount());
      container.remove();
    }
  });

  it('LabSettings renders Replay intro when env is on and hides it when VITE_FEATURE_INTRO="0"', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const rig = makeFakeDrivers(true);
    const onClose = vi.fn();
    const onReplayIntro = vi.fn();

    try {
      await act(async () => {
        root.render(
          createElement(LabSettings, {
            open: true,
            onClose,
            drivers: rig.drivers,
            onReplayIntro,
          }),
        );
      });

      const replayBtn = container.querySelector<HTMLButtonElement>('.gt-lab-settings__replay-intro');
      expect(replayBtn).not.toBeNull();
      expect(replayBtn?.textContent).toBe(t('settings.replayIntro'));

      await act(async () => {
        replayBtn?.click();
      });

      expect(onClose).toHaveBeenCalledTimes(1);
      expect(onReplayIntro).toHaveBeenCalledTimes(1);

      vi.stubEnv('VITE_FEATURE_INTRO', '0');
      await act(async () => {
        root.render(
          createElement(LabSettings, {
            open: true,
            onClose,
            drivers: rig.drivers,
            onReplayIntro,
          }),
        );
      });
      expect(container.querySelector('.gt-lab-settings__replay-intro')).toBeNull();
    } finally {
      act(() => root.unmount());
      container.remove();
    }
  });

  it('i18n: Wake intro keys exist in en, hi, and gu with distinct translations', () => {
    const keys = [
      'host.intro.greeting',
      'intro.skip',
      'intro.label',
      'settings.replayIntro',
      'settings.replayIntro.hint',
    ];
    for (const k of keys) {
      const enVal = tables.en[k] ?? '';
      expect(enVal.trim().length, `en ${k}`).toBeGreaterThan(0);
      for (const lang of ['hi', 'gu'] as const) {
        const val = tables[lang][k] ?? '';
        expect(val.trim().length, `${lang} ${k}`).toBeGreaterThan(0);
        expect(val, `${lang} ${k}`).not.toBe(enVal);
      }
    }
  });

  it('WakeIntro skips on click (not pointerdown), renders caption inside stage, and shows 4 progress dots', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root: Root = createRoot(container);
    const rig = makeFakeDrivers(true);
    const onDone = vi.fn();

    try {
      await act(async () => {
        root.render(
          createElement(WakeIntro, {
            drivers: rig.drivers,
            greetingHeard: false,
            onDone,
          }),
        );
      });

      const introRoot = container.querySelector<HTMLElement>('[data-testid="wake-intro"]');
      const stage = container.querySelector<HTMLElement>('[data-testid="wake-intro-stage"]');
      const caption = stage?.querySelector<HTMLElement>('[data-intro="caption"]');
      const dots = container.querySelector<HTMLElement>('.gt-intro__dots');
      expect(introRoot).not.toBeNull();
      expect(stage).not.toBeNull();
      expect(caption).not.toBeNull();
      expect(dots?.getAttribute('aria-hidden')).toBe('true');
      expect(dots?.querySelectorAll('.gt-intro__dot')).toHaveLength(4);
      expect(dots?.querySelectorAll('.gt-intro__dot--active')).toHaveLength(1);

      // pointerdown alone must NOT skip (prevents ghost click on Capture buttons underneath)
      await act(async () => {
        introRoot?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      });
      expect(onDone).not.toHaveBeenCalled();

      // click skips once
      await act(async () => {
        introRoot?.click();
      });
      expect(onDone).toHaveBeenCalledTimes(1);
    } finally {
      act(() => root.unmount());
      container.remove();
    }
  });

  it('Start plays intro on first tap of launch, then calls onBegin directly on a second Start render', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const rig = makeFakeDrivers(true);
    const onBegin = vi.fn();
    const onIntroDone = vi.fn();
    let root1: Root | null = createRoot(container);
    let root2: Root | null = null;

    try {
      await act(async () => {
        root1?.render(createElement(Start, { drivers: rig.drivers, onBegin, onIntroDone }));
      });
      const firstStartBtn = container.querySelector<HTMLButtonElement>('.gt-start-surface');
      expect(firstStartBtn).not.toBeNull();

      await act(async () => {
        firstStartBtn?.click();
      });
      const skipBtn = container.querySelector<HTMLButtonElement>('[data-testid="wake-intro-skip"]');
      expect(skipBtn).not.toBeNull();
      expect(onBegin).not.toHaveBeenCalled();

      await act(async () => {
        skipBtn?.click();
      });
      expect(onIntroDone).toHaveBeenCalledTimes(1);

      act(() => {
        root1?.unmount();
        root1 = null;
      });

      root2 = createRoot(container);
      await act(async () => {
        root2?.render(createElement(Start, { drivers: rig.drivers, onBegin, onIntroDone }));
      });
      const secondStartBtn = container.querySelector<HTMLButtonElement>('.gt-start-surface');
      expect(secondStartBtn).not.toBeNull();

      await act(async () => {
        secondStartBtn?.click();
      });
      expect(onBegin).toHaveBeenCalledTimes(1);
      expect(onIntroDone).toHaveBeenCalledTimes(1);
      expect(container.querySelector('[data-testid="wake-intro"]')).toBeNull();
    } finally {
      act(() => {
        root1?.unmount();
        root2?.unmount();
      });
      container.remove();
    }
  });

  it('T103 wake eyes: one at a time, both open at the end', () => {
    for (const spooky of [true, false]) {
      const plan = introPlan({ spooky, reducedMotion: false, lang: 'en' });
      const wake = plan.beats[0];
      expect(wake?.id).toBe('wake');
      const anims = wake?.animations ?? [];

      const eyeAAnims = anims.filter((a) => a.target === 'eyeA');
      const eyeBAnims = anims.filter((a) => a.target === 'eyeB');
      expect(eyeAAnims).toHaveLength(3);
      expect(eyeBAnims).toHaveLength(1);

      const [eyeAOpen, eyeAClose, eyeAReopen] = eyeAAnims;
      const [eyeBOpen] = eyeBAnims;
      expect(eyeAOpen).toBeDefined();
      expect(eyeAClose).toBeDefined();
      expect(eyeAReopen).toBeDefined();
      expect(eyeBOpen).toBeDefined();

      if (eyeAOpen && eyeAClose && eyeAReopen && eyeBOpen) {
        expect(eyeAOpen.delayMs + eyeAOpen.durationMs).toBeLessThanOrEqual(eyeAClose.delayMs);
        expect(eyeAClose.delayMs + eyeAClose.durationMs).toBeLessThanOrEqual(eyeBOpen.delayMs);
        expect(eyeAReopen.delayMs).toBeGreaterThan(eyeBOpen.delayMs);

        expect(eyeAOpen.keyframes[eyeAOpen.keyframes.length - 1]).toEqual({
          opacity: 1,
          transform: 'scaleY(1)',
        });
        expect(eyeAClose.keyframes[eyeAClose.keyframes.length - 1]).toEqual({
          opacity: 1,
          transform: 'scaleY(0.08)',
        });
        expect(eyeAReopen.keyframes[eyeAReopen.keyframes.length - 1]).toEqual({
          opacity: 1,
          transform: 'scaleY(1)',
        });
        expect(eyeBOpen.keyframes[eyeBOpen.keyframes.length - 1]).toEqual({
          opacity: 1,
          transform: 'scaleY(1)',
        });

        for (const kf of [...eyeAClose.keyframes, ...eyeAReopen.keyframes]) {
          expect(kf.opacity).toBe(1);
        }
      }

      for (const anim of anims) {
        expect(anim.durationMs).toBeGreaterThanOrEqual(334);
        expect(anim.delayMs + anim.durationMs).toBeLessThanOrEqual(3200);
      }

      const starts = anims.map((a) => a.delayMs).sort((a, b) => a - b);
      for (let i = 1; i < starts.length; i += 1) {
        expect((starts[i] ?? 0) - (starts[i - 1] ?? 0)).toBeGreaterThanOrEqual(340);
      }
      for (const t0 of starts) {
        const inWindow = starts.filter((tMs) => tMs >= t0 && tMs < t0 + 1000);
        expect(inWindow.length).toBeLessThanOrEqual(3);
      }
    }

    const reducedPlan = introPlan({ spooky: true, reducedMotion: true, lang: 'en' });
    for (const beat of reducedPlan.beats) {
      expect(beat.elements).toContain('eyeA');
      expect(beat.elements).toContain('eyeB');
    }
  });
});

describe('T104 continuous ambient intro motion', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    _resetSpookySettingForTesting();
  });

  it('I5 (ambient bounds): valid segments, seamless joins, spooky filtering, reducedMotion empty, separate from beats', () => {
    fc.assert(
      fc.property(fc.boolean(), fc.constantFrom<Lang>('en', 'hi', 'gu'), (spooky, lang) => {
        const plan = introPlan({ spooky, reducedMotion: false, lang });
        expect(plan.ambient.length).toBeGreaterThan(0);

        const targets = plan.ambient.map((l) => l.target);
        expect(targets).toContain('ambHead');
        expect(targets).toContain('ambIrisA');
        expect(targets).toContain('ambIrisB');

        if (!spooky) {
          expect(targets).not.toContain('fog');
          expect(targets).not.toContain('ambGhost');
          expect(targets.some((id) => id.startsWith('ambBat'))).toBe(false);
        } else {
          expect(targets).toContain('fog');
          expect(targets).toContain('ambGhost');
          expect(targets).toContain('ambBat1');
          expect(targets).toContain('ambBat2');
          expect(targets).toContain('ambBat3');
        }

        const ambientTargets = new Set<IntroElementId>(targets);
        for (const loop of plan.ambient) {
          expect(loop.segments.length).toBeGreaterThan(0);
          expect(loop.startSegment).toBeGreaterThanOrEqual(0);
          expect(loop.startSegment).toBeLessThan(loop.segments.length);

          for (let i = 0; i < loop.segments.length; i += 1) {
            const seg = loop.segments[i]!;
            expect(seg.durationMs).toBeGreaterThan(0);
            expect(seg.durationMs).toBeLessThanOrEqual(1200);
            expect(seg.iterations).toBe(1);
            expect(seg.delayMs).toBe(0);
            expect(seg.luminance).toBe('none');
            expect(seg.keyframes.length).toBeGreaterThanOrEqual(2);
            for (const kf of seg.keyframes) {
              expect(Object.keys(kf)).toEqual(['transform']);
            }

            const prev = loop.segments[(i - 1 + loop.segments.length) % loop.segments.length]!;
            expect(seg.keyframes[0]).toEqual(prev.keyframes[prev.keyframes.length - 1]);
          }
        }

        for (const beat of plan.beats) {
          for (const anim of beat.animations) {
            if (ambientTargets.has(anim.target)) {
              expect(anim.target).toBe('fog');
              expect(anim.luminance).toBe('rise');
            }
          }
        }

        const reduced = introPlan({ spooky, reducedMotion: true, lang });
        expect(reduced.ambient).toHaveLength(0);
      }),
      { numRuns: 200 },
    );
  });

  function makeTrackingMotion(ambientTargets: Set<IntroElementId>) {
    const calls: Array<{ target: IntroElementId; anim: IntroAnim }> = [];
    const activeAmbientByTarget = new Map<IntroElementId, number>();
    let totalActive = 0;

    const motion: MotionDriver = {
      animate(_el, anim) {
        calls.push({ target: anim.target, anim });
        totalActive += 1;
        const isAmbient = ambientTargets.has(anim.target) && anim.luminance === 'none';
        if (isAmbient) {
          activeAmbientByTarget.set(anim.target, (activeAmbientByTarget.get(anim.target) ?? 0) + 1);
        }
        let cancelled = false;
        return {
          cancel() {
            if (cancelled) return;
            cancelled = true;
            totalActive -= 1;
            if (isAmbient) {
              activeAmbientByTarget.set(
                anim.target,
                (activeAmbientByTarget.get(anim.target) ?? 0) - 1,
              );
            }
          },
        };
      },
    };

    const activeAmbientCount = (): number => {
      let sum = 0;
      for (const n of activeAmbientByTarget.values()) sum += n;
      return sum;
    };

    return {
      motion,
      calls,
      activeAmbientByTarget,
      activeAmbientCount,
      totalActive: () => totalActive,
    };
  }

  it('I6 (continuous and clean): 1 active handle per ambient loop until onDone, then 0 handles and 0 timers', () => {
    for (const spooky of [true, false]) {
      vi.useFakeTimers();
      try {
        const rig = makeFakeDrivers(true);
        const plan = introPlan({ spooky, reducedMotion: false, lang: 'en' });
        const ambientTargets = new Set(plan.ambient.map((l) => l.target));
        const tracker = makeTrackingMotion(ambientTargets);
        let done = false;

        const controller = createIntroController({
          drivers: rig.drivers,
          motion: tracker.motion,
          plan,
          lang: 'en',
          greetingHeard: false,
          resolveTarget: fakeResolveTarget,
          onBeat: () => {},
          onDone: () => {
            done = true;
          },
        });

        controller.start();
        for (let step = 0; step < 400 && !done; step += 1) {
          for (const target of ambientTargets) {
            expect(tracker.activeAmbientByTarget.get(target)).toBe(1);
          }
          expect(tracker.activeAmbientCount()).toBe(plan.ambient.length);
          vi.advanceTimersByTime(250);
        }

        expect(done).toBe(true);
        expect(tracker.totalActive()).toBe(0);
        expect(vi.getTimerCount()).toBe(0);

        const callsAtDone = tracker.calls.length;
        vi.advanceTimersByTime(30_000);
        expect(tracker.calls.length).toBe(callsAtDone);
      } finally {
        vi.useRealTimers();
      }
    }
  });

  it('I6 (skip & dispose): 0 active handles, 0 timers, and no calls afterwards for random times in [0, 20000]', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 20_000 }),
        fc.boolean(),
        fc.constantFrom<'skip' | 'dispose'>('skip', 'dispose'),
        (stopAtMs, spooky, action) => {
          vi.useFakeTimers();
          try {
            const rig = makeFakeDrivers(true);
            const plan = introPlan({ spooky, reducedMotion: false, lang: 'en' });
            const ambientTargets = new Set(plan.ambient.map((l) => l.target));
            const tracker = makeTrackingMotion(ambientTargets);

            const controller = createIntroController({
              drivers: rig.drivers,
              motion: tracker.motion,
              plan,
              lang: 'en',
              greetingHeard: false,
              resolveTarget: fakeResolveTarget,
              onBeat: () => {},
              onDone: () => {},
            });

            controller.start();
            vi.advanceTimersByTime(stopAtMs);
            if (action === 'skip') controller.skip();
            else controller.dispose();

            expect(tracker.totalActive()).toBe(0);
            expect(vi.getTimerCount()).toBe(0);

            const callsAfterStop = tracker.calls.length;
            vi.advanceTimersByTime(30_000);
            expect(tracker.calls.length).toBe(callsAfterStop);
          } finally {
            vi.useRealTimers();
          }
        },
      ),
      { numRuns: 50 },
    );
  });

  it('DOM: every ambient target resolves and no [data-ambient] element also has data-intro', async () => {
    for (const spooky of [true, false]) {
      _resetSpookySettingForTesting();
      setStoredSpookySetting(spooky);
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root: Root = createRoot(container);
      const rig = makeFakeDrivers(true);

      try {
        await act(async () => {
          root.render(
            createElement(WakeIntro, {
              drivers: rig.drivers,
              greetingHeard: false,
              onDone: vi.fn(),
            }),
          );
        });

        const stage = container.querySelector('[data-testid="wake-intro-stage"]');
        expect(stage).not.toBeNull();
        const plan = introPlan({ spooky, reducedMotion: false, lang: 'en' });

        for (const loop of plan.ambient) {
          const el = loop.target.startsWith('amb')
            ? stage?.querySelector(`[data-ambient="${loop.target}"]`)
            : stage?.querySelector(`[data-intro="${loop.target}"]`);
          expect(el, `spooky=${spooky} target=${loop.target}`).not.toBeNull();
        }

        const ambientEls = container.querySelectorAll('[data-ambient]');
        expect(ambientEls.length).toBeGreaterThan(0);
        for (const el of ambientEls) {
          expect(el.hasAttribute('data-intro')).toBe(false);
        }
      } finally {
        act(() => root.unmount());
        container.remove();
        _resetSpookySettingForTesting();
      }
    }
  });
});
