# Prompt for Claude Opus 5.5: make the Ghost Touch demo video

Paste everything below the line into a Claude Code session opened in a clone of https://github.com/Ratnesh-101/ghost-touch (public repo, branch main). An LLM cannot film or render by itself: this prompt asks for the script, voiceover, captions, shot list, automated clips of the live app, and an assembly script. The owner supplies the real-phone and Kiro-screen footage.

---

You are producing the Devpost demo video for **Ghost Touch** (Kiroween 2026, Frankenstein category). If you are not already in a clone of https://github.com/Ratnesh-101/ghost-touch, clone it first and work inside it. Edit no app code. Do not commit. Never print secrets. Put your output in `submissions/video/` (create it; mp4 files and the clips folder are git-ignored, so commit only the text files).

READ FIRST (if present; if `submissions/` is missing, use the facts below and `docs/DEMO_SCRIPT.md`): `submissions/demo_script.md`, `submissions/devpost_description.md`, `docs/KIRO_WRITEUP.md`, `docs/kiro-evidence/`, `docs/BUILD_LOG.md`, `.kiro/steering/product.md`, `.kiro/steering/tech.md`, headings of Requirements 53, 55 and 56 in `.kiro/specs/ghost-touch/requirements.md`, `.kiro/hooks/prop-tests-on-save.json`, `.kiro/agents/*.json`.

## What the product is (facts you may use)
- An Android PWA that lets blind and low-vision students feel STEM diagrams. Live: https://ghost-touch-iota.vercel.app . Open source (MIT): https://github.com/Ratnesh-101/ghost-touch .
- The phone vibrates on lines, gives a "bzzzz-tap" at corners and speaks the label, plays a theremin tone that rises with a graph, answers spoken questions, and falls back to Raw Mode edge outlines if the AI cannot read the photo, so it never leaves the user with nothing.
- Frankenstein story: vibration motor = nerves, vision AI = eyes, synthesizer and speech = voice, stitched into one creature.
- Ghost Host, the creature's spoken guide, greets you and always says what to tap next. Exact lines: Start: "Hi, I'm Ghost Host. I turn diagrams into touch and sound. Tap anywhere to begin. With TalkBack, double-tap." Capture: "Take a photo of a diagram, choose an image, or try a sample. Samples work without internet." Errors are one short funny clause plus a plain action, and from the second failure in a row only the plain line.
- Spooky Halloween layer, on by default, English-only jokes: fog behind Start, Capture and Settings, the creature's eye glowing on the Start tap, a loading arc, a floating ghost with a moon glow on Start. A Settings switch turns it all off; reduced motion freezes it; it never appears on the Explore screen.
- The strong demo example: the right triangle sample. Corners A, B and C; AB is 5 cm (a 3-4-5 triangle: AC 4, BC 3). Ask "How long is AB?" and the app answers "AB is 5 cm long."
- Three samples work fully offline: right triangle, sine wave, bar chart.

## What Kiro did (this is the point of the video)
- 56 numbered requirements in `.kiro/specs/ghost-touch/requirements.md` (spec-first: the task log in `.kiro/specs/ghost-touch/tasks.md` records each requirement being written before its code, for example Requirement 53 Ghost Host and 56 Spooky lab; do not claim more than the task log shows), with design properties and tasks. Property-based tests (fast-check) check the pure core, for example the haptic engine, hit testing, pitch mapping and the Ghost Host joke gating.
- Steering docs in `.kiro/steering/` hold the tuned haptic values (line 80 ms, corner 50-90-50, 450 ms quiet) and rules like "the core stays pure".
- Hooks in `.kiro/hooks/` (property tests on save, a11y on save, type regeneration when the schema changes, and others).
- Four custom Kiro agents in `.kiro/agents/` with narrow permissions (auditor and reviewer write only reports; the fixer can only run tsc, vitest and playwright and never commits; the writer has no shell).
- 134 commits carry a `kiro:` prefix. About 3,550 unit tests and about 244 Playwright tests pass.
- Honest picture: Kiro's credits ran out on 2 Nov; much of the MVP was built with Antigravity and Claude Code; Kiro returned on 7 Nov to review and lead a spec-driven rebuild. Say this plainly if the video mentions tools.

## Judges (design for these)
1. "I wouldn't have imagined building this before Kiro": show Kiro's spec, hook, steering and properties driving real behaviour.
2. Kiro UX judge: "Scare me, then make it easy. If I smile and still know what to tap next, you've won." Show the Ghost Host moment: a funny line that still ends with the exact next action.
3. Outlives the hackathon: open source, teacher guide, contributor guide, a diagram a teacher can add.

## Hard rules
- Total **under 3:00** (target 2:50). First 15 seconds: the app already running, someone exploring a diagram by touch and voice, no sign-up.
- **One strong example** (the triangle), not a feature tour. Cut all load times. No live typing. On-screen text callouts. Short clips.
- Show on screen, clearly and long enough to read: a Kiro spec (Requirement 53), a hook JSON (`.kiro/hooks/prop-tests-on-save.json`), a steering doc (the haptic table in `tech.md`).
- **Do not imply a Kiro hook fired on camera.** No hook firing has been recorded. Use this honest sequence for the hook shot: (1) open the hook JSON and show its matcher and command; (2) in a terminal run `npm --prefix frontend exec -- vitest run tests/hapticEngine.prop.test.ts tests/pitch.prop.test.ts tests/hitTest.prop.test.ts` with the caption "The command this hook runs, run by hand: Kiro's monthly limit was reached"; (3) show `frontend/tests/kiro.hooks.test.ts` passing; (4) show `docs/kiro-evidence/canvas-resize-bug.md` and `docs/kiro-evidence/t92-spec-first.md`; (5) show `git log --oneline --grep "^kiro:"`.
- **Leave Ghost Hunt out of the video** (hidden behind a flag, not phone-tested).
- No copyrighted music, no logos or trademarks in frame. Captions required.
- **Honesty:** never invent testimonials, quotes, user numbers or accuracy percentages. **No blind-student test has happened**: do not claim one; film a sighted or blindfolded volunteer and say so in a caption. Do not claim TalkBack or real-phone testing beyond what the repo reports. Hindi and Gujarati are machine-translated and unreviewed: if shown, say "machine-translated". Work began Oct 31, first commit Nov 1. Use `[PLACEHOLDER: ...]` for anything unknown.

## Deliver (files in `submissions/video/`)
1. `shotlist.md`: timecoded shots. For each: visual, who films it (**AUTO** = Playwright capture of the live app, **HUMAN** = real phone screen recording or the volunteer, **KIRO** = screen capture of a spec, hook or steering file), on-screen text, voiceover line.
2. `voiceover.md`: the narration with a word count per shot (about 140 words per minute), warm and plain, exactly one gentle spooky line, never joking about the user's blindness.
3. `captions.srt` matching the voiceover timing.
4. `record_auto.mjs`: a Playwright script (Pixel 7 profile, `recordVideo` on, load Playwright via `createRequire` from `frontend/package.json`) that records the clips needing no backend: Start with the ghost, a sample traced with simulated touch, the Settings spooky switch turning effects off, and offline opening. At most **1** request to the real backend for the whole run; block every other `/api/` request. Output to `submissions/video/clips/`.
5. `assemble.sh`: ffmpeg commands that trim, add callouts and burn captions into `submissions/video/ghost-touch-demo.mp4`. Check that ffmpeg exists first; if not, say so and give the manual editor steps instead.
6. `human_shots.md`: exact instructions for the shots only a person can film: a real-phone screen recording with TalkBack off; the volunteer tracing the triangle eyes-closed (include the consent line to read aloud and "hands and screen only unless consent covers faces"); the Kiro editor showing Requirement 53, the hook JSON and the `tech.md` haptic table; warm the Render backend (open `https://ghost-touch-api.onrender.com/api/v1/health` one to two minutes before filming; the first call can take 30 to 60 s).
7. `youtube.md`: title, description (links, Built With, honest tool list: Kiro, Antigravity, Claude Code, Gemini, OpenAI, Nebius), tags, and the caption upload steps; visibility must be **Public**.

At the end state plainly what you could and could not verify (for example: you cannot hear the audio, feel the vibration, or film a person).
