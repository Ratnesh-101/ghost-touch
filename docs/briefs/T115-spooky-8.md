# T115: Spookiness 7 to 8+ (Explore wake beat, edge strip, bats)

Builder: Antigravity. Planner: Claude Code (Planner D). **No commit, no push, no branch. Never open `.env`.**
**Land after T112, T113 and T114.** They edit the same Explore header, explore.css and spooky.css. Rebase these edits on their markup; do not undo them.

Last judge (spooky): 7/10. "Explore stays plain... one spooky beat on Explore that never plays during tracing, e.g. Ghost Host's eyes glowing in the header on load and on Back." Also: an edge strip on intro frames, and bats over text.

## Hard rules
- Visual only. Nothing new is heard, spoken or vibrated. Add no sound.
- Visible text and the accessibility tree stay identical with spooky on and off. Every new node is `aria-hidden="true"`, has no text, no role, no title, and cannot take focus.
- The Explore canvas box never changes size or position. `e2e/explore.canvas-stable`, `explore.actions-layout` and `explore.footer-layout` pass unchanged.
- Requirement 56 and `tests/spooky.css.test.ts`: every selector starts with `html.gt-spooky`, names no `.gt-explore*` class, no `body`, `*`, `:root`, `#root`; durations at least 334 ms; no infinite loop under 2000 ms; no `steps()`; tokens only (no hex, rgb, hsl or colour names); every keyframe has a `prefers-reduced-motion` twin with `animation: none; transition: none` and a static end state. No flashing: at most one brightness change per 2 s.
- Spooky off (`gt_spooky_enabled=false`) and `VITE_FEATURE_SPOOKY=0` remove every new node.
- Do not touch `src/core/`, `.kiro/`, any `*.prop.test.ts`, tuned haptics, or `frontend/dist`. Weaken no test.

## Files Antigravity may edit
`frontend/src/components/SpookyHostEyes.tsx` (new), `frontend/src/screens/Explore.tsx` (header wrapper only),
`frontend/src/styles/explore.css` (one new `.gt-explore__brand` rule), `frontend/src/styles/spooky.css`,
`frontend/src/styles/intro.css` (fog inset only), `frontend/tests/t115.spooky.test.tsx` (new),
`frontend/e2e/t115.spooky.spec.ts` (new), `docs/handoffs/T115-report.md` (new), `docs/BUILD_LOG.md` (one line, tool = Antigravity).

Write the tests first, run them, see them fail, then make the changes.

---

## S1: Edge strip (confirmed cause, one bug class in five places)
**Cause.** Full-width layers (`left: 0; right: 0` or `inset: 0`) are moved sideways, so one screen edge loses its fog and shows a lighter or darker band.
- Intro, the strip the judge saw: `.gt-intro__fog` (intro.css:376, `position: fixed; inset: 0`) is moved ±24 px by `sineLoop('fog', ..., 'translateX(-24px)', 'translateX(24px)')` in `src/flow/introMotion.ts:375`. The fog's darker edge shows on the right side of the screen at 400 ms (`judge3/spooky/pixel-intro-400.png`, about 18 CSS px, ending under the caption's last word) and on the left side at 1200 ms (`pixel-intro-1200.png`).
- Explore: `.gt-spooky-frame__fog` (spooky.css ~378, `left: 0; right: 0`) moves by ±3% (`gt-spooky-frame-fog`). This leaves a 12 px band on the right of `pixel-04-explore.png`. The frame only shows because `display: block !important` overrides its inline `display: none`.
- Same bug, not yet reported: `.gt-capture::before` and the Start fog band (`gt-spooky-fog-drift`, 12 px), and `.gt-spooky-scene__fog-back` and `__fog-front` (18 px and -16 px).

**Fix.** Make every moving layer wider than the distance it moves. Leave the motion code and keyframes alone (`introMotion.ts` is not edited).
- intro.css `html.gt-spooky .gt-intro__fog`: after `inset: 0;` add `left: -32px; right: -32px;`
- spooky.css: on `.gt-spooky-frame__fog` replace `left: 0; right: 0;` with `left: -6%; right: -6%;`
- spooky.css: on `.gt-capture::before`, the Start fog band rule (~line 35), and both `__fog-back` and `__fog-front` scene rules, set `left: -32px; right: -32px;`. Where the rule uses `inset: 0`, keep it and add these two lines after it.
- The parent layers already clip (`overflow: hidden` on `.gt-spooky-scene` and `.gt-spooky-frame`, and `overflow-x: hidden` on html and `.gt-intro`), so nothing can scroll sideways. The e2e test checks this.

## S2: Explore wake beat: Ghost Host's eyes in the header logo tile
**What it does.** Two slit green eyes sit faintly inside the 40 px logo tile (T112). The beat plays:
1. **on Explore load and on every return to Explore** (Back from Teach, Correct or Saved remounts Explore), and
2. **after 20 s with no pointer down anywhere**, then again after each later 20 s of no touch. This covers coming back from the Help, Ask or Status sheets.

Each beat is one 2400 ms glow: rest, then bright with a glow, then back to rest. The beat **never** plays while a pointer is down. A `pointerdown` anywhere stops a beat that is playing within one frame (a fade of at least 334 ms) and resets the idle timer. Nothing is spoken.

**New component `src/components/SpookyHostEyes.tsx`:**
```tsx
import { useEffect, useState, useSyncExternalStore, type JSX } from 'react';
import { isSpookyActive, subscribeSpooky } from '../config/features';

export const HOST_IDLE_MS = 20000;
export const HOST_WAKE_MS = 2400;

export function SpookyHostEyes(): JSX.Element | null {
  const active = useSyncExternalStore(subscribeSpooky, isSpookyActive, isSpookyActive);
  const [state, setState] = useState<'wake' | 'rest'>('wake');
  useEffect(() => {
    if (!active) return;
    let down = 0; let idle = 0; let end = 0;
    const wake = () => { setState('wake'); window.clearTimeout(end); end = window.setTimeout(() => setState('rest'), HOST_WAKE_MS); };
    const arm = () => { window.clearTimeout(idle); idle = window.setTimeout(() => { if (down === 0) { wake(); arm(); } }, HOST_IDLE_MS); };
    const onDown = () => { down++; window.clearTimeout(end); setState('rest'); window.clearTimeout(idle); };
    const onUp = () => { down = Math.max(0, down - 1); if (down === 0) arm(); };
    wake(); arm();
    document.addEventListener('pointerdown', onDown, { capture: true, passive: true });
    document.addEventListener('pointerup', onUp, { capture: true, passive: true });
    document.addEventListener('pointercancel', onUp, { capture: true, passive: true });
    return () => { window.clearTimeout(idle); window.clearTimeout(end);
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('pointerup', onUp, true);
      document.removeEventListener('pointercancel', onUp, true); };
  }, [active]);
  if (!active) return null;
  return (
    <svg className="gt-spooky-host-eyes" data-state={state} data-testid="spooky-host-eyes"
      viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path className="gt-spooky-host-eyes__eye" d="M7 15 Q13 10 19 15 Q13 19 7 15 Z" />
      <path className="gt-spooky-host-eyes__eye" d="M21 15 Q27 10 33 15 Q27 19 21 15 Z" />
      <rect className="gt-spooky-host-eyes__pupil" x="12.2" y="11.8" width="1.6" height="6.4" rx="0.8" />
      <rect className="gt-spooky-host-eyes__pupil" x="26.2" y="11.8" width="1.6" height="6.4" rx="0.8" />
    </svg>
  );
}
```
(Use `pointer-events: none` in CSS. Explore's own `setPointerCapture` still works because these listeners are passive and observe only.)

**Explore.tsx header.** Wrap the logo and add nothing else:
```tsx
<span className="gt-explore__brand">
  <Logo variant="mark" decorative height={40} className="gt-explore__brand-mark" />
  <SpookyHostEyes />
</span>
```
The wrapper is a plain span with no role. It is the same 40x40 size as the tile, so the header height and the canvas do not change. `tests/explore.logo.test.tsx` still passes: the mark stays inside `.gt-toolbar`, after the settings button and outside the h1.

**explore.css (new rule, no spooky content):**
```css
.gt-explore__brand { position: relative; display: inline-flex; flex: 0 0 auto; width: 40px; height: 40px; }
```

**spooky.css (new block, before the keyframes section):**
```css
html.gt-spooky .gt-spooky-host-eyes {
  position: absolute; inset: 0; width: 40px; height: 40px;
  pointer-events: none; opacity: 0.4; transition: opacity 400ms ease-out;
}
html.gt-spooky .gt-spooky-host-eyes__eye { fill: var(--gt-spooky-eyes); }
html.gt-spooky .gt-spooky-host-eyes__pupil { fill: var(--gt-bg); }
html.gt-spooky .gt-spooky-host-eyes[data-state="wake"] {
  animation: gt-spooky-host-wake 2400ms ease-in-out 1 both;
}
@keyframes gt-spooky-host-wake {
  0%   { opacity: 0.4; filter: none; }
  35%  { opacity: 1;   filter: drop-shadow(0 0 6px var(--gt-spooky-eyes-glow)); }
  70%  { opacity: 1;   filter: drop-shadow(0 0 6px var(--gt-spooky-eyes-glow)); }
  100% { opacity: 0.4; filter: none; }
}
```
In the `prefers-reduced-motion: reduce` block, add:
```css
html.gt-spooky .gt-spooky-host-eyes,
html.gt-spooky .gt-spooky-host-eyes[data-state="wake"] { animation: none; transition: none; opacity: 0.6; filter: none; }
```
The tokens (`--gt-spooky-eyes`, `--gt-spooky-eyes-glow`, `--gt-bg`) already exist, so no tokens.css edit. This is one bright phase per 2.4 s, so it does not flash. The eyes sit on the tile, outside the canvas.

## S3: Bats over text on Start ("see.") and the Capture status card
**Cause.** `__bat--3` (`top: 9%; left: 48%`, drift +18/+9 px) passes under the Start subtitle. `__bat--2` (`top: 22%; right: 14%`, drift -38/+12 px) crosses the Capture status card. `__bat--1` (`top: 18px; left: 12px`) sits behind the Start logo.
**Fix (spooky.css only, keep the keyframes):** move the bats into the empty band above the graveyard hill.
- `--1`: `top: auto; bottom: 22%; left: 4px;`
- `--2`: `top: auto; bottom: 30%; right: 6%;`
- `--3`: `top: auto; bottom: 16%; left: 44%;`
- Add `@media (max-height: 760px)` that hides `--2` and `--3` with `display: none`, as is already done for the intro ghost.

The e2e intersection check below is the source of truth. If a bat still hits text, change only these offsets.

---

## Tests (write first)
**Unit `tests/t115.spooky.test.tsx`:**
1. With spooky on, `SpookyHostEyes` renders an svg with `aria-hidden="true"`, `focusable="false"`, empty `textContent`, and no `role`, `title` or `tabindex`.
2. With spooky off, and with `VITE_FEATURE_SPOOKY=0` stubbed (use the same pattern as `spooky.explore-frame.test.tsx`), it renders null.
3. Fake timers: `data-state` is `wake` at mount and `rest` at 2400 ms. A `pointerdown` at 500 ms makes it `rest` at once. With the pointer held (no `pointerup`) and 60 s advanced, it never becomes `wake`. After `pointerup` plus 20 s, it is `wake`.
4. Render Explore with `triangle.json`, spooky on and spooky off. `textContent` and the list of elements with role or aria-label (tag, role, accessible name) are identical. The only extra nodes are `aria-hidden` ones.
5. CSS checks on the stripped spooky.css:
   - it contains `@keyframes gt-spooky-host-wake`, and the reduce block names `.gt-spooky-host-eyes` with `animation: none`;
   - every rule for a `fog` class has `left` and `right` that are negative, or `inset` followed by negative left and right (intro.css `.gt-intro__fog` too);
   - no bat rule has `top: 9%` or `top: 22%`.
6. The existing `tests/spooky.css.test.ts`, `spooky.explore-frame.test.tsx`, `explore.logo.test.tsx` and `intro.test.ts` pass unchanged.

**e2e `e2e/t115.spooky.spec.ts` (the reviewer runs it), Pixel 7 and 360x640:**
- **Strip:** on the intro at 400, 1200, 2500 and 4500 ms, and on Capture and Explore, `.gt-intro__fog`, `.gt-spooky-frame__fog`, `.gt-capture::before` and the scene fog layers have `getBoundingClientRect().left <= -8` and `right >= innerWidth + 8` at those times. `documentElement.scrollWidth <= innerWidth`.
- **Wake beat:** after opening Explore (triangle), `[data-testid=spooky-host-eyes]` has `data-state="wake"` and is fully inside the `.gt-explore__brand-mark` rect. The canvas rect is identical (±0.5 px) with spooky on and off. Hold a pointer on the canvas (`mouse.down` without `up`), advance `page.clock` by 45 s: `data-state` stays `rest`, and `__spoken` and `__vib` gain nothing beyond the tracing effects. Release, advance 21 s: `wake`. After Back to Capture and opening the sample again: `wake`.
- **Reduced motion** (`reducedMotion: 'reduce'`): the eyes' computed `animation-name` is `none` and opacity is 0.6.
- **Bats:** on Start and Capture at 0, 25, 50 and 75% of each bat's loop (set `getAnimations()[0].currentTime`), no bat rect overlaps any rect of `h1, h2, p, button, [role=status], .gt-capture-status`.
- **Off:** with `gt_spooky_enabled=false`, there is no `.gt-spooky-host-eyes`, and the `page.accessibility.snapshot()` of Explore equals the snapshot with spooky on.

## Definition of Done
- `npx tsc --noEmit` is clean, `npm test` is all green (count it and report it), and `npm run build` succeeds. The reviewer runs Playwright for `t115`, plus `explore.canvas-stable`, `explore.actions-layout`, `explore.footer-layout` and the existing spooky and intro specs.
- Screenshots in `docs/handoffs/T115-report.md`: intro at 400 and 1200 ms (no edge band), Explore on load (eyes glowing) and at rest, Start and Capture (bats clear of text). Use Pixel 7 and 360x640.
- The report lists the files changed, the test counts before and after, and any bat offsets tuned. No commit.

## Expected effect
Judge 7 to **8**. The Explore beat answers the top complaint directly, and the three polish defects go away. To reach 9, a further beat would likely be needed on Saved, Teach or Build.
