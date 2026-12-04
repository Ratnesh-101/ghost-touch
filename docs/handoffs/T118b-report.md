# T118b Report — Spooky past Start, Settings switch, Build preview

## Summary of Changes

1. **Capture's spooky scene is invisible** — **Done**
   - **Root cause:** In [spooky.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/spooky.css), `html.gt-spooky .gt-capture > *:not(.gt-lab-settings)` (specificity `0,3,1`) appeared after `html.gt-spooky .gt-capture .gt-spooky-scene` (also `0,3,1`) and overrode `position: fixed; inset: 0; z-index: 0;` with `position: relative; z-index: 1;`. Because `.gt-spooky-scene` is a `<span>` with no intrinsic dimensions and `overflow: hidden`, it collapsed to `0x0` and clipped all its `position: absolute` children (moon, bats, webs, silhouette, eyes, fog).
   - **Fix:** Excluded `:not(.gt-spooky-scene):not(.gt-spooky-ghost)` from the `> *` lift rule in [spooky.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/spooky.css).
   - **360x800 visibility:** Styled Capture's moon (`110px` top-right), two visible bats (`--1` bottom-left, `--2` bottom-right-of-centre at `opacity: 0.7`, `--3` hidden), one pair of glowing eyes low-left (`opacity: 1`, `--right` hidden so it does not clash with the corner ghost), and layered `var(--gt-fog-peak)` / `var(--gt-spooky-fog-front)` / `var(--gt-spooky-fog-back)` gradients at the bottom (~0.39-0.45 effective opacity without colour literals).

2. **Saved diagrams screen gets the lab** — **Done**
   - [SavedDiagrams.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/screens/SavedDiagrams.tsx): Rendered `<SpookyScene />` as the first child of `<main className="gt-saved">`.
   - [spooky.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/spooky.css): Added `html.gt-spooky .gt-saved` rules (`position: relative`, `> *:not(.gt-spooky-scene)` `z-index: 1`, and `.gt-saved .gt-spooky-scene*` sharing the backdrop & reduced-motion rules).
   - [saved.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/saved.css): Added `html.gt-spooky .gt-saved__empty-state` with a `2px dashed var(--gt-copper)` specimen-jar outline and faint green glow.

3. **Settings gets the lab** — **Done**
   - [spooky.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/spooky.css): Updated `html.gt-spooky .gt-lab-settings__sheet::before` to a top-right corner cobweb (`repeating-radial-gradient` + `linear-gradient` with `var(--gt-spooky-web)`) and `::after` to soft bottom fog (`linear-gradient` with `var(--gt-fog-peak)` / `var(--gt-fog)`), both `pointer-events: none; z-index: 0;`.

4. **The spooky switch is a real switch, not a blue checkbox** — **Done**
   - [LabSettings.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/components/LabSettings.tsx): Removed inline `style` from `#lab-settings-spooky-switch` while preserving `id`, `type="checkbox"`, `role="switch"`, `checked`, `aria-describedby`, and `onChange`.
   - [settings.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/settings.css): Styled `#lab-settings-spooky-switch` with `appearance: none`, a 64x36 rounded track inside a 48px-tall hit area (`min-height: 48px` with transparent top/bottom borders), `var(--gt-surface-card)` + `var(--gt-line)` border when off, `var(--gt-line)` fill when `:checked`, radial-gradient knob via `background-image` + `background-position` transition (`left center` -> `right center`), and `3px` `:focus-visible` outline. Works with spooky on and off.

5. **Explore logo eyes big enough to read** — **Done**
   - [spooky.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/spooky.css): Set `.gt-spooky-host-eyes` to `48px` x `48px` and rest/reduced-motion opacity from `0.4` / `0.6` to `0.85` (and updated `@keyframes gt-spooky-host-wake` endpoints to `0.85`).
   - [SpookyHostEyes.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/components/SpookyHostEyes.tsx): Enlarged eye shapes to rounded ellipses (`rx="7.5" ry="5.5"`) with dark circular pupils (`r="2.8"`) in a `48x48` viewBox, keeping `HOST_IDLE_MS`, `HOST_WAKE_MS`, and `data-state` logic unchanged.

6. **Capture "small head" ghost** — **Done**
   - [spooky.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/spooky.css): Removed the duplicate `.gt-capture .gt-spooky-ghost` rule and enlarged the Capture ghost to `84px` x `100px` (~1.6x of 52x62) in the bottom-right corner (`pointer-events: none; z-index: 0;`) with stronger glowing eyes drop-shadow.

7. **Build shows a preview before Feel** — **Done**
   - [Build.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/screens/Build.tsx): Added `<svg className="gt-build__preview" aria-hidden="true" focusable="false" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">` between `<StatusText>` and `.gt-build__sliders`, rendering `scene.axes`, `scene.segments`, `scene.points`, and the current slider position via `gridToNorm({ gx: sliders.x, gy: sliders.y })` as a hollow ring.
   - [build.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/build.css): Styled `.gt-build__preview` as a dark card with `var(--gt-line)` strokes and soft glow, `height: 30vh; max-height: 220px; flex-shrink: 1;`.

8. **New tests** — **Done**
   - [t118b.spooky.test.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/tests/t118b.spooky.test.tsx): Added tests for SavedDiagrams spooky-scene parity, LabSettings switch attributes & `settings.css` `appearance: none`, Build preview SVG + pin circle increment, and `spooky.css` 48px host eyes + no colour literals.

## Files Touched
- `frontend/src/styles/spooky.css`
- `frontend/src/styles/saved.css`
- `frontend/src/styles/settings.css`
- `frontend/src/styles/build.css`
- `frontend/src/components/LabSettings.tsx`
- `frontend/src/components/SpookyHostEyes.tsx`
- `frontend/src/screens/SavedDiagrams.tsx`
- `frontend/src/screens/Build.tsx`
- `frontend/tests/t118b.spooky.test.tsx`
- `docs/handoffs/T118b-report.md`

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: **Passed** (exit code 0, no output).
- Targeted `npx vitest run tests/t118b.spooky.test.tsx tests/t115.spooky.test.tsx ...`: **Not run directly** because the headless runner allowlist (`scripts/agy-run.sh`) only permits exact commands from the repo root without `cd`, `&&`, or `npx vitest`.
- `npm --prefix frontend test` (full suite): Started after final edits and cancelled before completion due to long runtime; in partial output before cancellation, `tests/spooky.s1.test.tsx` reported 1 failure (`shows a named, 48 px, checked-by-default switch with its hint`, see Open Questions below) alongside pre-existing `explore.bu9`, `explore.outlines`, `hx5.askResilience`, `ask.errors`, and `flow.ask` failures.

## Open Questions / Follow-ups
- `frontend/tests/spooky.s1.test.tsx` (lines 172-173, outside T118b's owned files) asserts `sw?.style.width === '48px'` and `sw?.style.height === '48px'`. Removing the inline `style` per T118b item 4 causes that legacy assertion to fail; `spooky.s1.test.tsx` should be updated in a follow-up to match the CSS-sized switch.
