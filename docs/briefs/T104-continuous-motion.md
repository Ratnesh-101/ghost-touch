# T104: continuous intro motion (brief for Antigravity)

Owner ask: "i need the animation to be continuous till the intro doesn't end." Something must visibly move on screen from the first frame until `onDone`, skip or unmount, however long speech stretches the beats. This must work with spooky on and with spooky off.

Mechanism: the controller **re-arms short transform-only Web Animations** through the existing `MotionDriver`. Every segment is <=1200 ms with `iterations: 1`, `delayMs: 0` and `luminance: 'none'`. Segments are chained by timers and each loop starts and ends on the same transform, so the joins don't jump. Do not add CSS `@keyframes` or `transition` (intro.css forbids them). Do not change any existing test assertion or safety rule (P18, I1 to I4, T103, e2e reduced motion).

## Files you may edit
- `frontend/src/flow/introTypes.ts`: types only.
- `frontend/src/flow/introMotion.ts`: ambient data.
- `frontend/src/flow/intro.ts`: plan and controller.
- `frontend/src/components/start/WakeIntro.tsx`: wrappers and resolver.
- `frontend/src/components/SpookyScene.tsx`: add one `data-ambient` attribute to each bat. Change nothing else.
- `frontend/src/styles/intro.css`: static rules only.
- `frontend/tests/intro.test.ts`: you may **append** new tests only.
- `docs/handoffs/T104-report.md` (new) and `docs/BUILD_LOG.md`: append one entry, tool = "Antigravity".

Don't touch `drivers/motion.ts` or `e2e/`. Don't commit or open `.env`.

## 1. Types (`introTypes.ts`)
- Extend `IntroElementId` with: `'ambHead' | 'ambIrisA' | 'ambIrisB' | 'ambDiagram' | 'ambHaloA' | 'ambHaloB' | 'ambHaloC' | 'ambWaves' | 'ambGhost' | 'ambBat1' | 'ambBat2' | 'ambBat3'`.
  - Reason: the fake motion in the tests records `anim.target` typed as `IntroElementId`.
- Add:
  ```ts
  /** One endless idle loop: segments play in order, wrap, and the last ends where the first starts. */
  export interface IntroAmbientLoop { target: IntroElementId; startSegment: number; segments: IntroAnim[]; }
  ```
- Add `ambient: IntroAmbientLoop[]` to `IntroPlan`.

## 2. Data (`introMotion.ts`): export `INTRO_AMBIENT: IntroAmbientLoop[]`
Easing constants:
- `SINE_OUT = 'cubic-bezier(0.61, 1, 0.88, 1)'`
- `SINE_IN = 'cubic-bezier(0.12, 0, 0.39, 0)'`
- Keep the existing `EASE_OUT` and `EASE_IN_OUT`.

Helper `sineLoop(target, rest, peak, trough, quarterMs, startSegment)` returns 4 segments:
1. rest to peak (SINE_OUT)
2. peak to rest (SINE_IN)
3. rest to trough (SINE_OUT)
4. trough to rest (SINE_IN)

Each segment has 2 keyframes `{ transform }`. All transform strings in one loop use the same list of functions in the same order. Units: px is SVG user units inside the SVG (about 1.3 screen px on a phone) and CSS px on the divs.

| target | type | rest / peak / trough (or segments) | quarter ms | start |
|---|---|---|---|---|
| ambHead | sine | `translateY(0px) rotate(0deg)` / `translateY(-6px) rotate(-1.2deg)` / `translateY(4px) rotate(1deg)` | 1200 | 0 |
| ambDiagram | sine | `translateY(0px)` / `translateY(-4px)` / `translateY(4px)` | 1100 | 2 |
| fog | sine | `translateX(0px)` / `translateX(-24px)` / `translateX(24px)` | 1200 | 1 |
| ambGhost | sine | `translateY(0px) rotate(0deg)` / `translateY(-10px) rotate(-2deg)` / `translateY(6px) rotate(2deg)` | 1000 | 0 |
| ambBat1 | sine | `translate(0px, 0px) rotate(0deg)` / `translate(28px, -10px) rotate(-6deg)` / `translate(-22px, 8px) rotate(5deg)` | 1200 | 0 |
| ambBat2 | sine | `translate(0px, 0px) rotate(0deg)` / `translate(-24px, -8px) rotate(5deg)` / `translate(20px, 10px) rotate(-4deg)` | 1000 | 1 |
| ambBat3 | sine | `translate(0px, 0px) rotate(0deg)` / `translate(18px, -12px) rotate(4deg)` / `translate(-18px, 6px) rotate(-4deg)` | 900 | 2 |
| ambIrisA | glance, 6 segments | 0 to -3.5px (360, EASE_OUT); hold -3.5 (1000); -3.5 to 3.5 (520, EASE_IN_OUT); hold 3.5 (1000); 3.5 to 0 (360, EASE_OUT); hold 0 (1100). All `translateX(..px)` | n/a | 0 |
| ambIrisB | glance | same timings as A, amplitude 2.5px, start 0, so both eyes glance together | n/a | 0 |
| ambHaloA/B/C | heartbeat, 3 segments | `scale(1)` to `scale(1.45)` (300, EASE_OUT); back to `scale(1)` (600, SINE_IN); hold `scale(1)` (300, EASE_IN_OUT) | n/a | A 0, B 1, C 2 |
| ambWaves | 2 segments | `translateX(0px) scale(1)` to `translateX(-3px) scale(1.08)` (700, EASE_IN_OUT) and back (700, EASE_IN_OUT) | n/a | 0 |

A "hold" is 2 identical keyframes. Every segment has `delayMs: 0`, `iterations: 1` and `luminance: 'none'`. No opacity, filter or brightness anywhere.

## 3. Plan and controller (`intro.ts`)
- `isSpookyElement`: also true for `ambGhost`, `ambBat1`, `ambBat2` and `ambBat3`.
- `introPlan` returns:
  - `ambient = []` when `reducedMotion`.
  - Otherwise `INTRO_AMBIENT` filtered by spooky, with keyframes deep-copied as for beats.
- **Do not put ambient segments into `beat.animations`.** The T103 and I3 spacing checks must keep seeing only the entrances.
- In the controller, add:
  ```ts
  const ambientHandles = new Map<number, MotionHandle>();
  const ambientTimers = new Map<number, TTimer>();
  const playAmbient = (i: number, el: Element, loop: IntroAmbientLoop, seg: number): void => {
    if (ended) return;
    const anim = loop.segments[seg % loop.segments.length];
    const prev = ambientHandles.get(i);
    ambientHandles.set(i, deps.motion.animate(el, anim)); // start new first: prev holds the same end value (fill forwards), so no gap
    prev?.cancel(); // keeps cancelled() === calls (I1) and frees the Animation
    ambientTimers.set(i, schedule(() => playAmbient(i, el, loop, seg + 1), anim.durationMs));
  };
  ```
  - Ambient timers must **not** go into `timers[]`. That array would otherwise grow forever.
  - Keep `seg` bounded by using `(seg + 1) % length`.
- In `start()`, after `runBeat(first, 0)`:
  - For each `plan.ambient[i]`, resolve the element once.
  - If it is non-null, call `playAmbient(i, el, loop, loop.startSegment)`.
- In `clearAll()`:
  - Cancel every `ambientTimers` value and every `ambientHandles` value.
  - Then clear both maps.
- `finish`, `skip` and `dispose` already call `clearAll` behind the `ended` once-only guard. Keep it that way.

Checked against the existing tests:
- I1: every call is cancelled (the previous segment on re-arm, the current one in `clearAll`), and no calls happen after skip.
- I2: no ambient under reduced motion, so zero calls.
- The fake-timer tests use `advanceTimersByTime` (60 s at most). There is no `runAllTimers` in tests/, so they cannot loop forever.
- In jsdom `el.animate` is missing, so the no-op handle is used and unmount runs dispose.

## 4. DOM (`WakeIntro.tsx`, `SpookyScene.tsx`)
Wrappers use `data-ambient="<id>"`, **never `data-intro`**. Reason: intro.css hides `[data-intro]` that is not visible under reduced motion and sets initial opacity 0.
- `<g data-ambient="ambHead">` wraps:
  - chin glow, bolts, head, fringe, scar, brows, creases, mouth, mouth stitches;
  - the eyeA and eyeB groups and the 3 stitch groups.
- Inside eyeA, `<g data-ambient="ambIrisA">` wraps the iris circle and the slit ellipse. Leave the socket outside. Do the same inside eyeB with `ambIrisB`.
- `<g data-ambient="ambDiagram">` wraps the triangle group, nerveLine, the beam clip group, the 3 corners, the waves and labelA, so they move together and stay aligned.
- In each corner group, `<g data-ambient="ambHaloX">` wraps the halo circle only.
- `<g data-ambient="ambWaves">` wraps the 3 wave paths. They keep their own `data-intro`.
- Ghost: inside `.gt-intro__ghost`, add `<div className="gt-intro__ghost-float" data-ambient="ambGhost">` around `<SpookyGhost />`.
- Fog: no wrapper. Its entrance is opacity only.
- In SpookyScene, give the bat elements `data-ambient="ambBat1"`, `"ambBat2"` and `"ambBat3"`.
- `resolveTarget`:
  - for ids that start with `amb`: `stageRef.current?.querySelector('[data-ambient="'+id+'"]') ?? null`;
  - otherwise use the current `data-intro` lookup.
- intro.css: add static rules only.
  ```css
  .gt-intro__svg [data-ambient] { transform-box: fill-box; transform-origin: center; }
  .gt-intro__ghost-float { width: 100%; height: 100%; }
  ```
  If the ghost moves out of place after wrapping, fix it with static layout CSS only.
- Check that the bats actually show inside the intro. If intro.css hides them, report it and leave them hidden.

## 5. New tests (append to tests/intro.test.ts)
- **I5 ambient bounds (fast-check, 200 runs, spooky x lang).** Check that:
  - `ambient` is non-empty.
  - Every segment has `0 < durationMs <= 1200`, `iterations === 1`, `delayMs === 0` and `luminance === 'none'`.
  - The only keyframe key is `transform`.
  - Each segment's first keyframe equals the previous segment's last keyframe, including the wrap from the last segment back to the first.
  - Spooky off has no `fog`, `ambGhost` or `ambBat*`.
  - `ambHead`, `ambIrisA` and `ambIrisB` are always present.
  - Reduced motion gives `ambient.length === 0`.
  - No ambient segment appears in any `beat.animations`.
- **I6 continuous and clean (fake timers, fake motion that tracks active handles, voice never ends).** Sample every 250 ms from `start()` to `onDone`:
  - every resolved ambient loop has exactly 1 active handle;
  - active ambient handles never exceed `ambient.length` (no build-up).
  - After `onDone`: 0 active handles and `vi.getTimerCount() === 0`. Then advance 30 s and check that the call count is unchanged.
  - Repeat with skip at a random time in [0, 20000] and with dispose: 0 active handles, 0 timers, no calls afterwards.
- **DOM test.** Render WakeIntro with spooky true and with spooky false:
  - every ambient target in the plan resolves to a `[data-ambient]` element;
  - no `[data-ambient]` element also has `data-intro`.

## Definition of Done
- From `frontend/`:
  - `npx tsc -b` is clean;
  - `npm test` passes with all existing tests unchanged;
  - `npm run build` passes;
  - `npm run lint` passes if the script exists.
- On a phone-sized dev view, the head floats, the eyes glance, the diagram bobs, the halos beat and the waves pulse. With spooky on, the bats, fog and ghost drift as well. Something moves in every beat and nothing jumps at the joins.
- The wake order is unchanged: A opens, A shuts, B opens, A reopens by 3200 ms.
- The reviewer (Claude Code) runs Playwright `e2e/intro.spec.ts`. Don't edit e2e.
- Write `docs/handoffs/T104-report.md` with:
  - files changed;
  - test counts before and after;
  - any deviation from this brief and why;
  - a bat visibility note.
- No commit.
