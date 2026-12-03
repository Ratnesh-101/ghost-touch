# T110: Spookiness to 8, Design to 10 (brief for Antigravity)

Planner: Claude Code (Opus), 2026-12-03. Builder: Antigravity. Reviewer runs Playwright.
Judges, latest round: Spookiness 6/10, Design 8/10. Evidence: `scratchpad/judge2/spooky/*.png`, `judge2/a11y/*`.

**Run this after T109 lands.** T109-A (stings never overlap speech) owns the sting gate. This task adds no
new sting call site. Where it changes a sound, it changes the timbre of a sound that already plays, at the
same moment and for the same length.

## Hard guardrails (the reviewer rejects the change if any one is broken)
- Nothing new is heard, spoken or vibrated while a finger is down in Explore. Corner, line and bar speech
  stays the same. Tuned haptic values and patterns stay the same.
- Do not touch `frontend/src/core/**`, `*.prop.test.ts`, `.kiro/**`, fixtures or `frontend/public/samples/**`.
- Every spooky change sits behind `isSpookyActive()` (Settings switch plus `VITE_FEATURE_SPOOKY`). With
  spooky off, the app looks and sounds exactly as it does today.
- Spooky wording is English only and goes in `ENGLISH_ONLY` in `i18n/index.ts`. hi and gu keep their
  plain host lines, so no new keys go in the hi or gu tables and key parity does not change.
- Requirement 53: every host line still says what to do next. At most 25 words per sentence. No dashes,
  brackets or slashes. No joke about the user or about sight. The greeting must still name Ghost Host, say
  "I turn diagrams into touch and sound", and say both "tap" and "double-tap with TalkBack".
- No flashing. With reduced motion, everything is static. Text contrast stays at least 7:1. No new dependency.

## S1. Replace the cheerful major chord (spooky only)
`frontend/src/drivers/audio.ts`:
- Add `'awaken'` to `EarconKind`.
- In `getEarconSteps`, add this case. The timing matches `success` exactly, so overlap with speech stays
  as it is today:
  ```ts
  case 'awaken':
    // Eerie descending augmented triad: G4 -> Eb4 -> B3 (same timing as success)
    return [
      { hz: 392, durationMs: 80, delayMs: 0, gain: 0.07 },
      { hz: 311, durationMs: 80, delayMs: 90, gain: 0.07 },
      { hz: 247, durationMs: 140, delayMs: 180, gain: 0.08 },
    ];
  ```
`frontend/src/screens/Capture.tsx` lines ~223 and ~265 (both `playEarcon?.('success')` calls):
`drivers.audio.playEarcon?.(isSpookyActive() ? 'awaken' : 'success');`

Leave the `success` call sites in Correct, ask.ts and commands.ts alone. They are answers and must stay neutral.

Test: in `tests/drivers.audio.earcons.test.ts`, add one case asserting that the `awaken` steps have the same
delays and durations as `success`, every gain is at most 0.08, and the frequencies descend. In
`tests/spooky.stings.test.ts` (or a new `tests/spooky.awaken.test.tsx`), assert that Capture plays
`awaken` with spooky on and `success` with spooky off.

## S2. Creepier host lines (English only, spooky on, lang `en`)
Add these to `ENGLISH_ONLY`:
```
'spooky.start.greeting': "Welcome to my laboratory. I'm Ghost Host, stitched from spare phone parts. I turn diagrams into touch and sound. Tap anywhere to begin. With TalkBack, double-tap.",
'spooky.intro.greeting': "The lab is waking up. I'm Ghost Host, stitched from spare phone parts. I turn diagrams into touch and sound.",
'spooky.capture.next': 'Feed the creature a diagram. Take a photo, choose an image, or try a sample. Samples work without internet.',
'spooky.organ.voice.line': 'The creature whispers what it finds',
```
Add a helper in `i18n/index.ts`: `spookyOr(key, spookyKey)`. It returns `englishOnly(spookyKey)` when
`isSpookyActive()` and `getLang() === 'en'`, and `t(key)` otherwise. If importing `config/features` into
i18n would create a cycle, put the helper in `flow/start.ts` instead.

Use it in exactly these places:
- `flow/start.ts` `speakIntro`: `host.start.greeting` becomes `spooky.start.greeting`.
- `flow/start.ts` `capturePrompt`: `host.capture.next` becomes `spooky.capture.next`.
- `WakeIntro.tsx:336`: `host.intro.greeting` becomes `spooky.intro.greeting`.
- The intro caption that shows `lab.organ.voice.line`: use `spooky.organ.voice.line` for the visual caption only.

Also: `spooky.sample.loaded` and `spooky.capture.success` already exist, but grep finds no use in
`screens/` or `flow/`. Wire them through the same helper wherever the sample-ready and photo-ready lines
are spoken. They must replace the existing utterance, never be added as a second one.

Do not change `host.explore.next` or `explore.backHint`. The Explore entry utterance stays as it is.

Tests allowed to change: `tests/host.i18n.oracle.test.ts`, `tests/host.screen.oracle.test.tsx`,
`tests/host.wiring.test.ts`, `tests/intro.test.ts`, `tests/spooky.s1.test.tsx`. Update only the expected
strings where spooky is on and lang is `en`. Add a test that every new `spooky.*` line passes
`lintHostLine`, and that hi and gu still speak `host.*`.

## S3. Keep the mood after the intro (visual only, no sound)
`frontend/src/components/SpookyExploreFrame.tsx` and `styles/spooky.css`, under `html.gt-spooky .gt-explore`:
- Canvas frame: add four small stitch marks (3 short copper ticks per corner) as an `aria-hidden` SVG
  overlay outside the canvas element, `pointer-events: none`. Nothing is drawn into the canvas.
- Slow glow breathing on the frame: `box-shadow` from `0 0 10px rgba(57,255,136,.25)` to
  `0 0 18px rgba(57,255,136,.40)`, 6 s ease-in-out infinite. Under `prefers-reduced-motion`, keep it
  static at the low value.
- Low fog band below the action row, using the existing `--gt-fog` tokens, peak opacity 0.06.
- On Capture, make sure the moon, webs and fog stay visible behind the sample buttons. Check this against
  `pixel7-03-capture.png`.

## D1. Explore description is cut off
`styles/explore.css:215-227` `.gt-explore__status`: remove the 3-line clamp. Use `display:block`,
`overflow:visible`, and keep the `min-height`. Also check `@media` lines ~935 and ~962: remove the clamp
there for `.gt-explore__status` only. The full "Swipe down with two fingers to go back" line must be
visible at 360x640 and on Pixel 7. The canvas keeps `flex:1` and a `min-height` of 240px. Allowed test
change: `tests/explore.backRow.test.ts` and an assertion that the status has no line clamp.

## D2. Ask looks selected when idle
`styles/explore.css:363-379` `.gt-explore__ask`: use the same idle style as `.gt-explore__where-am-i`
(copper 2px border, `--gt-surface`, no green glow). Move today's green border and glow onto the
listening state only. Use the class or `aria-pressed` that Explore sets while `askActive`/listening;
find it near Explore.tsx:1204-1250 and add `aria-pressed` if nothing is set. The focus ring stays
unchanged. Allowed test change: `tests/AccessibleButton.test.tsx` and `tests/explore.highlight.test.tsx`
if they assert the old look.

## D3. Dark strip at the edge
There is a dark strip about 48px wide at the right edge of the intro (`small-02-intro-3000.png`, x > 672
of 720) and of Explore (`pixel7-04-explore.png`). Find the cause with Playwright:
`document.elementsFromPoint(innerWidth-8, innerHeight/2)`. Likely causes are a `100vw` element, a
scrollbar gutter, or a vignette or fog layer that is offset or narrower than `inset:0`. Fix the cause in
CSS. Do not hide it with an overlay. DoD: the median luminance of the rightmost 40px column is within 5%
of the column 80px to its left.

## D4. 360x640 intro: the church sits behind the caption, and the screen is busy
`styles/intro.css`. Add `@media (max-height: 700px)`:
- Hide the church and the tombstone silhouettes inside `.gt-intro` (find their classes in WakeIntro.tsx
  or SpookyScene).
- Show only the first bat.
- Give `.gt-intro__caption` a backdrop of `rgba(5,8,7,.72)` with `border-radius:12px` and
  `padding:8px 12px`, so the 7:1 contrast holds over any art.

## Rejected
- **Make the triangle fill more of the canvas.** This needs a change to the viewport and letterbox in
  `core/geometry` or to the sample coordinates. That would change the felt geometry against the tuned
  22 px and 14 px radii, break core and fixture rules, and break P1, P2 and P8. Not on submission day.
- **More or louder drones, or ambient sound in Explore.** Sound during tracing hides the theremin and
  speech.
- **Spooky wording in hi and gu.** Requirement 53.11 forbids it until a native speaker reviews it.

## Definition of Done
1. `cd frontend && npx tsc --noEmit` is clean.
2. `npm test` is green, and no `*.prop.test.ts` file was edited.
3. `npm run build` succeeds.
4. The reviewer reruns `scratchpad/judge2/spooky/judge.js` and `judge2/a11y/run.js`. Expected results:
   no 523/659/784 sequence when a sample opens with spooky on; the full status text is visible; the Ask
   idle shadow is `none`; no edge strip; no church at 360x640; contrast still at least 7:1; with spooky
   off, screenshots match today's.
5. Write the report in `docs/handoffs/T110-report.md`: files changed, tests changed (with the reason for
   each), the cause of D3, and anything skipped. Add a BUILD_LOG line with tool = Antigravity.
   **No commit.**

Expected honest scores: Spookiness about 7.5 to 8 (the voice, the sound at the key moment and the
visuals now carry through every screen), Design about 9 (the triangle size stays as it is).
