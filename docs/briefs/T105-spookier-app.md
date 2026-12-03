# T105 — Spookier app (judge feedback: Spookiness 5/10 -> target 10/10)

Planner: Claude Code (Opus). Builder: Antigravity (agy). Reviewer runs Playwright.
No commit, no branch, no push. Never open `.env`. Report to `docs/handoffs/T105-report.md`.

## Why
Kiroween judge: "the scary feel lives only in the intro; the Start ghost is cute, not scary; Explore has
no Halloween touches; the voice is neat sentences with no sound design. Suggested: faint fog or moon in
the Explore frame, a creature line at corners, a short creak when leaving." Owner: "make it spookier, work
on the judge's idea." Owner has decided to **override Requirement 56.1/56.2 ("never on Explore")** for a
decorative frame only, and **override 56.8 ("no new sound")** for two short stings that never play while
the student is tracing.

## Hard guardrails (reviewer rejects on any breach)
1. No change to tuned haptic values, vibration patterns, `frontend/src/core/**`, `*.prop.test.ts`, `.kiro/**`.
2. **No change to anything spoken at corners, lines, bars, axes, Walk, Hunt or Ask.** The judge's "creature
   line at corners" is declined on purpose: a student relies on those exact words and timing. Corner
   spookiness is delivered visually (the frame's watching eyes) instead. Say this in the report.
3. Spooky switch off OR `VITE_FEATURE_SPOOKY=0` removes everything in this brief: no frame element in the
   DOM, no sting ever played, no new string read.
4. `prefers-reduced-motion: reduce` -> every new animation `animation: none` with a static end state.
5. No flashing: luminance/opacity animations >= 334 ms, loops >= 2000 ms, no `steps()` (P18, Req 56.5).
6. Colours only via `var(--gt-...)` tokens in CSS; new tokens go in `tokens.css` (the one file allowed raw
   rgba). No hex/rgb/hsl/named colour in `spooky.css` or the TSX (SVG `fill="var(--gt-...)"` or `currentColor`).
7. Every decorative element: `aria-hidden="true"`, `pointer-events: none`, no tabindex/role/title/text.
8. No new dependency, no audio files.
9. Canvas size, canvas position, line colour/width/contrast and the canvas container are untouched. The frame
   sits **behind** the Explore content and **outside** the canvas rectangle (the canvas container already
   has an opaque `var(--gt-bg)` fill, so nothing can bleed onto the drawing).

## Files agy owns (touch nothing else)
| File | Change |
|---|---|
| `frontend/src/components/SpookyGhost.tsx` | Redraw as a scary Frankenstein creature head (part 1) |
| `frontend/src/components/SpookyExploreFrame.tsx` | **New.** Explore frame (part 2) |
| `frontend/src/screens/Explore.tsx` | Mount the frame (1 line + import); call the leave creak at the 2 back paths (part 3) |
| `frontend/src/components/start/WakeIntro.tsx` | Call the swell once on mount (part 3) |
| `frontend/src/drivers/audio.ts` | Add optional `playSting?(kind)` to `AudioDriver` + implement in `WebAudioDriver` |
| `frontend/src/drivers/stings.ts` | **New.** `playSpookySting(drivers, kind)` gate (flag + not tracing) |
| `frontend/src/styles/spooky.css` | Ghost restyle + frame rules + reduced-motion twins |
| `frontend/src/styles/tokens.css` | New `--gt-spooky-*` tokens listed below |
| `frontend/src/i18n/index.ts` | Update `settings.spooky.hint` in en/hi/gu (part 4) |
| `frontend/tests/spooky.ghost.test.tsx` | Update for new SVG (only assertions about shape, if any) |
| `frontend/tests/spooky.explore-frame.test.tsx` | **New** |
| `frontend/tests/spooky.stings.test.ts` | **New** |
| `frontend/e2e/spooky.spec.ts` | Replace the one "Explore has no spooky element" test (see Tests) |
| `.kiro/specs/...` | **Do not touch.** Spec amendment is the owner's/Kiro's job; note it in the report. |
| `docs/handoffs/T105-report.md` | Report |

Start and Capture already render `<SpookyGhost />` and `<SpookyScene />`; redrawing `SpookyGhost` upgrades
both screens with no edit to `Start.tsx` / `Capture.tsx`.

---

## Part 1 — Scary creature on Start and Capture (`SpookyGhost.tsx`)
Keep the component's contract: name, props, `useSyncExternalStore(subscribeSpooky, isSpookyActive)`,
returns `null` when off, outer `<span className="gt-spooky-ghost ..." aria-hidden="true"
data-testid="spooky-ghost" style={{display:'none'}}>`, `<svg aria-hidden="true" focusable="false">`, no
`<title>`/`<desc>`/text.

Replace the cute sheet ghost with a head that matches WakeIntro's Frankenstein (crooked flat top, forehead
scar with stitches, mismatched slit eyes, neck bolts). `viewBox="0 0 240 200"`, reuse the WakeIntro paths
so the two read as the same creature:
- Head: `M78 22 L162 14 L166 74 Q164 96 144 100 L98 100 Q78 96 76 76 Z`, class `gt-spooky-ghost__head`,
  `fill="var(--gt-spooky-silhouette)"`, `stroke="currentColor"`, `strokeWidth="2.5"`.
- Hair fringe: jagged path along the top edge `M78 22 L90 34 L98 20 L110 32 L120 16 L132 30 L142 15 L152 28 L162 14`,
  `fill="none" stroke="currentColor" strokeWidth="2"`.
- Forehead scar: `M96 40 L148 34` + 5 short cross stitches perpendicular, class `gt-spooky-ghost__scar`,
  `stroke="var(--gt-spooky-stitch)"`.
- Eye sockets (copy WakeIntro): `M86 68 Q100 58 114 68 Q100 77 86 68 Z` and
  `M131 66 Q141 60 151 66 Q141 71 131 66 Z`, `fill="var(--gt-spooky-socket)"`.
- Eyes: iris circles `(100,68,r6.2)` and `(141,66,r4.2)` `fill="var(--gt-spooky-eyes)"`, slit ellipses
  `rx1.5 ry5.4` / `rx1.1 ry3.7` `fill="var(--gt-spooky-silhouette)"`. Group class `gt-spooky-ghost__eyes`.
- Mouth: stitched grimace `M104 86 Q120 82 138 87` + 4 vertical stitches, `stroke="currentColor"`.
- Neck bolts: rects `x=64 y=70 w=12 h=10` and `x=164 y=68 w=12 h=10`, `fill="var(--gt-spooky-bolt)"`,
  class `gt-spooky-ghost__bolt`.
- Delete the moon circle from the ghost (the scene already has a moon).

CSS (`spooky.css`, existing ghost selectors only, `html.gt-spooky .gt-start-surface .gt-spooky-ghost` and
`html.gt-spooky .gt-capture .gt-spooky-ghost`):
- Colour `color: var(--gt-spooky-ghost)`; eye glow `filter: drop-shadow(0 0 6px var(--gt-spooky-eyes-glow))`
  on `.gt-spooky-ghost__eyes`.
- Replace the floaty bob with a slow **lurch**: `@keyframes gt-spooky-creature-lurch` translateY 0 -> 4px,
  rotate -2deg -> 1.5deg, `var(--gt-spooky-lurch-ms)` (7000ms) `ease-in-out infinite alternate`.
- Eye **smoulder**: `@keyframes gt-spooky-eye-smoulder` opacity 0.75 -> 1, `var(--gt-spooky-smoulder-ms)`
  (4000ms) `ease-in-out infinite alternate`. No blink (a blink is a flash risk).
- Reduced motion twins: both `animation: none`; static end state `transform: none; opacity: 1`.
- Placement unchanged (keep current size/position rules). Must stay behind Start text (z-index below the
  hero) and not change Start/Capture layout.

## Part 2 — Explore frame (`SpookyExploreFrame.tsx`)
```tsx
export function SpookyExploreFrame(): JSX.Element | null {
  const active = useSyncExternalStore(subscribeSpooky, isSpookyActive, isSpookyActive);
  if (!active) return null;
  return (
    <div className="gt-spooky-frame" aria-hidden="true" data-testid="spooky-explore-frame"
         style={{ display: 'none' }}>
      <span className="gt-spooky-frame__fog gt-spooky-frame__fog--top" />
      <span className="gt-spooky-frame__fog gt-spooky-frame__fog--bottom" />
      <svg className="gt-spooky-frame__moon" ...>{/* same 3 halo/disc circles + 3 craters as SpookyScene */}</svg>
      <svg className="gt-spooky-frame__web" ...>{/* copy SpookyScene top-right web paths */}</svg>
      <svg className="gt-spooky-frame__eyes" viewBox="0 0 40 12" ...>
        <ellipse cx="10" cy="6" rx="4" ry="2.4" fill="var(--gt-spooky-eyes)" />
        <ellipse cx="30" cy="6" rx="4" ry="2.4" fill="var(--gt-spooky-eyes)" />
      </svg>
    </div>
  );
}
```
Mount in `Explore.tsx` as the **first child of `<main className="gt-explore ...">`** (line ~2933):
`<SpookyExploreFrame />`. That is the only markup change in Explore.

CSS (new block in `spooky.css`; selectors use `.gt-spooky-frame`, never `.gt-explore`, so the existing
banned-selector test stays green):
```css
html.gt-spooky .gt-spooky-frame {
  display: block !important;
  position: fixed; inset: 0;
  z-index: -1;               /* behind all Explore content; body bg propagates to the canvas, so it shows */
  pointer-events: none;
  overflow: hidden;
}
html.gt-spooky .gt-spooky-frame * { pointer-events: none; }
```
Do NOT use a bare `*` selector at top level; the `.gt-spooky-frame *` descendant form is fine but if the
css test's banned list trips on `' * '`, instead set `pointer-events: none` on each child class.
- Fog top: `top:0; left:0; right:0; height: 72px; background: linear-gradient(to bottom,
  var(--gt-spooky-fog-front), transparent)`; fog bottom mirrored, `height: 96px`.
  Drift: `@keyframes gt-spooky-frame-fog` `transform: translateX(-3%) -> translateX(3%)`, opacity 0.7 -> 1,
  `var(--gt-spooky-fog-back-ms)` (28000ms) `ease-in-out infinite alternate`.
- Moon: `top: 6px; right: 8px; width: 56px; height: 56px; opacity: 0.55` (top-right, sits behind the toolbar
  row; the header text is on top, so contrast is unaffected — verify 7:1 for header text over moon disc).
- Web: `top: 0; left: 0; width: 64px; height: 64px; transform: scaleX(-1); opacity: 0.6`.
- Eyes: `bottom: 14px; left: 18px; width: 40px; height: 12px`; `@keyframes gt-spooky-frame-eyes` opacity
  0.35 -> 0.8, `var(--gt-spooky-smoulder-ms)` (4000ms) `ease-in-out infinite alternate`.
- Reduced motion: all three `animation: none`; fog `opacity: 0.85; transform: none`; eyes `opacity: 0.6`.
- **No change to `explore.css`.** No rule may target `.gt-explore__canvas*`, the HUD, status card or buttons.

Verify (agy, in the report): with the frame on, a screenshot shows the canvas rectangle pixel-identical to
frame off (compare the canvas element's bounding box and `getComputedStyle` for `canvas.gt-explore__canvas`
and `.gt-explore__canvas-container` on vs off). If the frame paints over content, the fallback is
`z-index: -1` on the frame plus nothing else; do not add `position` to Explore classes.

## Part 3 — Sound design (two stings, synthesized)
### `drivers/audio.ts`
Add to `AudioDriver`: `/** Decorative one-shot (creak, swell). Never plays while a tone is active. */
playSting?(kind: 'creak' | 'swell'): void;`

`WebAudioDriver.playSting(kind)`:
- Return immediately if `this.ctx === undefined`, or `this.activeToneHz !== null`, or `this.activeGuideHz
  !== null`, or an earcon is playing (`this.earconRestoreAt !== null && now < this.earconRestoreAt`).
- Uses its **own** oscillator(s) + gain to `ctx.destination`; never touches `this.osc`/`this.gain`/guide.
  Stop and disconnect them after the sting (`osc.stop(end)`, `onended` -> disconnect).
- Only `setTargetAtTime` (the fake `ParamLike` supports nothing else).
- **creak** (door hinge, stick-slip): `type='sawtooth'`, total 650 ms. Gain: target 0.05 at t0 (tc 0.01),
  0 at t0+0.60 (tc 0.03). Frequency schedule (stick-slip), each a `setTargetAtTime(f, t0+dt, 0.015)`:
  `[ [0,110],[0.06,150],[0.11,95],[0.17,160],[0.24,90],[0.31,140],[0.38,80],[0.46,120],[0.54,70] ]`.
  Everything stays under 200 Hz so it sits below the speech band.
- **swell** (eerie low drone): two `type='sine'` oscillators at 55 Hz and 58.3 Hz (slow beating), shared gain:
  target 0.05 at t0 (tc 0.6), then 0 at t0+2.4 (tc 0.4); stop at t0+3.2.
- Export constants `STING_CREAK_MS = 650`, `STING_SWELL_MS = 3200`, `STING_MAX_GAIN = 0.05`.

### `drivers/stings.ts` (new)
```ts
export function playSpookySting(drivers: Drivers, kind: 'creak' | 'swell'): void {
  if (!isSpookyActive()) return;
  drivers.audio.playSting?.(kind);
}
```
### Call sites (only these two moments)
1. **Creak when leaving Explore.** In `Explore.tsx`, at both back paths (the `handleBack` body that ends with
   `leaveExploreEntry(); onBack();` ~line 1002, and the `subscribeBack` callback ~line 1846), call
   `playSpookySting(drivers, 'creak')` **after** the existing tone/heartbeat/walk resets and **immediately
   before** `onBack()`. The tone is already null there, so the driver gate passes. Do not move, delay or
   change any existing speech or haptic call.
2. **Swell at intro start.** In `WakeIntro.tsx`, one `useEffect(() => { playSpookySting(drivers, 'swell') },
   [])` on mount. The intro starts from the Start tap, so the AudioContext is unlocked by then.
Never on pointer events, corners, lines, Walk, Hunt or Ask. Off switch = the existing spooky switch (and
`VITE_FEATURE_SPOOKY=0`), already wired through `isSpookyActive()`.

Known limit (write in report): the creak overlaps the first words of the Capture greeting by up to 650 ms;
it is kept under 200 Hz at gain 0.05 so it should not mask speech, but this is untested on a phone.

## Part 4 — Host wording via `t()`
- Only change: `settings.spooky.hint`
  - en: `'Fog, moon, creaks and creature jokes.'`
  - hi: `'कोहरा, चाँद, चरमराहट और जीव के मज़ाक।'`
  - gu: `'ધુમ્મસ, ચંદ્ર, કિચૂડાટ અને પ્રાણીની મજાક.'`
  (machine-written; add the key to the translation-review list only if that file exists in your owned set —
  it does not, so list it in the report for the owner.)
- **No other spoken string changes.** No Explore utterance, no corner/line words, no jokes in hi/gu.

## Tokens to add (`tokens.css`, next to the existing `--gt-spooky-*` block)
```
--gt-spooky-stitch: rgba(222, 214, 196, 0.55);
--gt-spooky-socket: rgba(4, 5, 8, 0.85);
--gt-spooky-bolt: var(--gt-copper);
--gt-spooky-lurch-ms: 7000ms;
--gt-spooky-smoulder-ms: 4000ms;
```

## Tests
### Change (exactly these, nothing else)
1. `frontend/e2e/spooky.spec.ts` test **"the Explore screen has no fog or spooky decorative element"**
   (~line 377). Rename to "the Explore frame is decorative, behind the canvas and leaves Explore styles
   unchanged" and assert instead:
   - `[data-testid="spooky-explore-frame"]` count 1, `aria-hidden="true"`, computed `pointer-events: none`,
     computed `z-index: -1`.
   - Keep assertions 2 (canvas pseudo-elements empty) and 3 (no `[class*="spooky"]` inside `.gt-hud` /
     `.gt-explore__status-card`).
   - Canvas bounding box and `getComputedStyle(canvas)` `width/height/filter/opacity` equal with the switch
     on vs off (toggle `gt_spooky_enabled` in localStorage + reload).
   - Tapping the canvas centre still hits the canvas: `document.elementFromPoint(cx, cy)` is the canvas.
2. `frontend/tests/spooky.ghost.test.tsx`: update only assertions that depend on the old sheet shape (if
   any). Keep all a11y assertions (aria-hidden, no text, null when off).
3. If the off-state e2e (line ~31) selector `[class*="spooky"]` already covers the frame, no change needed.
   Do not edit `tests/spooky.css.test.ts`; the new CSS must pass it as written.
Report any other test that fails because of the override, with the exact assertion, and stop for the
reviewer rather than editing it.

### Add
- `tests/spooky.explore-frame.test.tsx`: renders null when `_resetSpookySettingForTesting(); setStoredSpookySetting(false)`;
  renders with aria-hidden and no text nodes / no focusable when on; contains no `<title>`.
- `tests/spooky.stings.test.ts` (fake `AudioContextLike`):
  - `playSting('creak')` creates 1 oscillator; `'swell'` creates 2; neither touches the main oscillator's
    frequency/gain calls.
  - No oscillator is created when a theremin tone is active (`setTone(440)` first), when a guide tone is
    active, or before `unlock()`.
  - No gain target exceeds `STING_MAX_GAIN`; every creak frequency target < 200.
  - `playSpookySting` is a no-op when the spooky setting is false.
- Explore unit test (in the new stings test or an existing Explore test file you own — prefer the new file):
  pressing Back with a mock driver calls `audio.playSting('creak')` once, and a pointermove sequence on a
  sample scene never calls `playSting`.

## Definition of Done
- `cd frontend && npx tsc --noEmit` clean.
- `npm test` green (all suites, including untouched `spooky.css.test.ts` and every `*.prop.test.ts`).
- `npm run build` succeeds; also `VITE_FEATURE_SPOOKY=0 npm run build` succeeds and the bundle's Explore
  renders no frame (state how you checked).
- `git diff --stat` shows only the owned files. No change under `core/`, `.kiro/`, or haptic config.
- Reviewer (not agy) runs `npx playwright test e2e/spooky.spec.ts e2e/a11y.screens.spec.ts e2e/explore.canvas-stable.spec.ts`.
- `docs/handoffs/T105-report.md`: files changed, the sound parameters as built, screenshot paths (Start,
  Capture, Explore on/off, reduced motion), test results, the declined "creature line at corners" and why,
  and the spec amendment needed (Req 56.1, 56.2, 56.8 now allow the Explore frame and two stings) for the
  owner to apply via Kiro.
- No commit. Log is the reviewer's job.

## Phone checklist (owner)
Trace the triangle eyes-closed with spooky on: theremin, corner speech and buzzes unchanged; press Back:
one short creak, then the normal Capture speech is clear. Turn spooky off in Settings: no frame, no creak.
