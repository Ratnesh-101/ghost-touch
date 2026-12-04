# Lane T119: repair the T118 round (21 unit, 12 e2e failures)

Planned by Claude Code; applied by Antigravity. One agent can do it all (about 15 lines). If split, the file sets are disjoint: **A** = `src/flow/ask.ts`, `src/screens/Explore.tsx`; **B** = `src/components/LabSettings.tsx`, `src/styles/spooky.css`; **C** = `e2e/t112.usability.spec.ts`, `e2e/t115.spooky.spec.ts`.

## Rule used
An existing test that fails means the product change is wrong, so fix the product. A test written today may change an expected value only when the new behaviour is deliberate and the test's purpose stays.

## You may edit ONLY
- `frontend/src/flow/ask.ts`
- `frontend/src/screens/Explore.tsx`
- `frontend/src/components/LabSettings.tsx`
- `frontend/src/styles/spooky.css`
- `frontend/e2e/t112.usability.spec.ts`
- `frontend/e2e/t115.spooky.spec.ts`
- NEW `docs/handoffs/T119-report.md`

Do not touch other tests, `i18n/index.ts` (the `.typed` keys stay; `t118c.copy.test.ts` checks that they exist), `core/`, `.kiro/`, `frontend/dist`, `.env`, or git. Do not commit.

## Edits

### 1. Ask errors: go back to the Requirement 53 wording (fixes `ask.errors`, `flow.ask`, `hx5.askResilience`, e2e `host.guide` 2nd-failure)
The existing tests and Requirement 53 expect the old lines ("...or type your question in the box below the diagram", plus the joke on the first failure). Leave the `opts.typed` parameter of `askErrorMessage` in place (`t118a.explore.test.tsx` calls it directly), but stop passing it.
- `src/flow/ask.ts`, both lines (~418 and ~535):
  `askErrorMessage(finalErr, undefined, undefined, { typed: true })` -> `askErrorMessage(finalErr)`
- `src/screens/Explore.tsx`, all three lines (~1321, ~1485, ~1572):
  `askErrorMessage(err, undefined, undefined, { typed: true })` -> `askErrorMessage(err)`

### 2. Centre ring: setLineDash guard (fixes `explore.bu9`, `explore.outlines`: "ctx.setLineDash is not a function")
`src/screens/Explore.tsx` ~1628 and ~1632:
```diff
-    ctx.setLineDash([3, 4]);
+    if (typeof ctx.setLineDash === 'function') ctx.setLineDash([3, 4]);
 ...
-    ctx.setLineDash([]);
+    if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);
```
(Real browsers always have it, so the ring is unchanged on the phone.)

### 3. Settings spooky switch: put the 48 px inline size back (fixes existing `spooky.s1`)
`src/components/LabSettings.tsx` ~549, after `onChange={handleToggleSpooky}`:
```diff
                   onChange={handleToggleSpooky}
+                  style={{ width: '48px', height: '48px', margin: 0, flex: '0 0 auto' }}
                 />
```

### 4. Capture bats: hide them (fixes e2e `t115` "bats never overlap text or controls")
Before T118 the Capture scene was not visible, so its bats never covered anything. Now bat 1 covers the Build button and bat 2 covers the sine and bar chart sample buttons, and moving them hit other buttons (tried below the moon: covers Settings). Reverting is safest: hide both bats on Capture only. The moon, eyes and fog stay. Start and Saved keep their bats.
`src/styles/spooky.css` ~348-356:
```diff
 html.gt-spooky .gt-capture .gt-spooky-scene__bat--1 {
-  bottom: 13%;
-  left: 8px;
+  display: none;
 }
 
 html.gt-spooky .gt-capture .gt-spooky-scene__bat--2 {
-  bottom: 16%;
-  right: 76px;
+  display: none;
 }
```

### 5. Tests written today: update the deliberate values only
- `e2e/t112.usability.spec.ts` ~164-181: T118a made the brand mark 48 px on purpose (`explore.logo.test.tsx` already expects 48). Change the title "mark is 40x40" to "mark is 48x48" and `markBox.width - 40` / `markBox.height - 40` to `- 48`. Keep the alignment, frame-SVG and canvas-unchanged checks as they are.
- `e2e/t115.spooky.spec.ts` ~211 and ~226: T118b item 5 set reduced-motion eye opacity to 0.85 on purpose. Change the title "opacity 0.6" to "opacity 0.85" and `toBeCloseTo(0.6, 2)` to `toBeCloseTo(0.85, 2)`. Keep `animationName === 'none'`, because that is what the test is for (no motion).

## Definition of Done
- `cd frontend && npx vitest run`: 0 failed (was 3662 passing before T118, plus the new t118 tests).
- `npx playwright test`: 0 failed (330 tests).
- `npm run build` passes, then copy the result into `frontend/dist` (dist must be current).
- `git diff --stat` shows only the 6 files above, plus the new report.
- Write `docs/handoffs/T119-report.md` with the unit and e2e counts, the changed files, and one line per fix. No commit.

## Verified result (Claude Code, throwaway copy in scratchpad judge5/repair)
See the counts at the end of this file.
- Targeted e2e, edits 1-3 and 5 applied: `host.guide`, `t112.usability` and the `t115` eyes test all passed (54 passed). The only failures left were the t115 bat-overlap ones, which edit 4 fixes.
- The full vitest and playwright runs with all 5 edits were still going when this brief was written. Antigravity must run both and report the real counts. The scratch copy has no `.kiro/`, so failures in the kiro-hooks config test there come from the copy and do not count.

## Runner note
Do NOT run the full npm test or build (the reviewer runs them); run only tsc. Write docs/handoffs/T119-report.md. Do not commit.
