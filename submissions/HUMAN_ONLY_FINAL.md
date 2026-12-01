# Ghost Touch: human-only final checklist

Updated 2026-11-30. Only a person can check these or decide them. Older sources (FINAL_HANDOFF, HUMAN_ONLY, checklist) are superseded where they differ: commit hash c3c0612, 3485 vitest and 222 Playwright counts are out of date.

## 0) Status snapshot

- Live app https://ghost-touch-iota.vercel.app, repo https://github.com/Ratnesh-101/ghost-touch. main is pushed, CI green, about 3550 vitest tests, about 244 Playwright with spooky on and 230 with it off (rare flakes under load pass when re-run alone).
- Spooky layer is ON by default (fog, eye glow, loading arc, English Ghost Host copy, floating ghost with moon glow on Start). Settings switch "Spooky effects" turns it off; build env VITE_FEATURE_SPOOKY=0 disables it.
- Ghost Hunt is deployed but hidden. Vercel variable VITE_FEATURE_HUNT must NOT be set until Step 23 runs on a flag-on build.
- main history was rewritten and force-pushed 2026-11-30 to remove Co-Authored-By: Claude trailers. Every hash changed, so old hash links are stale. Backup: ghost-touch-pre-rewrite-2026-11-30.bundle in your home folder, plus local tag backup-pre-rewrite-2026-11-30 (not pushed).
- Kiro hit its monthly usage limit (resets next month); agy has quota limits. From now on only Haiku and agy agents are used, at your request. Judges expect Kiro to visibly drive the build.
- Agents cannot verify: real vibration feel, TalkBack, device voices (en, hi, gu), microphone and voice Ask, camera and photo quality, budget phones, fog and ghost on a real screen.

## 1) Do first, tonight, in order

- [ ] **1. Uptime bot.** UptimeRobot or cron-job.org, HTTP check on https://ghost-touch-api.onrender.com/api/v1/health every 5 min. Never point it at upload or Ask. Pass: after 20 min idle, /health answers in under 2 s.
- [ ] **2. Vercel check.** Deployments and Settings > Environment Variables. Pass: production is the newest commit on main (compare with `git log -1` on main, not c3c0612). VITE_FEATURE_HUNT is NOT set.
- [ ] **2b. Share flag.** Pass: you know whether VITE_FEATURE_SHARE is set on Vercel: [PLACEHOLDER: 1 or unset]. Teacher tools, Correct and share links depend on it.
- [ ] **3. Fresh phone load.** Chrome, new tab or incognito, live URL (not localhost). Wake the backend first. Pass: app loads over HTTPS; Start tap buzzes once and speaks the greeting and next step; Capture opens.

## 2) Phone, TalkBack OFF (Chrome on OnePlus Nord CE6)

Full rows: docs/EOD_TEST_RUNBOOK.md section B and docs/PHONE_TEST.md. Note the step number for any failure.

- [ ] **Start and intro (PHONE_TEST Step 2).** Pass: one buzz on tap, greeting then next step spoken, Capture opens.
- [ ] **Samples, eyes closed (Step 4).** Triangle, sine, bars. Pass: line buzz; corner "bzzzz-tap" with label spoken; quiet after a corner; sine tone rises and falls.
- [ ] **Corners near the canvas edge.** Pass: each corner can be found and feels whole (new inset fix).
- [ ] **Ask by voice (Step 7).** Pass: "How long is AB?" gives 5 cm; "How long is BC?" gives 3 cm; "What colour is it?" gives "I don't know from this diagram."
- [ ] **Ask failure, mobile data off (Step 20.6 and 20.7).** Pass: plain action first, at most one short joke after it; focus in the typing box; a second failure has no joke.
- [ ] **Ask error wording.** Pass: with the phone online and the backend unreachable, the app never says "I can't reach the internet" (fixed, confirm once).
- [ ] **Real textbook triangle photo (Step 8).** Pass: AI mode in about 30 to 40 s on a cold start; "reading" spoken while waiting. Write the mode and seconds: [PLACEHOLDER].
- [ ] **Messy photo (Step 8).** Pass: Raw Mode notice spoken once; outlines felt; no crash.
- [ ] **Airplane mode (Step 10 and EOD B6).** Pass: a sample opens offline after one online visit, both from Chrome and from the home-screen icon (PWA, Step 1).
- [ ] **Saved diagram offline (Step 10).** Pass: a saved diagram reopens in airplane mode with no network call.
- [ ] **Largest display and font size (Step 19 and Step 21).** Pass: Start, Capture and Explore not cut off; controls still finger-sized.
- [ ] **Settings open and close (Step 3).** Pass: each speaks once; language and speed persist after reload.
- [ ] **Highlight (Step 15).** Pass: touched side, corner or bar is clearly thicker or brighter indoors and in daylight; it clears on lift; feel and sound unchanged.
- [ ] **Help (Step 16).** Pass: Help speaks once; a second-finger tap works while a finger rests on AC; landscape footer fits without scrolling.
- [ ] **Walk me through (Step 17).** Pass: triangle walk speaks each step only when its part is reached; "stop" ends it; no walk on sine or on a Raw photo.
- [ ] **Ghost Hand, Make my own graph (Step 18).** Pass: Pin, Undo, Stitch and Feel work; Back keeps pins; Hand in says the work is not checked.
- [ ] **Footer at 360 px, EN, HI, GU (Step 19).** Pass: no clipped labels; every button at least 48 x 48.
- [ ] **Teacher share, only if VITE_FEATURE_SHARE is on (Step 14).** Pass: a cold-open #s= link works; an offline link works; a truncated link says it is corrupted.
- [ ] **Vibration feel (tuned values, do not change).** Pass: line buzz, corner pulse and quiet window feel as in the prototype. Budget phone used: [PLACEHOLDER: model or none].

## 3) Phone, TalkBack ON

Full rows: docs/PHONE_TEST.md Step 21 and Step 20, plus EOD runbook section C. Turn on: Volume Up + Volume Down held 3 s.

- [ ] **Settings sheet (Step 21).** Pass: swiping past the last control keeps focus inside the sheet until Close.
- [ ] **Entry lines vs TalkBack (Step 21, 20.1).** Pass: on Start, Capture, Explore, Ask, Correct, Teach, Build, Saved and Settings, app speech does not talk over TalkBack; greeting spoken once.
- [ ] **Tap during greeting (Step 20.2).** Pass: tap cancels the greeting; Capture's next-step line plays once.
- [ ] **Build (Step 21).** Pass: you hear the next-step line, not only "Plot a graph".
- [ ] **Correct, Raw notice, Teach (Step 21).** Pass: Correct intro once; Raw notice once; Teach then Back lands on Capture.
- [ ] **Saved, Delete (Step 21).** Pass: after Delete, then Confirm or Cancel, focus stays on the new button.
- [ ] **Explore pass-through (Step 5.2 to 5.3).** Pass: double-tap, hold, drag traces the triangle; centre tick heard; corners speak their label.
- [ ] **Ask by voice, two-finger long-press (Step 6 and Step 21).** Pass: listening tone, 6 s timeout, a real answer spoken back.
- [ ] **Ask error focus (Step 20.8).** Pass: focus moves to the typing box and TalkBack reads it.
- [ ] **Help, Walk, Ghost Hand sliders (16.5, 17.14, 18.2).** Pass: each control reads its name; sliders move one whole step.
- [ ] **Ghost Host tone (Step 21).** Pass: greeting makes you smile and still says what to tap next; no joke gets in the way.

## 4) Hindi, Gujarati and native-speaker review

- [ ] **Voices on the phone (PHONE_TEST Step 12, 20.4).** Pass: text shows; a voice exists or the English "no voice" notice plays once; nothing cut off; no English words in the spoken line. Installed voices: [PLACEHOLDER].
- [ ] **Hindi reviewer.** Pass: a native speaker fills "Hindi OK?" and "Better wording" in docs/user-test/translation-review.md for every row.
- [ ] **Gujarati reviewer.** Pass: a native speaker fills "Gujarati OK?" and "Better wording" for every row.
- [ ] **Reviewer record.** Pass: name or initials and date recorded: [PLACEHOLDER].
- [ ] **Known, not fixed.** Sample titles such as "Right Triangle ABC" stay English in hi and gu. Ghost Host copy and Hunt text are machine-written. Pass: Devpost says so unless reviewed.
- [ ] **Fixed since the reports.** The Latin wordmark on Start is fixed; one Ask network error wording is fixed. Pass: confirmed on phone (see section 2).

## 5) Spooky effects (Step 24) and Ghost Hunt (Step 23)

- [ ] **Spooky on Start (default ON).** Pass: fog, eye glow, loading arc and floating ghost are visible but do not hide the Start button or text. Result: [PLACEHOLDER].
- [ ] **Spooky off in one tap (Settings > Spooky effects).** Pass: effects go at once and stay off after reload.
- [ ] **Reduced motion on the phone.** Pass: motion freezes (OS "remove animations" setting).
- [ ] **TalkBack with spooky on.** Pass: nothing extra is announced; no jump scares.
- [ ] **Explore screen.** Pass: no fog, ghost or spooky layer on Explore (it is not on Explore by design).
- [ ] **Spooky switch with TalkBack.** The switch is a native checkbox with role="switch"; browsers expose its checked state natively, so no aria-checked is needed (an automated check flagged this, and it is not a defect). Pass: TalkBack reads the switch as on or off and the state changes when you double-tap it.
- [ ] **Real-screen fog and ghost rendering.** Pass: looks right in daylight on your phone: [PLACEHOLDER].
- [ ] **Ghost Hunt (Step 23, flag-on build only).** Pass: Ghost hunt on triangle gives intro, "Hunt for corner A", a 600 ms rest finds it, "You caught all 3" at the end. Not phone-tested. Skip unless you film it.

## 6) STEMergent entry (judging starts 2026-11-30)

- [ ] **Entry submitted.** Pass: your Devpost entry shows submitted; the live link opens logged out in a private window.
- [ ] **Real deadline.** The Nov 16 date comes only from the repo's docs. Pass: official deadline noted: [PLACEHOLDER].
- [ ] **Entry text (if editable).** Update docs/STEMERGENT_SUBMISSION.md: remove "as submitted before", fill [FILL] links, use current counts (about 3550 vitest, about 244 and 230 Playwright). Pass: no stale count or hash.
- [ ] **Honest line.** Pass: says no blind student has used it yet; BPA mentioned only if a session really happened.
- [ ] **Repo visibility.** Pass: repo public if STEMergent needs it; .kiro/ (specs, steering, hooks, agents) visible at root in a logged-out window.
- [ ] **Tool list.** Pass: AI tools named match the Devpost list (Gemini, OpenAI, Nebius, Kiro, Antigravity, Claude Code).
- [ ] **Old links.** Pass: no link uses an old commit hash; use repo and main links only.

## 7) Kiroween (Devpost; submit by Sat Dec 5, 3:30 AM IST = Fri Dec 4, 2:00 PM PT)

### Video (submissions/demo_script.md)

- [ ] **Length.** Pass: under 3:00 (target 2:50). Devpost's own limit: [PLACEHOLDER].
- [ ] **Kiro on screen 1:20 to 2:40.** Pass: requirements.md at Requirement 53, the save hook, and tech.md haptic table all shown.
- [ ] **Hook shot needs a live Kiro run** (save hapticEngine.ts). Pass: check Kiro is usable first; if not: [PLACEHOLDER: fallback decision].
- [ ] **Consent.** Pass: signed consent for every person on screen (student, or sighted helper). Hands and screen only unless consent covers faces: [PLACEHOLDER].
- [ ] **Quotes and numbers.** Pass: no quote, cost figure or accuracy percentage unless recorded or measured and sourced: [PLACEHOLDER].
- [ ] **Creature joke line.** Pass: only if the shipped copy has one; re-read host.start.greeting and host.capture.next in frontend/src/i18n/index.ts before recording.
- [ ] **Audio and frame.** Pass: no music, no logos or trademarks in frame, captions or transcript added.
- [ ] **Upload.** Pass: YouTube, Public, plays logged out: [PLACEHOLDER: YouTube URL].
- [ ] **Screenshots or GIF.** Pass: 3 to 5 images, a real-phone shot preferred: [PLACEHOLDER: file paths].
- [ ] **Claims.** Pass: says only what ran on one phone (status: [PLACEHOLDER]); no "tested with blind students" without a consented session; code not called bug-free or secure.

### Devpost form

- [ ] **Placeholders.** Pass: every [PLACEHOLDER] in submissions/devpost_description.md filled: video URL, screenshots, BPA results (real only), user testing, features since Nov 16, creature joke, team.
- [ ] **One real bug.** Pass: a bug a property test or hook caught, recorded in docs/BUILD_LOG.md or docs/kiro-evidence/: [PLACEHOLDER].
- [ ] **Dated claims.** Pass: Oct 31 start, Nov 1 first commit, Requirement 53 written Nov 27 "before any code existed" each match docs/BUILD_LOG.md.
- [ ] **Links.** Pass: ../ links replaced with full GitHub URLs (repo is public; already public as of 2026-12-01).
- [ ] **Built With.** Pass: submissions/built_with.txt pasted; Kiro listed; Kiro features named (specs, hooks, steering, custom agents).
- [ ] **Category and prizes.** Pass: Frankenstein, plus Best Student Project, Best Demo, Blog, Social Blitz if wanted.
- [ ] **Disclosures.** Pass: tools (Kiro, Antigravity, Claude Code, Gemini, OpenAI, Nebius); start-date wording (section 8); hi and gu are machine-translated unless reviewed.
- [ ] **Third-party credits.** Pass: Atkinson Hyperlegible (licence location [PLACEHOLDER]); TalkBack guide from PR #36 by drv653; lz-string, qrcode, pdfjs-dist, React 19, OpenCV, FastAPI, Pydantic licences checked; competitors as inspiration only; any music or icons listed: [PLACEHOLDER].
- [ ] **Blog and social.** Pass: docs/BLOG.md and docs/SOCIAL.md published; URLs: [PLACEHOLDER].
- [ ] **Team.** Pass: members added and accepted: [PLACEHOLDER: names].
- [ ] **Submit.** Pass: preview logged out, then Submit (not Save draft); confirmation saved: [PLACEHOLDER: where].

### Final freeze (after the last commit)

- [ ] **Secrets.** Pass: `gitleaks detect --source . --log-opts="--all"` run by you on the final HEAD, result read yourself (history changed on 2026-11-30, so older scans do not count). No real key found.
- [ ] **CI.** Pass: CI and Gitleaks green on the final commit: [PLACEHOLDER: run URL].
- [ ] **Repo state.** Pass: git status clean; pushed HEAD equals local.
- [ ] **Contributors.** Pass: the repo Contributors list does not show Claude (may lag): [PLACEHOLDER].
- [ ] **Live re-test.** Pass: live URL and repo load logged out.
- [ ] **Own deadline.** Pass: finished by [PLACEHOLDER: your earlier target]; hard stop Sat Dec 5, 3:30 AM IST.

## 8) Decisions only you can make

- [ ] **Start-date wording.** Work began Oct 31; first commit Nov 1 (not Nov 7). Read the official Kiroween rules on pre-existing work: [PLACEHOLDER: rule clause]. If unclear, ask the organisers. Do not change dates to fit.
- [x] **.kiro/agents/*.json (4 files, uncommitted).** The kiro-cli upgrade added unconditional fs_write and shell allow rules, even for the read-only auditor and reviewer. Keep uncommitted (the old format works for judges) or tighten and commit. Review `git diff .kiro/agents` first. DECIDED 2026-12-01: tightened (catch-all allow rules removed, auditor and reviewer write only docs/reports and docs/reviews, fixer shell limited to tsc, vitest and playwright and no commit, writer no shell) then committed; validate with kiro-cli agent validate --path.
- [x] **Hindi and Gujarati jokes.** Keep (jokes are English-only today) or remove everywhere. DECIDED: keep English-only by design (mayJoke is false for other languages).
- [x] **First Ask timeout joke.** Keep (allowed by the rules) or remove. DECIDED: keep.
- [x] **Spooky on by default.** Keep on, or ship off (Settings switch, or VITE_FEATURE_SPOOKY=0 at build). DECIDED: keep on, but only if the owner phone check in section 5 passes today; if fog covers Start or anything breaks set VITE_FEATURE_SPOOKY=0 in Vercel and redeploy (human).
- [x] **Ghost Hunt.** Turn on after Dec 5 judging, or keep as a documented experimental feature. DECIDED: keep off until Dec 5 and leave it out of the video.
- [x] **Kiro credits and plan.** Check usage, plan and credits. The Kiro credits request window closes Wed Dec 2, 1:30 AM IST (Dec 1, 12:00 PM PT); you said you already requested. Pass: you have a confirmation or can see the credits in your Kiro account: [PLACEHOLDER: where the confirmation is]. Decide how Kiro appears if it cannot run. keep the confirmation; see the video fallback below.
- [x] **CONTRIBUTING.md.** Add one or leave it (SUBMISSION_AUDIT.md flags it missing). DONE, it exists and is committed.
- [x] **Backup bundle.** ghost-touch-pre-rewrite-2026-11-30.bundle and tag backup-pre-rewrite-2026-11-30: delete once you are satisfied with the rewrite and section 7 passes. DECIDED: keep the bundle outside the repo until Kiroween results; delete the two local tags (backup-pre-rewrite-2026-11-30 and backup/old-remote-master) after running git bundle verify (HUMAN: these tags keep old history in the local repo). Never run git push --tags or git push --all.
- [x] **Private files.** SUBMISSION_AUDIT.md and submissions/ stay out of git. DECIDED: SUBMISSION_AUDIT.md and submissions/ stay out of git.
- [ ] **Delete dependabot branches on GitHub.** Delete the 7 dependabot/* branches on GitHub (Settings, Branches) because they still carry the pre-rewrite history with Co-Authored-By: Claude lines. Pass: 7 dependabot/* branches deleted on GitHub.
- [ ] **Gitleaks on fresh clone.** Run gitleaks on a fresh git clone of the public repo after that deletion. Pass: gitleaks reports no findings on the fresh clone.
- [ ] **Confirm session-review-latest.md.** Confirm that docs/reviews/session-review-latest.md (uncommitted, says Reviewer: Kiro, dated Nov 30) really came from Kiro, commit it only if yes. Pass: confirmed whether it came from Kiro, and committed only if yes.
- [ ] **Official Kiroween rules.** Read the official Kiroween rules: the submission-period start date and whether work begun on 31 Oct is allowed or must be significantly updated during the period, and whether a project also entered in STEMergent is allowed; email the organisers if unclear and do not change dates. Pass: official rules checked (and organisers emailed if unclear), dates unchanged.
- [ ] **Public repo and history rewrite.** The repo is already PUBLIC, so skip any "make the repo public" step and re-check the history rewrite is visible there. Pass: history rewrite confirmed visible on the public repo.

## 9) If something fails

- **Report it:** paste to Claude Code the step number (for example 17.4 or "Step 21, Settings"), what you heard or felt, phone model, Chrome and Android version, TalkBack on or off, network (Wi-Fi, 5G or airplane), and the exact spoken words if you can.
- **Rollback 1, fix forward:** small, tested fix, then redeploy.
- **Rollback 2, revert one feature:** `git revert <new hash>` on its path-scoped commit (find the hash on main with git log). Do not force-push.
- **Rollback 3, Vercel instant rollback:** Deployments, pick the previous production deployment, roll back. Last known-good earlier bundle before the 2026-11-29 work: index-C24CFnRA.js.
- **Quick off-switches:** Spooky via the Settings switch; Hunt by keeping VITE_FEATURE_HUNT unset.

## File paths you need

- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\submission\HUMAN_ONLY_FINAL.md (this file)
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\submission\devpost_description.md
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\submission\demo_script.md
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\submission\built_with.txt
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\submission\checklist.md
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\submission\HUMAN_ONLY.md and submission\FINAL_HANDOFF.md (older, superseded where they differ)
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\submission\stemergent_extras.md
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\docs\PHONE_TEST.md
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\docs\EOD_TEST_RUNBOOK.md
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\docs\user-test\translation-review.md
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\docs\STEMERGENT_SUBMISSION.md
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\docs\BLOG.md and docs\SOCIAL.md
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\docs\KIRO_WRITEUP.md, docs\BUILD_LOG.md, docs\kiro-evidence\
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\docs\reports\live-test-final-2026-11-29.md and live-test-spooky-2026-11-30.md
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\docs\SECURITY_RUNBOOK.md (only if a key must be rotated)
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\.kiro\agents\ (4 json files)
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\SUBMISSION_AUDIT.md (private, uncommitted)
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\frontend\src\components\LabSettings.tsx (Spooky switch a11y)
- C:\Users\Admin\Downloads\ghost-touch-main\ghost-touch-main\frontend\src\i18n\index.ts (Ghost Host copy for the video)
- ghost-touch-pre-rewrite-2026-11-30.bundle (your home folder, backup)
