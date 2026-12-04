# T124 — Brand logo at the top left on every screen (brief for Antigravity)

Planner: Claude Code, 2026-12-04. Builder: Antigravity. One brief, one agent: `App.tsx` and `styles/topbar.css` are shared by every part, so it does not split into separate file sets. Every edit is described by content, not line number. Re-read each file before editing.

## Owner request
"The logo should be on the top left corner everywhere. In every tab including saved diagrams, make my own [graph] and all."

## Screens (from `App.tsx` `switch (view.screen)`)
| Screen | Now | After T124 |
|---|---|---|
| Start | full wordmark | **unchanged** |
| Capture (and its loading state, which is inside the same screen) | 48 px decorative mark, top left in `.gt-capture__brand` | stays decorative (this screen is already home). Only the top padding changes so its mark lines up with the others (see Offset) |
| Explore: sample, photo AI/Raw, saved, shared, Ghost hunt, Guide (all one component) | Settings on the left, Home logo button on the right (T121) | **Home logo on the left, Settings on the right** |
| Build form | 32 px decorative mark, then h1, then Back | 48 px Home logo button, then h1, then Back |
| Build Feel | Explore inside Build | same as Explore (comes for free) |
| Saved diagrams | 32 px decorative mark, then h1, then Back | 48 px Home logo button, then h1, then Back |
| Correct (teacher) | h1, then Cancel | Home logo button, then h1, then Cancel |
| Teach (teacher) | h1, then header actions | Home logo button, then h1, then actions |
| ShareGate, ShareError, CrashScreen/ErrorBoundary, `#/debug` | no logo | **left out** (see "Left out") |

The accessible name is the existing `t('explore.home')` ("Home: take a photo or try a sample", already in en/hi/gu). **No new strings.**

## 1. New shared component `frontend/src/components/HomeLogo.tsx`
```tsx
/** T124: the brand mark at the top left. A Home button when onHome is given, otherwise decorative. */
import type { JSX, ReactNode } from 'react';
import { Logo } from './Logo';
import { t } from '../i18n';

export interface HomeLogoProps { onHome?: () => void; children?: ReactNode }

export function HomeLogo({ onHome, children }: HomeLogoProps): JSX.Element {
  const mark = <Logo variant="mark" decorative height={48} className="gt-home-logo__mark" />;
  if (!onHome) return <span className="gt-home-logo" aria-hidden="true">{mark}{children}</span>;
  return (
    <button type="button" className="gt-control gt-home-logo" aria-label={t('explore.home')}
      data-testid="home-logo" onClick={onHome}>
      {mark}{children}
    </button>
  );
}
```
Use `onClick` only (no pointer handlers): the canvas uses `setPointerCapture`, so a trace that slides off the top never clicks it (T121 point 9).

CSS: append to `frontend/src/styles/topbar.css` (do not change or delete the existing `.gt-topbar__logo` rule; `t113.topbar.test.tsx` reads this file). Copy the look of `.gt-explore__brand-mark` (explore.css) using tokens only, no hex:
```css
/* T124: one brand mark, top left, same box on every screen. Fixed px so 200% font never grows it. */
.gt-home-logo {
  position: relative;
  display: inline-flex;
  flex: 0 0 48px;
  width: 48px;
  height: 48px;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
}
button.gt-home-logo { cursor: pointer; touch-action: manipulation; }
.gt-home-logo:focus-visible { outline: 3px solid var(--gt-focus); outline-offset: 2px; }
.gt-home-logo__mark {
  width: 48px;
  height: 48px;
  padding: 4px;
  box-sizing: border-box;
  border-radius: 10px;
  background: var(--gt-surface-card);
  border: 1px solid var(--gt-green-dim);
  pointer-events: none;
  filter: drop-shadow(0 0 6px var(--gt-green-glow));
}
```
`topbar.css` is imported only by `Build.tsx` and `SavedDiagrams.tsx` (checked). Add `import '../styles/topbar.css';` to `HomeLogo.tsx` itself so that Correct and Teach get the rules too.

## 2. Explore (`screens/Explore.tsx`, `styles/explore.css`): swap the order only
- In `<div className="gt-toolbar">`, move the whole `{onHome ? (<button … gt-explore__home …>) : (<span className="gt-explore__brand">…)}` block **before** `<SettingsLauncher …/>`. Do not change the button itself: keep its classes, `data-testid="explore-home"`, the decorative `gt-explore__brand-mark`, `SpookyHostEyes`, and `handleHome`. Do not switch Explore to `HomeLogo`: T111, T115 and T121 tests check these class names, and the spooky eyes live inside this box.
- `explore.css` `.gt-explore__brand`: remove `margin-left: auto`. Add:
  ```css
  /* T124: logo at the left, Settings pushed to the right. */
  .gt-explore .gt-toolbar .gt-settings-launcher__button { margin-left: auto; }
  ```
  `.gt-toolbar` already has `justify-content: space-between` and the same two 48 px tall items, so the row height, the header height and the canvas box do not change (Requirement 25.1). Do not touch any other header, title row, footer or canvas rule.
- TalkBack order becomes Home, then Settings, then title, then the rest. Focus on entry still goes where it does today (do not change any focus code).

## 3. Saved diagrams (`screens/SavedDiagrams.tsx`)
Replace `<Logo variant="mark" decorative height={32} className="gt-topbar__logo" />` with `<HomeLogo onHome={onBack} />`. On Saved, Home and Back both go to Capture (`handleSavedBack`: one `host.capture.next`, `leaveSavedEntry()`), so reuse `onBack`. Order stays logo, h1, Back (T113). Heading focus on entry is unchanged. Remove the `Logo` import if it is now unused.

## 4. Build form (`screens/Build.tsx`)
In the form header, replace the 32 px `Logo` with `<HomeLogo onHome={onBack} />`. From the form, App's `handleBuildBack` already goes to Capture and asks `build.leaveConfirm` when there are pins (Req 54.9). Feel keeps T121's `onHome`/`confirmHome` and needs no change. Remove the `Logo` import if unused.

## 5. Correct (`screens/Correct.tsx` + `App.tsx` + `drivers/navigation.ts`)
- Props: add `onHome?: () => void`.
- Add `handleHome`, the same as `handleCancel` but with `onHome()` in place of `onCancel()` inside `onLeave` (it reuses `executeCorrectLeave`, so unsaved edits ask `correct.confirmLeave`, and No speaks `correct.stayingInEditor` and focuses the heading). Return early if `!onHome`.
- Header: put `<HomeLogo onHome={onHome ? handleHome : undefined} />` first, before the h1. In `correct.css` `.gt-correct__header`, add `flex-wrap: wrap;` and make the h1 `flex: 1 1 auto; min-width: 0;` so it sits next to the logo, not in the middle.
- `navigation.ts`: add the following next to `leaveCorrectEntry`, and add it to the `NavigationDriver` interface and to `createBrowserNavigation` the same way `leaveExploreAndBuildEntries` was added:
  ```ts
  /** T124: Home from Correct pops both the correct and the explore entries with one suppressed popstate. */
  export function leaveCorrectAndExploreEntries(): void {
    if (typeof window === 'undefined' || !window.history) return;
    const wasPushed = correctPushed;
    correctPushed = false;
    explorePushed = false;
    if (wasPushed && window.history.state?.screen === 'correct') {
      armSuppression();
      window.history.go(-2);
    }
  }
  ```
  **Check first:** when Explore unmounts on the way into Correct, does anything pop the explore entry? (`handleCorrect` calls only `pushCorrectEntry`; the Explore cleanup appears to only unbind its listener.) If the explore entry is still under correct, `go(-2)` is right. If not, use `history.back()` and write down what you found in the report.
- `App.tsx`: add `handleCorrectHome`: `if (view.screen !== 'correct') return; correctDirty.current = false; leaveCorrectAndExploreEntries(); updatePhotoUrl(null);` speak `t('host.capture.next')` **once**; `setView({ screen: 'capture', announced })`. Pass `onHome={handleCorrectHome}` to `<Correct>`.

## 6. Teach (`screens/Teach.tsx` + `App.tsx`)
- Props: add `onHome?: () => void`. Add `handleHome`, the same as `handleBack` (it reuses `executeTeachBack`, so `teach.confirmLeave` is asked when there are unsaved edits) but calling `onDirtyChange?.(false); onHome();` in its `onBack` action.
- Header: put `<HomeLogo onHome={onHome ? handleHome : undefined} />` first, before the h1. In `teach.css` `.gt-teach__header` (it already wraps), make the h1 `flex: 1 1 auto; min-width: 0;`.
- `App.tsx` `handleTeachHome`: copy the capture branch of `handleTeachBack`: `teachDirty.current = false; lastProcessedHash.current = ''; clearHash(); leaveExploreEntry();` (this does nothing unless an explore entry is pushed, which happens when Teach was opened from Explore), speak `host.capture.next` **once**, `setView({ screen: 'capture', announced })`. Pass `onHome={handleTeachHome}` to `<Teach>`.
- Watch out: clearing the hash must not make the hash effect speak or change the view again. `lastProcessedHash` is reset exactly as `handleTeachBack` does it. Confirm in a test that `speak` is called once.

## 7. Capture: decorative, padding only
Leave the markup alone. Tapping the logo on the screen you are already on would only repeat the prompt, so it stays decorative (`aria-hidden`).

## Offset (same place on every screen)
The reference is Explore: top `max(var(--gt-space-sm, 12px), env(safe-area-inset-top, 0px))`, left `max(var(--gt-space-md, 16px), env(safe-area-inset-left, 0px))`. **Explore's padding must not change** (canvas). Make the others match:
- `saved.css` `.gt-saved`: change `padding-top` from the `--gt-space-xl` value to the Explore value above.
- `correct.css` `.gt-correct`, `teach.css` `.gt-teach`: set `padding-top` and `padding-left` to the Explore values.
- Build form: find the padding that applies around `.gt-build__form` (`.gt-build` or `main`) and match it. `.gt-build__form` has `max-width: 480px; margin: 0 auto`, so on a wide screen (more than 512 px) the logo is centred with the form. That is fine: the e2e test is at phone widths.
- Capture `global.css` `.gt-capture`: change `padding-top` from `--gt-space-xl` to the Explore value. **If any test dated before 2026-12-03 fails because of this, put it back and report it.** Capture would then be 12 px lower, which is acceptable.
- The e2e test below is the final check (left and top within 2 px). Change CSS until it passes, never the test's tolerance.

## Tests (write first and see them fail, then implement)
New `frontend/tests/t124.logoTopLeft.test.tsx` (jsdom; copy the render, drivers mock and `window.confirm` mocking from `t121.logoHome.test.tsx` and `t113.topbar.test.tsx`):
1. Explore with `onHome`: in `.gt-toolbar`, `[data-testid="explore-home"]` comes before `.gt-settings-launcher__button` in the DOM (`compareDocumentPosition`).
2. `explore.css`: `.gt-explore__brand` has no `margin-left`, and `.gt-explore .gt-toolbar .gt-settings-launcher__button` has `margin-left: auto`.
3. Saved: the header's first element child is a button with name `t('explore.home')`, and it holds `gt-logo-mark` with `aria-hidden="true"`. Clicking it calls `onBack` once. Order is logo, h1, Back.
4. Build form: same structure. Clicking it calls `onBack` once (App does the confirm, which is tested in 9).
5. Correct: dirty, with `confirm` mocked to false: `onHome` is not called and `correct.stayingInEditor` is spoken. Dirty with confirm true: `onHome` is called once. Clean: no confirm, `onHome` once.
6. Teach: same three cases with `teach.confirmLeave` / `teach.stayingInEditor`.
7. Capture: `.gt-capture__brand-logo` is still `aria-hidden`, and there is no button named `t('explore.home')`.
8. `topbar.css`: `.gt-home-logo` has width and height 48px, `.gt-home-logo:focus-visible` has an outline, `.gt-home-logo__mark` has `pointer-events: none`, and there is no hex anywhere in the T124 rules.
9. App flow (as in `t121` test 6): Explore, then Correct (teacher on), then Home → Capture is shown, `speak` is called exactly once after the click with `host.capture.next`, and `history.go(-2)` (or `back`, per the check in 5) once. Teach, then Home → Capture, hash cleared, one speak. Build form with one pin and confirm false → stays on Build.
10. `HomeLogo` without `onHome` renders no button and is `aria-hidden`.

New `frontend/e2e/t124.logo-top-left.spec.ts` (copy the helpers from `t112.usability.spec.ts`: `installPhoneSpies`, `openSampleFromStart`):
- For each viewport, 360x640, 320x640 and 640x360: open Capture, Explore (triangle), Saved, Build form and Build Feel if it can be reached in a few clicks. On each, take the logo mark's box (`.gt-capture__brand-logo`, `.gt-explore__brand-mark`, `.gt-home-logo__mark`). Check that it is 48±1 square, that its `x` and `y` are each within 2 px of Explore's, and that it does not overlap the bounding box of any visible `button`, `h1` or `[role=status]` other than its own parent button.
- At 360x640, repeat for Explore and Saved with `document.documentElement.style.fontSize = '200%'`, and with the language set to hi and gu (use whatever the existing e2e tests use to switch language; grep `LanguageSelector` or the lang storage key).
- Explore canvas: the canvas box at 360x640 is the same as on `main` today. `explore.canvas-stable`, `explore.actions-layout` and `explore.footer-layout` must pass **unedited**.

### Existing tests
- Expected to need an update (dated 2026-12-04; change only the assertion about position):
  - `tests/explore.logo.test.tsx`: "after gt-settings-launcher__button" becomes "before". Everything else stays.
  - `tests/t121.logoHome.test.tsx` test 10: `margin-left: auto` on `.gt-explore__brand` becomes "no margin-left". Everything else stays.
- Expected to pass untouched: `tests/t113.topbar.test.tsx` (logo, h1, Back order; the logo SVG stays `aria-hidden`), `tests/logo.test.tsx` (2026-11-06), `tests/m1.a11y.test.tsx`, `e2e/t112.usability.spec.ts` (mark 48 px, lined up with Settings), `e2e/t115.spooky.spec.ts` (eyes inside the mark).
- Any other failing test, above all one dated before 2026-12-03: **stop and report it. Do not edit it.**

## Files agy may edit
`frontend/src/components/HomeLogo.tsx` (new), `frontend/src/screens/Explore.tsx` (toolbar order only), `frontend/src/screens/SavedDiagrams.tsx`, `frontend/src/screens/Build.tsx`, `frontend/src/screens/Correct.tsx`, `frontend/src/screens/Teach.tsx`, `frontend/src/App.tsx`, `frontend/src/drivers/navigation.ts`, `frontend/src/styles/topbar.css`, `frontend/src/styles/explore.css` (the two rules above only), `frontend/src/styles/saved.css`, `frontend/src/styles/correct.css`, `frontend/src/styles/teach.css`, `frontend/src/styles/build.css`, `frontend/src/styles/global.css` (`.gt-capture` padding-top only), `frontend/tests/t124.logoTopLeft.test.tsx` (new), `frontend/e2e/t124.logo-top-left.spec.ts` (new), `frontend/tests/explore.logo.test.tsx`, `frontend/tests/t121.logoHome.test.tsx`, `docs/handoffs/T124-report.md` (new), `docs/BUILD_LOG.md` (one line, tool = Antigravity).
Do not touch: `core/`, `.kiro/`, `hitTest.ts`, `hapticEngine.ts`, tuned values, i18n, `.env*`, Start, ShareGate, ShareError, CrashScreen.

## Left out (and why)
- **Start**: the owner asked to leave it as it is.
- **ShareGate / ShareError**: these are cold-link entry screens that come before Capture, and their one button already goes to Start. A Home button would add a second exit that goes somewhere different. Can be added later as a decorative mark.
- **CrashScreen / ErrorBoundary**: shown when React state is broken. Keep them minimal and safe.
- **`#/debug`**: hidden developer page.
- **Requirements text**: Kiro should add a clause (Requirement 25/53 amendment or a new requirement: "brand mark top left on every screen after Start; Home except on Capture"). agy does not edit `.kiro/`.

## Definition of Done
- agy: `cd frontend && npx tsc --noEmit` is clean. Paste the failing run of `npx vitest run tests/t124.logoTopLeft.test.tsx` from before the implementation into the report.
- Reviewer (not agy): full `npx vitest run`, `npm run build`, Playwright including `t124.logo-top-left`, `explore.canvas-stable`, `explore.actions-layout`, `explore.footer-layout`, `t112.usability`, `t115.spooky`, `app.system-back`, `build.spec`.
- Report `docs/handoffs/T124-report.md`: files changed, tests before and after, what the go(-2)/back check in 5 found, every test you changed and why, open questions. No commit, no push, no branch.

## Phone check (owner)
With TalkBack on and off: on Capture, Explore (sample, saved, shared, hunt), Saved, Build form, Feel, Correct and Teach, the logo sits in the same top-left spot. Tapping it goes to Capture with one spoken line. Build with pins, and Correct/Teach with edits, ask first. System Back on Capture afterwards goes to Start, never back to the screen you left. Trace off the top of the canvas onto the logo: nothing happens.

## Runner note
Run only tsc (`npm --prefix frontend exec -- tsc -p frontend --noEmit`). The reviewer runs the full suite, build and Playwright.
