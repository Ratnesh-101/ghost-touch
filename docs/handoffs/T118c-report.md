# T118c Report — Copy Fixes (i18n) and Build Log

## Files Touched
- `frontend/src/i18n/index.ts` — updated `host.saved.emptyNext` and added `ask.errorTimeout.typed`, `ask.errorBusy.typed`, `ask.errorServer.typed`, `ask.errorBadResponse.typed`, and `ask.errorServerUnreachable.typed` in `en`, `hi`, and `gu`.
- `frontend/tests/t118c.copy.test.ts` — new unit tests covering `en`, `hi`, and `gu` resolution, `host.saved.emptyNext` content, `.typed` content rules, and `lintHostLine` compliance.
- `docs/BUILD_LOG.md` — appended the `2026-12-04` T118 round summary entry (`Antigravity (agents) + Claude Code (planning briefs)`), noting that none of it was tested on a phone yet.
- `docs/handoffs/T118c-report.md` — this report.

## Parity & Existing Test Check
- Inspected `frontend/tests/b.nextlines.test.tsx`, `frontend/tests/host.i18n.oracle.test.ts`, `frontend/tests/host.screen.oracle.test.tsx`, and `frontend/tests/k8.i18n.test.ts`.
- None of them dynamically enumerate `ask.error*` keys (they check explicit lists); `k8.i18n.test.ts` checks `en`/`hi`/`gu` key count and placeholder parity, which is preserved because every new/updated key is defined in all three language tables.
- `host.saved.emptyNext` is checked by `host.i18n.oracle.test.ts` (`HOST_KEYS` prefix `host.`) via `lintHostLine`; the updated `en`, `hi`, and `gu` strings satisfy `lintHostLine` (no banned characters, <= 25 words per sentence, action words present, no banned or technical words).

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: **passed** (exit code 0, no output).
- Targeted `npx vitest run tests/t118c.copy.test.ts tests/b.nextlines.test.tsx ...`: **not run** in this headless session because the `RULES FOR THIS HEADLESS RUN` command allowlist forbids `cd`, `&&`, and `npx vitest` (only `npm --prefix frontend test` is allowlisted for Vitest, and the task instructs not to run the full suite). Reviewer should run the targeted Vitest files.
- Phone / TalkBack testing: **not done**.

## Needs from Kiro
- None.
