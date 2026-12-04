# T119 Report — Repair T118 Round

## Fixes Applied (one line per fix)
1. **Ask errors (`frontend/src/flow/ask.ts`, `frontend/src/screens/Explore.tsx`):** Stopped passing `{ typed: true }` to `askErrorMessage` in all 5 call sites (`ask.ts` lines 421, 538; `Explore.tsx` lines 1321, 1485, 1572) so Requirement 53 wording and first-failure joke return.
2. **Centre ring `setLineDash` guard (`frontend/src/screens/Explore.tsx`):** Guarded both `ctx.setLineDash([3, 4])` and `ctx.setLineDash([])` with `typeof ctx.setLineDash === 'function'` for canvas mocks lacking `setLineDash`.
3. **Settings spooky switch (`frontend/src/components/LabSettings.tsx`):** Restored inline `style={{ width: '48px', height: '48px', margin: 0, flex: '0 0 auto' }}` on `#lab-settings-spooky-switch`.
4. **Capture bats (`frontend/src/styles/spooky.css`):** Set `display: none;` on `html.gt-spooky .gt-capture .gt-spooky-scene__bat--1` and `--2` so bats on Capture no longer overlap buttons.
5. **T112 brand mark e2e (`frontend/e2e/t112.usability.spec.ts`):** Updated test title and expected brand mark dimensions from `40` to `48` to match deliberate T118a sizing.
6. **T115 reduced-motion eyes e2e (`frontend/e2e/t115.spooky.spec.ts`):** Updated test title and expected reduced-motion eye opacity from `0.6` to `0.85` to match deliberate T118b item 5.

## Files Changed
- `frontend/src/flow/ask.ts`
- `frontend/src/screens/Explore.tsx`
- `frontend/src/components/LabSettings.tsx`
- `frontend/src/styles/spooky.css`
- `frontend/e2e/t112.usability.spec.ts`
- `frontend/e2e/t115.spooky.spec.ts`
- `docs/handoffs/T119-report.md` (new)

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: passed (exit code 0).
- Unit (`vitest`), e2e (`playwright`), and `build` counts: not run in this headless pass per Runner note ("Do NOT run the full npm test or build (the reviewer runs them); run only tsc").
