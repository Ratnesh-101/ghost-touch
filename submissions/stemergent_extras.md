# STEMergent Hacks 2026: what the entry needs beyond the Kiroween submission

Source checked: `docs/STEMERGENT_SUBMISSION.md`, `docs/STEMERGENT_APPENDIX.md` (named there, not re-read here), `SUBMISSION_AUDIT.md`, `.kiro/steering/product.md`.

## 1. Is there a later round? (ask the organisers)
`docs/STEMERGENT_SUBMISSION.md` states the deadline was **2026-11-16 09:00 IST** (`.kiro/steering/product.md` says the same: "MVP due Nov 16, 9:00 am IST, Hackathon Pathway"). The file also says the entry was submitted before that date. Today is Nov 27, 2026, so that deadline has passed.

- [ ] Ask the organisers whether a later round, finals, or an updated-submission window exists. Contact: [PLACEHOLDER: organiser email or Discord]
- [ ] Ask whether the Nov 16 entry can be edited, or whether a new one is needed.
- [ ] Ask what the "Hackathon Pathway" requires after the MVP stage: [PLACEHOLDER: organiser answer]
- [ ] Until they answer, do not claim a STEMergent entry is still open.
- [ ] Confirm the Nov 16 entry was actually accepted: [PLACEHOLDER: confirmation email or Devpost status]

Note: the repository copy of the submission text was edited on 2026-11-17, after the deadline. Its numbers are newer than what was submitted, so do not describe it as the submitted entry.

## 2. Date flag: first commit vs stated Nov 7 start
- First git commit: **2026-11-01** ("chore: add MIT license"; checked with `git log --reverse`). `docs/BUILD_LOG.md` records work from **2026-10-31** (monorepo scaffold, `prototypes/haptics-test.html`).
- Stated start: **Nov 7**. [PLACEHOLDER: where this start date was stated, for example the hackathon rules or Devpost text]
- `SUBMISSION_AUDIT.md` section 5.3 flags the same conflict. Work before Nov 7 includes the haptics prototype, core logic, drivers, backend extraction, screens and deployment config.
- [ ] Check the STEMergent rules on pre-existing code: [PLACEHOLDER: rule text or link]
- [ ] Do not say "built from Nov 7". Say which parts predate it, with dates from `docs/BUILD_LOG.md`.
- [ ] Decide wording for the entry: [PLACEHOLDER: owner decision]
- [ ] The same disclosure applies to Kiroween (its rules may differ).

## 3. Items still open in the Nov 16 entry text
From `docs/STEMERGENT_SUBMISSION.md`:
- [ ] Demo video URL (under 3 minutes): [PLACEHOLDER: YouTube URL]
- [ ] Screenshots or GIFs: [PLACEHOLDER: owner to provide]
- [ ] Team (up to 4): [PLACEHOLDER: names, roles, institution]
- [ ] School session sentence: include only if a session happened: [PLACEHOLDER: session details, or delete the line]
- [ ] Repository and live app links are present: https://github.com/Ratnesh-101/ghost-touch and https://ghost-touch-iota.vercel.app. Confirm the repo is public (see `submissions/checklist.md`).

## 4. Claims to re-check before any resubmission
The entry's own "what is proven" list must still be true, with no new claims:
- [ ] "More than 2,000 automated tests pass": re-run frontend and backend tests and use the real count: [PLACEHOLDER: current test counts]
- [ ] Haptics tuned by hand on a OnePlus Nord CE6: confirm still accurate.
- [ ] Live backend read a clean test triangle on 10 Nov (about five seconds): re-measure or keep the date.
- [ ] Not yet done, per the entry: no blind student has used it; full app not tested on a phone; accuracy on real textbook photos unmeasured; Hindi and Gujarati machine-translated. Update only with real results: [PLACEHOLDER: any new test results]
- [ ] "What is next" mentions sessions at the Blind People's Association in Ahmedabad. Confirm that this is agreed, or soften it: [PLACEHOLDER: confirmation from the association]
- [ ] No invented feedback, quotes or user numbers.

## 5. Other STEMergent extras to collect
- [ ] Eligibility: team members' ages, institution and country meet the rules: [PLACEHOLDER: eligibility requirements]
- [ ] Track or pathway selection on the platform: [PLACEHOLDER: track name]
- [ ] Judging criteria mapping (STEM link: geometry, function graphs, bar charts to pitch): [PLACEHOLDER: official criteria]
- [ ] Appendix `docs/STEMERGENT_APPENDIX.md` is current and public in the repo.
- [ ] Teacher guide (`docs/TEACHER_GUIDE.md`) is linked for the teacher/parent audience.
- [ ] Privacy note (`docs/PRIVACY.md`) is linked, since photos go to AI providers.
- [ ] Any required forms (consent, parental permission, school letter): [PLACEHOLDER: list from organisers]
