# Ghost Hunt on Walk: Explore wiring (Requirement 55, task 95.6, lane L3)

Files edited: `frontend/src/config/features.ts`, `frontend/src/vite-env.d.ts`, `frontend/src/screens/Explore.tsx`, `frontend/tests/explore.hunt.oracle.test.tsx` (new), this note. Line endings kept as they were (Explore.tsx has mixed endings; edits matched the surrounding line).

## What changed
- `isHuntEnvOn()` reads `VITE_FEATURE_HUNT`, on only when exactly `"1"`. No Settings switch, no storage key.
- Explore: `hunt = useMemo(() => isHuntEnvOn() ? huntWalk(scene, { raw }) : null)`. `activeWalk = walk ?? hunt` replaces `walk === null` in the next/repeat handlers, the touch stepper, the held-touch stepper and the voice "next step" path, so a hunt works when no template walk exists. With the flag off `hunt` is null and `activeWalk === walk`.
- Button `explore-hunt`, labelled by `hunt.start`, min 48x48, shown only when `hunt !== null` and no walk is running. A running hunt hides the Walk button (`huntRunningRef`).
- `handleStartHunt` stops any running walk silently (clears the interval and state, no speech), then uses the existing `startWalk` path.
- Tuned haptic values, `.kiro/agents` and the core were not touched. No new vibration, tone or earcon.

## Results
- `npx tsc --noEmit`: exit 0 (`hunt-wire-tsc.txt`).
- `npx vitest run tests/explore.hunt.oracle.test.tsx tests/walk tests/explore`: 39 files, 438 tests passed (`hunt-wire-vitest.txt`). Note: the literal `tests/walk*` filter matched no file under PowerShell, so the `tests/walk` filter was used, which includes all `walk.*` tests and every `explore.*` test (the flag-off regression).
- New tests: flag off (no button, Walk button present), flag `"true"` (no button), flag on with a Raw scene (no button), flag on (labelled 48 px button, tap, intro, find each part, next step, done line, buttons return).

## Not done
- Not tried on a phone. The hunt button is not in the Walk voice command "walk me through" start path (voice start still starts the template walk).
- `.env.example`, translation CSV/MD rows and removal of `.fails` markers belong to other lanes in 95.6.
