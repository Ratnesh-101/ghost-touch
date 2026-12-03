# T102 — Scary Ghost Host (Wake beat creature redesign)

Owner request: "the first image, saying hi i'm ghost host. i want that to be a bit scary you feel me?"
Builder: Antigravity (agy). Designer/reviewer: Claude Code. Do **not** commit, push or branch.

Mock: `/private/tmp/claude-501/-Users-nandani-Desktop-ghost-touch/c694ba5f-8849-4d24-ab38-a13d54761fd0/scratchpad/scary/mock.png` (wake beat at 360x640) and `mock-beat2.png` in the same folder (head with the triangle and tether below it).

## Concept
A crooked, flat-topped, stitched Frankenstein head replaces the rounded one-eyed box. It has a jagged black fringe, a heavy brow sloping down toward the nose, a copper forehead scar with three bone-white stitches, two glowing green eyes of different sizes with vertical slit pupils, a stitched flat mouth, hollow cheeks and long copper neck bolts. It is lit from below the chin, like a torch held under a face. It wakes slowly: the eyes open from a slit, the scar stitches pull tight, then the fog and ghost come up.

## Accessibility guardrails (non-negotiable)
- Both eyes are present, open and seeing. Nothing sewn shut, no empty sockets, no horror about blindness. This app is for blind students.
- No jump scares, flashes, flicker, sparks or gore. Opacity only rises, every animation runs once and lasts 400-1200 ms, and at most 3 glow starts fall in any 1000 ms window (P18).
- The SVG stays `aria-hidden="true"` / `focusable="false"`. Caption, greeting, Skip, dots and their testids stay as they are. No new sound, speech or vibration.
- Colours only through `var(--gt-...)`. No hex or rgba literals in TSX or CSS. No new tokens are needed.
- `intro.css` still has no `@keyframes` and no `transition`. All motion stays in `introMotion.ts`.

## Files agy may edit
1. `frontend/src/components/start/WakeIntro.tsx`: only the SVG `<defs>` halo gradient, the creature block and the tether path, as described below.
2. `frontend/src/styles/intro.css`: only the creature rules listed below.
3. `frontend/src/flow/introMotion.ts`: only the `wake` array.
4. `frontend/tests/intro.test.ts`: only if an existing assertion pins the old wake numbers (eye 500 ms, stitch delays 400/800/1200, fog 1600, ghost 2000/700). Update the numbers to the new ones. Do not weaken any property (P18, one-way luminance, durations <= 1200, the 3-per-second limit).

Everything else must not change, in particular: every `data-intro` id, `data-visible`, `INTRO_TEST_IDS`, `introTypes.ts`, `intro.ts` (beat timings, wake = 0-3200 ms), the nerves/eyes/voice motion, the triangle/corner/beam/wave/label geometry, `viewBox="0 0 240 250"`, the scan clip, the beam gradient, `SpookyScene`, `SpookyGhost`, `tokens.css`, `e2e/intro.spec.ts`.

## 1. WakeIntro.tsx

### 1a. Replace the hero-halo gradient (currently lines 177-181, `<radialGradient id="gt-intro-hero-halo" ...>` through its `</radialGradient>`) with:
```tsx
            <linearGradient id="gt-intro-face-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--gt-lab-charcoal)" />
              <stop offset="62%" stopColor="var(--gt-surface-raised)" />
              <stop offset="100%" stopColor="var(--gt-green-dim)" />
            </linearGradient>
            <radialGradient id="gt-intro-chin-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--gt-green-glow-strong)" />
              <stop offset="100%" stopColor="var(--gt-green)" stopOpacity="0" />
            </radialGradient>
```
(Keep `gt-intro-scan-clip` and `gt-intro-beam-grad` as they are.)

### 1b. Replace everything from the comment `{/* Soft static halo behind the creature */}` (line 184) through the closing `</g>` of the `stitch3` group (line ~219), meaning the halo circle, bolts, chassis, screen bezel, eye group and the three stitch groups, with:
```tsx

          {/* Glow from below the chin (lights the face from underneath) */}
          <ellipse cx="121" cy="104" rx="52" ry="14" fill="url(#gt-intro-chin-glow)" className="gt-intro__chin-glow" />

          {/* Long copper neck bolts */}
          <rect x="58" y="76" width="22" height="9" rx="1.5" className="gt-intro__bolt" />
          <rect x="54" y="74" width="6" height="13" rx="1" className="gt-intro__bolt" />
          <rect x="162" y="73" width="22" height="9" rx="1.5" className="gt-intro__bolt" />
          <rect x="182" y="71" width="6" height="13" rx="1" className="gt-intro__bolt" />

          {/* Crooked flat-topped head */}
          <path d="M78 22 L162 14 L166 74 Q164 96 144 100 L98 100 Q78 96 76 76 Z" className="gt-intro__head" />
          {/* Jagged fringe */}
          <path d="M76 34 L78 18 L163 10 L168 30 L160 36 L153 27 L146 38 L137 28 L129 39 L120 29 L111 40 L102 30 L94 39 L86 29 Z" className="gt-intro__fringe" />
          {/* Forehead scar (stitches below are separate data-intro groups) */}
          <path d="M118 45 L130 42 L142 46 L156 42" className="gt-intro__scar" />
          {/* Heavy sloped brow, angled down toward the nose */}
          <path d="M80 48 L117 57 L116 62 L80 54 Z" className="gt-intro__brow" />
          <path d="M125 57 L164 46 L164 52 L126 62 Z" className="gt-intro__brow" />
          {/* Hollow cheeks */}
          <path d="M86 78 Q92 88 90 94" className="gt-intro__crease" />
          <path d="M156 76 Q150 86 152 93" className="gt-intro__crease" />
          {/* Stitched flat mouth */}
          <path d="M100 89 L143 87" className="gt-intro__mouth" />
          <path d="M106 85 L106 93 M114 85 L114 92 M122 84 L122 92 M130 84 L130 91 M138 83 L138 91" className="gt-intro__mouth-stitch" />

          {/* Beat 1: both eyes open (mismatched sizes, vertical slit pupils) */}
          <g data-intro="eye" data-visible={isVisible('eye')}>
            <path d="M86 68 Q100 58 114 68 Q100 77 86 68 Z" className="gt-intro__eye-socket" />
            <circle cx="100" cy="68" r="6.2" className="gt-intro__eye-iris" />
            <ellipse cx="100" cy="68" rx="1.5" ry="5.4" className="gt-intro__eye-slit" />
            <path d="M131 66 Q141 60 151 66 Q141 71 131 66 Z" className="gt-intro__eye-socket" />
            <circle cx="141" cy="66" r="4.2" className="gt-intro__eye-iris" />
            <ellipse cx="141" cy="66" rx="1.1" ry="3.7" className="gt-intro__eye-slit" />
          </g>

          {/* Beat 1: three scar stitches pull in */}
          <g data-intro="stitch1" data-visible={isVisible('stitch1')}>
            <line x1="126" y1="38" x2="128" y2="48" className="gt-intro__stitch" />
          </g>
          <g data-intro="stitch2" data-visible={isVisible('stitch2')}>
            <line x1="137" y1="39" x2="137" y2="50" className="gt-intro__stitch" />
          </g>
          <g data-intro="stitch3" data-visible={isVisible('stitch3')}>
            <line x1="149" y1="38" x2="147" y2="49" className="gt-intro__stitch" />
          </g>
```

### 1c. Tether (line 223): the chin is now at y=100, so change only the `d`:
```tsx
<path d="M 121 100 C 121 108, 124 112, 124 122" className="gt-intro__tether" />
```
Corner B stays at (124,122). The head's lowest point is y=100 and the chin glow ellipse ends at y=118, so nothing overlaps the triangle.

Update the file header comment only if it mentions the old look. Do not change component logic.

## 2. intro.css

Delete these rules (their elements are gone): `.gt-intro__chassis`, `.gt-intro__screen-bezel`, `.gt-intro__eye-ring`, `.gt-intro__eye-pupil`, `.gt-intro__eye-glint`, `.gt-intro__eye-brow`, and `.gt-intro__hero-halo` if one exists. Keep `.gt-intro__bolt` and `.gt-intro__stitch` exactly as they are. Add these rules in the same place (after `.gt-intro__svg [data-intro]`):

```css
.gt-intro__head {
  fill: url(#gt-intro-face-grad);
  stroke: var(--gt-green-dim);
  stroke-width: 2;
  stroke-linejoin: round;
}

.gt-intro__fringe {
  fill: var(--gt-lab-charcoal);
  stroke: var(--gt-green-dim);
  stroke-width: 1.25;
  stroke-linejoin: miter;
}

.gt-intro__brow {
  fill: var(--gt-lab-charcoal);
  stroke: var(--gt-green-dim);
  stroke-width: 1;
}

.gt-intro__scar {
  fill: none;
  stroke: var(--gt-copper-dim);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.gt-intro__crease {
  fill: none;
  stroke: var(--gt-lab-charcoal);
  stroke-width: 2;
  stroke-linecap: round;
  opacity: 0.7;
}

.gt-intro__mouth {
  stroke: var(--gt-lab-charcoal);
  stroke-width: 2.5;
  stroke-linecap: round;
}

.gt-intro__mouth-stitch {
  stroke: var(--gt-stitch-dim);
  stroke-width: 1.5;
  stroke-linecap: round;
}

.gt-intro__eye-socket {
  fill: var(--gt-lab-charcoal);
  stroke: var(--gt-green-dim);
  stroke-width: 1;
}

.gt-intro__eye-iris {
  fill: var(--gt-green);
}

.gt-intro__eye-slit {
  fill: var(--gt-lab-charcoal);
}

/* Eyes glow softly even with spooky off; the spooky rule below makes them stronger */
.gt-intro__svg [data-intro="eye"] {
  filter: drop-shadow(0 0 6px var(--gt-green-glow-strong));
}
```
The existing `html.gt-spooky .gt-intro [data-intro="eye"] { filter: drop-shadow(0 0 12px ...) }` rule stays. It comes later and is more specific, so spooky mode glows harder.

The "Initial hidden states" and reduced-motion blocks stay unchanged. `eye` and `stitch1..3` already start at opacity 0 in normal motion and show at full strength in reduced motion. That is the end frame.

## 3. introMotion.ts: replace the whole `wake: [ ... ]` array with
```ts
  wake: [
    {
      // Eyelids open slowly from a slit
      target: 'eye',
      keyframes: [
        { opacity: 0, transform: 'scaleY(0.08)' },
        { opacity: 1, transform: 'scaleY(1)' },
      ],
      durationMs: 1200,
      delayMs: 0,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'fog',
      keyframes: [{ opacity: 0 }, { opacity: 1 }],
      durationMs: 1000,
      delayMs: 400,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      // Scar stitches pull tight
      target: 'stitch1',
      keyframes: [
        { opacity: 0, transform: 'scaleY(1.6)' },
        { opacity: 1, transform: 'scaleY(1)' },
      ],
      durationMs: 400,
      delayMs: 900,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
    {
      target: 'stitch2',
      keyframes: [
        { opacity: 0, transform: 'scaleY(1.6)' },
        { opacity: 1, transform: 'scaleY(1)' },
      ],
      durationMs: 400,
      delayMs: 1300,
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
      delayMs: 1700,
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
      durationMs: 900,
      delayMs: 2300,
      iterations: 1,
      easing: EASE_OUT,
      luminance: 'rise',
    },
  ],
```
P18 check: glow starts at 0, 400, 900, 1300, 1700 and 2300 ms. The smallest gap is 400 ms (>= 350), every 1000 ms window holds at most 3 starts, and the last animation ends at 3200 ms, which is the end of the wake beat. With spooky off, the plan already filters out fog and ghost.

## Definition of Done
From `frontend/`:
1. `npx tsc --noEmit` (or `npx tsc -b`): clean.
2. `npm test`: all green, including `tests/intro.test.ts` and `tests/mascot.test.ts` (mascot is a different component; it must not change).
3. `npm run build`: succeeds.
4. `grep -nE '#[0-9a-fA-F]{3,8}|rgba?\(' src/components/start/WakeIntro.tsx` finds nothing new. `grep -n '@keyframes\|transition' src/styles/intro.css` finds nothing.
5. The reviewer (Claude Code) runs Playwright on `npm run preview` at Pixel 7 and 360x640, and checks: the wake beat matches mock.png, the head sits above the triangle in beats 2-4, the tether meets corner B, the caption is never covered, and the end frame is correct with reduced motion and with spooky off.

## Report
Write `docs/handoffs/T102-report.md`: files changed (summary, no big diffs), the tsc/test/build results, and any test you had to update and why. Do not commit.
