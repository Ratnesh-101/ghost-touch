# T123: typed Guide commands, and the logo-eyes offset (brief for Antigravity)

Planner: Claude Code, 2026-12-04. Builder: Antigravity. Re-read files before editing; edits are described by content, not line numbers. Uncommitted work in the tree must be kept. No commit.

## 1. "Guide my finger" by typing

### Diagnosis (verified in the real build with Playwright)
- **Voice works end to end.** With `webkitSpeechRecognition` stubbed to return "guide me to A" (Guide switch on), Ask said "Guiding to A.", the guide tone ran (90 AudioParam updates while dragging), 16 vibrations, then "Arrived at A." when a touch reached corner A. "stop" said "Guide stopped." Back while guiding said "Guide stopped." and stayed in Explore. That is by design: the first Back stops Guide and a second Back leaves (`handleExit`, tested in `tests/guide.ui.explore.test.tsx` "Back button interception stops guide first"). No call went to `/ask`.
- **Typing is broken.** `handleTextSubmit` in `screens/Explore.tsx` sends the text straight to `askManager.submitTextAsk`, so it never calls `parseExploreCommand`. Typing "guide me to A" calls `/ask`, and with no backend the reply is "The answer service had a problem…". Only `handleVoiceAsk` parses commands.
- **The spec allows typed commands.** Req 7.4 says the text field is what the app offers WHERE speech recognition is unavailable, so it stands in for the voice path. Req 45.2 says a phrase that is not a command "goes on to Ask", which is what will happen to typed text after this change. Nothing says typed text must skip commands.
- **Starting Guide without a backend or microphone:** today there is none. The "Guide me" button (`explore-guide-me`) appears only after a successful Ask answer that names a target, so it needs the backend. Walk's `guideTo` needs a template walk. After this fix: press **Ask**. With no microphone the box opens by itself ("type your question in the box below the diagram"). Type "take me to A" (or "guide me to A", "find the peak") and press Enter. It runs locally with no network.
- **A discoverable start:** Help already says "Say take me to, then a corner name, or say find the peak, to be guided." (Req 50.8). A standalone Guide button or target picker is NOT in the spec (Guide me exists only as the offer after an answer). It needs a Kiro requirement first, so it is out of scope here. It is an owner decision (see the end).

### Edit A: `frontend/src/screens/Explore.tsx` (one refactor, no behaviour change on the voice path)
1. Find the block in `handleVoiceAsk` that starts with `const isGuide = isGuideActive();` / `const isWalk = activeWalk !== null && …` and ends just before the comment `// If not a local command, submit to Ask backend`. Move it into a new component-level function placed just before `const handleVoiceAsk = async`:
   ```ts
   /** T123: run an Explore command (Guide, stop, walk, help, ...) from a voice or typed phrase. True when handled locally. */
   const runLocalCommand = (transcript: string, lang: string): boolean => {
     const isGuide = isGuideActive();
     // ...the moved block, unchanged except every `return;` becomes `return true;`
     return false;
   };
   ```
2. In `handleVoiceAsk`, where the block was, put:
   ```ts
   const isGuide = isGuideActive();
   if (runLocalCommand(transcript, lang)) return;
   ```
   (`isGuide` is still used further down by `formatAnswer` and the guide offer.)
3. In `handleTextSubmit`, after the empty-text check and BEFORE `setIsBusy(true);`, add:
   ```ts
   // T123: a typed command ("guide me to A", "stop", "help") runs locally, as the same phrase does by voice.
   if (runLocalCommand(questionText, LANG_BCP47[getLang()] ?? 'en-IN')) {
     setQuestionText('');
     setShowTextFallback(false);
     focusAfterRender(askButtonRef);
     return;
   }
   ```
The exact patch I verified is in the scratch script `/private/tmp/claude-501/-Users-nandani-Desktop-ghost-touch/c694ba5f-8849-4d24-ab38-a13d54761fd0/scratchpad/t123/apply.py`. The resulting diff is at `/private/tmp/claude-501/-Users-nandani-Desktop-ghost-touch/c694ba5f-8849-4d24-ab38-a13d54761fd0/scratchpad/t123/explore.diff`.

### Test first (new file `frontend/tests/t123.typedCommands.test.tsx`; it must fail before Edit A)
Use the render and mock pattern from `tests/guide.ui.explore.test.tsx` and `tests/ask.errors.test.tsx`. Turn Guide on (`setStoredGuideSetting(true)`), use the triangle sample, and use speech with `canListen: false` so the box opens.
1. Typing "guide me to A" and pressing Enter: the speech mock gets `Guiding to A.` (`t('guide.start')` with A), `submitTextAsk` / `fetch` is NOT called, and the box closes.
2. After 1, typing "stop" gives `t('guide.stopped')` and no ask call.
3. Typing "help" gives the same speech as the voice "help" command, and no ask call.
4. Typing "What is the length of AB?" still goes to `submitTextAsk` once (Req 45.2).
5. With Guide off, "guide me to A" goes to Ask. This is unchanged and is the current `parseExploreCommand` behaviour.

## 2. `e2e/t115.spooky.spec.ts:125` (wake beat): a real regression, not a test assumption

- **Cause:** the Home button has `className="gt-control gt-explore__brand gt-explore__home"`. `explore.css` is `@import`ed at the top of `global.css`, so `.gt-control { padding: 12px 18px; border: 2px solid transparent }` comes later in the cascade and beats `.gt-explore__home { padding: 0; border: none }` (both are one class). The eyes are `position:absolute; inset:0`, so they sit inside the button's padding box, 2 px right and 2 px down from the mark. Measured: mark at right 396, eyes at right 398. The eyes really are drawn off the logo by 2 px. The test is right.
- **Edit B: `frontend/src/styles/explore.css`:** change the selector `.gt-explore__home {` to `.gt-control.gt-explore__home {`. Leave its body as it is. Leave the `:focus-visible` rule as it is. Do NOT edit the e2e test.
- Verified: button padding and border are 0 and the eyes rect equals the mark rect (348/12/396/60). `t115.spooky.spec.ts` passes 24/24 on both projects.

## Verification already done (scratch copy of frontend, built with Edits A+B)
- Playwright probe `/private/tmp/claude-501/-Users-nandani-Desktop-ghost-touch/c694ba5f-8849-4d24-ab38-a13d54761fd0/scratchpad/t123/probe.cjs`: voice start, Arrived at A, stop and Back all unchanged. Typed: "Guiding to A." then "Arrived at A.", with 0 `/ask` calls (before the edits: `/ask` was called and gave the error line).
- e2e: `t115.spooky`, `host.guide`, `explore.raw-guide`, `t112.usability`: all pass.
- vitest: `guide.ui.explore`, `explore.logo`, `explore.lab`, `t112.usability`, `ask.errors`, `host.screen.oracle`, `t118a.explore`, `stickyWiring` all pass. (`t121.logoHome` could not load in the scratch copy because of a pdfjs `?url` fs-allow error from the symlinked node_modules. It is not related; run it in the repo.)

## Files agy may edit
`frontend/src/screens/Explore.tsx`, `frontend/src/styles/explore.css`, `frontend/tests/t123.typedCommands.test.tsx` (new), `docs/handoffs/T123-report.md` (new), `docs/BUILD_LOG.md` (one line, tool = Antigravity).
Not allowed: `.kiro/`, `core/`, any `*.prop.test.ts`, `flow/commands.ts`, i18n, any existing test, tuned haptic values, `.env*`.

## Definition of Done
- The new test fails before Edit A and passes after it.
- `npx tsc --noEmit -p frontend` is clean. (agy runs tsc only. Claude Code runs vitest and Playwright afterwards.)
- Report `docs/handoffs/T123-report.md`: the edits made, the red-then-green output of the new test, and the tsc result.
- No commit, no branch.

## Owner decisions
1. Should Help's guide sentence also say "or type it in the Ask box"? That changes the en/hi/gu wording (`help.guide`) and the translation review.
2. Should there be a "Guide me" start with no question asked (for example a corner list)? It needs a new Kiro requirement before any code.

## Phone check after the fix
Settings > Guide my finger on > open the triangle > Ask > say "take me to A" (or type it if the box opens) > follow the tone > hear "Arrived at A". Say or type "stop". Back once stops Guide, and Back again leaves.
