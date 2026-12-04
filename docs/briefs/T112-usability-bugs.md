# T112: Usability judge fixes (A1 to A5)

Builder: Antigravity. Planner: Claude Code (Planner A). **No commit, no push, no branch. Never open `.env`.**
Keep the uncommitted T111 logo change (Explore.tsx, explore.css, tests/explore.logo.test.tsx). This brief builds on it.

Evidence: judge screenshots in `scratchpad/judge4/`, plus Planner A's probe on the preview at 412x839, Pixel 7, spooky on
(`scratchpad/judge4/planA/probe.cjs`, `probe2.cjs`). Every bug below was reproduced.

## Hard rules
- Do not touch tuned haptics, `src/core/`, any `*.prop.test.ts`, or `.kiro/`.
- Do not weaken or delete any existing assertion. The one value change allowed: `tests/explore.logo.test.tsx`, where `height` goes from `'28px'` to `'40px'` (uncommitted T111 work, A3).
- The canvas box never changes size or position at runtime. `e2e/explore.canvas-stable`, `explore.actions-layout` and `explore.footer-layout` must pass unchanged.
- Nothing new is spoken. Nothing speaks while the user traces.
- Every new control is a real `<button>`: it has a name, is at least 48x48 CSS px, and its label goes through `t()` in en, hi and gu.
- CSS uses tokens only. Add no new hex or rgba literals.

## Files Antigravity may edit
`frontend/src/styles/spooky.css`, `frontend/src/screens/Explore.tsx`, `frontend/src/styles/explore.css`,
`frontend/src/components/SpookyExploreFrame.tsx`, `frontend/src/components/StatusSheet.tsx` (new), `frontend/src/i18n/index.ts`,
`frontend/tests/explore.logo.test.tsx` (the 28 to 40 value only), `frontend/tests/t112.usability.test.tsx` (new),
`frontend/e2e/t112.usability.spec.ts` (new), `docs/handoffs/T112-report.md` (new), `docs/BUILD_LOG.md` (one line, tool = Antigravity).

Write the tests first. Run them and see them fail. Then write the fixes.

---

## A1: Settings is not a popup on Capture (confirmed)
**Cause:** `spooky.css:312` `html.gt-spooky .gt-capture > * { position: relative; z-index: 1 }` has specificity (0,2,1), which beats
`.gt-lab-settings { position: fixed }` (settings.css:8, specificity (0,1,0)). `LabSettings` is a direct child of `<main class="gt-capture">`
(Capture.tsx:384). The probe shows the root's position is `relative` and the sheet runs from 656 to 1369 px on an 839 px screen.
It opens inline under the samples.

**Other screens:** the probe found none affected.
- Explore: `SettingsLauncher` sits inside `.gt-toolbar`, and the probe shows `position: fixed`, z 1000. spooky.css never targets Explore.
- Start: the intro is a separate render, not a child of `.gt-start-surface`. `SpookyScene` and `SpookyGhost` have (0,3,1) rules that win.
- Teach, Saved, Build and Correct have no spooky lift rule.
- Note only, no change: `html.gt-spooky .gt-start-surface {position: relative}` overrides the fixed Start surface, but the surface still fills the viewport (412x839 measured).

**Fix (spooky.css:312):** change the selector to `html.gt-spooky .gt-capture > *:not(.gt-lab-settings)`.
This keeps the existing spooky.css test rules: it starts with `html.gt-spooky`, has no `' * '`, and names no Explore class.

**Tests:**
- Unit: the stripped spooky.css contains `.gt-capture > *:not(.gt-lab-settings)`, and has no rule whose selector ends exactly in `.gt-capture > *`.
- e2e: use `openCaptureSettings`. With spooky on (default), then with `gt_spooky_enabled=false`, check that `.gt-lab-settings` has computed `position: fixed`, the sheet's bottom is at most `innerHeight + 1`, and its top is below 0.

## A2: The typing box shrinks the canvas (confirmed: 513 to 453 px)
**Cause:** the `<form class="gt-explore__ask-form">` (Explore.tsx ~3068) sits in flow between the canvas container and the footer.
It also renders at mount when `!canListen` (`useState(!drivers.speech.canListen)`), so on those browsers the canvas is shorter from the start.

**Design: an overlay on the Back row, outside the drawing.**
- Move the form inside `<footer>`, after `.gt-explore__actions`, and position it absolutely over the **Back row**.
- Back is always its own last full-width row, 48 px high (global.css `height: 48px`). The form is 52 px high (Send keeps `min-height: 52px`), so it covers Back plus the 4 px gap.
- Walk, Where am I, Ask, Help, Guide me, Hunt and Correct stay visible and tappable.
- The box is still "below the diagram", so the Requirement 53.5 wording ("box below the diagram") stays true and needs no change.

Why the Back row and not the first row: `e2e/explore.raw-guide.spec.ts` and `host.guide.spec.ts` (recognition none) click **Ask** and **Guide me** while the box is open.

Edits in Explore.tsx:
1. `<footer className={\`gt-explore__footer${showTextFallback ? ' gt-explore__footer--typing' : ''}\`}>`. Move the whole `{showTextFallback && (<form …>)}` block, unchanged, to just after the closing `</div>` of `.gt-explore__actions`.
2. Inside the form, after Send, add:
   `<AccessibleButton type="button" className="gt-control gt-explore__ask-close" onClick={handleCloseTextBox} disabled={isBusy}>{t('ask.closeBox')}</AccessibleButton>`
   with `const handleCloseTextBox = () => { setShowTextFallback(false); focusAfterRender(askButtonRef); };`. It speaks nothing: TalkBack announces the focused Ask button.
3. In `handleTextSubmit`'s `finally`, in the `outcome?.kind === 'success'` branch (next to `setQuestionText('')`), add `setShowTextFallback(false);`. Focus already goes to Ask.
   - This makes Back come back after an answer. raw-guide clicks Back after a successful Send, and it is the only spec that needs this.
   - On a failure the box stays open and keeps focus (host.guide checks this). Do not change any error path.

CSS (explore.css: add `position: relative;` to the existing `.gt-explore__footer` rule, then add a T112 block after `.gt-explore__ask-input:focus-visible`):
```css
.gt-explore .gt-explore__footer .gt-explore__ask-form {
  position: absolute; left: 0; right: 0; bottom: 0; z-index: 2;
  margin: 0; display: flex; align-items: stretch; gap: var(--gt-space-xs, 8px);
  background: var(--gt-bg);
}
.gt-explore__ask-close { min-height: 48px; min-width: 48px; flex: 0 0 auto; padding: 0 12px; }
/* The covered Back leaves the a11y tree and hit-testing but keeps its layout box */
.gt-explore__footer--typing .gt-explore__actions .gt-explore__back { visibility: hidden; }
```
Add this inside the existing landscape media query. In landscape the footer is one 48 px row, so the overlay covers all of it:
```css
.gt-explore .gt-explore__footer--typing .gt-explore__actions { visibility: hidden; }
.gt-explore .gt-explore__footer .gt-explore__ask-form .gt-explore__send,
.gt-explore .gt-explore__footer .gt-explore__ask-form .gt-explore__ask-input,
.gt-explore .gt-explore__footer .gt-explore__ask-form .gt-explore__ask-close { min-height: 48px; height: 48px; }
```
- TalkBack order becomes: actions, then input, Send, Close box. The hidden Back is skipped.
- Two-finger swipe down still goes back.
- **Owner decision:** while the box is open, Back is replaced by "Close box" in the same place.

i18n `ask.closeBox`: en "Close box", hi "बॉक्स बंद करें", gu "બોક્સ બંધ કરો" (machine-translated).

**Tests:**
- Unit (jsdom, use the harness from `tests/host.screen.oracle.test.tsx`):
  - With `canListen:false`, `#gt-ask-input` is found by `closest('footer.gt-explore__footer')`, the footer has `gt-explore__footer--typing`, and the form comes after `.gt-explore__actions` in the DOM.
  - Clicking `.gt-explore__ask-close` removes the form, and after the timers `activeElement` is `.gt-explore__ask`.
  - A successful Send closes the form. Stub `globalThis.fetch` to return 200 `{answer:'AB is 3 cm.', source:'ai'}` (check the contract in `src/api/ask.ts`).
  - CSS check: the overlay rule has `position: absolute` and `bottom: 0`, the footer has `position: relative`, and the typing rule for Back has `visibility: hidden`.
- e2e, at 412x915 and 360x640 with `installPhoneSpies(page)`:
  - Record the canvas box. Click Ask and wait for `#gt-ask-input` to be focused. The canvas box is equal (within 0.5 px). The input's top is at or below the canvas bottom, and its bottom is at or below `innerHeight`. Back is hidden and "Close box" is visible.
  - Route `/api/v1/ask` to 200, fill and Send. The form is gone, Back is visible, and the canvas is still equal.
  - With `{recognition:'none'}` at mount, the canvas box equals the fake-recognition baseline at the same viewport.
  - Landscape 832x384: the canvas does not change when the box opens.

## A3: The logo reads as part of the moon (confirmed)
The probe shows the moon at `[348,6,56,56]` (spooky.css `.gt-spooky-frame__moon`, fixed top-right) and the mark at `[368,22,28,28]`, inside the moon.

**Which mark is Ghost Host's?** Keep the **phone-with-triangle mark** (`Logo variant="mark"`).
- It is the app icon (`public/icons`, `brand/logo-mark.svg`), the Capture header mark and the Start wordmark's mark.
- "A logo like normal apps have" means the app's own icon.
- The Frankenstein head is Ghost Host's *face* in the wake intro. The owner said in T102 "the first image, saying hi i'm ghost host", and Requirement 53 defines Ghost Host as the app's *voice*, while "the product name stays Ghost Touch".
- The head is a 240x250 animated intro illustration. At 40 px its detail is lost, and it would bring the scary face onto the study screen.
- **Owner decision:** if they meant the face, a static head icon is a separate follow-up.

**Fix:**
- `SpookyExploreFrame.tsx`: delete the `<svg className="gt-spooky-frame__moon">…</svg>` block. No test references the moon.
- spooky.css: remove `.gt-spooky-frame__moon` from the group selector (~372) and delete its rule (~398-404).
- `Explore.tsx`: `height={28}` becomes `height={40}`.
- explore.css `.gt-explore__brand-mark`: `width: 40px; height: 40px; padding: 4px; box-sizing: border-box; border-radius: 10px; background: var(--gt-surface-card); border: 1px solid var(--gt-green-dim);`. Keep `flex: 0 0 auto`, `margin-left: auto`, `pointer-events: none` and the drop-shadow. This gives an app-icon tile.
- 40 px is less than the 48 px Settings row, so the header height does not change.

**Tests:**
- Update the T111 test to `'40px'`.
- Unit: the frame has no `.gt-spooky-frame__moon`, and spooky.css does not contain `gt-spooky-frame__moon`.
- e2e:
  - The mark box is 40x40 within 1 px, and its centre is the same height as the Settings button centre (within 4 px).
  - It does not intersect any `[data-testid=spooky-explore-frame] svg` box.
  - The canvas box equals the canvas box with spooky off.

## A4: The description card cuts off at "Swipe down with two…" (confirmed)
**Cause:** `.gt-explore__status` uses a 3-line clamp, and the card height is fixed (Requirement 25.4). TalkBack already reads the full text, because the clamp is visual only.

**Fix: a "Read all" chip that opens a sheet. The canvas never resizes.**
1. Explore.tsx:
   - Add `statusCardRef` on the status card div.
   - Add `const [statusClipped, setStatusClipped] = useState(false)`.
   - In a `useLayoutEffect` with deps `[statusMessage, isHelpDisplayed]`, measure `p = card.querySelector('.gt-explore__status')` and set `!isHelpDisplayed && p.scrollHeight > p.clientHeight + 1`.
   - Re-measure on `window` `resize` and on `document.fonts?.ready`, and remove the listener on cleanup.
   - jsdom gives 0 for these sizes, so existing SSR and DOM tests see no chip.
2. When `statusClipped`, add the class `gt-explore__status-card--clipped` and render, inside the card after `<StatusText>` (a sibling, not inside the live region):
   `<button type="button" ref={statusOpenRef} className="gt-control gt-explore__status-open" onClick={() => { setSheetText(statusMessage); setSheetOpen(true); }}>{t('explore.readAll')}</button>`
3. New file `components/StatusSheet.tsx`, with props `{ text, title, closeLabel, onClose }`:
   - Markup: `<div className="gt-explore__sheet" role="dialog" aria-modal="true" aria-labelledby="gt-status-sheet-title" onKeyDown={Escape → onClose}>`, then a backdrop div (click closes), then a panel holding an `h2` (title), `<p className="gt-explore__sheet-text" tabIndex={-1}>` (focused on mount) and a full-width Close button.
   - Render it in Explore when `sheetOpen`.
   - On close: `setSheetOpen(false); focusAfterRender(statusOpenRef)`.
   - Speak nothing on open or close. The message was already spoken, and TalkBack reads the focused text.
   - The backdrop blocks canvas touches while the sheet is open.
4. CSS (explore.css, tokens only):
   - `.gt-explore__status-card { position: relative; }`
   - `.gt-explore__status-open { position: absolute; right: 4px; bottom: 4px; min-width: 48px; min-height: 48px; padding: 0 10px; font-size: var(--gt-text-xs); background: var(--gt-surface-card); border: 1px solid var(--gt-line); border-radius: var(--gt-radius-sm); color: var(--gt-text); z-index: 1; }`
   - The sheet:
     - `.gt-explore__sheet {position: fixed; inset: 0; z-index: 1000; display: flex; align-items: flex-end; justify-content: center}`
     - backdrop: `position: absolute; inset: 0; background: var(--gt-bg); opacity: .85`
     - panel: `position: relative; width: 100%; max-width: 520px; max-height: 70vh; overflow-y: auto; background: var(--gt-surface-card); border: 2px solid var(--gt-line); border-radius: var(--gt-radius-xl) var(--gt-radius-xl) 0 0; padding: var(--gt-space-lg); display: flex; flex-direction: column; gap: var(--gt-space-md)`
     - text: `font-size: var(--gt-text-base); line-height: 1.5`
     - Close: `min-height: 48px; min-width: 48px`
   - Landscape media query: the card there is 2.75rem = 44 px, which is too short for a 48 px chip. Use:
     `.gt-explore .gt-explore__status-card--clipped { overflow: visible; }` and `.gt-explore .gt-explore__status-open { top: -4px; bottom: -4px; right: 0; }`.
     This gives a 48 px chip that fills exactly the 2 px margins above and below the card. The status `<p>` keeps its own clamp.
5. i18n:
   - `explore.readAll`: en "Read all", hi "पूरा पढ़ें", gu "બધું વાંચો"
   - `explore.readAllTitle`: en "Full message", hi "पूरा संदेश", gu "પૂરો સંદેશ"
   - `explore.readAllClose`: en "Close", hi "बंद करें", gu "બંધ કરો"

**Tests:**
- Unit (jsdom):
  - Stub `HTMLElement.prototype` `scrollHeight` (200 for `.gt-explore__status`) and `clientHeight` (60), and restore them after.
  - The chip "Read all" is present. Clicking it opens `[role=dialog]` containing the full `announced`, and focus is on `.gt-explore__sheet-text`.
  - Escape closes the sheet, and focus returns to the chip.
  - In Help mode there is no chip.
  - `renderToStaticMarkup` has no chip.
- e2e:
  - At 412x915, on the triangle: the chip is visible and at least 48x48. Opening it shows text containing "Swipe down with two fingers". The canvas box is equal before, during and after.
  - At 832x384: the chip is at least 48 px high, inside the viewport, and its bottom is at or above the canvas container's top.

## A5: Disabled buttons look half-faded (confirmed)
**Cause:** enabled footer buttons have a transparent border. `.gt-control:disabled` (global.css:133) adds a *dashed* `#233028` border and muted text on the same surface, so they look like ghost outlines rather than switched off.
The rule's opacity must stay 1 with at least 7:1 contrast (`a11y.contrast.test.ts:241`). Do not edit it.

**Fix (explore.css T112 block):**
```css
.gt-explore .gt-explore__actions .gt-control:disabled:not([aria-pressed="true"]) {
  color: var(--gt-text-muted);
  background: repeating-linear-gradient(135deg, var(--gt-bg) 0 6px, var(--gt-border-subtle) 6px 8px);
  border: 2px solid var(--gt-border-subtle);
  box-shadow: none;
  cursor: not-allowed;
}
```
- The hatch says "unavailable" with no fade. Muted text against border-subtle is 7.42:1, and against bg it passes the existing test.
- `:not([aria-pressed="true"])` keeps the listening Ask button (disabled while listening) cyan.

**Tests:**
- Unit (CSS): the rule exists, has no `opacity` below 1, has `repeating-linear-gradient` built only from `var(--gt-…)`, and uses `color: var(--gt-text-muted)`. Muted against `--gt-border-subtle` and against `--gt-bg` is at least 7 (token math).
- e2e: install a recogniser whose `start()` never fires. Click Ask. "Where am I" is disabled, its computed `backgroundImage` contains `repeating-linear-gradient`, and its opacity is 1. Ask's `backgroundImage` does not contain the hatch.

---

## Observed, out of scope (reviewer to confirm, then a separate task)
- When "Guide me" appears after an answer, the actions can wrap into one more row, so the footer grows and the canvas shrinks (Requirement 25.1).
- In landscape, the Help mode card goes from 2.75rem to 3.5rem (explore.css ~1012), which moves the canvas.

## Definition of Done
- `cd frontend && npx tsc --noEmit` is clean.
- `npm test` is fully green. The new unit tests failed before the fixes. Every existing test passes unchanged, apart from the T111 28 to 40 value.
- `npm run build` succeeds.
- `git diff --stat` touches only the files listed above.
- Reviewer (Claude Code) runs Playwright: `e2e/t112.usability.spec.ts`, the three protected explore specs (360x640, 384x832, 412x915, landscape), plus `explore.raw-guide`, `host.guide`, `phone-test-emulated-2`, `spooky`, `a11y.screens`.
- Report `docs/handoffs/T112-report.md`: the changed files, tsc, vitest counts, build, the fail-first evidence for each new test, the machine-translated strings, and anything unexpected. **No commit.**

## Owner phone check
- Capture: Settings slides up over the page.
- Explore: press Ask, let it fail, and the triangle does not move. "Close box" brings back Back.
- The logo is a small tile at the top right, with no moon.
- "Read all" shows the whole sentence.
- While listening, Walk and Where am I look hatched and off.
- TalkBack: Settings, then the title, then the text, then Read all. The logo is silent.
