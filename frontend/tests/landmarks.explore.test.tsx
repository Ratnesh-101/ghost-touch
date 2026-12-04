// @vitest-environment jsdom
/**
 * Graph landmarks, end to end in Explore: typing "how many peaks" in the Ask box runs locally
 * (no network) and speaks the count; "next peak" with Guide on starts the Guide to the peak.
 * Harness copied from t123.typedCommands.test.tsx.
 */
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setStoredGuideSetting } from '../src/config/features';
import type { DiagramScene } from '../src/core/scene';
import { MemoryDiagramStore, type Drivers } from '../src/drivers';
import { setLang, t, tf } from '../src/i18n';
import { Explore } from '../src/screens/Explore';
import sineJson from '../public/samples/sine.json';

const sine = sineJson as unknown as DiagramScene;

function makeDrivers(over?: { canListen?: boolean }) {
  const speakMock = vi.fn();
  const drivers: Drivers = {
    haptics: { supported: true, lastResult: null, vibrate: vi.fn(() => true), stop: vi.fn() },
    audio: {
      unlock: vi.fn(),
      setTone: vi.fn(),
      setGuideTone: vi.fn(),
      beep: vi.fn(),
      playEarcon: vi.fn(),
      state: 'running',
    },
    speech: {
      speak: speakMock,
      listen: vi.fn(),
      stopSpeaking: vi.fn(),
      cancelListen: vi.fn(),
      canSpeak: true,
      canListen: over?.canListen ?? false,
      getRate: () => 'normal',
      setRate: vi.fn(),
    },
    diagramStore: new MemoryDiagramStore(),
  };
  return { drivers, speakMock };
}

let container: HTMLDivElement;
let root: Root;
let origGetContext: typeof HTMLCanvasElement.prototype.getContext;
let origFetch: typeof globalThis.fetch;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  setLang('en');
  setStoredGuideSetting(true);
  origGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = (() => null) as typeof origGetContext;
  origFetch = globalThis.fetch;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  HTMLCanvasElement.prototype.getContext = origGetContext;
  globalThis.fetch = origFetch;
  globalThis.IS_REACT_ACT_ENVIRONMENT = undefined;
  setStoredGuideSetting(false);
  setLang('en');
});

async function renderExplore(drivers: Drivers): Promise<void> {
  await act(async () => {
    root.render(
      createElement(Explore, {
        scene: sine,
        announced: 'y = sin(x).',
        drivers,
        onBack: vi.fn(),
      }),
    );
  });
}

async function typeAndSubmit(phrase: string): Promise<void> {
  const input = container.querySelector<HTMLInputElement>('#gt-ask-input');
  const form = container.querySelector<HTMLFormElement>('form.gt-explore__ask-form');
  expect(input).not.toBeNull();
  expect(form).not.toBeNull();

  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    setter?.call(input, phrase);
    input?.dispatchEvent(new Event('input', { bubbles: true }));
  });

  await act(async () => {
    form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}


describe('graph landmarks in Explore', () => {
  it('typing "how many peaks" speaks the count without calling the network', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const { drivers, speakMock } = makeDrivers({ canListen: false });

    await renderExplore(drivers);
    await typeAndSubmit('how many peaks');

    expect(fetchMock).not.toHaveBeenCalled();
    expect(speakMock).toHaveBeenCalledWith(t('landmark.count.peak.one'), 'en-IN');
  });

  it('typing "next peak" with Guide on starts the Guide to peak 1 of 1', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const { drivers, speakMock } = makeDrivers({ canListen: false });

    await renderExplore(drivers);
    await typeAndSubmit('next peak');

    const label = tf('landmark.label', { kind: t('landmark.kind.peak'), n: '1', total: '1' });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(speakMock).toHaveBeenCalledWith(t('guide.start').replace('{label}', label), 'en-IN');
  });
});
