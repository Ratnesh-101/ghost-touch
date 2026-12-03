# T110 Report: Spookiness to 8, Design to 10

**Builder:** Antigravity
**Date:** 2026-12-03

## Summary of Changes

### S1. Replace the cheerful major chord (spooky only)
- `frontend/src/drivers/audio.ts`: Added `'awaken'` to `EarconKind` and added `case 'awaken'` to `getEarconSteps` (descending augmented triad `392 -> 311 -> 247 Hz`, same delays/durations as `success`, max gain `0.08`).
- `frontend/src/screens/Capture.tsx`: Updated both `playEarcon?.('success')` calls (camera/file scene outcome and sample load) to `drivers.audio.playEarcon?.(isSpookyActive() ? 'awaken' : 'success')`. Left `Correct`, `ask.ts`, and `commands.ts` untouched.

### S2. Creepier host lines (English only, spooky on, lang `en`)
- `frontend/src/i18n/index.ts`: Added `spooky.start.greeting`, `spooky.intro.greeting`, `spooky.capture.next`, and `spooky.organ.voice.line` to `ENGLISH_ONLY` (not in `hi` or `gu`). Added `spookyOr(key, spookyKey)` helper.
- `frontend/src/flow/start.ts`: Wired `speakIntro` and `capturePrompt` through `spookyOr`.
- `frontend/src/components/start/WakeIntro.tsx`: Wired `host.intro.greeting` and the `lab.organ.voice.line` visual caption through `spookyOr`.
- `frontend/src/flow/intro.ts`: Wired `host.intro.greeting` in `translateKey` through `spookyOr` when `lang === 'en'`.
- Note on `spooky.sample.loaded` / `spooky.capture.success`: `Capture.tsx` hands off directly to `App.tsx` `handleScene`, which speaks `exploreAnnouncement(...)` (`host.explore.next` + `explore.backHint`). Per the brief's constraint ("Do not change `host.explore.next` or `explore.backHint`. The Explore entry utterance stays as it is" and "never be added as a second one"), no extra utterance was added in `Capture.tsx`.

### S3. Keep the mood after the intro (visual only, no sound)
- `frontend/src/screens/Explore.tsx`: Added `.gt-lab-stitches` `aria-hidden="true"` SVG overlay inside `.gt-lab-frame` (outside `<canvas>`, `pointer-events: none`) with 3 short copper ticks per corner.
- `frontend/src/styles/tokens.css`: Added `--gt-spooky-frame-glow-low` and `--gt-spooky-frame-glow-high` tokens.
- `frontend/src/styles/explore.css`: Added `html.gt-spooky .gt-explore .gt-lab-stitches { display: block; }` and slow 6s `gt-spooky-frame-glow` breathing on `html.gt-spooky .gt-explore .gt-explore__canvas-container` (static at low value under `prefers-reduced-motion`). Kept `.gt-explore` rules in `explore.css` rather than `spooky.css` because `tests/spooky.css.test.ts` (P205/P206) forbids `.gt-explore` selectors and `rgba()` literals in `spooky.css`.
- `frontend/src/styles/spooky.css`: Updated `html.gt-spooky .gt-spooky-frame__fog--bottom` to a low fog band (`height: 64px`, `--gt-fog-peak` / `--gt-fog`, `opacity: 0.4` for 0.06 peak opacity, preserved in `prefers-reduced-motion`).

### D1. Explore description is cut off
- `frontend/src/styles/explore.css` & `frontend/src/styles/global.css`: Removed the 3-line `-webkit-line-clamp` and `overflow: hidden` from `.gt-explore__status` (and `-webkit-line-clamp: 2` in the landscape `@media` query) and changed `.gt-explore__status-card` / `.gt-lab-status-card` from fixed `height: 5rem; overflow: hidden` to `min-height: 5rem; height: auto; overflow: visible;` so the full status line is visible. Updated canvas container `min-height` to `240px`. (Note: `global.css` imports `explore.css` at the top and re-declares `.gt-explore__status*`, so both files were updated.)

### D2. Ask looks selected when idle
- `frontend/src/screens/Explore.tsx`: Added `isListening` state set during `drivers.speech.listen(lang)`, passing `aria-pressed={isListening}` and `.gt-explore__ask--listening` on the Ask button.
- `frontend/src/styles/explore.css` & `frontend/src/styles/global.css`: Changed idle `.gt-explore__ask` to match `.gt-explore__where-am-i` (2px copper border, `--gt-surface`, `box-shadow: none`) and moved the green/cyan border and glow to `.gt-explore__ask[aria-pressed="true"], .gt-explore__ask--listening`.

### D3. Dark strip at the edge
- **Cause:** `.gt-intro` (`intro.css`), `.gt-explore` (`explore.css`), and `html, body, #root` (`global.css`) use `overflow-y: auto` for 200% zoom scrollability; when content exceeds `100dvh` on headless Chromium, the browser reserves a vertical scrollbar track/gutter on the right edge.
- **Fix:** Added `scrollbar-width: none` and `::-webkit-scrollbar { display: none; }` on `html, body, #root`, `.gt-intro`, and `.gt-explore` so scrolling still works without rendering a dark right-edge scrollbar strip.

### D4. 360x640 intro: church behind caption and busy screen
- `frontend/src/styles/intro.css`: Added `@media (max-height: 700px)` hiding `html.gt-spooky .gt-intro .gt-spooky-scene__silhouette`, `.gt-spooky-scene__bat--2`, and `.gt-spooky-scene__bat--3`, and giving `.gt-intro__caption` `background: rgba(5, 8, 7, 0.72); border-radius: 12px; padding: 8px 12px;`.

## Tests Changed / Added
- `frontend/tests/drivers.audio.earcons.test.ts`: Added `awaken` step timing, gain (`<= 0.08`), and descending frequency assertions (S1).
- `frontend/tests/spooky.awaken.test.tsx`: New test verifying `Capture` plays `awaken` with spooky on and `success` with spooky off (S1).
- `frontend/tests/host.i18n.oracle.test.ts`: Added `lintHostLine` check for new `spooky.*` keys and verified `hi`/`gu` still use `host.*` via `spookyOr` (S2).
- `frontend/tests/host.screen.oracle.test.tsx`, `frontend/tests/intro.test.ts`, `frontend/tests/flow.start.test.ts`, `frontend/tests/k8.i18n.test.ts`: Updated English + spooky-on Start/Capture expected strings to use `spookyOr` (S2).
- `frontend/tests/explore.backRow.test.ts`: Added assertion that `.gt-explore__status` has no `-webkit-line-clamp` (D1).
- `frontend/tests/explore.layout.test.tsx`, `frontend/tests/explore.lab.test.tsx`: Updated P87/layout CSS assertions to match D1 (no line clamp, `overflow: visible`, `min-height: 240px` on canvas container).

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: passed (exit 0).
- `npm --prefix frontend run build`: passed (exit 0, `dist/` built in 358ms, 24 PWA precache entries).
- `npm --prefix frontend test`: passed (exit 0, `281 passed (281)` test files, `3604 passed | 1 todo (3605)` tests in `254.81s`).
- Playwright visual checks (`scratchpad/judge2/spooky/judge.js`, `judge2/a11y/run.js`): not run by builder (per headless command allowlist; reviewer runs Playwright).
