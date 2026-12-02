# Lane T100-spookier (make the Halloween layer clearly spookier)

Read `AGENTS.md`, `.kiro/steering/product.md`, Requirement 56 in `.kiro/specs/ghost-touch/requirements.md`, `frontend/src/styles/spooky.css`, `frontend/src/styles/tokens.css`, `frontend/src/components/SpookyGhost.tsx`, `frontend/tests/spooky.css.test.ts`, `frontend/tests/spooky.ghost.test.tsx`, `frontend/tests/spooky.s1.test.tsx`, `frontend/e2e/spooky.spec.ts`, `frontend/src/screens/Start.tsx`, `frontend/src/screens/Capture.tsx`, `frontend/src/components/start/WakeIntro.tsx`, `frontend/src/styles/intro.css`. Read each file before editing it. Never open `.env*`. Do not edit `.kiro/**`, `core/**`, any `*.prop.test.ts` or any existing test or e2e file.

## The owner's complaint
"The spooky effect needs to be spookier." Today it is a very faint fog and one pale ghost, which a sighted judge barely notices. Make it unmistakably a haunted Frankenstein laboratory at night, while staying readable and calm to use. Halloween lives in the creature and the room, never in blindness and never in the user.

## You own
New `frontend/src/components/SpookyScene.tsx`; `frontend/src/styles/spooky.css`; `frontend/src/styles/tokens.css` (new `--gt-spooky-*` tokens, stronger fog tokens); `frontend/src/components/SpookyGhost.tsx` (art only; keep its tags, test id and attributes); `frontend/src/screens/Start.tsx` and `Capture.tsx` (only to render `<SpookyScene />`); `frontend/src/components/start/WakeIntro.tsx` and `frontend/src/styles/intro.css` (only the spooky decor in the intro); new `frontend/tests/spooky.scene.test.tsx`; report `docs/handoffs/T100-report.md`.

## What to add (all inline SVG or CSS, drawn by you, no images, fonts or dependencies)
On Start, Capture (idle and loading) and the intro:
1. A large pale full moon with a soft halo, upper area, behind content.
2. Cobwebs in the two top corners, clearly visible.
3. Three bats of different sizes crossing or hovering slowly.
4. Two pairs of glowing eyes in the dark lower corners that open once (a single fade-in), then stay.
5. A bottom silhouette: a ragged hill with a crooked laboratory tower or tombstones (no text on them) and a lightning-rod antenna (no lightning).
6. Thicker, two-layer drifting fog near the bottom, and a darker vignette with a faint eerie purple or green night tint.
7. A bigger, clearer ghost (more opaque, more characterful face, ragged hem), still decorative.
Settings sheet: stronger static fog plus one corner cobweb (CSS only).

## Hard limits (Requirement 56; the existing tests enforce most of them and must stay green unchanged)
- Every spooky CSS rule starts with `html.gt-spooky` and names an allowed surface class (`.gt-start-surface`, `.gt-capture`, `.gt-lab-settings__sheet`, `.gt-spooky-ghost`). Read `tests/spooky.css.test.ts` and match its rules exactly. Intro-only decor rules go in `intro.css`, scoped `html.gt-spooky .gt-intro …`.
- Colours only through `var(--gt-…)`, `currentColor` or `transparent`.
- No animation under 334 ms; every loop at least 2000 ms (make bat and fog loops 8 s or slower). No `steps()`, no strobe, no lightning, nothing flashes (at most 3 luminance changes per second). In `intro.css`: no `@keyframes` or `transition` at all (static decor there).
- Reduced motion: every keyframes block has a reduce twin with `animation: none`; the still scene must look complete.
- Never on Explore or any other screen.
- Decorative only: `aria-hidden="true"`, `focusable="false"`, `pointer-events: none`, no text node, `title`, `role` or focusable element; behind content. The accessibility tree must be identical with spooky on and off. All text keeps at least 7:1 contrast: keep the moon, fog and silhouettes out from behind text or dim enough there, and check each text position at 360x640 and 412x915.
- `SpookyScene` returns `null` when `isSpookyActive()` is false (same `useSyncExternalStore` pattern as `SpookyGhost`), so spooky off and `VITE_FEATURE_SPOOKY=0` add nothing to the DOM. Put `data-testid="spooky-scene"` on its root.
- No new sound, vibration or speech. No new strings. No new dependency. Bundle growth at most 8 KB gzip.

## Definition of Done
`npm --prefix frontend exec -- tsc -p frontend --noEmit`, `npm --prefix frontend test` (all existing spooky tests unchanged and green, plus your `spooky.scene.test.tsx`: renders nothing when off; aria-hidden, no focusable, no text and no colour literals when on), `npm --prefix frontend run build`. The planner runs Playwright and checks screenshots.
