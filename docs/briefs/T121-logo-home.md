# T121 — Explore logo goes Home (brief for Antigravity)

Planner: Claude Code, 2026-12-04. Builder: Antigravity. Applied AFTER T120 (sticky guide), which may also edit `screens/Explore.tsx`: every edit below is described by content, never by line number. Re-read the file before editing.

## Owner request
"When I'm at any diagram, I want that when I click our logo we get back to the home page."
Home = the Capture screen (Take photo, Choose image, samples). Applies to every Explore: sample, photo (AI or Raw), saved, shared link, and Build "Feel".

## Current state (verified)
- `screens/Explore.tsx` header: `<div className="gt-toolbar">` holds `<SettingsLauncher …/>` then `<span className="gt-explore__brand">` with `<Logo variant="mark" decorative height={48} className="gt-explore__brand-mark" />` and `<SpookyHostEyes />`. Decorative: aria-hidden, `pointer-events: none` (`styles/explore.css`, rule `.gt-explore__brand-mark`, also has `margin-left: auto`).
- Leave path: `handleExit` in Explore (stops guide first if guiding, else `leaving` guard, cancelListen, abort Ask, tone off, earcon `back`, resets pointers/sticky/heartbeat/walk, `leaveExploreEntry()`, `onBack()`).
- App `handleBack`: speaks `host.capture.next` once and goes to Capture, EXCEPT `view.fromShare` which goes to Start (`host.start.next`). Saved diagrams open as an App `explore` view (`replaceSavedEntryWithExplore`), so their Back already lands on Capture.
- Build Feel: `screens/Build.tsx` mounts `<Explore onBack={handleFeelBack} />` (back to form). Leaving Build with pins needs `window.confirm(t('build.leaveConfirm'))` (App `handleBuildBack`, Req 54.9). History in Feel is `… capture, build, explore`.
- No `home` i18n key exists in `src/i18n/index.ts` (en/hi/gu dictionaries in one file).
- Tests touching the logo: `tests/explore.logo.test.tsx` (added 2026-12-04, T111) and `tests/t115.spooky.test.tsx` (2026-12-04) — both MAY be updated for this change only. `tests/m1.a11y.test.tsx` (2026-11-09) tests the `Logo` component's `decorative` prop only: must stay green untouched (keep the SVG `decorative`). No older test counts Explore buttons (grep `getAllByRole('button')` + Explore found none).

## Design
1. Wrap, do not replace: the `gt-explore__brand` span becomes a `<button type="button" className="gt-control gt-explore__brand gt-explore__home">` with `aria-label={t('explore.home')}`, `data-testid="explore-home"`, `onClick={handleHome}`. Inside it the Logo stays `decorative` (aria-hidden SVG, `pointer-events: none`) and `SpookyHostEyes` stays aria-hidden. So T111's "one decorative gt-logo-mark, aria-hidden, pointer-events none, after Settings, outside h1" still holds.
2. Size/position unchanged: button is exactly 48x48 (existing `.gt-explore__brand` box), padding 0, no border/background of its own (the mark keeps its card look). Move `margin-left: auto` from `.gt-explore__brand-mark` to `.gt-explore__brand` so it stays at the toolbar's right end, away from Settings (left). Header height must not change, so the canvas box is unchanged (Req 25.1). Add `:focus-visible { outline: 3px solid var(--gt-green); outline-offset: 2px; }` (use existing token names; no hex — T111 test forbids hex).
3. Explore props: add `onHome?: () => void` and `confirmHome?: () => boolean`. Render the button only when `onHome` is given; otherwise render the old decorative span (keeps any other mount unchanged).
4. `handleHome` in Explore: `if (leaving.current) return; if (confirmHome && !confirmHome()) return;` then stop the guide WITHOUT speaking (if guiding; use a silent stop reason or the controller's no-speech path — verify; do not let the guide's "back" line speak), then run the same teardown as `handleExit` (factor the shared body into one local `teardownForLeave()` used by both, so Spark/speech-listen/Ask/tone/haptics(`vibrate(0)` if handleExit does it)/walk/sticky are stopped identically; earcon `back` plays once), set `leaving.current = true`, and call `onHome()`. Do NOT call `leaveExploreEntry()` here: the owner of `onHome` pops history (below). `handleExit` behaviour must be byte-for-byte the same as before.
5. App (`App.tsx`): new `handleHome` passed as `onHome` to the App-mounted `<Explore>`: `updatePhotoUrl(null); leaveExploreEntry(); if (view.fromShare) clearHash();` speak `t('host.capture.next')` ONCE; `setView({ screen: 'capture', announced })`. Shared links go to Capture too (owner said home = Capture; Back keeps going to Start).
6. Build Feel: `Build` gets `onHome?: () => void` from App. In Feel, Build passes to Explore `onHome={onHome}` and `confirmHome={() => !pinCount || confirmLeave()}` where `confirmLeave` speaks `t('build.leaveConfirm')` and returns `window.confirm(t('build.leaveConfirm'))` (same as App's `handleBuildBack`). App's handler for Build: `buildDirty.current = false; buildFeel.current = false; leaveExploreAndBuildEntries();` speak `host.capture.next` once; `setView({ screen: 'capture', announced })`.
7. `drivers/navigation.ts`: add `leaveExploreAndBuildEntries()`: if `explorePushed` → `explorePushed = false`; if `history.state?.screen === 'explore'` → `armSuppression(); history.go(-2)` only if the entry below is Build (it is, in Feel); one popstate fires, one suppression. Add to `NavigationDriver` interface and `createBrowserNavigation`. Verify Explore's unmount cleanup does not pop a second time (check what the existing `pushExploreEntry`/unmount effect does; if Explore's cleanup already pops when `explorePushed`, resetting the flag first prevents the double pop).
8. Exactly one spoken line: the only `speak` on Home is App's `host.capture.next`. Capture must not add another on mount for this path (it receives `announced`, same as Back). Guide/walk/Ask must not speak.
9. Tracing safety: the button is outside the canvas container. The canvas uses `setPointerCapture`, so a finger sliding off the canvas and lifting over the logo does not deliver a click to the button. Use `onClick` only (no pointerdown/pointerup handlers on the button).
10. TalkBack order: Settings → Home (logo) → title h1 → … canvas → footer. Entry focus still moves to the canvas (Req 13.1), so Home is one swipe back from Settings, never the first stop after opening.

## i18n (add `explore.home` to all three dictionaries in `src/i18n/index.ts`)
- en: `Home: take a photo or try a sample`
- hi (machine-translated): `होम: फोटो लें या नमूना आज़माएं`
- gu (machine-translated): `હોમ: ફોટો લો અથવા નમૂનો અજમાવો`
Add rows for `explore.home` (hi, gu, status "machine, needs review") to `docs/user-test/translation-review.csv` and `.md` in their existing format.

## Requirements check
- Req 25 (canvas stable): satisfied by unchanged 48x48 box and header height; add test (below).
- Req 13.5 (Explore Back → Capture prompt; Back from shared → Start): unchanged; Home is an extra exit, not a change to Back.
- Req 53 (Ghost Host, one next-step host line per screen change): `host.capture.next` spoken once.
- Req 54.8/54.9 (Build Feel; confirm when leaving with pins; "no edit to Explore.tsx" for task 86): Home in Feel asks the same confirm. Note for the reviewer: 54.8 forbade Explore edits in task 86 only; this is a new owner request. Kiro should add a requirement clause (Req 25/53/54 amendment or a new requirement) — agy does NOT edit `.kiro/`.

## Tests (write first, see them fail, then implement)
New file `frontend/tests/t121.logoHome.test.tsx`:
1. App-mounted Explore renders `getByRole('button', { name: t('explore.home') })`; it contains the `gt-logo-mark` SVG with `aria-hidden="true"`.
2. Clicking it calls `onHome` once and does NOT call `onBack`; `drivers.audio.setTone` last called with `null`; `askManager`/listen cancelled (spy `speech.cancelListen`); `vibrate(0)` if handleExit does it.
3. Clicking it twice calls `onHome` once (leaving guard).
4. With `confirmHome` returning false: `onHome` not called, no teardown (tone not forced to null by Home).
5. While the guide is active: one click → `onHome` called, no guide line spoken (`speech.speak` not called by Explore).
6. App flow (render `<App>` with sample → Explore, mock speech): click Home → Capture screen shown, `speech.speak` called exactly once after the click with `t('host.capture.next')`; `history.back`/`go` called once.
7. Shared-link Explore → Home lands on Capture (not Start), hash cleared.
8. Build Feel with ≥1 pin: `window.confirm` mocked false → stays in Feel; mocked true → Capture, `history.go(-2)` once, one `host.capture.next`.
9. `explore.home` exists and is non-empty in en, hi, gu.
10. CSS: `.gt-explore__brand` width/height 48px, `margin-left: auto`; `.gt-explore__home:focus-visible` has an outline; no hex.
11. Canvas box: `canvas-container` getBoundingClientRect before and after clicking (with `confirmHome` false) is identical (jsdom mock as in existing canvasSize tests).
12. Pointer down on canvas, move, up dispatched on the canvas while the pointer is over the logo → `onHome` not called.
Update ONLY if they fail because of this change: `tests/explore.logo.test.tsx` (the `margin-left` move; the mark is now inside a button) and `tests/t115.spooky.test.tsx` (role/aria-label tree now contains the Home button, identical spooky on/off). Do not weaken other assertions. Any other failing test: stop and report.

## Files agy may edit
`frontend/src/screens/Explore.tsx`, `frontend/src/App.tsx`, `frontend/src/screens/Build.tsx`, `frontend/src/drivers/navigation.ts`, `frontend/src/styles/explore.css`, `frontend/src/i18n/index.ts`, `frontend/tests/t121.logoHome.test.tsx` (new), `frontend/tests/explore.logo.test.tsx`, `frontend/tests/t115.spooky.test.tsx`, `docs/user-test/translation-review.csv`, `docs/user-test/translation-review.md`, `docs/handoffs/T121-report.md` (new), `docs/BUILD_LOG.md` (one line, tool = Antigravity). Nothing in `core/`, `.kiro/`, `hitTest.ts`, `hapticEngine.ts`, tuned values, `.env`.

## Definition of Done
- `cd frontend && npx tsc --noEmit` clean.
- `npx vitest run tests/t121.logoHome.test.tsx tests/explore.logo.test.tsx tests/t115.spooky.test.tsx tests/m1.a11y.test.tsx tests/canvasSize.prop.test.ts tests/build.navigation.oracle.test.ts` green; new tests shown failing before the implementation (paste the failing run summary in the report).
- Reviewer (not agy) runs the full suite, `npm run build`, Playwright.
- Report `docs/handoffs/T121-report.md`: files changed, tests before/after, any deviation, open questions. No commit, no push, no branch.

## Phone check (owner)
TalkBack on and off: open a sample, a saved diagram, a shared link and Build Feel; tap the logo → Capture, one spoken line, no buzz or tone continues; system Back on Capture does not return to the diagram. Trace and slide off the top edge onto the logo: nothing happens.
