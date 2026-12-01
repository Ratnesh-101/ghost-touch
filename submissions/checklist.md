# Kiroween 2026 submission checklist (manual steps)

Final deadline: **Sat Dec 5, 2026, 3:30 AM IST** (Frankenstein category; also Best Student Project, Best Demo, Blog, Social Blitz).
Do the steps in this order. Nothing here is automated, and nothing has been done for you.

## 1. Kiro credits (closes Wed Dec 2, 1:30 AM IST)
- [ ] Request the Kiro credits before the window closes. Form or link: [PLACEHOLDER: official credits request URL from the hackathon page]
- [ ] Use the same email as the Kiro account that built the project: [PLACEHOLDER: email]
- [ ] Save a screenshot or confirmation email of the request: [PLACEHOLDER: where it is stored]

## 2. Secrets: confirm no real API key is in history
Providers used (names only, from `render.yaml`): Gemini, OpenAI, Nebius.
- [ ] Run a full-history scan: `gitleaks detect --source . --log-opts="--all"` and read the result yourself. Do not paste any key into chat, issues or docs.
- [ ] Confirm `.env` and `.env.*` are ignored and only `.env.example` files are tracked: `git ls-files | Select-String '\.env'`
- [ ] Confirm `.kiro/` is tracked and not ignored: `git ls-files .kiro | Measure-Object`
- [ ] If any real key ever appeared in history, rotate it using `docs/SECURITY_RUNBOOK.md` section 2 (Gemini, OpenAI, Nebius), then update Render env vars in the Render dashboard.
- [ ] If you are unsure, rotate all three keys anyway (zero-downtime steps are in the runbook).
- [ ] Confirm Render keys are set only in the dashboard (`sync: false` in `render.yaml`).

## 3. Make the repo public
- [ ] Repo: https://github.com/Ratnesh-101/ghost-touch (taken from README badges and `docs/STEMERGENT_SUBMISSION.md`)
- [ ] Do step 2 first. Going public exposes full history.
- [ ] GitHub, Settings, Danger zone, Change visibility, Public.
- [ ] MIT licence shows in the About sidebar (`LICENSE`, Copyright 2026 Ratnesh Singh).
- [ ] About box has description and topics: [PLACEHOLDER: description and topic list]
- [ ] Open the repo in a private/incognito window and confirm `.kiro/` (specs, steering, hooks) is visible at the root.
- [ ] `SUBMISSION_AUDIT.md` flags `CONTRIBUTING.md` as missing. Decide: add one, or leave it. [PLACEHOLDER: owner decision]

## 4. Third-party credits and attribution
Taken from `README.md`, `docs/SECURITY_RUNBOOK.md`, `frontend/package.json` and `SUBMISSION_AUDIT.md`. Check each is credited in README and on Devpost.
- [ ] Atkinson Hyperlegible font, Braille Institute (self-hosted in `frontend/src/assets/fonts/`). Confirm its licence file is kept: [PLACEHOLDER: licence text location]
- [ ] TalkBack pass-through guide: started from PR #36 by drv653 (README credits them). Confirm they are named on Devpost too.
- [ ] Open-source libraries: `lz-string`, `qrcode`, `pdfjs-dist`, React 19, OpenCV (`opencv-python-headless`), FastAPI, Pydantic. Confirm licences allow redistribution.
- [ ] Vision AI providers (Gemini, OpenAI, Nebius): name them as services used, with no keys or private details.
- [ ] Competitor research (TouchSight lessons, `docs/research/competitors.md`): mention as inspiration only, and do not claim their work.
- [ ] Any music, sound, images or icons in the demo video: [PLACEHOLDER: list sources and licences]
- [ ] Anyone who appears or is named in the video or blog has agreed: [PLACEHOLDER: names and consent]

## 5. Demo video on YouTube (public)
- [ ] Follow `submissions/demo_script.md` (the single script; `docs/DEMO_SCRIPT.md` is superseded). Check the maximum length in the Devpost rules: [PLACEHOLDER: required length limit]
- [ ] Upload to YouTube with visibility **Public** (not Unlisted or Private, unless the rules say otherwise).
- [ ] Add captions or a transcript. The project is for blind and low-vision users, and the video should be accessible too.
- [ ] Video shows the project working on a real phone, not just the laptop fallback. State honestly what was and was not tested (see README limitations).
- [ ] No claim of a blind-student test unless one happened. `docs/STEMERGENT_SUBMISSION.md` says none has.
- [ ] Open the link while logged out to confirm it plays.
- [ ] YouTube URL: [PLACEHOLDER: YouTube URL]

## 6. Devpost
- [ ] Project name and tagline (from README one-liner).
- [ ] Category: Frankenstein. Other prizes to tick: Best Student Project, Best Demo, Blog, Social Blitz.
- [ ] Description: nerves (phone vibration motor), eyes (vision LLM plus OpenCV Raw Mode), voice (theremin tone plus speech). Reuse `docs/KIRO_WRITEUP.md`.
- [ ] Kiro usage section: specs, steering, hooks, and what Kiro built, as written in `docs/KIRO_WRITEUP.md`. Link `.kiro/` in the repo.
- [ ] Be honest about tools: Kiro, Antigravity and Claude Code each contributed (`docs/BUILD_LOG.md`). Mention that development started before the official start date and say what predates it (see `SUBMISSION_AUDIT.md` section 5, and the git date flag in `submissions/stemergent_extras.md`).
- [ ] Links: repo, live app https://ghost-touch-iota.vercel.app, video [PLACEHOLDER: YouTube URL]
- [ ] Blog post: published URL [PLACEHOLDER: blog URL] (draft in `docs/BLOG.md`)
- [ ] Social Blitz posts: [PLACEHOLDER: post URLs] (drafts in `docs/SOCIAL.md`)
- [ ] Screenshots: [PLACEHOLDER: image files] (`scripts/devpost-shots.mjs` exists to generate them)
- [ ] Team members added and accepted their invitations: [PLACEHOLDER: names]
- [ ] Wake the free-tier Render backend before judging windows; first request can take about 30 s. Confirm `/api/v1/health` responds.
- [ ] Preview the Devpost page logged out, then Submit (not just Save draft).

## 7. Re-run secrets check after the last commit
- [ ] Freeze: no more commits after this step unless you repeat it.
- [ ] `gitleaks detect --source . --log-opts="--all"` again on the final HEAD.
- [ ] Check the GitHub Actions run for Gitleaks and CI on the final commit is green: [PLACEHOLDER: run URL or status]
- [ ] Confirm `git status` is clean and the pushed HEAD matches local: `git status; git log -1 --format=%H`
- [ ] Re-test the live app URL and the repo link from a logged-out browser.

## 8. Deadline
- [ ] Submit with margin, before **Sat Dec 5, 2026, 3:30 AM IST**. That is Fri Dec 4, 10:00 PM UTC (Fri Dec 4, 5:00 PM US Eastern). Aim to finish by [PLACEHOLDER: your own earlier target time].
- [ ] Save the Devpost confirmation email or screenshot.

