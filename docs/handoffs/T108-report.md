# T108 Report: update three stale test expectations

- **Date:** 2026-12-03
- **HEAD SHA:** `5e6aa0f` (`git log --oneline -5`)
- **Tool:** Antigravity (planned by Claude Code, T108)
- **Brief:** `docs/briefs/T108-stale-assertions.md`

## Files changed

| File | Change |
|---|---|
| `frontend/tests/AccessibleButton.test.tsx` | In `'defines cursor: not-allowed and disabled styling in CSS'`, kept `expect(rules).toMatch(/cursor:\s*not-allowed/)` and replaced `expect(rules).toMatch(/opacity:\s*0\.55/)` with `expect(rules).toMatch(/opacity:\s*1/)` and `expect(rules).toMatch(/color:\s*var\(--gt-text-muted\)/)`, matching `.gt-control:disabled` in `frontend/src/styles/global.css`. |
| `frontend/tests/spooky.s1.test.tsx` | Updated both assertions of `'Fog, glowing eyes and creature jokes.'` (in `'English text is as specified'` and `'shows a named, 48 px, checked-by-default switch with its hint'`) to `'Fog, moon, creaks and creature jokes.'`, matching `settings.spooky.hint` in `frontend/src/i18n/index.ts`. |
| `docs/handoffs/T108-report.md` | This report. |

## Verification

- `npm --prefix frontend exec -- tsc -p frontend --noEmit` -> **passed** (exit 0).
- `npm --prefix frontend test` -> **passed** (exit 0): `Test Files  280 passed (280)`, `Tests  3596 passed | 1 todo (3597)`.
- No commit created (`git commit` not run).
