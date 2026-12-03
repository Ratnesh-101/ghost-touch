# Lane T108: update three stale test expectations

Planned by Claude Code (2026-12-03). Not Kiro's work. T105 changed the string `settings.spooky.hint`; T106 changed disabled buttons from `opacity: 0.55` to full opacity with muted text (Requirement 10.1, 7:1). Three old assertions still expect the previous values.

Edit only:
1. `frontend/tests/AccessibleButton.test.tsx`, test "defines cursor: not-allowed and disabled styling in CSS": expect the new disabled styling (`opacity: 1` and the muted text colour now in the CSS). Keep the `cursor: not-allowed` check.
2. `frontend/tests/spooky.s1.test.tsx`, the two assertions of 'Fog, glowing eyes and creature jokes.': expect the English `settings.spooky.hint` now in `frontend/src/i18n/index.ts`.

Change nothing else; do not weaken any test. Run `npm --prefix frontend test` and `npm --prefix frontend exec -- tsc -p frontend --noEmit`. Report to `docs/handoffs/T108-report.md`. Do not commit.
