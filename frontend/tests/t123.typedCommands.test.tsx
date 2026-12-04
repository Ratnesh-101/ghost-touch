// @vitest-environment jsdom
/**
 * T123: Typed Explore commands ("guide me to A", "stop", "help") run locally
 * when typed into the Ask fallback box, and non-command questions still go to Ask.
 */
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setStoredGuideSetting } from '../src/config/features';
import { makeViewport } from '../src/core/geometry';
import type { DiagramScene } from '../src/core/scene';
import { MemoryDiagramStore, type Drivers } from '../src/drivers';
import { executeExploreCommand } from '../src/flow/commands';
import { setLang, t } from '../src/i18n';
import { Explore } from '../src/screens/Explore';

const triangleScene: DiagramScene = {
  version: 1,
  kind: 'geometry',
  title: 'Right Triangle ABC',
  points: [
    { id: 'A', x: 0.2, y: 0.8, label: 'A' },
    { id: 'B', x: 0.8, y: 0.8, label: 'B' },
    { id: 'C', x: 0.2, y: 0.2, label: 'C' },
  ],
  segments: [
    { id: 's1', a: 'A', b: 'B' },
    { id: 's2', a: 'A', b: 'C' },
    { id: 's3', a: 'C', b: 'B' },
  ],
  facts: ['AB = 10 cm'],
};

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
        scene: triangleScene,
        announced: 'Right Triangle ABC.',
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

async function openAskBox(): Promise<void> {
  const askBtn = container.querySelector<HTMLButtonElement>('.gt-explore__ask');
  expect(askBtn).not.toBeNull();
  await act(async () => {
    askBtn?.click();
  });
}

function askCalls(fetchMock: ReturnType<typeof vi.fn>): unknown[][] {
  return fetchMock.mock.calls.filter(([url]) => String(url).includes('/ask'));
}

describe('T123: typed Explore commands', () => {
  it('typing "guide me to A" starts Guide locally without calling fetch and closes the box', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const { drivers, speakMock } = makeDrivers({ canListen: false });

    await renderExplore(drivers);
    await typeAndSubmit('guide me to A');

    expect(fetchMock).not.toHaveBeenCalled();
    expect(speakMock).toHaveBeenCalledWith(t('guide.start').replace('{label}', 'A'), 'en-IN');
    expect(container.querySelector('form.gt-explore__ask-form')).toBeNull();
  });

  it('typing "stop" after starting Guide speaks guide.stopped without calling fetch', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const { drivers, speakMock } = makeDrivers({ canListen: false });

    await renderExplore(drivers);
    await typeAndSubmit('guide me to A');
    speakMock.mockClear();

    await openAskBox();
    await typeAndSubmit('stop');

    expect(fetchMock).not.toHaveBeenCalled();
    expect(speakMock).toHaveBeenCalledWith(t('guide.stopped'), 'en-IN');
  });

  it('typing "help" speaks the same help message as the voice "help" command without calling fetch', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const { drivers, speakMock } = makeDrivers({ canListen: false });

    const expectedHelp = executeExploreCommand(
      { type: 'help', raw: 'help' },
      {
        scene: triangleScene,
        view: makeViewport(300, 300),
        cursorNorm: null,
        lastSpoken: '',
        currentCornerIndex: 0,
        currentRate: 'normal',
        isGuiding: false,
        isGuideActive: true,
      },
    ).speech;

    await renderExplore(drivers);
    await typeAndSubmit('help');

    expect(fetchMock).not.toHaveBeenCalled();
    expect(speakMock).toHaveBeenCalledWith(expectedHelp, 'en-IN');
  });

  it('typing a normal question "What is the length of AB?" calls Ask once (Req 45.2)', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ answer: 'AB is 10 cm.', source: 'ai' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const { drivers } = makeDrivers({ canListen: false });

    await renderExplore(drivers);
    await typeAndSubmit('What is the length of AB?');
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });

    expect(askCalls(fetchMock)).toHaveLength(1);
  });

  it('with Guide off, typing "guide me to A" goes to Ask', async () => {
    setStoredGuideSetting(false);
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ answer: 'Corner A is at the bottom left.', source: 'ai' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const { drivers } = makeDrivers({ canListen: false });

    await renderExplore(drivers);
    await typeAndSubmit('guide me to A');
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });

    expect(askCalls(fetchMock)).toHaveLength(1);
  });
});
