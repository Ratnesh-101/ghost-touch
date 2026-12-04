# T126: the logo on Saved diagrams must go home

Brief by Claude Code (small, known fix). The owner tapped the logo on Saved diagrams and nothing happened; they want it to work. T125 had made it decorative to keep an older control count.

1. `frontend/src/screens/SavedDiagrams.tsx`: make the header logo a button: `<HomeLogo onHome={...} />`, doing exactly what the existing Back button does (same handler as Back: one spoken next-step line, clean history, lands on Capture).
2. `frontend/tests/a11y.screens.test.tsx`: in "Saved diagrams with two entries passes a11y DOM checks" only, `interactiveCount` 7 -> 8 (owner approved the new control). Change nothing else in that file. If the empty-state Saved test or any other assertion there would also change, report it.
3. `frontend/tests/t124.logoTopLeft.test.tsx` and `frontend/e2e/t124.logo-top-left.spec.ts`: where they assert the Saved logo is decorative, assert it is a button named t('explore.home') that goes to Capture. Keep every position and size check.
4. Report to `docs/handoffs/T126-report.md`.
Run only `npm --prefix frontend exec -- tsc -p frontend --noEmit`. Do not commit.
