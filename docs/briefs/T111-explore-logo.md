# T111 — Brand mark in the Explore top bar

Owner ask: "when im at the triangle, i want there to be our ghost host logo as well like there is in normal apps."
Builder: Antigravity. Planner: Claude Code. **No commit, no push, no branch.** Never open `.env`.

## Which logo
Reuse the existing **creature-phone mark**: `Logo variant="mark"` in `frontend/src/components/Logo.tsx` (lines ~83-145).
It is the same art as the app icon (`public/brand/logo-mark.svg`, `public/icons/icon-*.png`), the Start screen wordmark's
mark, and the Capture header (`src/screens/Capture.tsx:292`). That is what a user recognises as "our logo".
Not used: `SpookyGhost` (spooky-only effect, hidden when spooky is off) and `Mascot` (Start-only illustration).
The mark is already inline SVG with no network request, and `decorative` already gives `aria-hidden="true"` + `focusable="false"`.

## Where it goes (and why there)
Put it in the **settings toolbar row**, after `SettingsLauncher`, not in the title row.
- The toolbar row (`.gt-toolbar`, `global.css:1438-1446`) is `justify-content: space-between`, and today it holds one child,
  so the Settings button sits at the left and the rest of the row is empty. A second child goes to the right edge:
  the Settings button does not move, and the row height stays the 48 px of the Settings button.
- In the title row it would take width from the `h1`. A title that fits on one line today could then wrap to two lines,
  the header would get taller, and the canvas would move (Requirement 25). The toolbar row has no such risk.
- Landscape (`explore.css:954-977`): the header becomes a row and the title is clamped to one line, so the 28 px mark
  can only shorten the visible title. The height stays the same.

## Markup — `frontend/src/screens/Explore.tsx`
1. Imports (lines 11-16): add `import { Logo } from '../components/Logo';` in alphabetical order (after `AccessibleButton`/`Spark`, before `SettingsLauncher`).
2. Toolbar (lines 2940-2945) becomes:
```tsx
        <div className="gt-toolbar">
          <SettingsLauncher
            drivers={drivers}
            speak={(text) => drivers.speech.speak(text, LANG_BCP47[getLang()])}
          />
          <Logo variant="mark" decorative height={28} className="gt-explore__brand-mark" />
        </div>
```
Do not change anything else in the header. Do not touch the `h1`, the badge or `sceneName`.

## CSS — `frontend/src/styles/explore.css`
Add right after the `.gt-explore__title` rule (ends around line 74), outside any media query:
```css
/* T111: decorative brand mark in the top bar. Fixed px so it never outgrows the 48px toolbar row, even at 200% font. */
.gt-explore__brand-mark {
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  margin-left: auto;
  pointer-events: none;
  filter: drop-shadow(0 0 6px var(--gt-green-glow));
}
```
- 28 px is shorter than the title line (portrait 1.25rem × 1.5 ≈ 30 px) and the 48 px row. Use px, not rem, so at 200% font it cannot grow taller than the row.
- Use tokens only. Add no new hex values in CSS. The SVG's internal fills are the existing `Logo` art (#39ff88 = `--gt-green`).
  Do **not** edit `Logo.tsx`, which has its own tests.
- Spooky on/off: the mark must show in both. Check with `grep -n "gt-logo\|brand-mark" src/styles/*.css` that no
  `html.gt-spooky` (or `:not(.gt-spooky)`) rule hides or recolours `.gt-logo` on Explore. If one does, report it and do not override it silently.
- Do not change `.gt-toolbar`, `.gt-explore__header`, `.gt-explore__title-row`, the canvas container, the footer or any media query.

## Files Antigravity may edit
- `frontend/src/screens/Explore.tsx` (the import and the one toolbar line only)
- `frontend/src/styles/explore.css` (the one new rule only)
- `frontend/tests/explore.logo.test.tsx` (new)
- `docs/handoffs/T111-report.md` (new)
- `docs/BUILD_LOG.md` (one line, tool = Antigravity)

Nothing else. Do not edit or remove any existing assertion in any test, and especially not in:
`e2e/explore.canvas-stable.spec.ts`, `e2e/explore.actions-layout.spec.ts`, `e2e/explore.footer-layout.spec.ts`, `tests/explore.layout.test.tsx`, `tests/logo.test.tsx`, `tests/a11y.screens.test.tsx`.

## New test — `frontend/tests/explore.logo.test.tsx`
Copy the `testDrivers` and `sampleScene` setup from `tests/explore.layout.test.tsx` (lines 68-89). Render with `renderToStaticMarkup(createElement(Explore, {...}))`, then:
1. The HTML contains exactly one `data-testid="gt-logo-mark"`, and the element has class `gt-explore__brand-mark`, `aria-hidden="true"` and `focusable="false"`. It has no `role=` and no `<title>`.
2. The mark sits inside `class="gt-toolbar"` and after `gt-settings-launcher__button`. Check the string indexes: the toolbar opens before the mark, and the settings button comes before the mark. It is **not** inside the `<h1`…`</h1>`.
3. The `h1` text is still the scene title. It is not empty and not only an SVG.
4. Rendering with `document.documentElement.classList.add('gt-spooky')` and without it gives the mark both times. Clean up afterwards.
5. CSS: parse `explore.css` the same way `explore.layout.test.tsx` does. `.gt-explore__brand-mark` has `pointer-events: none`, `height: 28px`, `flex: 0 0 auto`, and no `#` hex value in its declarations.

## Definition of Done
- `cd frontend && npx tsc --noEmit` is clean.
- `npm test` is fully green: the new test passes and every existing test passes unchanged.
- `npm run build` succeeds. The build makes no new network or image request, because the mark is inline SVG.
- The diff touches only the files listed above. Run `git diff --stat` and paste the result into the report.
- The reviewer (Claude Code) runs Playwright: the three explore e2e specs above at 360x640, 384x832, 412x915 and in landscape.
  Antigravity may run them too, but must not change them.
- Report: `docs/handoffs/T111-report.md` with the changed files, the test output summaries (tsc, vitest counts, build),
  the spooky-CSS grep result, and anything unexpected. **No commit.**

## Owner phone check (after review)
Open the triangle sample. The small glowing phone mark should be at the top right, level with Settings. Trace the triangle: the canvas
should not move. TalkBack should swipe from Settings straight to the title, with nothing spoken for the logo. Check with spooky on and off.
