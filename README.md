<p align="center">
  <img src="frontend/public/brand/logo-full.svg" alt="Ghost Touch" width="400" />
</p>

# Ghost Touch

[![CI](https://github.com/Ratnesh-101/ghost-touch/actions/workflows/ci.yml/badge.svg)](https://github.com/Ratnesh-101/ghost-touch/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Ratnesh-101/ghost-touch/actions/workflows/codeql.yml/badge.svg)](https://github.com/Ratnesh-101/ghost-touch/actions/workflows/codeql.yml)
[![Gitleaks](https://github.com/Ratnesh-101/ghost-touch/actions/workflows/gitleaks.yml/badge.svg)](https://github.com/Ratnesh-101/ghost-touch/actions/workflows/gitleaks.yml)

Ghost Touch is a Frankenstein creature stitched from spare phone components: an inexpensive notification buzzer for tactile nerves, a vision LLM for eyes, and a Web Audio theremin synthesizer for voice. It turns photos, screenshots, or PDF pages of STEM diagrams into tactile graphics that blind and low-vision students explore by touch on an ordinary Android phone. Low-vision students use the same touch and sound; the screen has no large-print or contrast options yet. As students trace shapes on the screen, the phone vibrates along lines, pulses at corners, plays rising tones along curves, and answers spoken questions about the picture.

## Built during STEM for Tomorrow (30 Nov - 18 Dec 2026)

Hackathon: "STEM for Tomorrow" on Devpost. Track: Biology & Healthcare (accessibility). Submission window: 30 Nov 2026 10:30 AM IST to 19 Dec 2026 1:30 PM IST (18 Dec 11:59 PM PST).

New since commit `b46a823` (30 Nov 2026, 9:21 AM IST): 48 commits; 57 files changed in `frontend/src` and `backend/app` (+6,056 / -246 lines). Main additions:
- **Spoken wake intro and creature visuals:** the intro speaks every line and plays on each app launch; the Ghost Host's eyes wake one at a time; floating ghost and Halloween layer. Turn off with `VITE_FEATURE_INTRO=0` or `VITE_FEATURE_SPOOKY=0`.
- **Corner heartbeat on by default.**
- **Guide my finger on by default** (off only with `VITE_FEATURE_GUIDE=0`); typed guide commands work.
- **Stay on line tuned:** hold 60 ms, reach 32 px.
- **Spoken side lengths** written on a diagram.
- **In-app camera:** the photo is taken inside the app so Android cannot close it (confirmed on the owner's phone, 5 Dec). HEIC photos are accepted (`heic-to`, LGPL-3.0).
- **Usability and navigation:** the logo at top left goes home, system Back works, shared header, Settings as a popup, a "Read all" sheet.
- **Bar chart:** says the bar's label, not "Centre".
- **Graph landmarks** (`frontend/src/core/landmarks.ts`): finds every local peak, trough and x-axis crossing (zero) on a graph curve, not just the highest and lowest point.
- **Commands:** "next peak", "previous peak", "next trough", "next zero", and "how many peaks / troughs / zeros", typed or by voice (English, Hindi and Gujarati; Hindi and Gujarati are machine translated).
- **Guide** leads the finger to the chosen landmark (Guide must be on in Settings).
- **Ask** receives landmark counts and left-to-right order (no numeric values). If a graph has no x-axis, zeros are reported as unknown.
- **Verified only on a computer:** 3777 unit tests passed (1 todo) and 334 browser tests passed (2 skipped) on the latest local run; GitHub CI passed on the merge commit. **Not verified (apart from the in-app camera):** on a phone, real voice recognition, live Ask answers, or a real photographed graph.

AI disclosure: most code in the project was written by AI tools (Kiro, Antigravity "agy" with Gemini models, and Claude Code with Claude models), directed and reviewed by the owner, Ratnesh Singh. The graph landmarks work was written by Claude (Opus) agents through Claude Code. Git author names do not show which tool wrote what. Full credits and licences: [ACKNOWLEDGMENTS.md](ACKNOWLEDGMENTS.md).

## Pre-existing work (before 30 November 2026)

Everything up to and including commit `b46a823` (30 Nov 2026, 9:21 AM IST) was built before the STEM for Tomorrow window. It was also submitted to other hackathons: STEMergent and Kiroween 2026 (the Kiroween submission on 5 Dec includes much of the new work). The core app existed before this work: diagram upload and vision extraction with a Raw Mode fallback, touch haptics and tones, voice and typed Ask, and graph reading that found only the highest and lowest point of a curve. See [SUMMARY.md](SUMMARY.md) for the wider history.

Third-party libraries, fonts, services and AI tools are listed in [ACKNOWLEDGMENTS.md](ACKNOWLEDGMENTS.md).

## Try it

### Try it in 60 seconds
1. Open the live URL ([https://ghost-touch-iota.vercel.app](https://ghost-touch-iota.vercel.app)) and tap **"Wake the creature"** (Chrome on Android recommended).
2. Pick the **Right triangle** sample diagram (loads instantly offline, no server needed).
3. On an **Android phone in Chrome**, drag a finger along a line to feel continuous vibration, and feel a double pulse at corners.
4. On a **laptop or iPhone** (no Vibration API), you will hear an audible buzz, see a pulse ring at the cursor, and hear: *"No vibration on this device. You will hear a buzz instead. Use Chrome on Android to feel it."*
5. Try the **Sine wave** sample: pitch rises and falls continuously with curve height. In Ask, type "how many peaks" or "next peak".
6. Tap **Ask** and type *"How long is AC?"* (typed Ask is the reliable fallback if microphone is unavailable).
7. If uploading your own textbook photo, note the Render backend free tier cold start: the first photo after idle can take about 30 s.

- **Live frontend (PWA):** [https://ghost-touch-iota.vercel.app](https://ghost-touch-iota.vercel.app)
- **Live backend API:** [https://ghost-touch-api.onrender.com](https://ghost-touch-api.onrender.com)
- **Target environment:** Android Chrome (iOS does not support web vibration, so iOS is out of scope).
- **Cold-start notice:** The backend runs on the Render free tier; if idle, the first request takes 30 to 60 seconds (up to 70 seconds under heavy load) to wake up.
- **Resilience floor:** If AI providers are slow or unconfigured, the pipeline falls back to OpenCV edge detection (Raw Mode), which still gives outlines to follow when online, even if rough.

## How it feels

| Start Screen | Capture & Samples | Tactile Explore | Teacher Correction |
| :---: | :---: | :---: | :---: |
| ![Start screen](docs/design/screenshots/after-start-390x844.png) | ![Capture screen](docs/design/screenshots/after-capture-390x844.png) | ![Explore screen](docs/design/screenshots/after-explore-390x844.png) | ![Teacher Correction screen](docs/design/screenshots/after-correct-390x844.png) |

Haptic and auditory feedback is tuned to keep tactile sensations distinct:
- **Lines vibrate:** Tracing a line buzzes continuously (`vibrate(80)` retriggered every 70 ms).
- **Corners "bzzzz-tap":** At a corner the phone gives a double pulse and speaks the corner's label, for example "C", and enforces a 450 ms quiet period where line buzz is suppressed.
- **Curves sing:** Tracing function graphs plays a continuous theremin pitch (200–1000 Hz) that rises with visual height.
- **TalkBack pass-through:** The TalkBack double-tap-and-hold gesture worked on our prototype on a OnePlus Nord CE6 (docs/research/talkback-spike.md). It has not yet been tested in the full app.
- **Voice Q&A:** Ask questions aloud ("How long is AB?") and receive spoken answers grounded in detected diagram facts.
- **Ghost Host:** The creature greets you and tells you the next tap on every screen, jokes only about itself, never after an error twice in a row (Requirement 53; not yet phone- or TalkBack-tested).
- **"Show me" highlight and outlines:** While a finger is on the diagram, the touched element is drawn thicker and brighter, and dots, the cursor and the guide ring get dark outlines for low vision. Draw-only: it adds no vibration, tone or speech (Requirement 49). Not seen on a phone yet.
- **Help button:** A footer button speaks the gestures for the current mode, including a second-finger tap while one finger rests on the diagram (Requirement 50). Not tried with TalkBack yet.
- **Planchette, "Walk me through":** On a diagram that has a template walk (right triangle with the Pythagoras walk, bar differences, longest side) the student can start a step-by-step explanation from a button or by saying "walk me through". Each step is spoken only when the finger finds that part, then "Your turn" asks them to find the next part; "next step", "repeat" and "stop" work by voice. It needs no AI call or backend, adds no vibration or tone, and is not offered on Raw Mode photos or on a student's own graph (Requirement 51). Not tried on a phone.
- **Ghost Hand, "Make my own graph":** A blind student plots her own graph on a fixed grid (x 0 to 6, y 0 to 8) with x and y sliders and a Pin button, joins the pins in order, feels the result in the unchanged Explore screen, and hands it in as a share link plus a plain list of points marked "not checked" (Requirement 52). Sliders under TalkBack and the share hand-in are untested on a phone; the live build must have `VITE_FEATURE_SHARE=1` for the link to open.
- **Ghostwriter in Teach mode:** Sighted teachers can add points and join edges at `#/teach` with "Add point" and "Add edge" controls (minimum 48×48 CSS px touch targets, spoken confirmations, and spoken undo), capped at 300 points and 300 segments.
- **Spec Ghost fact check:** A client-side geometric check (`frontend/src/core/verify.ts`) compares printed facts against diagram geometry. If facts contradict the drawing, it speaks a localized caveat ("Facts and drawing disagree on {name}. I can't tell which is right.", using localized angle naming such as "angle C", "कोण C", "ખૂણા C"). It stays silent when consistent or uncertain, and never claims "verified".
- **Guide my finger (on by default; off in Settings or with `VITE_FEATURE_GUIDE=0`):** Not yet tested on a phone. Provides directional audio/haptic guidance toward diagram elements, peaks, or Ask targets (e.g. "take me to B", "find the peak", or Ask followed by "Guide me"). Pulses accelerate as the finger approaches, Web Audio pitch indicates vertical direction, and dynamic stereo pan guides horizontal position on headphones. Phone speakers receive spoken directional hints ("left", "up-right", "here"). Cancelable at any time by voice ("stop"), Back button, or a 20-second timeout, concluding with a distinct arrival buzz. (On unless `VITE_FEATURE_GUIDE=0`; Settings toggle.)
- **Teacher verify & share (Off by default in Settings):** Not yet tested on a phone. Sighted teachers can review, adjust, and stamp diagrams with their name and note at `#/teach`. Diagrams are compressed into URL fragment hashes (`#s=...`) using `lz-string` and shared via direct link or on-screen QR code. Students open shared diagrams offline via an accessible tap-to-open gate, greeted by an honest "Shared by [Name], not checked" banner and speech announcement with zero server round-trips. Names and titles are stripped of spoofed badges and checkmarks. (Requires `VITE_FEATURE_SHARE=1` and Settings toggle).
  > **Note on verification:** Ghost Touch does not verify shared diagrams: a shared link is announced as "Shared by <name>, not checked". Shared links live in the URL fragment and never reach our server.

Experimental, off by default or awaiting a phone test: highlight and outlines, Help button, Planchette, Ghost Hand, corner compass, where-am-I, near-line click, graph scan, stay on line, short speech detail, page-edge cue, settings presets. Their values are proposals, not tuned.

On by default but awaiting a phone test: the corner heartbeat, the spoken wake intro (`VITE_FEATURE_INTRO=0` turns it off) and the Halloween layer (`VITE_FEATURE_SPOOKY=0` turns it off).

Known limitation: A share link is capped at 12,000 characters and 200,000 decompressed characters. The decompressed cap is checked after decompression, so a crafted link can briefly use about 38 MB (about 10 ms on a laptop) before it is cleanly rejected with a too-large message. A bounded streaming decoder is planned (task 63.4, option c) and deferred until after the Kiroween submission. Teacher sharing is off by default (VITE_FEATURE_SHARE).

### Tuned haptic vocabulary

| Sensation | Physical Pattern | Sound & Speech | Tuned Purpose |
|---|---|---|---|
| Line trace | `vibrate(80)` retriggered every 70 ms | Theremin pitch on curves | Feels continuous |
| Leaving line | `vibrate(0)` | Pitch silenced | Instant feedback when stepping off an edge |
| Vertex / corner | `vibrate([50, 90, 50])` | Speaks corner's label, e.g. "C" | Distinct double pulse with 450 ms quiet window |
| Graph curve | Line buzz retriggered | 200–1000 Hz sine | Higher screen coordinate = higher pitch |
| Centre reference tick | `vibrate(25)` | Short audio tick | Crisp haptic anchor upon gesture hold start |

Hit radii: vertex 22 CSS px (priority over lines), line 14 CSS px.

## Architecture

```text
Photo / PDF ──> FastAPI Backend ──> Vision Chain (Gemini [code default] / OpenAI [Render default] ──> Nebius ──> Raw Mode)
                                           │
                                           ▼
                                   DiagramScene JSON (Normalized [0, 1])
                                           │
                                           ▼
                                 Pure Core TypeScript (geometry, hitTest, hapticEngine, pitch, correct)
                                           │
                                           ▼
                             Browser Drivers (vibration, Web Audio, speech, camera, storage)
```

- **FastAPI backend (`backend/`):** Orchestrates the multi-provider vision chain (Google Gemini primary in code default, OpenAI primary in production `render.yaml`, Nebius fallback, OpenCV Canny edge detection in `Raw Mode`), validates JSON schema invariants, and provides Q&A endpoints.
- **Pure core (`frontend/src/core/`):** Pure TypeScript decision logic free of DOM or browser APIs, handling coordinate normalization, letterboxing, hit testing, haptic sequencing, and pitch calculations.
- **Browser drivers (`frontend/src/drivers/`):** Thin isolation wrappers for `navigator.vibrate`, Web Audio API, Web Speech API, camera, and IndexedDB storage.

## Project structure

```text
ghost-touch/
├── .github/          # CI, CodeQL, Gitleaks workflows, Dependabot config
├── .kiro/            # Specs (requirements, design, tasks), steering docs, hooks
├── .kiro/agents/     # Allow-listed Kiro CLI agent configs (gt-fixer, gt-writer, gt-reviewer, gt-auditor)
├── backend/          # FastAPI, multi-provider vision pipeline, OpenCV edge detection, pytest
├── frontend/         # React 19 + Vite PWA, pure core geometry/haptics, Vitest property suites
├── prototypes/       # haptics-test.html device reference spike
├── research/         # Vision benchmarking, ground truth scoring, and test scripts
├── scripts/          # setup-dev.ps1, agy-run runner scripts, allowlist settings
├── docs/             # Briefs, handoffs, reviews, test kits, BUILD_LOG.md, DEPLOY.md
└── README.md
```

## Repository layout

- `.github/` — CI/CD workflows, CodeQL, Gitleaks, and Dependabot automation
- `.kiro/` — Specifications, steering rules, agent definitions, and hooks
- `backend/` — FastAPI backend service, multi-provider vision pipeline, and pytest suite
- `docs/` — Project documentation, briefs, reviews, handoffs, and verification test kits
- `frontend/` — React 19 + Vite PWA frontend and pure core geometry/haptics logic
- `prototypes/` — Standalone experimental prototypes and device reference spikes
- `research/` — Vision model benchmarking, ground truth scoring datasets, and evaluation scripts
- `scripts/` — Development setup scripts and automation runner utilities

## Accessibility commitments

- **48×48 px targets:** Controls are tested for 48 px targets; state changes are spoken (see tests/a11y.*).
- **7:1 contrast (colour tokens are tested at 7:1 or more):** Laboratory color tokens exceed 7:1 contrast on deep charcoal backgrounds (`#0b0e0c`).
- **Atkinson Hyperlegible:** Self-hosted Braille Institute font optimized for low-vision character distinction.
- **Spoken state changes:** State changes are spoken and announced via speech synthesis and ARIA live regions (see tests/a11y.*).
- **Reduced motion:** Full `prefers-reduced-motion` compliance, disabling glows and animations.
- **Offline PWA:** Progressive Web App with service worker precaching; samples and saved diagrams work offline; a new photo needs the server.

## Built with Kiro, Antigravity and Claude Code

Ghost Touch was built collaboratively using three agent tools. Git log history shows 1,122 commits (of which 134 carry the kiro: prefix) authored under the repository owner's identity, so commit authorship does not reflect individual tool contributions. See [docs/KIRO_WRITEUP.md](docs/KIRO_WRITEUP.md), [docs/kiro-evidence/round2.md](docs/kiro-evidence/round2.md), and [docs/BUILD_LOG.md](docs/BUILD_LOG.md) for complete verifiable evidence.

| Tool | Role & Contributions | Evidence / Key Files |
|---|---|---|
| **Kiro** (IDE & CLI) | Wrote the spec (requirements, design properties, tasks), steering, 6 of the 9 hooks (`regenerate-scene-types`, `review-builder-handoff`, `run-tests-on-core-save`, `prop-tests-on-save`, `review-on-stop`, `verify-tests-on-save`; Antigravity wrote `css-guard-on-save`, `a11y-on-save`, `pre-commit-build-log`), most of the pure core and most property tests, and a few fixes (saved-diagram write order P83, Explore canvas size Requirement 25, Ghost Host). It did not build most screens or the backend; its credits ran out on 2026-11-02 and it returned on 2026-11-07 for the spec-driven rebuild. See [docs/KIRO_WRITEUP.md](docs/KIRO_WRITEUP.md). | `.kiro/specs/`<br>`.kiro/steering/`<br>`.kiro/hooks/`<br>`frontend/src/core/`<br>`docs/kiro-evidence/` |
| **Antigravity** (agy) | Built the Frankenstein Laboratory redesign, screens, browser drivers, and backend vision pipeline; see [docs/KIRO_WRITEUP.md](docs/KIRO_WRITEUP.md). | `docs/BUILD_LOG.md`<br>`frontend/src/`<br>`backend/app/`<br>`docs/reports/` |
| **Claude Code** (Anthropic) | Supervised development lanes, authored briefs, reviewed diffs, and gated integration; ran a four-agent feature tournament with Opus-model agents (their pitches, rebuttals and verdicts are in `docs/reports/idea-tournament/`; they are model agents, not users), and a Playwright review of its own tests; see [docs/KIRO_WRITEUP.md](docs/KIRO_WRITEUP.md). | `docs/briefs/`<br>`docs/reviews/`<br>`scripts/agy-run.sh` |

Graph landmarks (after 30 Nov) was built by a Claude Opus agent, stress-tested by Antigravity, and reviewed by Claude Code (see `docs/BUILD_LOG.md`).

## Run it locally

Run the idempotent setup script from the repository root:
```powershell
powershell -ExecutionPolicy Bypass -File scripts\setup-dev.ps1
```

Or run manual commands:
```bash
# Frontend (React 19 + Vite PWA)
npm --prefix frontend install
npm --prefix frontend run dev

# Backend (Python 3.11 + FastAPI)
python -m venv backend/.venv && backend/.venv/Scripts/activate
pip install -e "backend[dev]"
uvicorn app.main:app --app-dir backend --reload --port 8000
```

## Environment variables

| Variable | Target | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Backend | Google Gemini vision API key (codebase default primary) |
| `OPENAI_API_KEY` | Backend | OpenAI vision API key (Render production primary, fallback in code) |
| `NEBIUS_API_KEY` | Backend | Nebius Token Factory fallback vision API key |
| `VISION_PROVIDERS` | Backend | Provider fallback order (codebase default: `gemini,openai,nebius`; Render production: `gemini,openai,nebius`) |
| `GEMINI_MODEL` | Backend | Model name (default: `gemini-3.5-flash-lite`) |
| `GEMINI_THINKING` | Backend | Thinking level budget (default: `minimal`) |
| `ALLOWED_ORIGINS` | Backend | CORS allowed frontend URLs |
| `VITE_API_URL` | Frontend | Backend API endpoint URL |
| `VITE_FEATURE_GUIDE` | Frontend | Feature flag: "Guide my finger" (ON by default; `0` = OFF) |
| `VITE_FEATURE_SHARE` | Frontend | Feature flag: "Teacher verify & share" (`1` = ON, unset = OFF; default OFF) |

## Tests

Latest local run: frontend unit tests 3,777 passed (plus 1 todo); Playwright 334 passed, 2 skipped, across two Galaxy phone viewports; GitHub CI passed on the merge commit; backend tests last recorded at 931 passed on 2026-12-03 (not re-run for this update); with emulated checks of the rows of docs/PHONE_TEST.md (see its results table); requirements 56 in `.kiro/specs/` (Requirement 57, the wake intro, is a Claude Code brief and not part of the Kiro spec); properties numbered to P208; tasks numbered to 97; commits 1,122, of which 134 carry the kiro: prefix.

```bash
# Frontend: Vitest and fast-check property tests
npm --prefix frontend test
npm --prefix frontend exec -- tsc -p frontend --noEmit
npm --prefix frontend run build

# Backend: pytest and Hypothesis property tests
backend/.venv/Scripts/python -m pytest backend
backend/.venv/Scripts/python -m ruff check backend
backend/.venv/Scripts/python -m ruff format --check backend
```

## Status and honest limitations

- **New features and the phone:** The highlight, outlines, Help button, Planchette and Ghost Hand were built on 2026-11-20 to 2026-11-22 on the owner's instruction to assume the teammate's phone pass would succeed. That pass has not been observed. Everything is covered by unit, property and Playwright tests (touch emulation in Chrome), and none of it has been felt, heard or used with TalkBack on a real phone. [docs/PHONE_TEST.md](docs/PHONE_TEST.md) has the steps. A teacher guide is in [docs/TEACHER_GUIDE.md](docs/TEACHER_GUIDE.md).
- **Hardware testing status:** The installed app has been run on one phone (Samsung Galaxy S24+); that run found one layout bug and confirmed its fix. A full test pass has not been recorded yet. The vibration timings were tuned by hand on a OnePlus Nord CE6 in the prototype.
- **Guide and Share:** Guide is on by default (off only with `VITE_FEATURE_GUIDE=0`); Share stays off until the user turns it on in Settings. Neither has been tested on a phone. Ghost Touch does not verify shared diagrams. Shared links live in the URL fragment and never reach our server. Link content is announced as "Shared by <name>, not checked".
- **Security & bug audits ongoing (no "bug free" or "secure" claims):** Comprehensive audits are actively ongoing. Round 2 items CORE-09 (pointer capture) and NEEDS-KIRO-02 (tone sequencing) were resolved by Kiro in Round 3. Round-5 audit fixes hardened backend permits and MIME acceptance, IndexedDB atomic eviction and in-place diagram updates, share-name prefix sanitization, and accessible control labels. Kiro authored test-first property oracles P66–P78 for Round 5 invariants: passing in the repository are P71 (template replacer safety), P72 (saved diagram cap invariant), P73 (pinned diagram immunity), P75 (in-place save preservation), and P66–P70 (prefix sanitization resolved by agy lane q1). Remaining pending oracles from Kiro T38: P74 (non-atomic save path over-cap on delete failure; latent as shipped stores are atomic), P76 (in-place update taking pinned/createdAt from caller contract question), and P77/P78 (share honesty copy and legacy key cleanup).
- **Spec Ghost status:** Spec Ghost (`frontend/src/core/verify.ts`) is a client-side geometric consistency check between printed facts and diagram drawings, wired into Explore and Ask by lane k1. Disputed angles are localized per language ("angle C" in English, "कोण C" in Hindi, "ખૂણા C" in Gujarati per Kiro Task 35). It never claims "verified", remains silent when uncertain, and parses facts on ~35% of sample and research scenes (21 of 60, measured on the sample set).
- **Data privacy:** All image processing is stateless and in-memory. Diagrams are not stored; a large upload may pass through a temporary file that is deleted when the request ends. For detailed data flows, third-party AI provider disclosures, and local storage bounds, see [docs/PRIVACY.md](docs/PRIVACY.md).
- **Machine-translated Hindi and Gujarati:** Interface text and speech synthesis support English, Hindi (`hi`), and Gujarati (`gu`); Hindi and Gujarati translations are machine-translated and have not yet been reviewed by native speakers.
- **AI fallback to Raw Mode on free tier:** The Render backend free tier spins down on idle (~30 to 60s cold start). If upstream vision providers time out or encounter rate limits, the backend drops into OpenCV edge detection (Raw Mode) so students can still feel the outlines.
- **Graph landmarks (computer only so far):** checked with synthetic images, not real photographs. On 8 synthetic graphs the counts were right on 7 of 8, but 4 of those 7 were luck: the backend computes the curve from an equation the model infers rather than tracing the curve in the picture. Counts are only as good as that inferred equation. Real voice recognition has not been tested.
- **Android only:** The application targets Android Chrome because iOS Safari does not support the Web Vibration API.

## Deployment

See [docs/DEPLOY.md](docs/DEPLOY.md) for production deployment instructions on Render and Vercel.
See [docs/TEACHER_GUIDE.md](docs/TEACHER_GUIDE.md) for the three-step teacher guide to preparing, correcting, and sharing diagrams.

## Community and Contributing

We welcome contributions from educators, students, blind and low-vision accessibility specialists, and open-source developers!

- **Contributor Guidelines:** See [CONTRIBUTING.md](CONTRIBUTING.md) for local development setup, coding standards, and verification gates.
- **Code of Conduct:** We are committed to an inclusive, harassment-free community. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- **Teacher's Guide:** See [docs/TEACHER_GUIDE.md](docs/TEACHER_GUIDE.md) for classroom device configuration, photography tips, and lesson workflows.
- **Learn from our Specs:** Explore [.kiro/specs/ghost-touch/](.kiro/specs/ghost-touch/) as an open, worked example of how to write formal specifications, steering rules, and property test oracles for an assistive technology application.

### Good First Issues & Starter Tasks
Looking to make your first contribution? We actively welcome help with:
- **Native Speaker Translation Review:** Interface strings and spoken announcements in Hindi (`hi`) and Gujarati (`gu`) are currently machine-translated and pending native-speaker review.
- **Additional Indian Languages:** Add translations for other regional languages (e.g., Tamil, Telugu, Marathi, Bengali) in `frontend/src/i18n/`.
- **Curate Offline STEM Diagrams:** Author vetted curriculum diagrams (geometry, kinematics, statistics) as JSON scenes in `frontend/public/samples/`.
- **Hardware & TalkBack Testing:** Test tactile sensations, TalkBack pass-through gestures, and screen-reader announcements on physical Android devices and document results in `docs/PHONE_TEST.md`.
- **Teacher Feedback:** Share your classroom experiences, lesson plans, or student feedback by opening an issue on our [GitHub Issue Tracker](https://github.com/Ratnesh-101/ghost-touch/issues).

## Third-party code

- **HEIC photos:** converted to JPEG in the browser with [heic-to](https://github.com/hoppergee/heic-to) 1.6.7, which wraps libheif and is licensed **LGPL-3.0** (not MIT). It is loaded only when a HEIC file is picked, from `node_modules`, unmodified. HEIC is not yet listed in Requirement 2.2 of the spec.

## License

[MIT License](LICENSE)
