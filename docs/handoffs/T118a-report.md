# T118a Report — Explore screen fixes (UX + a11y)

## Summary of Changes

1. **Read all must not cover the message** — **Done**
   - [explore.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/explore.css#L583-L611) and [explore.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/explore.css#L1217-L1242)
   - Changed `.gt-explore__status-open` from `position: absolute` (with `right: 4px; bottom: 4px;`) to `position: static; flex: 0 0 auto; align-self: center;` in both the base rule and the `@media (orientation: landscape) and (max-height: 480px)` block (removing `top/bottom/right` offsets and `overflow: visible`).
   - Added `.gt-explore__status-card--clipped` (`display: flex; align-items: center; gap: 8px;`) and `.gt-explore__status-card--clipped .gt-explore__status` (`flex: 1 1 auto; min-width: 0;`) in both blocks without changing status card height.

2. **Help text gets Read all too** — **Done**
   - [Explore.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/screens/Explore.tsx#L718-L732)
   - Updated `useLayoutEffect` `measure()` to check `card.scrollHeight > card.clientHeight + 1` when `isHelpDisplayed` is true, and `p.scrollHeight > p.clientHeight + 1` otherwise (`isHelpDisplayed` is in the effect dependency array).
   - [explore.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/explore.css#L589-L600)
   - Added `.gt-explore__status-card--clipped.gt-explore__status-card--help { display: flex; overflow: hidden; }` and `.gt-explore__status-card--clipped .gt-explore__status--help { overflow: hidden; }`.

3. **Focus trap in StatusSheet** — **Done**
   - [StatusSheet.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/components/StatusSheet.tsx#L12-L97)
   - Added `panelRef` and `onKeyDown` on `.gt-explore__sheet-panel` to handle `Escape` and wrap `Tab` / `Shift+Tab` across focusable elements inside the panel (excluding `<p tabIndex={-1}>` from Tab order while keeping initial focus on `textRef`).
   - Added a `document` `keydown` listener for `Escape` while mounted (cleaned up on unmount).

4. **Focus not lost when Read all disappears** — **Done**
   - [Explore.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/screens/Explore.tsx#L954-L963) and [Explore.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/screens/Explore.tsx#L3347-L3350)
   - Added `focusStatusOpenOrCanvas()` helper that focuses `statusOpenRef.current` if `btn && btn.isConnected`, otherwise focuses `canvasRef.current`. Used in `StatusSheet`'s `onClose`.

5. **Escape closes the Ask box** — **Done**
   - [Explore.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/screens/Explore.tsx#L3305-L3311)
   - Added `onKeyDown` on `<form className="gt-explore__ask-form">`: when `e.key === 'Escape' && !isBusy`, calls `e.preventDefault(); e.stopPropagation(); handleCloseTextBox();`.

6. **Ask text box too narrow** — **Done**
   - [explore.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/explore.css#L526-L535)
   - Set `flex: 1 1 auto; min-width: 0; width: auto; font-size: 16px; box-sizing: border-box;` on `.gt-explore__ask-input`.

7. **Ask box overlaps the bottom of the button row** — **Done**
   - [explore.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/explore.css#L549-L575) and [explore.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/explore.css#L1213-L1222)
   - Set `height: 48px; box-sizing: border-box; align-items: stretch;` on `.gt-explore .gt-explore__footer .gt-explore__ask-form` (and `height: 48px` in the small-height media block), and constrained `.gt-explore__send`, `.gt-explore__ask-input`, and `.gt-explore__ask-close` inside the form to `min-height: 48px; height: 48px; box-sizing: border-box;` (`.gt-explore__footer` already has `position: relative`).

8. **Typed questions get typed error lines** — **Done**
   - [ask.ts](file:///Users/nandani/Desktop/ghost-touch/frontend/src/flow/ask.ts#L108-L166) and [ask.ts](file:///Users/nandani/Desktop/ghost-touch/frontend/src/flow/ask.ts#L537-L538)
   - Added optional 4th parameter `opts?: { typed?: boolean }` to `askErrorMessage`. When `typed` is true, maps `ask.errorTimeout`, `ask.errorBusy`, `ask.errorServer`, `ask.errorBadResponse`, and `ask.errorServerUnreachable` to `${key}.typed` with `jokeless = true`. Leaves `ask.errorOffline` and all `ListenError` cases unchanged.
   - Updated `AskManager.submitTextAsk` and `Explore.tsx` `handleTextSubmit` catch ([Explore.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/screens/Explore.tsx#L1568)) to pass `{ typed: true }`.

9. **Bigger Explore logo so the eyes read as eyes** — **Done**
   - [explore.css](file:///Users/nandani/Desktop/ghost-touch/frontend/src/styles/explore.css#L76-L87): updated `.gt-explore__brand` and `.gt-explore__brand-mark` from `40px` to `48px`.
   - [Explore.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/screens/Explore.tsx#L3066): updated `<Logo variant="mark" decorative height={48} ... />`.
   - [explore.logo.test.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/tests/explore.logo.test.tsx#L154): updated height expectation from `'40px'` to `'48px'`.

10. **Visible labels on bar charts and graphs** — **Done**
    - [Explore.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/screens/Explore.tsx#L1712-L1754)
    - In `renderStaticScene` after bars are stroked: draws `b.label` (`y_base + 18`) and `String(b.value)` (`y_top - 8`) for bars, `poly.label` near last point for polylines, and `x` / `y` axis labels for `kind === 'function_graph'`, clamped to `[4, w - 4] x [14, h - 4]`, then resets `ctx.textAlign = 'start'` before vertex labels.

11. **Centre mark looks intentional, not stray** — **Done**
    - [Explore.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/screens/Explore.tsx#L70) and [Explore.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/src/screens/Explore.tsx#L1619-L1631)
    - Imported `CENTRE_RADIUS_PX` from `../flow/explore` and replaced the grey cross with a faint green dashed ring (`rgba(57, 255, 136, 0.28)`, `setLineDash([3, 4])`, radius `CENTRE_RADIUS_PX`, reset `setLineDash([])`) plus a 2px dot.

12. **New tests** — **Done**
    - [t118a.explore.test.tsx](file:///Users/nandani/Desktop/ghost-touch/frontend/tests/t118a.explore.test.tsx)

## Verification

- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: **Passed** (exit code 0, no output).
- Targeted `vitest run` (`cd ... && npx vitest run tests/t118a.explore.test.tsx tests/explore.logo.test.tsx tests/t112.usability.test.tsx`): **Not run** — the headless runner allowlist (`scripts/agy-run.sh`) only permits exact commands from the repo root without `cd`/`&&`/`npx vitest`, and the task forbids running the full suite (`npm --prefix frontend test`).
