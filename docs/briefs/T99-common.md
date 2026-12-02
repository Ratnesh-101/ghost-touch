# T99 parallel lanes: shared rules (read with your lane brief)

Three agy lanes run AT THE SAME TIME on the Wake intro: T99a (logic and wiring), T99b (visuals and motion), T99c (Playwright e2e). The full spec, Requirement 57 (written by Claude Code, not Kiro), the beats table and the rules are in `docs/briefs/T99-wake-intro.md`. Read it fully. Where it gives one builder the whole job, your lane brief narrows it: **edit only the files your lane owns**.

- The contract is `frontend/src/flow/introTypes.ts` (planner-owned, do not edit). Build against it exactly. If it is missing something, write that under "Contract requests" in your report and work around it inside your own files.
- While lanes run in parallel, `tsc` or tests may fail because of another lane's unfinished files. Do not touch them. Record those failures in your report as "other lane", and make sure none of the errors is in YOUR files.
- `AGENTS.md` applies (no git, no `.env*`, no Kiro-owned files, no `any`, no `console.log`, `t()` for strings, 48 px targets, browser APIs only in `drivers/`, no new dependencies, tuned haptics only).
- Report: `docs/handoffs/T99<lane>-report.md` (IN PROGRESS at the start, DONE at the end; list files touched, real command results, contract requests). Do NOT edit `docs/BUILD_LOG.md` (the planner writes one entry for all lanes, to avoid edit collisions).

## Animation feel (owner's direction; applies to T99b, and T99c checks nothing about it)
The owner wants the polish of a calm, high-quality Android onboarding animation (they named the Regain app on the Play Store as the reference). **Do not copy any other app's artwork, characters, colours or layout.** Use our own creature, a triangle and the green `#39ff88` glow (via tokens). Take only the qualities:
- **Smooth, eased, never linear.** Entrances use an ease-out such as `cubic-bezier(0.22, 1, 0.36, 1)`; anything that moves through the frame uses `cubic-bezier(0.65, 0, 0.35, 1)`.
- **Layered stagger.** Parts arrive one after another, 80 to 150 ms apart (glows stay at least 340 ms apart, per the flash rule), so each beat feels choreographed rather than popped in.
- **Continuity.** One triangle stays on stage from beat 2 to beat 4 and each beat adds to it (nerve line, then lit corners, then the voice wave). Avoid hard scene swaps in normal motion; a beat change is a short cross-fade of the caption (300 to 400 ms) while the stage carries on.
- **Depth.** A subtle scale (0.96 to 1) and a drift of at most 8 px on entrances; the drawn line uses a stroke-dashoffset draw; the glow uses opacity and a drop-shadow token.
- **Calm.** Nothing bounces or overshoots more than 2%, nothing loops, and every animation is at most 1200 ms (P18). Reduced motion gets no animation at all.
