# T111 Report: Brand mark in the Explore top bar

**Builder:** Antigravity
**Date:** 2026-12-03

## Summary of Changes
- `frontend/src/screens/Explore.tsx`:
  - Imported `{ Logo } from '../components/Logo'` in alphabetical order (after `Spark`, before `SettingsLauncher`).
  - Added `<Logo variant="mark" decorative height={28} className="gt-explore__brand-mark" />` inside `.gt-toolbar` after `SettingsLauncher`, leaving the `h1`, badge, and `sceneName` untouched.
- `frontend/src/styles/explore.css`:
  - Added `.gt-explore__brand-mark` right after `.gt-explore__title` (outside any media query) with `flex: 0 0 auto;`, `width: 28px;`, `height: 28px;`, `margin-left: auto;`, `pointer-events: none;`, and `filter: drop-shadow(0 0 6px var(--gt-green-glow));` (tokens only, no hex values).
- `frontend/tests/explore.logo.test.tsx`:
  - New Vitest suite (`@vitest-environment jsdom`) verifying:
    1. Exactly one `data-testid="gt-logo-mark"` with `gt-explore__brand-mark`, `aria-hidden="true"`, `focusable="false"`, and no `role=` or `<title>`.
    2. Mark is inside `class="gt-toolbar"` after `gt-settings-launcher__button` and outside `<h1>...</h1>`.
    3. `<h1>` text remains the scene title (not empty and not only an SVG).
    4. Mark renders both with and without `html.gt-spooky`.
    5. `.gt-explore__brand-mark` in `explore.css` has `pointer-events: none`, `height: 28px`, `flex: 0 0 auto`, and no `#` hex values.

## Spooky-CSS Check
- `grep` was not executed as a shell command because the headless runner allowlist permits only `npm`/`tsc`/`pytest`/`ruff`/`git` read-only commands.
- Inspected `frontend/src/styles/explore.css`, `frontend/src/styles/global.css`, `frontend/src/styles/spooky.css`, and `frontend/src/styles/lab.css` directly:
  - Zero existing `gt-logo` or `brand-mark` rules in any of those stylesheets.
  - Zero `html.gt-spooky` or `:not(.gt-spooky)` rules hide or recolour `.gt-logo` on Explore.

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: clean (exit 0).
- `npm --prefix frontend run build`: succeeded (exit 0, `vite v8.3.8` built 173 modules in 423ms, PWA `generateSW` 24 precache entries, inline SVG only).
- `npm --prefix frontend test`: passed (exit 0, `282 passed (282)` test files, `3607 passed | 1 todo (3608)` tests in `245.90s`).
- Playwright e2e specs (`e2e/explore.canvas-stable.spec.ts`, `e2e/explore.actions-layout.spec.ts`, `e2e/explore.footer-layout.spec.ts`): not run by builder (per headless command allowlist; reviewer runs Playwright).

## `git diff --stat`
```text
 frontend/src/screens/Explore.tsx |  2 ++
 frontend/src/styles/explore.css  | 10 ++++++++++
 2 files changed, 12 insertions(+)
```
(Plus untracked new files: `frontend/tests/explore.logo.test.tsx`, `docs/handoffs/T111-report.md`, and the `docs/BUILD_LOG.md` entry added after this stat.)

## Notes / Unexpected Findings
- In `frontend/tests/explore.logo.test.tsx`, using `// @vitest-environment jsdom` makes `import.meta.url` an `http:` URL, so `new URL('../src/styles/explore.css', import.meta.url)` threw `TypeError: The URL must be of scheme file`. Switched to `fs.existsSync('src/styles/explore.css') ? 'src/styles/explore.css' : 'frontend/src/styles/explore.css'`.
- An earlier `vitest run` executed concurrently with `vite build` timed out on two unrelated tests (`teach.loadDirty.test.tsx`, `build.screen.test.tsx`), and a subsequent run hit 4 transient `vitest-pool` worker-startup timeouts (`explore.helpTap.test.tsx`, `heartbeatDemo.test.ts`, `explore.hunt.oracle.test.tsx`, `capture.cancel.test.tsx`). Re-running `npm --prefix frontend test` cleanly passed all 282 test files (`3607 passed | 1 todo`).
