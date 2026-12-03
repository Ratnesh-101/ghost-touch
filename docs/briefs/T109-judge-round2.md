# Lane T109: two defects from the second judging round

Planned from Opus judge findings (2026-12-03). Not Kiro's work.

## A. A spooky sting must never play over speech (blind-user defect)
Tapping Back in Explore starts the creak within milliseconds of the Capture prompt and the back earcon (`screens/Explore.tsx` calls near lines 1005 and 1849; guard in `drivers/audio.ts` around line 544 only skips while a theremin or guide tone plays). The intro swell (`components/start/WakeIntro.tsx` around line 61) has the same gap.
Required: a sting never overlaps app speech or an earcon. Prefer the smallest rule: skip the sting when speech is speaking or about to be spoken in the same action; if that would mean the creak or swell never plays, remove that sting call instead of delaying speech. Never delay, cancel or change any speech, vibration or tone. Add a unit test that fails before the fix.

## B. Honest hook claims
Read `docs/BUILD_LOG.md` around line 762 and `docs/KIRO_WRITEUP.md` section 4 and `docs/kiro-evidence/` before editing. Where `docs/KIRO_WRITEUP.md` (around line 12), `README.md` (the Kiro row near line 132) or `submissions/devpost_description.md` (around lines 40 and 42) say Kiro wrote the hooks, state exactly who wrote which, as the log shows (the judge read it as 6 by Kiro, 3 by Antigravity: verify). Where the text says hooks re-run tests on save as an observed fact, say the hooks are defined and that no firing was recorded. In the README row that says Kiro's credits ran out on 2026-11-02, add that Kiro returned on 2026-11-07 if the log and `kiro:` commits support it. Invent nothing.

## Also
Fix the outdated comment at the top of `frontend/e2e/spooky.spec.ts` that says Explore has no spooky element.

Do not touch `core/`, `.kiro/`, `*.prop.test.ts`, haptic values or packages. Do not commit. Run tsc, `npm --prefix frontend test`, `npm --prefix frontend run build`. Report to `docs/handoffs/T109-report.md`.
