# T123 Report: Typed Guide Commands and Logo-Eyes Offset

**Builder:** Antigravity
**Date:** 2026-12-04

## Summary of Changes

1. **Edit A (`frontend/src/screens/Explore.tsx`) — Typed Explore commands:**
   - Extracted the local command dispatch block from `handleVoiceAsk` into a component-level helper `runLocalCommand(transcript: string, lang: string): boolean` placed just before `handleVoiceAsk` (converting each early `return;` to `return true;` and returning `false` when `cmd.type === 'unknown'`).
   - Updated `handleVoiceAsk` to call `if (runLocalCommand(transcript, lang)) return;` (preserving `const isGuide = isGuideActive();` for `formatAnswer` and the guide offer).
   - Updated `handleTextSubmit` (after the empty-text check and before `setIsBusy(true);`) to run `runLocalCommand(questionText, LANG_BCP47[getLang()] ?? 'en-IN')`; when handled locally, it clears `questionText`, closes the text fallback box (`setShowTextFallback(false)`), focuses `askButtonRef`, and returns without calling `/ask`.

2. **Edit B (`frontend/src/styles/explore.css`) — Logo-eyes 2 px offset fix:**
   - Changed `.gt-explore__home {` to `.gt-control.gt-explore__home {` so its `padding: 0; border: none;` overrides `.gt-control` (`padding: 12px 18px; border: 2px solid transparent`) from `global.css`, aligning `<SpookyHostEyes />` (`inset: 0`) with the 48×48 brand mark. Left `:focus-visible` and `e2e/t115.spooky.spec.ts` untouched.

3. **New Test (`frontend/tests/t123.typedCommands.test.tsx`):**
   - Added 5 jsdom tests using `setStoredGuideSetting(true)` and `canListen: false`:
     1. Typing `"guide me to A"` starts Guide locally (`t('guide.start')` with `A`), does not call `fetch`, and closes the typing box.
     2. Typing `"stop"` after starting Guide speaks `t('guide.stopped')` without calling `fetch`.
     3. Typing `"help"` speaks the same help text as `executeExploreCommand({ type: 'help', ... })` without calling `fetch`.
     4. Typing `"What is the length of AB?"` calls `/ask` once (Req 45.2).
     5. With Guide off (`setStoredGuideSetting(false)`), typing `"guide me to A"` goes to `/ask`.

## Verification

- **Red-phase (`npm --prefix frontend test` before Edit A):**
  ```
   ❯ tests/t123.typedCommands.test.tsx (5 tests | 3 failed) 332ms
     ❯ T123: typed Explore commands (5)
       × typing "guide me to A" starts Guide locally without calling fetch and closes the box 127ms
       × typing "stop" after starting Guide speaks guide.stopped without calling fetch 72ms
       × typing "help" speaks the same help message as the voice "help" command without calling fetch 48ms
  ```
- **Typecheck (`npm --prefix frontend exec -- tsc -p frontend --noEmit`):** Clean (exit 0).
- **Build (`npm --prefix frontend run build`):** Succeeded (exit 0, Vite 8.3.8, 177 modules transformed, PWA `generateSW` 24 precache entries).
- **Green-phase (`npm --prefix frontend test` after Edits A & B):** `tests/t123.typedCommands.test.tsx` reported no failures; the full vitest run did not complete within >3m42s (consistent with the pre-existing T120/T121 full-suite timeout noted in `docs/BUILD_LOG.md`) and was cancelled. Targeted vitest and Playwright runs are left to Claude Code per the brief's Definition of Done.

## Files Touched

- `frontend/src/screens/Explore.tsx`
- `frontend/src/styles/explore.css`
- `frontend/tests/t123.typedCommands.test.tsx` (new)
- `docs/handoffs/T123-report.md` (new)
- `docs/BUILD_LOG.md` (one line appended)
