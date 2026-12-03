// @vitest-environment jsdom
/**
 * Spooky sound stings unit tests (T105).
 */
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { _resetSpookySettingForTesting, setStoredSpookySetting } from '../src/config/features';
import type { DiagramScene } from '../src/core/scene';
import {
  MemoryDiagramStore,
  type AudioDriver,
  type Drivers,
  type SpeechRateSetting,
} from '../src/drivers';
import {
  STING_MAX_GAIN,
  WebAudioDriver,
  type AudioContextLike,
  type GainLike,
  type OscillatorLike,
  type ParamLike,
} from '../src/drivers/audio';
import { playSpookySting } from '../src/drivers/stings';
import { WakeIntro } from '../src/components/start/WakeIntro';
import { Explore } from '../src/screens/Explore';

interface ParamCall {
  target: number;
  startTime: number;
  timeConstant: number;
}

interface FakeParam extends ParamLike {
  calls: ParamCall[];
}

function makeFakeParam(initial = 0): FakeParam {
  const calls: ParamCall[] = [];
  return {
    value: initial,
    calls,
    setTargetAtTime(target: number, startTime: number, timeConstant: number) {
      calls.push({ target, startTime, timeConstant });
    },
    cancelScheduledValues() {
      // no-op
    },
  };
}

interface FakeOsc extends OscillatorLike {
  freqParam: FakeParam;
}

interface FakeGain extends GainLike {
  gainParam: FakeParam;
}

function createFakeAudioContext() {
  const oscs: FakeOsc[] = [];
  const gains: FakeGain[] = [];
  const ctx: AudioContextLike = {
    currentTime: 1.0,
    state: 'running',
    destination: {},
    createOscillator() {
      const freqParam = makeFakeParam(440);
      const osc: FakeOsc = {
        type: 'sine',
        frequency: freqParam,
        freqParam,
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        onended: null,
      };
      oscs.push(osc);
      return osc;
    },
    createGain() {
      const gainParam = makeFakeParam(0);
      const g: FakeGain = {
        gain: gainParam,
        gainParam,
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      gains.push(g);
      return g;
    },
    resume: vi.fn(() => Promise.resolve()),
    suspend: vi.fn(() => Promise.resolve()),
  };
  return { ctx, oscs, gains };
}

describe('WebAudioDriver.playSting', () => {
  it('is a no-op before unlock()', () => {
    const fake = createFakeAudioContext();
    const driver = new WebAudioDriver(() => fake.ctx);
    driver.playSting('creak');
    driver.playSting('swell');
    expect(fake.oscs.length).toBe(0);
  });

  it('creak creates 1 oscillator, swell creates 2, neither touches the main oscillator', () => {
    const fake = createFakeAudioContext();
    const driver = new WebAudioDriver(() => fake.ctx);
    driver.unlock();
    // Main oscillator is oscs[0], main gain is gains[0]
    expect(fake.oscs.length).toBe(1);
    const mainOsc = fake.oscs[0]!;
    const mainGain = fake.gains[0]!;
    const initialFreqCalls = mainOsc.freqParam.calls.length;
    const initialGainCalls = mainGain.gainParam.calls.length;

    driver.playSting('creak');
    expect(fake.oscs.length).toBe(2);
    expect(mainOsc.freqParam.calls.length).toBe(initialFreqCalls);
    expect(mainGain.gainParam.calls.length).toBe(initialGainCalls);

    driver.playSting('swell');
    expect(fake.oscs.length).toBe(4);
    expect(mainOsc.freqParam.calls.length).toBe(initialFreqCalls);
    expect(mainGain.gainParam.calls.length).toBe(initialGainCalls);
  });

  it('no oscillator is created when a theremin tone or guide tone is active', () => {
    const fake = createFakeAudioContext();
    const driver = new WebAudioDriver(() => fake.ctx);
    driver.unlock();
    const countAfterUnlock = fake.oscs.length;

    driver.setTone(440);
    driver.playSting('creak');
    driver.playSting('swell');
    expect(fake.oscs.length).toBe(countAfterUnlock);

    driver.setTone(null);
    driver.setGuideTone(520, 0);
    const countWithGuide = fake.oscs.length;
    driver.playSting('creak');
    driver.playSting('swell');
    expect(fake.oscs.length).toBe(countWithGuide);
  });

  it('no oscillator is created while an earcon is playing even when no theremin or guide tone is active', () => {
    const fake = createFakeAudioContext();
    const driver = new WebAudioDriver(() => fake.ctx);
    driver.unlock();
    driver.playEarcon('back');
    const countAfterEarcon = fake.oscs.length;

    driver.playSting('creak');
    driver.playSting('swell');
    expect(fake.oscs.length).toBe(countAfterEarcon);
  });

  it('keeps gain <= STING_MAX_GAIN and every creak frequency target < 200', () => {
    const fake = createFakeAudioContext();
    const driver = new WebAudioDriver(() => fake.ctx);
    driver.unlock();

    driver.playSting('creak');
    const creakOsc = fake.oscs[1]!;
    const creakGain = fake.gains[1]!;
    expect(creakOsc.freqParam.calls.length).toBeGreaterThan(0);
    for (const c of creakOsc.freqParam.calls) {
      expect(c.target).toBeLessThan(200);
    }
    for (const g of creakGain.gainParam.calls) {
      expect(g.target).toBeLessThanOrEqual(STING_MAX_GAIN);
    }

    driver.playSting('swell');
    const swellGain = fake.gains[2]!;
    for (const g of swellGain.gainParam.calls) {
      expect(g.target).toBeLessThanOrEqual(STING_MAX_GAIN);
    }
  });
});

describe('playSpookySting gate', () => {
  afterEach(() => {
    _resetSpookySettingForTesting();
  });

  it('is a no-op when the spooky setting is false', () => {
    _resetSpookySettingForTesting();
    setStoredSpookySetting(false);
    const playSting = vi.fn();
    const drivers: Drivers = {
      haptics: { supported: true, lastResult: null, vibrate: vi.fn(), stop: vi.fn() },
      audio: {
        unlock: vi.fn(),
        setTone: vi.fn(),
        beep: vi.fn(),
        playEarcon: vi.fn(),
        playSting,
        state: 'running',
      },
      speech: {
        speak: vi.fn(),
        listen: vi.fn(),
        canSpeak: true,
        canListen: true,
        getRate: vi.fn((): SpeechRateSetting => 'normal'),
        setRate: vi.fn(),
      },
      diagramStore: new MemoryDiagramStore(),
    };

    playSpookySting(drivers, 'creak');
    playSpookySting(drivers, 'swell');
    expect(playSting).not.toHaveBeenCalled();

    setStoredSpookySetting(true);
    playSpookySting(drivers, 'creak');
    expect(playSting).toHaveBeenCalledWith('creak');
  });

  it('skips playSting when speech is actively speaking', () => {
    _resetSpookySettingForTesting();
    setStoredSpookySetting(true);
    const playSting = vi.fn();
    const drivers: Drivers = {
      haptics: { supported: true, lastResult: null, vibrate: vi.fn(), stop: vi.fn() },
      audio: {
        unlock: vi.fn(),
        setTone: vi.fn(),
        beep: vi.fn(),
        playEarcon: vi.fn(),
        playSting,
        state: 'running',
      },
      speech: {
        speak: vi.fn(),
        listen: vi.fn(),
        canSpeak: true,
        canListen: true,
        isSpeaking: () => true,
        getRate: vi.fn((): SpeechRateSetting => 'normal'),
        setRate: vi.fn(),
      },
      diagramStore: new MemoryDiagramStore(),
    };

    playSpookySting(drivers, 'creak');
    playSpookySting(drivers, 'swell');
    expect(playSting).not.toHaveBeenCalled();
  });
});

describe('Explore sting integration', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    _resetSpookySettingForTesting();
    setStoredSpookySetting(true);
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    _resetSpookySettingForTesting();
    act(() => root.unmount());
    container.remove();
  });

  it('never calls audio.playSting on Back or during pointermove so creak cannot overlap back earcon or Capture speech', () => {
    const playSting = vi.fn();
    const audio: AudioDriver = {
      unlock: vi.fn(),
      setTone: vi.fn(),
      beep: vi.fn(),
      playEarcon: vi.fn(),
      playSting,
      state: 'running',
    };
    const drivers: Drivers = {
      haptics: { supported: true, lastResult: null, vibrate: vi.fn(), stop: vi.fn() },
      audio,
      speech: {
        speak: vi.fn(),
        listen: vi.fn(),
        canSpeak: false,
        canListen: false,
        getRate: vi.fn((): SpeechRateSetting => 'normal'),
        setRate: vi.fn(),
      },
      diagramStore: new MemoryDiagramStore(),
    };
    const scene: DiagramScene = {
      version: 1,
      kind: 'geometry',
      title: 'Triangle',
      points: [
        { id: 'A', label: 'A', x: 0.2, y: 0.8 },
        { id: 'B', label: 'B', x: 0.5, y: 0.2 },
        { id: 'C', label: 'C', x: 0.8, y: 0.8 },
      ],
      segments: [
        { id: 'AB', a: 'A', b: 'B', label: 'AB' },
        { id: 'BC', a: 'B', b: 'C', label: 'BC' },
        { id: 'CA', a: 'C', b: 'A', label: 'CA' },
      ],
    };
    const onBack = vi.fn();

    act(() => {
      root.render(
        React.createElement(Explore, {
          scene,
          announced: 'Triangle',
          drivers,
          onBack,
        }),
      );
    });

    const canvas = container.querySelector('canvas.gt-explore__canvas');
    expect(canvas).not.toBeNull();

    // Pointermove sequence must never call playSting
    act(() => {
      canvas!.dispatchEvent(new Event('pointermove', { bubbles: true }));
      canvas!.dispatchEvent(new Event('pointermove', { bubbles: true }));
    });
    expect(playSting).not.toHaveBeenCalled();

    // Pressing Back must not call playSting('creak') because Back plays an earcon and triggers Capture speech
    const backBtn = container.querySelector<HTMLButtonElement>('.gt-explore__back');
    expect(backBtn).not.toBeNull();
    act(() => {
      backBtn!.click();
    });
    expect(playSting).not.toHaveBeenCalled();
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('WakeIntro mount never calls audio.playSting("swell") over intro speech', () => {
    const playSting = vi.fn();
    const drivers: Drivers = {
      haptics: { supported: true, lastResult: null, vibrate: vi.fn(), stop: vi.fn() },
      audio: {
        unlock: vi.fn(),
        setTone: vi.fn(),
        beep: vi.fn(),
        playEarcon: vi.fn(),
        playSting,
        state: 'running',
      },
      speech: {
        speak: vi.fn(),
        listen: vi.fn(),
        canSpeak: true,
        canListen: false,
        getRate: vi.fn((): SpeechRateSetting => 'normal'),
        setRate: vi.fn(),
      },
      diagramStore: new MemoryDiagramStore(),
    };

    act(() => {
      root.render(
        React.createElement(WakeIntro, {
          drivers,
          greetingHeard: false,
          onDone: vi.fn(),
        }),
      );
    });

    expect(playSting).not.toHaveBeenCalled();
  });
});
