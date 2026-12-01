# Ghost Touch: final human handoff (2026-11-29)

Everything an agent could do is done and verified. This is what only a person can check or decide. Do it in order. Detailed phone rows are in `docs/PHONE_TEST.md` (Steps 21 to 23) and `docs/EOD_TEST_RUNBOOK.md`; submission steps are in `submissions/checklist.md` and `submissions/HUMAN_ONLY.md`.

Deadlines (IST): STEMergent judging starts 2026-11-30. Kiroween submission closes **Sat Dec 5, 3:30 AM** (Fri Dec 4, 2:00 PM PT). Aim to finish Dec 4 evening.

## 1. What is verified (no need to redo)
| Check | Result | How |
|---|---|---|
| Type check | clean | `tsc --noEmit` |
| Frontend tests | 272 files, 3485 passed | `vitest run` on a quiet machine (one load-sensitive flake seen twice under CPU contention, passes alone 3 of 3: `tests/build.screen.oracle.test.tsx`) |
| Production build | ok | `npm run build` |
| Playwright, flag off | 222 of 222 on Galaxy S24 and S24+ emulation | full suite |
| Playwright, Hunt flag on | 2 of 2 | `VITE_FEATURE_HUNT=1` run of `e2e/explore.hunt.spec.ts` |
| Backend | pytest passes (one rate-limit test was flaky once, 3 of 3 alone) | `pytest` |
| CI on `c3c0612` | CodeQL, Gitleaks, CI, Dependency Audit, Submission Guard, Release Drafter all green | GitHub Actions |
| Live site, emulated phones | all areas pass; report: `docs/reports/live-test-final-2026-11-29.md` | Opus Playwright run against https://ghost-touch-iota.vercel.app |
| Secrets | no key patterns in any commit diff; only `.env.example` files tracked; `.kiro/` tracked and not ignored | `git grep`, `git log -G` |
| Tuned haptic values | unchanged (haptic engine has zero diff) | `git diff` |

Live site facts: greeting and next-step lines work, samples open and trace, offline PWA works, Hindi and Gujarati have no overflow at 200% font, 254 KB on throttled 4G. **Ghost Hunt is deployed but hidden** (the Vercel variable `VITE_FEATURE_HUNT` is not set).

## 2. NOT verifiable by an agent: do these yourself
### A. Tonight, before judging (about 45 minutes)
1. [ ] **Start the uptime bot** (UptimeRobot or cron-job.org): HTTP check on `https://<render-url>/api/v1/health` every 5 minutes. Never point it at upload or Ask. Pass: after 20 minutes idle, `/health` answers in under 2 s.
2. [ ] **Confirm Vercel shows commit `c3c0612` as the production deployment** and that `VITE_FEATURE_HUNT` is NOT set in Vercel's environment variables (Settings, Environment Variables).
3. [ ] **Phone, TalkBack OFF, live URL, Chrome on your OnePlus** (`docs/EOD_TEST_RUNBOOK.md` section B):
   - Start tap vibrates once and speaks a greeting and next step.
   - Triangle, sine, bars eyes closed: line buzz, corner "bzzzz-tap" with the label spoken, quiet after a corner, the sine tone rises and falls.
   - **Corners near the canvas edge** can be found and show whole dots (new inset fix).
   - Ask by voice: "How long is AB?" must answer 5 cm; "How long is BC?" 3 cm; "What colour is it?" must say "I don't know from this diagram."
   - Ask failure (mobile data off): a plain action and a joke clause, focus lands in the typing box; a second failure has no joke.
   - A real photo of a printed textbook triangle returns AI mode (up to about 40 s on a cold start) with "reading" spoken while you wait; a messy photo falls back to Raw Mode outlines.
   - Airplane mode after one online visit: open a sample, also from the home-screen icon (PWA).
4. [ ] **Phone, TalkBack ON** (`docs/PHONE_TEST.md` Step 21). Highest value: speech does not talk over TalkBack on Start, Capture, Explore; the Settings sheet does not let focus escape to the screen behind it; Build speaks its next step; Correct intro once; Raw notice once; Teach Back lands on Capture; Saved Delete keeps focus on the new button.
5. [ ] **Hindi and Gujarati**: a voice exists or the English "no voice" notice plays; nothing is cut off. Ask a native speaker to listen to Start, Capture and the error lines (`docs/user-test/translation-review.md`).

### B. STEMergent entry (10 minutes, before judges look)
6. [ ] Open your STEMergent Devpost entry: confirm it is submitted and the live link works logged out in a private window.
7. [ ] If editable, update `docs/STEMERGENT_SUBMISSION.md` / the entry text: remove "as submitted before", fill `[FILL]` links, current test counts (3485 vitest, 222 Playwright, 272 test files).
8. [ ] Keep the honest line: no blind student has used it yet. Mention BPA sessions only if they happened.
9. [ ] Repo visible as the rules require (public if needed). In a private window confirm `.kiro/` (specs, hooks, steering) shows at the root.

### C. Optional: Ghost Hunt (only if you want it in the video)
10. [ ] `docs/PHONE_TEST.md` Step 23 on a **flag-on build only** (`VITE_FEATURE_HUNT=1 npm run dev -- --host` over HTTPS, or a Vercel preview with the variable). Hunt is not phone-tested and its Hindi and Gujarati text is machine-written. Do not set the variable on production before judging.

### D. Kiroween (before Dec 5 3:30 AM IST)
11. [ ] **Video, under 3:00, public on YouTube** from `submissions/demo_script.md`: real phone, a blindfolded or blind user, the Ghost Host greeting with its next-step line, on screen a Kiro spec (Requirement 53 or 55), a hook, and a steering doc (`tech.md` haptic table). Captions or transcript. No copyrighted music. Wake Render first.
12. [ ] **Fill every `[PLACEHOLDER]` in `submissions/devpost_description.md`**: video URL, screenshot or GIF, BPA Ahmedabad and Bhopal results (real ones only, or say none yet), features built since Nov 16, one real bug a property test or hook caught (see `docs/BUILD_LOG.md`). Swap `../` links for full GitHub URLs.
13. [ ] **Built With**: paste `submissions/built_with.txt`; Kiro must be listed. Name Kiro features used: specs, hooks, steering, custom agents.
14. [ ] **Honest disclosures** on Devpost: tools used (Kiro, Antigravity, Claude Code, Gemini, OpenAI, Nebius), the start date (work began Oct 31, first commit Nov 1; read the Kiroween rules on pre-existing work and ask the organisers if unsure), and that Hindi and Gujarati are machine-translated unless a native speaker reviewed them.
15. [ ] Blog and social posts (`docs/BLOG.md`, `docs/SOCIAL.md`), team members added and accepted, preview logged out, then **Submit, not Save draft**. Save the confirmation.
16. [ ] **Final freeze:** `gitleaks detect --source . --log-opts="--all"` on the last HEAD and read it yourself; CI green; `git status` clean; pushed HEAD equals local; re-test the live URL logged out.

## 3. Decisions only you can make
- **`.kiro/agents/*.json` (4 files, uncommitted):** `kiro-cli agent upgrade` added unconditional `fs_write allow` and `shell allow` rules to every agent, including the read-only auditor and reviewer (audit A4-1 says do not ship as is). The committed old format works for judges. Options: leave them uncommitted (current), or ask Claude Code to tighten the rules and commit.
- **Start date wording** for Devpost (Opus suggested wording is in `submissions/devpost_description.md` "Timeline").
- **Hindi and Gujarati jokes**: currently English-only jokes. Keep, or remove jokes everywhere.
- **Ghost Hunt**: turn the flag on after Dec 5 judging, or keep as a documented experimental feature.
- **A joke on the very first Ask timeout** is allowed by the rules; remove it if you prefer none on a first failure.
- **`SUBMISSION_AUDIT.md`** is private advice and stays uncommitted.

## 4. Known minor issues (none blocking; none fixed on purpose, to keep your phone test valid)
1. **Misleading error text:** when the Ask request fails at the network level but the phone is online, the app says "I can't reach the internet" (see `frontend/src/flow/ask.ts` around lines 120 to 153). Fix: use that wording only when the phone really is offline.
2. **Latin wordmark** "Ghost Touch" on the Start screen in Hindi and Gujarati (`frontend/src/components/Logo.tsx:171`); screen readers already hear the translated name.
3. **Error order:** the first forced Ask failure speaks the plain action first and then the joke. The code and spec intend that; wording elsewhere that says "joke then plain" is just loose.
4. **Build's `feelSmall` threshold** was brought in line with the inset drawing; confirm on a narrow phone that the "points are close together" notice still makes sense.
5. **Flaky tests under load:** `tests/build.screen.oracle.test.tsx` can fail when the machine is busy; it passes alone. Not a product bug.

## 5. If something fails on the phone
Paste the result back to Claude Code with the step number and what you heard or felt. Rollback options, in order: fix forward (small, tested); revert the specific commit (`git revert <hash>`, each feature is its own path-scoped commit); or Vercel instant rollback to the previous production deployment. The last known-good earlier bundle before today's work was `index-C24CFnRA.js`.

## 6. Where everything is
- Live app: https://ghost-touch-iota.vercel.app. Repo: https://github.com/Ratnesh-101/ghost-touch.
- Verification reports: `docs/reports/live-test-final-2026-11-29.md`, `live-test-2026-11-28.md`, `wb-playwright-probe.md`, audits `wa-*.md`, `final-audit.md`.
- Kiro evidence: `docs/kiro-evidence/` (spec to property to task to files for Requirements 53 and 55), `docs/KIRO_WRITEUP.md`, `docs/BUILD_LOG.md`.
- Specs, hooks, steering: `.kiro/`. Submission drafts: `submissions/` (local only, not in git).
