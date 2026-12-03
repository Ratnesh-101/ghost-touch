# T103 — One eye at a time (wake beat)

Owner's words: "make that eye opening like one by one. one eye opens then closes then the other eye opens. not simultaneously."

Builder: agy. Planner/reviewer: Claude Code. **No commit.** Report to `docs/handoffs/T103-report.md`.
This sits on top of the uncommitted T102 redesign that is already in the working tree. Do not revert or restyle anything from T102.

## The sequence (beat 1 "wake", offsets from beat start)

Eye A = the big left eye (cx 100). Eye B = the small right eye (cx 141).

| ms | What happens |
|---|---|
| 0 → 900 | Eye A opens slowly from a slit (opacity 0→1, scaleY 0.08→1, ease-out) |
| 1000 → 1500 | Eye A shuts again to a slit (scaleY 1→0.08, **opacity stays 1**, ease-in-out) |
| 1500 → 1680 | Held: A is a slit, B still hidden. Stillness is the eerie part. |
| 1680 → 2480 | Eye B opens slowly from a slit (opacity 0→1, scaleY 0.08→1, ease-out) |
| 2680 → 3200 | Eye A creeps open again (scaleY 0.08→1, ease-out) |

End state (final frame, beats 2–4, reduced motion): **both eyes open**. Eye A never fully disappears while shut (slit at scaleY 0.08), so there is no "lost eye" image.

Full wake timeline, every start on a 1000 ms grid of 3 (0/340/680 + n·1000): this keeps starts ≥ 340 ms apart and at most 3 starts in any 1000 ms window **across the whole screen**, not just per element.

| start | element | dur | ends |
|---|---|---|---|
| 0 | eyeA open | 900 | 900 |
| 340 | fog (spooky only) | 1000 | 1340 |
| 680 | stitch1 | 400 | 1080 |
| 1000 | eyeA close | 500 | 1500 |
| 1340 | stitch2 | 400 | 1740 |
| 1680 | eyeB open | 800 | 2480 |
| 2000 | stitch3 | 400 | 2400 |
| 2340 | ghost (spooky only) | 860 | 3200 |
| 2680 | eyeA reopen | 520 | 3200 |

Everything finishes by 3200. Every duration is ≥ 400 (≥ 334 required). Spooky off just removes fog and ghost; the eyes behave the same.

## Facts checked in the code (so you don't have to guess)

- `webMotionDriver` uses `fill: 'forwards'` only (no `backwards`). During an animation's delay the element shows its CSS style. `.gt-intro[data-reduced="false"] [data-intro="…"] { opacity: 0 }` therefore keeps eye B hidden until 1680. Keep eyeA and eyeB in that hide rule.
- All three eyeA animations are created at beat start in array order. Later-created animations composite on top once active, and their forwards fill overrides the earlier one. So keep the array order: open → close → reopen. **Every eyeA keyframe must state both `opacity` and `transform`** so each layer fully overrides the one below.
- `.gt-intro__svg [data-intro] { transform-box: fill-box; transform-origin: center }` already exists, so each eye group scales about its own centre. Nothing to add.
- The controller does **not** cancel animations at a beat change. Handles are only cancelled in `finish`/`skip`/`dispose`, when the intro is leaving the screen anyway. With `greetingHeard` the wake beat lasts only `WAKE_HEARD_MS = 1200`, so the eye sequence keeps running into beat 2 and settles to both-open by 3200. That is intended; do not change the controller.
- Reduced motion: `introPlan` already returns `animations: []`, so zero driver calls. The still card shows `[data-visible="true"]` elements, so both eyes must be in every beat's `elements`.

## Exact edits

### 1. `frontend/src/flow/introTypes.ts`
In `IntroElementId`, replace `| 'eye'` with:
```ts
  | 'eyeA'
  | 'eyeB'
```
No other change.

### 2. `frontend/src/flow/intro.ts`
In `BEAT_SPECS`, in all four `elements` arrays, replace `'eye'` with `'eyeA', 'eyeB'`. Nothing else.

### 3. `frontend/src/flow/introMotion.ts`
Replace the whole `wake: [ ... ]` array with this (other beats untouched):
```ts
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
      delayMs: 1000,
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
      delayMs: 1340,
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
      delayMs: 1680,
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
      delayMs: 2000,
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
      durationMs: 860,
      delayMs: 2340,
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
      durationMs: 520,
      delayMs: 2680,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
  ],
```
In the file header comment, add one line under the invariants:
` *  - Wake eyes: A opens, A shuts to a slit (opacity held at 1), B opens, A reopens. All wake starts sit on a 0/340/680 + n*1000 grid and end by 3200.`

### 4. `frontend/src/components/start/WakeIntro.tsx`
Replace the single `<g data-intro="eye" ...>` (around line 213–221) with two groups. Same paths, same classes:
```tsx
          {/* Beat 1: eyes wake one at a time (A, then B), both open at the end */}
          <g data-intro="eyeA" data-visible={isVisible('eyeA')}>
            <path d="M86 68 Q100 58 114 68 Q100 77 86 68 Z" className="gt-intro__eye-socket" />
            <circle cx="100" cy="68" r="6.2" className="gt-intro__eye-iris" />
            <ellipse cx="100" cy="68" rx="1.5" ry="5.4" className="gt-intro__eye-slit" />
          </g>
          <g data-intro="eyeB" data-visible={isVisible('eyeB')}>
            <path d="M131 66 Q141 60 151 66 Q141 71 131 66 Z" className="gt-intro__eye-socket" />
            <circle cx="141" cy="66" r="4.2" className="gt-intro__eye-iris" />
            <ellipse cx="141" cy="66" rx="1.1" ry="3.7" className="gt-intro__eye-slit" />
          </g>
```
Keep any attributes the current `<g>` has (for example `aria-hidden`) on both groups.

### 5. `frontend/src/styles/intro.css`
Only selector changes. No new rules, no `@keyframes`, no `transition`.
- Line ~178: `.gt-intro__svg [data-intro="eye"]` → `.gt-intro__svg [data-intro="eyeA"], .gt-intro__svg [data-intro="eyeB"]`
- Line ~251 (hide list): `.gt-intro[data-reduced="false"] [data-intro="eye"],` → two lines, `eyeA` and `eyeB`.
- Line ~545: `html.gt-spooky .gt-intro [data-intro="eye"]` → `html.gt-spooky .gt-intro [data-intro="eyeA"], html.gt-spooky .gt-intro [data-intro="eyeB"]`
- Then `grep -n '"eye"' frontend/src` must return nothing.

### 6. `frontend/tests/intro.test.ts` (allowed changes only)
- Line ~437: `['eye', 'stitch1', ...]` → `['eyeA', 'eyeB', 'stitch1', ...]`.
- Line ~594 (driver fixture): `target: 'eye'` → `target: 'eyeA'`.
- Add one new test, `T103 wake eyes: one at a time, both open at the end`, for each `spooky` in `[true, false]`, `reducedMotion: false`:
  - the wake beat's eyeA animations are exactly 3, in order open → close → reopen; eyeB has exactly 1;
  - eyeA open ends (`delayMs + durationMs`) ≤ eyeA close start; eyeA close ends ≤ eyeB start; eyeA reopen starts after eyeB starts;
  - every wake animation has `durationMs >= 334` and `delayMs + durationMs <= 3200`;
  - the last eyeA keyframe and the last eyeB keyframe are `{ opacity: 1, transform: 'scaleY(1)' }`;
  - every keyframe of the eyeA close and reopen has `opacity: 1` (no fade);
  - across **all** wake starts (all targets): consecutive starts ≥ 340 ms apart, and ≤ 3 starts in any 1000 ms window;
  - with `reducedMotion: true`, every beat's `elements` contains both `eyeA` and `eyeB`.
- Never remove or loosen I3, P18, the durations ≤ 1200 check or the 3-per-second check.

## Files agy may edit
`frontend/src/flow/introTypes.ts`, `frontend/src/flow/intro.ts`, `frontend/src/flow/introMotion.ts`, `frontend/src/components/start/WakeIntro.tsx`, `frontend/src/styles/intro.css`, `frontend/tests/intro.test.ts`, and create `docs/handoffs/T103-report.md`. Nothing else. No `.env`, no drivers, no controller, no sound or vibration, no e2e edits (no e2e spec selects `data-intro="eye"`).

## Constraints (repeat)
- No flashing; P18 exactly as the tests encode it. Opacity never falls on any element.
- Every duration ≥ 334 ms, iterations 1, everything done by 3200 ms.
- Reduced motion: zero driver calls, both eyes visible.
- All motion goes through `webMotionDriver`. No CSS animation or transition.
- Works with spooky off. No new sounds or vibration.

## Definition of Done
From `frontend/`:
1. `npx tsc --noEmit` passes.
2. `npm test` passes in full (the new T103 test included).
3. `npm run build` passes.
4. `grep -rn '"eye"\|'"'"'eye'"'"'' src tests` → no matches.
5. Write `docs/handoffs/T103-report.md`: files changed, test counts before and after, and anything you were unsure about.
6. **Do not commit.** The reviewer (Claude Code) runs Playwright, takes frames at about 500, 1600, 2200 and 3300 ms, and checks the reduced-motion still card.
