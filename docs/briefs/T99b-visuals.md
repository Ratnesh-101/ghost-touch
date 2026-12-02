# Lane T99b-visuals (Wake intro: the stage, SVG, CSS and motion data)
Read `docs/briefs/T99-common.md` (especially **Animation feel**), then `docs/briefs/T99-wake-intro.md`. Never open `.env*`.

**You own (create only these):** `frontend/src/components/start/WakeIntro.tsx`, `frontend/src/styles/intro.css`, `frontend/src/flow/introMotion.ts`.
**Not yours:** everything else. `flow/intro.ts`, the drivers, Start, App and i18n belong to lane T99a. If you need a string key that does not exist, use the four keys the spec names (`host.intro.greeting`, `intro.skip`, `intro.label`, plus the existing `lab.organ.*` keys), and list anything else under "Contract requests".

What to build:
1. `flow/introMotion.ts`: `export const INTRO_MOTION: IntroMotionTable`, the Web Animations keyframes for every beat in the spec's table, following the Animation feel section. Hard limits: `durationMs <= 1200`, `iterations: 1`, `luminance: 'rise'` for any opacity or glow increase, never a fade-out followed by a fade-in on the same element, glow starts on different elements at least 340 ms apart, no `steps()`. Include spooky-only anims on `'fog'` (one fade-in of at least 600 ms) and `'ghost'` (one gentle entrance). Pure data: no DOM.
2. `components/start/WakeIntro.tsx`, with props exactly `{ drivers: Drivers; greetingHeard: boolean; onDone: () => void }`. It imports `introPlan` and `createIntroController` from `../../flow/intro`, and `webMotionDriver` and `prefersReducedMotion` from `../../drivers/motion` (lane T99a writes them; the shapes are in the spec and contract). It renders:
   - the root `<section data-testid={INTRO_TEST_IDS.root} className="gt-intro" aria-label={t('intro.label')} onPointerDown={skip} onKeyDown={Escape → skip}>`;
   - the stage `<div data-testid={INTRO_TEST_IDS.stage}>` with one inline SVG (`aria-hidden`, `focusable="false"`) holding every `IntroElementId` as an element with `data-intro="<id>"`: the creature eye and three stitches (draw our own simple creature; you may reuse `Mascot` parts), the triangle with corners A, B and C, the nerve line, the scan beam, three wave arcs and label A. `fog` and `ghost` are rendered only when `isSpookyActive()` (reuse `SpookyGhost` or draw an equivalent with `currentColor`);
   - the Skip `<button data-testid={INTRO_TEST_IDS.skip}>` (focus on mount; at least 48×48; `t('intro.skip')`; its click calls skip; stop propagation so it doesn't skip twice, although the controller is once-only anyway);
   - beat 1's greeting as plain text `<p data-testid={INTRO_TEST_IDS.greeting}>` (not live);
   - one live region `<p data-testid={INTRO_TEST_IDS.caption} aria-live="polite" aria-atomic="true">` showing `t(captionTitleKey) + ': ' + t(captionLineKey)` for the current beat.
   - Reduced motion: no anim calls; show each beat's `elements` as a still card (instant cut).
   - Creates the controller in an effect (`resolveTarget = id => stage.querySelector('[data-intro="' + id + '"]')`, `onBeat = setBeat`, `onDone`), calls `start()`, and calls `dispose()` on unmount.
3. `styles/intro.css`: full-screen dark stage (tokens only), large readable captions (at least 1.25rem, at least 7:1 contrast), Skip at top right inside the safe area, layout good at 360 to 412 px widths and 200% font. **No `@keyframes`, no `transition`.** Spooky rules are scoped `html.gt-spooky .gt-intro …` with tokens only, and effects sit below the content with `pointer-events: none`.

Definition of Done: `npm --prefix frontend exec -- tsc -p frontend --noEmit` (0 errors in YOUR files), `npm --prefix frontend test`, and `npm --prefix frontend run build`. List other-lane failures in the report.
