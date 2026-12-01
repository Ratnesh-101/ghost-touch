# Ghost Touch: what only you can do

Updated 2026-11-28. Everything here needs a person, an account, a phone, or a decision. The agents (Kiro, agy, Claude Code, Opus) cannot do these. Full detail for the submission steps is in `submissions/checklist.md`; phone steps are in `docs/PHONE_TEST.md` (Step 21 is new).

Hard dates (IST): Kiro credits closed Wed Dec 2 1:30 AM (you already requested). **Submission: Sat Dec 5, 3:30 AM** (Fri Dec 4, 2:00 PM PT). Aim to finish by Dec 4 evening.

## 1. Decisions (5 minutes, do first)
- [ ] Start date wording. Repo shows work from Oct 31 (first commit Nov 1), not Nov 7. The Devpost draft has an honest "Timeline" section. Read the official Kiroween rules for any submission-period clause. If one conflicts, ask the organisers; do not change dates to fit.
- [ ] STEMergent: check the real deadline and whether your Nov 16 entry shows as submitted. The Nov 16 date comes only from the repo's own docs. If it is open, update `docs/STEMERGENT_SUBMISSION.md` (remove "as submitted before", update test counts, fill `[FILL]` links).
- [ ] `.kiro/agents/*.json`: the `kiro-cli agent upgrade` added unconditional `fs_write allow` and `shell allow` rules (audit A4-1). Decide: keep (needed for the newer Kiro engine) or tighten before the `agents` commit. Review `git diff .kiro/agents` yourself.
- [ ] Keep Hindi and Gujarati jokes off (current choice: English-only jokes) or not.

## 2. Commits and publishing (type `COMMIT <name>` to me, or do it yourself)
- [ ] Review `git diff` (about 13 old test files were edited to match the new wording).
- [ ] Commits in this order: spec, core, copy, speech, wire, a11y/speech fixes, e2e, review, docs, readme, agents. Leave out `SUBMISSION_AUDIT.md`, `submissions/` and `playwright-full.txt`/`vitest-out.txt` (excluded locally).
- [ ] Make the repo public (Settings, Danger zone). Confirm `.kiro/` is visible at the root in a logged-out window.
- [ ] Re-run the secret scan on the final HEAD and read it yourself: `gitleaks detect --source . --log-opts="--all"`. Test fixtures contain made-up `AIza...` strings; they are not your key. You said your real key differs, so no rotation is needed. Rotate anyway if unsure.
- [ ] Confirm CI and the Gitleaks workflow are green on the final commit.

## 3. Real phone with TalkBack (cannot be emulated)
Use `docs/PHONE_TEST.md`: Ghost Host rows from Step 20 or later plus **Step 21** (focus escape from Settings, speech talking over TalkBack, Build/Correct/Raw/Teach fixes, Saved Delete focus, Hindi/Gujarati voices, real voice Ask, largest display size, vibration feel, a real textbook photo, Raw Mode fallback).
- [ ] Run it on your OnePlus Nord CE6 and, if you can borrow one, a budget Android phone.
- [ ] Paste results back to me, and I will fix anything that fails.

## 4. People
- [ ] One native Hindi speaker and one native Gujarati speaker review `docs/user-test/translation-review.md` while listening to the phone read each spoken line. Record name or initials and date. If nobody reviews, keep the Devpost disclosure line that the text is machine-translated.
- [ ] BPA Ahmedabad and Bhopal sessions: record what actually happened. Do not invent feedback or numbers. Fill the placeholders in `submissions/devpost_description.md` with real results, or state that no blind-student test has happened yet.
- [ ] Anyone who appears or is named in the video or blog has agreed.

## 5. Video (under 3:00, public on YouTube)
- [ ] Record clips from `submissions/demo_script.md` (the single script): a real phone, a blind or blindfolded user, the Ghost Host greeting with its next-step line, and on screen: a Kiro spec (Requirement 53), a hook, and a steering doc (`tech.md` haptic table). On-screen text callouts, no live typing, cut load times, no copyrighted music.
- [ ] Wake the Render backend before filming (first request can take about 30 s).
- [ ] Add captions or a transcript. Upload as Public. Open it logged out.
- [ ] Take 3 to 5 screenshots or a GIF for the Devpost gallery (`scripts/devpost-shots.mjs` helps, but a real-phone shot is better).

## 6. Devpost form
- [ ] Fill every `[PLACEHOLDER]` in `submissions/devpost_description.md` (demo link, user testing, post-Nov-16 features, the creature joke line, one real bug a property test or hook caught from `docs/BUILD_LOG.md`).
- [ ] Replace `../` links with full GitHub URLs once the repo is public.
- [ ] Built With: paste `submissions/built_with.txt`; Kiro must be listed.
- [ ] Category Frankenstein, plus other prizes you want. Disclose tools honestly: Kiro, Antigravity (agy), Claude Code, Gemini/OpenAI/Nebius.
- [ ] Blog and social posts (drafts: `docs/BLOG.md`, `docs/SOCIAL.md`), publish and paste URLs.
- [ ] Add teammates and confirm they accepted. Preview logged out. **Submit, not just Save draft.** Save the confirmation.

## 7. Final freeze
- [ ] No commits after the last scan. `git status` clean, pushed HEAD equals local. Re-test the live URL (https://ghost-touch-iota.vercel.app) and the repo link logged out.
