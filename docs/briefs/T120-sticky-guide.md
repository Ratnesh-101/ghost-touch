# T120 — Stay on line and Guide my finger do nothing on the phone

Planner: Claude Code. Builder: Antigravity (agy). No commit. Report to `docs/handoffs/T120-report.md`.

Owner, on a real Android phone: "the stay on line feature isnt doing anything. guide my finger also does nothing."

## Root cause 1: Guide my finger is switched off at build time, and off again in storage

Evidence (code read):
- `frontend/src/config/features.ts` `isGuideEnvOn()` returns `import.meta.env.VITE_FEATURE_GUIDE === '1'`. The live Vercel build does not set it (`docs/OWNER_CHECKLIST.md:9` still has it unticked; `frontend/.env.example` does not list it).
- With the flag off: `LabSettings.tsx:910` hides the whole "Guide my finger" section, `isGuideActive()` is false, so `Explore.tsx:1343` parses voice without guide commands ("guide me to A", "take me to A" are ignored), and the "Guide me" offer button (`Explore.tsx:3210`) never appears after an Ask answer.
- Even with the flag on, `getStoredGuideSetting()` defaults to `false`. The user must also turn the Settings switch on.
- The only ways to START guiding: (a) say "guide me to A" / "take me to A" through Ask voice, (b) after an Ask answer that names a target, tap "Guide me" (48 px, `explore-guide-me`). Stop: say "stop", or Back. No other entry point. Nobody told the owner this.

Spec check: no requirement says Guide must be off by default. Docs (`STEMERGENT_APPENDIX.md:47`, `WIN_PLAN.md:242`) say "flagged OFF" and tests pin it: `tests/config.features.test.ts:8-10,25-26` and `tests/guide.ui.explore.test.tsx:100-106` assert unset means OFF.

Not verified in this pass (time): a full Playwright run with the flag on. Lane A below must do it.

## Root cause 2: Stay on line almost never changes anything a finger can feel

Wiring is complete and correct: every `processPointerMove` call in `Explore.tsx` (2384, 2551, 2598, 2705, 2744, 2843) passes `enabled: stickyLineSettingRef.current`; hold state resets on lift and on pointerdown; storage key `gt_sticky_line_enabled` defaults off; only the `explorer` preset turns it on, `standard` turns it off.

The problem is the PROPOSED numbers in `core/sticky.ts` (hold 200 ms, radius 24 px against line 14 px). Simulation through the real `processPointerMove` + `hapticEngine` (triangle, side CA, 392x600 inset viewport, 16 ms moves; script: `/private/tmp/claude-501/-Users-nandani-Desktop-ghost-touch/c694ba5f-8849-4d24-ab38-a13d54761fd0/scratchpad/t120/sim.test.ts`):

| Finger trace | OFF pulses/stops | ON (200 ms, 24 px) | hold 60 ms, 24 px | hold 60 ms, 32 px |
|---|---|---|---|---|
| Wobble ±18 px at 2 Hz (a real wobble) | 12 / 6 | **12 / 6 (identical)** | 19 / 0 | 19 / 0 |
| Wobble ±12 px | 19 / 0 | 19 / 0 | 19 / 0 | 19 / 0 |
| Drift off at 30 px/s | 10 / 1 | 14 / 1 | 14 / 1 | 19 / 0 |
| Drift off at 60 px/s | 7 / 1 | 9 / 1 | 9 / 1 | 19 / 0 |
| Rest 18 px off the line | 4 / 1 | 19 / 0 | 19 / 0 | 19 / 0 |

Why: a wobble that leaves the 14 px band does so within about 140 ms of re-entering, so `heldMs` never reaches 200 ms and the line is never "held". The feature only helps a slow, one-way drift, and then only for an extra 10 px (about 1.5 mm, much less than a fingertip) before the buzz stops exactly as it does with the switch off. There is also no feedback in Explore that the switch is on.

Not done (time): touch traces on the live site. The simulation uses the same code the live build ships.

## Fix

### Lane A (agy): Guide on (files: `frontend/src/config/features.ts`, `frontend/.env.example`, `frontend/tests/config.features.test.ts`, `frontend/tests/guide.ui.explore.test.tsx`, `docs/OWNER_CHECKLIST.md`)
Tonight, with no code risk, the OWNER does this: Vercel → Project → Settings → Environment Variables → add `VITE_FEATURE_GUIDE` = `1` (Production and Preview) → Deployments → Redeploy the latest. Then on the phone: Settings → "Guide my finger" → on (it speaks "Finger guidance enabled.").

Code default (only if the owner says yes: it reverses the documented "flagged off" choice, and changes the tests that pin it):
1. `isGuideEnvOn()` → `import.meta.env.VITE_FEATURE_GUIDE !== '0'` (same as `isSpookyEnvOn`). Fix the doc comment at the top of the file.
2. Tests first: change `config.features.test.ts` so unset → ON, `'0'` → OFF, `'1'` → ON; keep the existing `'0'` cases in `guide.ui.explore.test.tsx`, and change only the unset case at line 102 to expect ON. Run them red before step 1.
3. Keep the stored switch default OFF (the user still opts in, and the switch speaks its state).
4. Add `VITE_FEATURE_GUIDE=` with a one-line comment to `frontend/.env.example`.
5. Verify end to end: `npm run build` with the flag on into a scratch copy, Playwright with `navigator.vibrate`, `speechSynthesis` and `AudioContext` stubbed: Settings shows the switch; switch on; open the triangle sample; type "guide me to A" in the Ask box; expect "Guiding to A." spoken, vibrate calls while the finger moves toward A, an arrival line, and "stop" ends it with a spoken line. Report what you saw.

### Lane B (agy): Stay on line felt (files: `frontend/src/core/sticky.ts` constants only, `frontend/tests/explore.sticky*.test.ts*` or a new `frontend/tests/sticky.feel.test.ts`)
**LOUD: this edits `core/`, and the two numbers are PROPOSED values that need the owner's approval first.** Recommended: `STICKY_HOLD_MS` 200 → 60, `STICKY_RADIUS_PX` 24 → 32. No other change in `core/`; no `*.prop.test.ts` edits; no tuned value of `tech.md` changes (line radius 14, vertex 22, line 80 ms, retrigger 70 ms all stay).
1. Test first (new `tests/sticky.feel.test.ts`): replay the ±18 px 2 Hz wobble and the 60 px/s drift through `processPointerMove` (copy the scratch script). Expect: with sticky ON, zero `vibrate(0)` stops while the finger stays within 30 px; with sticky OFF, at least one stop. It fails today.
2. Change the two constants. Run `npm test`; if a property or unit test pins 200 or 24, stop and report it, do not edit it.
3. Update the `tech.md` proposed row only if the owner approves (Kiro-owned file: tell the owner, do not edit `.kiro/`).

Lanes A and B touch disjoint files and can run in parallel.

## Definition of Done
- Lane A: with the Vercel variable set (or the approved code default), Settings shows "Guide my finger", the switch speaks its state, "guide me to A" starts guidance with spoken start and arrival, "stop" and Back stop it, all controls 48 px. Playwright evidence in the report.
- Lane B (if approved): the new feel test passes, was red before, the full `npm test` and `npm run build` pass, no existing test weakened.
- `docs/handoffs/T120-report.md` lists changed files, test counts before and after, and the phone steps: Settings → Explorer preset (or Stay on line on), trace side CA with a small wobble; the buzz should not break.
- No commit, no push.

## Needs the owner
1. Set `VITE_FEATURE_GUIDE=1` on Vercel tonight, or approve the code default (on unless "0").
2. Approve the sticky numbers (hold 60 ms, radius 32 px), or keep 200/24 and accept that Stay on line is nearly unfeelable.
3. Tell the owner how Guide starts: Ask, then say "guide me to A", or tap "Guide me" after an answer.
