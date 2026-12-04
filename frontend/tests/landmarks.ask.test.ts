/**
 * Graph landmarks feed Ask: the scene sent to /ask carries landmark facts (counts and order, never
 * values), appended after the scene's own facts. Other scenes are sent unchanged.
 */
import { describe, expect, it, vi } from 'vitest';
import type { AskResponse } from '../src/api/ask';
import { landmarkFacts, findLandmarks } from '../src/core/landmarks';
import type { DiagramScene } from '../src/core/scene';
import type { AudioDriver, SpeechDriver } from '../src/drivers';
import { AskManager } from '../src/flow/ask';
import sineJson from '../public/samples/sine.json';
import triangleJson from '../public/samples/triangle.json';

const sine = sineJson as unknown as DiagramScene;
const triangle = triangleJson as unknown as DiagramScene;

async function sentScene(scene: DiagramScene): Promise<DiagramScene> {
  const audio: AudioDriver = { beep: vi.fn(), setTone: vi.fn(), unlock: vi.fn(), playEarcon: vi.fn(), state: 'running' };
  const speech: SpeechDriver = { speak: vi.fn(), listen: vi.fn(), canSpeak: true, canListen: false };
  const request = vi.fn(async (): Promise<AskResponse> => ({ answer: 'One.', source: 'ai' }));
  const fetchImpl = vi.fn(async () => new Response('{}', { status: 200 })) as unknown as typeof fetch;
  const outcome = await new AskManager().submitTextAsk('How many peaks?', {
    audio,
    speech,
    scene,
    lang: 'en-IN',
    say: vi.fn(),
    request,
    fetchImpl,
  });
  expect(outcome.kind).toBe('success');
  expect(request).toHaveBeenCalledTimes(1);
  return (request.mock.calls[0] as unknown as [DiagramScene])[0];
}

describe('Ask receives landmark facts', () => {
  it('a function graph is sent with its own facts first, then the landmark facts', async () => {
    const sent = await sentScene(sine);
    expect(sent.facts).toEqual([...sine.facts!, ...landmarkFacts(findLandmarks(sine)!)]);
    expect(sine.facts).toHaveLength(3); // the screen's scene is not mutated
  });

  it('a geometry scene is sent unchanged', async () => {
    expect(await sentScene(triangle)).toBe(triangle);
  });
});
