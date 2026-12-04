# T113 — App shell: themed Saved and Build headers, one Back style, system Back from Capture

Source: usability judge round 4 (screenshots `judge4/p-saved.png`, `p-build.png`, `pixel7-03-capture.png`, `pixel7-04-explore.png`).
Sighted friendliness 6.5/10, target 8+. Items B1, B2, B3.
Builder: Antigravity, **after** planner A's T112 changes are in the tree. Planner: Claude Code (planner B).
**No commit, no push, no branch. Never open `.env`.** Do not run Playwright; the reviewer runs it.

Planner A owns these, so do not touch them: Settings popup CSS (`settings.css`, `LabSettings.tsx`), the Explore ask text form, the Explore logo and moon,
the description card, disabled buttons, `Explore.tsx`, `explore.css`. If A's diff already edits `global.css`, do not edit `global.css` at all (this brief does not need it).

Hard rules: no change to tuned haptics, `src/core/`, any `*.prop.test.ts`, or `.kiro/`. Do not weaken or delete any test assertion. Do not rename any control or change any accessible name.
Keep the source-text markers that tests slice on: `const openBuild`, `const handleBuildBack`, `const handleTeachBack`, `// Every hook` in `App.tsx`.

---

## What is in scope, and what was rejected

| Judge ask | Decision | Why |
|---|---|---|
| B1 Saved and Build are plain black, no logo | **Do.** Let the existing lab background show and add the decorative logo mark to both headers. | `.gt-saved` and `.gt-build` paint an opaque `background-color` over the body's grid and radial glow (`global.css:67-75`), which Capture shows. Removing that one line is the whole theme fix. |
| B1 add the spooky scene (moon, webs, bats) to Saved/Build | **Rejected.** | `spooky.css` allows only `.gt-start-surface`, `.gt-capture`, `.gt-lab-settings__sheet`, `.gt-spooky-ghost` (Requirement 56, P205 in `tests/spooky.css.test.ts`). Adding surfaces needs a spec change and widening a test allowlist. Build is a work screen where a blind student plots; decoration does not belong there. |
| B1 three different Back styles | **Do, in part.** Saved and Build Back get one shared style that copies the Explore Back's look (surface fill, 2 px subtle border, large radius, green border on hover). | Same look across all three, with no position changes. |
| B2 Back on the left of the top bar | **Rejected.** Back stays after the title in the DOM and at the right edge, as on Build today. | On Saved and Build the heading takes focus on mount (`headingRef.focus()`), and the next TalkBack swipe lands on Back. Putting Back first in the DOM changes that swipe order. Moving it left only with CSS `order` would make the visual order differ from the focus order (WCAG 1.3.2 and 2.4.3). |
| B2 move Explore Back into a top bar | **Rejected.** | Explore Back is the full-width bottom control (`explore.backRow`, `explore.actions-layout.spec.ts`). Moving it changes the drawing area height (Requirement 25), breaks muscle memory, and needs test changes. A owns Explore anyway. |
| B2 Settings as an icon with an accessible name | **Rejected.** | The visible label "Settings: English, 1.0×" tells a low-vision user the current language and speech rate, and TalkBack reads the same text. `settingsLauncher.test.tsx` and the e2e locators depend on it, and an icon-only button hides that state from sighted users. A gear icon added next to the text would change the Explore header width, which is A's area and a Requirement 25 risk. I left it for a later pass. |
| B2 logo on the right | **Changed.** The logo goes left of the title, as on Capture (`Capture.tsx:292`). | One brand position across the app: Capture, Saved and Build all show logo then title. |
| B3 system Back from Capture closes the app | **Do.** Capture pushes its own history entry, and system Back on Capture goes to Start and speaks `host.start.next`. | The policy table already says this: `leaveByBack('capture')` → `start` (`flow/navigation.ts:252-254`). It was never wired, because Capture pushes no history entry. Requirement 17.1 says Back is never silent, and Requirement 53.15 says Back to Start speaks `host.start.next`. |

---

## Part 1 — B3: system Back from Capture (do this first)

### Why it fails today
- Start, Capture: no `pushState`. Explore (`Explore.tsx:1794`), Saved (`App.tsx` `openSaved`), Correct and Build each push their own entry.
- So on Capture the history stack is `[launch entry]`, and the Android or browser Back leaves the page.
- Two more problems make the stack wrong:
  - **Saved → Open** calls `replaceSavedEntry()`, which turns the saved entry into `{screen:'capture'}`. Explore then pushes on top. With a real capture entry below, the stack would get two capture entries.
  - **Build → on-screen Back** never pops the `{screen:'build'}` entry, so a stale entry is left above Capture.

### 1a. `frontend/src/drivers/navigation.ts` (add; do not change existing functions)
Add a module flag `let capturePushed = false;` next to the others, and these exports. Follow the style of the existing push, leave and on-back trios:

```ts
/** Pushes `{ screen: 'capture' }` so system Back on Capture returns to Start (T113). StrictMode-safe. */
export function pushCaptureEntry(): void {
  if (typeof window !== 'undefined' && window.history) {
    if (capturePushed || window.history.state?.screen === 'capture') {
      capturePushed = true;
      return;
    }
    window.history.pushState({ screen: 'capture' }, '', window.location.href);
    capturePushed = true;
  }
}

/** Pops the capture entry when Capture is left for Start by an on-screen action (Replay intro). */
export function leaveCaptureEntry(): void {
  if (typeof window !== 'undefined' && window.history) {
    if (capturePushed && window.history.state?.screen === 'capture') {
      armSuppression();
      window.history.back();
    }
    capturePushed = false;
  }
}

/**
 * System / TalkBack Back while on Capture. Ignores: our own suppressed pops, hash navigations
 * (`#/teach`, `#s=`, `#/debug` fire popstate in Chrome; App's hash effect owns them), and
 * forward moves into another screen's entry.
 */
export function onCaptureBack(handler: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const listener = (event: PopStateEvent): void => {
    if (suppressNextPop) {
      clearSuppression();
      return;
    }
    const hash = window.location?.hash ?? '';
    if (hash !== '' && hash !== '#') return;
    const screen = event.state?.screen;
    if (typeof screen === 'string' && screen !== 'capture') return;
    capturePushed = false;
    handler();
  };
  window.addEventListener('popstate', listener);
  return () => window.removeEventListener('popstate', listener);
}

/**
 * Opening a diagram from Saved: turn the saved entry into the Explore entry, so the stack stays
 * [launch, capture, explore] with no duplicate capture entry. Explore's pushExploreEntry sees
 * state 'explore' and does not push again. (replaceSavedEntry is kept for its existing tests.)
 */
export function replaceSavedEntryWithExplore(): void {
  if (typeof window !== 'undefined' && window.history) {
    savedPushed = false;
    window.history.replaceState({ screen: 'explore' }, '', window.location.href);
  }
}

/** Pops the Build entry when Build is left by its on-screen Back (T113: no stale entry above Capture). */
export function leaveBuildEntry(): void {
  if (typeof window !== 'undefined' && window.history && window.history.state?.screen === 'build') {
    armSuppression();
    window.history.back();
  }
}
```
- When a popped state is `'capture'`, it means a stale entry above Capture was popped (after Teach's `clearHash`, or old Build entries). The listener still goes to Start. The user's press always does something, which meets Requirement 17.1.
- `_resetNavigationState()`: add `capturePushed = false;`.
- `NavigationDriver` interface and `createBrowserNavigation()`: add the five new functions.

### 1b. `frontend/src/App.tsx`
1. Import `leaveBuildEntry, leaveCaptureEntry, onCaptureBack, pushCaptureEntry, replaceSavedEntryWithExplore` from `./drivers/navigation`. Remove `replaceSavedEntry` from the import only if nothing else in App uses it after step 4.
2. In the existing `useEffect` that handles `view.screen === 'saved' | 'correct' | 'build'` (starts at about line 555, deps `[view, drivers, currentLang, makeExploreAnnounced]`), add a first branch:
```ts
    if (view.screen === 'capture') {
      pushCaptureEntry();
      return onCaptureBack(() => {
        const step = leaveByBack('capture', { dirty: false, fromShare: false });
        drivers.speech.speak(t(step.announceKey), LANG_BCP47[getLang()]);
        setView({ screen: 'start' });
      });
    }
```
   This is the same pattern as `handleGoToStart` and the Teach Back path: speak `host.start.next`, then show Start. Capture's unmount already aborts an in-flight upload (`Capture.tsx:132-134`), so Back while "Reading your diagram" cancels cleanly (Requirement 17.3).
3. `handleReplayIntro`: call `leaveCaptureEntry();` before `setView(...)`.
4. `handleSavedOpen`: replace `replaceSavedEntry();` with `replaceSavedEntryWithExplore();`. Change nothing else.
5. `handleBuildBack`: in the final branch that goes to Capture (after `buildFeel.current = false;`, before `setView({ screen: 'capture', ... })`), call `leaveBuildEntry();`. Do **not** call it in the `step.next === 'build'` branch (Feel → form) or after a cancelled confirm.
6. Do not touch the hash effect, `handleBack`, `openSaved`, `handleSavedBack`, the Correct or Build popstate code, or `leaveByBack`.

### Resulting stacks (check these by hand in the report)
- Start → Capture: `[launch, capture]`. Back → Start, which speaks `host.start.next`. Back again leaves the app (normal for a root screen).
- Capture → Explore → Back (system or UI) → Capture → Back → Start.
- Capture → Saved → Back → Capture → Back → Start. Saved → Open → Explore → Back → Capture → Back → Start (no duplicate entry).
- Capture → Build (no pins) → on-screen Back → Capture → system Back → Start.
- Capture → Settings → Open Teacher (`#/teach`): the capture listener ignores it (hash guard), and Teach opens as before.

Known limit (write it in the report, do not fix): system Back while the Settings sheet is open on Capture goes to Start instead of closing the sheet. Today it closes the app, so this is still better. Closing the sheet on Back belongs to A's Settings work.

---

## Part 2 — B1/B2: themed Saved and Build headers, one Back style

### 2a. New `frontend/src/components/BackChevron.tsx`
```tsx
/** Decorative "back" chevron for top-bar Back buttons (T113). Never part of the accessible name. */
import type { JSX } from 'react';

export function BackChevron(): JSX.Element {
  return (
    <svg className="gt-topbar__chevron" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
```

### 2b. New `frontend/src/styles/topbar.css`
Tokens only. Write no bare hex (P20 style); `var(--gt-x)` only. All tokens below exist in `tokens.css`.
```css
/* T113: one top bar for Saved and Build. Logo, title, then Back (DOM order = visual order). */
.gt-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--gt-space-sm, 12px);
}

.gt-topbar .gt-topbar__logo {
  flex: 0 0 auto;
  width: 32px;
  height: 32px;
  pointer-events: none;
  filter: drop-shadow(0 0 6px var(--gt-green-glow));
}

.gt-topbar .gt-topbar__title {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
  color: var(--gt-line);
  text-shadow: 0 0 14px var(--gt-green-glow);
}

/* Same skin as the Explore Back (global.css .gt-explore__back), compact width. */
.gt-topbar .gt-topbar__back {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: var(--gt-target, 48px);
  min-height: var(--gt-target, 48px);
  padding: 10px 16px;
  font-family: inherit;
  font-size: var(--gt-text-base, 1rem);
  font-weight: 700;
  border-radius: var(--gt-radius-lg);
  border: 2px solid var(--gt-border-subtle);
  background: var(--gt-surface);
  color: var(--gt-text);
  cursor: pointer;
  touch-action: manipulation;
}

.gt-topbar .gt-topbar__back:hover {
  border-color: var(--gt-line);
  background: var(--gt-surface-hover);
}

.gt-topbar .gt-topbar__back:focus-visible {
  outline: 3px solid var(--gt-focus);
  outline-offset: 2px;
}

.gt-topbar__chevron {
  flex: 0 0 auto;
}

@media (forced-colors: active) {
  .gt-topbar .gt-topbar__back {
    border: 2px solid ButtonText;
  }
}
```
- The specificity (0,2,0) beats `.gt-build__button` (`flex: 1 1 120px`, gradient) and `.gt-saved__back`. Do not edit those rules: `saved.lab.test.tsx` checks `.gt-saved__back` still has 48 px and a focus-visible rule.
- There is no animation, so no reduced-motion twin is needed.

### 2c. `frontend/src/screens/SavedDiagrams.tsx`
- Imports: `import { Logo } from '../components/Logo';`, `import { BackChevron } from '../components/BackChevron';`, `import '../styles/topbar.css';` (after `saved.css`).
- Header (lines ~165-174) becomes the following. Keep every existing class, the ref, `tabIndex`, `aria-label` and text:
```tsx
      <header className="gt-saved__header gt-topbar">
        <Logo variant="mark" decorative height={32} className="gt-topbar__logo" />
        <h1 className="gt-saved__heading gt-topbar__title" tabIndex={-1} ref={headingRef}>{t('saved.heading')}</h1>
        <AccessibleButton
          className="gt-saved__back gt-control gt-topbar__back"
          aria-label={t('saved.back')}
          onClick={onBack}
        >
          <BackChevron />
          {t('saved.back')}
        </AccessibleButton>
      </header>
```

### 2d. `frontend/src/screens/Build.tsx`
- Same three imports (`topbar.css` after `build.css`).
- Form header (lines ~299-309):
```tsx
          <header className="gt-build__header gt-topbar">
            <Logo variant="mark" decorative height={32} className="gt-topbar__logo" />
            <h1 className="gt-build__title gt-topbar__title" tabIndex={-1} ref={headingRef}>{t('build.title')}</h1>
            <button
              type="button"
              className="gt-control gt-build__button gt-topbar__back"
              onClick={onBack}
              aria-label={t('common.back')}
            >
              <BackChevron />
              {t('common.back')}
            </button>
          </header>
```
  `e2e/build.spec.ts:128` uses `.gt-build__header .gt-build__button`. Both classes stay. Do not touch Feel mode (the embedded Explore).

### 2e. Background (B1)
- `frontend/src/styles/saved.css`: in `.gt-saved { ... }` delete the single line `background-color: var(--gt-bg, #0b0e0c);`. Keep everything else, including the safe-area padding that `saved.lab.test.tsx` checks.
- `frontend/src/styles/build.css`: in `.gt-build { ... }` delete the single line `background-color: var(--gt-bg, #0b0e0c);`.
- The body already paints `--gt-bg` plus the faint grid and radial glow (`global.css:67-75`), the same backdrop as Capture and Explore. Text contrast stays at least the `--gt-text` on `--gt-bg` pair that `a11y.contrast.test.ts` checks.

---

## Tests that must FAIL first (write them, run them, see red, then implement)

1. **`frontend/tests/t113.navCapture.test.ts`** (driver unit; copy the window and history mock from `tests/nav.back.test.ts`, and call `_resetNavigationState()` in `beforeEach`):
   - `pushCaptureEntry` pushes `{screen:'capture'}` once. A second call is a no-op (StrictMode). It does not push when `history.state.screen === 'capture'`.
   - `onCaptureBack` calls its handler on `popstate` with `state: null` and an empty hash, and also with `state: {screen:'capture'}` (stale entry).
   - `onCaptureBack` ignores `popstate` when `location.hash` is `'#/teach'`, and when `state` is `{screen:'explore'}` (forward).
   - `leaveCaptureEntry` calls `history.back()` exactly once when the current state is capture, and the next popstate is swallowed (handler not called). A second call is a no-op.
   - `replaceSavedEntryWithExplore` calls `replaceState({screen:'explore'}, …)`. After it, `pushExploreEntry()` does **not** push.
   - `leaveBuildEntry` calls `back()` only when `state.screen === 'build'`.
   - `_resetNavigationState` clears the capture flag: after reset, with `state: null`, `pushCaptureEntry` pushes again.
   - `createBrowserNavigation()` exposes the five new functions.
2. **`frontend/tests/t113.captureBack.test.tsx`** (App-level; copy the `createRoot` rig and the `vi.mock('../src/screens/Capture', …)` pattern from `tests/correct.back.test.tsx`. The mock renders `.gt-capture` plus buttons that call `onSavedDiagrams`, `onBuild` and `onReplayIntro`. In `beforeEach`, call `_resetNavigationState()` and `window.history.replaceState(null, '', '/')`):
   - Start → tap `.gt-start-surface` → Capture: `window.history.state` is `{screen:'capture'}`.
   - On Capture, dispatch `new PopStateEvent('popstate', { state: null })` → Start is rendered (`.gt-start-surface` present, `.gt-capture` gone) and `speak` was last called with `t('host.start.next')`. **This fails today** (Capture stays).
   - On Capture with `history.replaceState(null,'','/#/teach')` (no hashchange), popstate `{state:null}` → still on Capture. Restore the URL afterwards.
   - Capture → Saved → Saved's on-screen Back → wait for jsdom's async `back()` (`await act(() => new Promise(r => setTimeout(r, 30)))`) → still on Capture (the suppressed pop did not jump to Start).
   - Capture → Saved (MemoryDiagramStore seeded with one entry) → Open → `window.history.state` is `{screen:'explore'}` (today it is `'capture'`).
   - Capture → Build → on-screen Back (no pins, no confirm) → after the async pop, Capture is shown and `history.state.screen === 'capture'`.
3. **`frontend/tests/t113.topbar.test.tsx`** (render `SavedDiagrams` and `Build` the way `saved.focus.test.tsx` and `build.wire.test.tsx` do):
   - Each header has class `gt-topbar` and contains `[data-testid="gt-logo-mark"]` with `aria-hidden="true"`.
   - Inside the header, the DOM order is logo, then `h1`, then Back. The `h1` comes before the Back button (`compareDocumentPosition`).
   - The Back button has `gt-topbar__back` plus its old class (`gt-saved__back` / `gt-build__button`). The accessible name is still exactly `t('saved.back')` / `t('common.back')`. The chevron svg is `aria-hidden="true"`.
   - There is exactly one `h1` per screen.
   - CSS (read files with `fs`): `topbar.css` has `.gt-topbar .gt-topbar__back` with `min-width`/`min-height` ≥ 48px and a `:focus-visible` rule, and no bare hex. The `.gt-saved {…}` block in `saved.css` and the `.gt-build {…}` block in `build.css` contain no `background-color`.

Suggested e2e for the reviewer (write it; do not run it): **`frontend/e2e/app.system-back.spec.ts`** covering Start → Capture → `page.goBack()` → Start visible; Capture → Saved → `goBack` → Capture → `goBack` → Start; Capture → Build → on-screen Back → `goBack` → Start; Saved and Build at 320 px have no horizontal scroll and Back is at least 48×48.

## Files Antigravity may edit
- `frontend/src/drivers/navigation.ts` (additions only, plus the reset line and the interface/factory entries)
- `frontend/src/App.tsx` (the five edits in 1b only)
- `frontend/src/screens/SavedDiagrams.tsx`, `frontend/src/screens/Build.tsx` (imports and header only)
- `frontend/src/components/BackChevron.tsx` (new), `frontend/src/styles/topbar.css` (new)
- `frontend/src/styles/saved.css`, `frontend/src/styles/build.css` (one deleted line each)
- New tests: `frontend/tests/t113.navCapture.test.ts`, `frontend/tests/t113.captureBack.test.tsx`, `frontend/tests/t113.topbar.test.tsx`, `frontend/e2e/app.system-back.spec.ts`
- `docs/handoffs/T113-report.md` (new), and one line in `docs/BUILD_LOG.md` (tool = Antigravity)

## Definition of Done
1. Each of the three new test files was red before the change. Paste the failing test names in the report.
2. `cd frontend && npx tsc --noEmit` is clean.
3. `npm test` is fully green. No existing test was edited, except to add new files. In particular these still pass untouched: `nav.back.test.ts`, `drivers.navigation*.test.ts`, `flow.explore.test.ts`, `correct.back.test.tsx`, `explore.systemBackCancelsListen.test.tsx`, `saved.lab.test.tsx`, `screens.render.test.ts`, `b.speech.test.tsx`, `build.*.test.tsx`, `spooky.css.test.ts`, `labTheme.prop.test.ts`, `css.imports.test.ts`, `a11y.*`.
4. `npm run build` succeeds.
5. `git diff --stat` shows only the files listed above. Nothing in `src/core/`, `.kiro/`, `*.prop.test.ts`, `Explore.tsx`, `explore.css`, `settings.css`, `LabSettings.tsx` or `spooky.css`.
6. Write `docs/handoffs/T113-report.md` with: the files changed (summary, no big diffs), red-then-green test names, tsc/test/build results, the five history stacks above checked by hand, the known limits (Settings sheet and system Back; one silent extra Back on Start after a stale-entry case), and anything that did not match this brief.
7. Do not commit.

Phone check for the owner afterwards (TalkBack on): on Capture, swipe Back → hear "…start…" line on Start. Open Saved and Build: heading is focused first, the next swipe is Back with the same name as before, and the logo is not announced.
