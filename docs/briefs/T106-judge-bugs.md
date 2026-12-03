# T106 — Judge bug triage and fixes (brief for Antigravity)

Planner: Claude Code (Opus). Evidence: judge scripts in the session scratchpad `judge/`, my probe `team/t106.js` (run against the live URL https://ghost-touch-iota.vercel.app; dist not rebuilt).

Out of bounds: `frontend/src/core/`, `*.prop.test.ts`, `.kiro/`, haptic values, dependencies. No commit.

## Verdicts

| # | Report | Verdict | Evidence |
|---|---|---|---|
| 1 | No typing option until voice fails | **Not a defect (by spec), owner decision** | Req 7.4: text field is offered "WHERE speech recognition is unavailable"; Req 53.5/53.24d: box opens after an error line that names it. Current behaviour matches. An always-on "Type" path is an enhancement; not in this task unless the owner says so. |
| 2 | Text box has no accessible name | **Rejected** | `Explore.tsx` ~3055 has `<label htmlFor="gt-ask-input" class="gt-visually-hidden">`. Live probe: `getByRole('textbox')` -> name "Type a question about the diagram…", `getByLabel(/question/)` = 1. The judge's `a11y()` helper only reads `aria-label`/`innerText`/`value`, so it cannot see a `<label for>`. |
| 3a | "AA" doubled when holding A | **Real** | Base pass draws label at `(x+10, y-10)` 16px regular (`Explore.tsx` ~1669); highlight pass draws it again at `(x+14, y-12)` bold (`drawHighlight`, ~395). Two offset glyphs = "AA" in `tri_hold.png`. |
| 3b | Stray white dot near A | **Rejected** | It is the fingertip cursor marker (`draw()` ~1699-1710, 5px dot at `cursor`); the judge's touch at (0.25,0.25) sits up-left of A, and the vertex snaps to A within 22px. Intended. |
| 4 | Back is full width on Triangle/Bars, in the row on Sine | **Real (cosmetic)** | `explore.css` 313-335: flex-wrap, every button `flex: 1 1 calc(25%...)`. Sine has no Walk button, so 4 buttons fill row 1 with Back; Triangle/Bars have 5, Back wraps alone. `sine_0.png` vs `tri_hold.png`. |
| 5 | Walk/Where am I dimmed below 7:1 while Ask active | **Real (project rule)** | `global.css` 126: `.gt-control:disabled { opacity: 0.55 }` -> ~#eafff5 at 55% over surface, well under 7:1. WCAG exempts disabled controls, but Req 10.1/12.2 (AAA 7:1 for text) has no exemption, and low-vision users must still read them. |
| 6 | Reduced motion still animates intro triangle | **Rejected** | Live probe with `reducedMotion:'reduce'`: `.gt-intro[data-reduced="true"]`, `document.getAnimations()` running = 0 over 4 s. `flow/intro.ts` 149/174 drops all anims and ambient loops when reduced; `intro.css` has no CSS animations. |
| 7 | Bar chart speech late / says "centre" (owner) | **Unconfirmed, needs phone trace** | Likely cause: `checkCentreTick` (Explore.tsx ~2471) speaks "Centre." when the finger passes the canvas centre; on `bars.json` the centre lies inside a bar, so "Centre." is merged with or cancels/delays the bar label (`speak` cancels the previous utterance). Do NOT change in T106 without a trace. |

## Fixes (smallest)

### Fix A — single A label (bug 3a)
File: `frontend/src/screens/Explore.tsx`, `drawHighlight` vertex branch (~line 395).
- Draw the highlighted label at the same anchor as the base pass: `ctx.fillText(p.label, sp.x + 10, sp.y - 10)` (keep bold 16px; bold covers the regular glyph).
Test first: `frontend/tests/explore.highlight.test.tsx` (already mocks canvas). Add a case: hold on vertex A of `triangle.json`; collect `fillText` calls with text `'A'`; assert every call uses the same (x, y). Fails today (two positions differ by 4,2 px).

### Fix B — Back always on its own full row (bug 4)
File: `frontend/src/styles/explore.css`, add after the shared rule (~line 335):
```css
.gt-explore .gt-explore__actions .gt-explore__back { flex-basis: 100%; }
```
Test first: new `frontend/tests/explore.backRow.test.ts` reading `src/styles/explore.css` with `node:fs` (same pattern as `tests/a11y.contrast.test.ts`) and asserting a rule for `.gt-explore__back` inside `.gt-explore__actions` sets `flex-basis: 100%`. Reviewer confirms visually on Sine and Triangle via Playwright.

### Fix C — disabled controls keep 7:1 (bug 5)
File: `frontend/src/styles/global.css` line 126 rule `.gt-control:disabled`:
- Replace `opacity: 0.55` with `opacity: 1; color: var(--gt-text-muted); border-style: dashed;` (keep `cursor`, `transform`; keep or drop `border-color: transparent` -> use `border-color: var(--gt-border-subtle)` so dashed shows). `--gt-text-muted` #a8c5b5 is documented >10:1 on dark surfaces (Req 10.1 table).
Test first: extend `frontend/tests/a11y.contrast.test.ts`: parse `global.css`, assert `.gt-control:disabled` has no `opacity` below 1 and its `color` token resolves (via `tokens.css`) to a value with contrast >= 7:1 against `--gt-surface`. Fails today on the opacity assertion.

## Files this task needs (tell the Halloween planner)
- `frontend/src/screens/Explore.tsx` — only `drawHighlight` vertex label line (~395). Decorative markup elsewhere in Explore is fine; avoid that function.
- `frontend/src/styles/explore.css` — one new rule after line ~335.
- `frontend/src/styles/global.css` — the `.gt-control:disabled` rule only.
- Tests: `frontend/tests/explore.highlight.test.tsx`, new `frontend/tests/explore.backRow.test.ts`, `frontend/tests/a11y.contrast.test.ts`.
Not needed: `Start.tsx`, `Capture.tsx`, `drivers/audio.ts`, intro files.

## Bar chart speech: what a real phone trace needs (bug 7, not fixed here)
On the owner's phone (Chrome Android, HTTPS live URL), with `?debug` or a temporary console hook:
1. Log per `pointermove`: `performance.now()`, normalized x,y, hit target (kind/id), `centreResult.speakCentre`, and the announcement list passed to `applyMoveResult`.
2. Wrap `speechSynthesis.speak`/`cancel` to log text and timestamps, plus each utterance's `onstart`/`onend` (real TTS latency, which emulation fakes at a fixed 70 ms/char).
3. Sweep left to right along the bars' middle at normal finger speed, three times; then enter one bar directly at the canvas centre.
Look for: "Centre." emitted while target is a bar; bar label cancelled by a later `speak`; gap between `speak()` and `onstart` > 300 ms (engine latency, not app). Paste the log into `docs/reports/` for the next planner.

## Definition of Done
- New/changed tests fail before the fix and pass after.
- `cd frontend && npx tsc --noEmit`, `npm test`, `npm run build` all pass.
- Reviewer runs Playwright against a local preview: Sine/Triangle/Bars show Back on its own row; holding A shows one label; Ask active -> Walk/Where am I readable (computed contrast >= 7:1).
- Report in `docs/handoffs/T106-report.md` (what changed, test names, results). Log in `docs/BUILD_LOG.md`. No commit, no push.
