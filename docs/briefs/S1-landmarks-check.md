# S1: independent check of graph landmarks (agy)

Branch stem-for-tomorrow. The feature is in `frontend/src/core/landmarks.ts`, `guide/semantic.ts`, `flow/commands.ts`, `flow/ask.ts` (commits after 993f94f). Try to break it.
1. New `frontend/tests/landmarks.robust.test.ts`: curves like a real vision-model polyline: uneven point spacing, jitter, 25-40 points, one curve split into two or three polylines, points listed right-to-left, two overlapping curves, a vertical segment, duplicate points, NaN-free but out-of-order input. Assert what a student should hear (counts, order). Only assert behaviour that is clearly correct; if the code fails one, keep that test as `it.fails` with a one-line comment and REPORT it; do not change product code.
2. New `frontend/e2e/landmarks.spec.ts`, following the existing e2e style: open the Sine sample, type "how many peaks" in the Ask box path the way other e2e tests do, assert the spoken/status text; with Guide on, "next peak" starts guidance; no console errors.
Edit only those two new files and `docs/handoffs/S1-report.md`. Run `npm --prefix frontend test` and tsc. Do not commit.
