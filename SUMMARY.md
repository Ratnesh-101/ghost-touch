# Ghost Touch: project summary

Written by Claude Code on 2026-12-04; updated 2026-12-05 for STEM for Tomorrow. Details and evidence are in `docs/BUILD_LOG.md`.

## In one line
Ghost Touch lets blind and low-vision students **feel STEM diagrams** on an ordinary Android phone.

## How it works
1. The student photographs a textbook diagram (or picks an image, a PDF or a sample).
2. A vision AI turns it into structured data: points, lines, bars, labels and facts.
3. The student drags a finger over the screen:
   - the phone **buzzes on lines**,
   - gives a **double tap at corners** and speaks the letter,
   - plays a **tone that rises and falls** with a graph.
4. They can **ask questions** ("How long is AB?") and hear a short answer.
5. If the AI can't read the picture, **Raw Mode** still gives outlines to feel.

The Frankenstein idea: the buzzer is the creature's nerves, the vision AI its eyes, the synthesizer its voice.

## Links
| What | Where |
|---|---|
| Live app (use Chrome on Android) | https://ghost-touch-iota.vercel.app |
| Backend health | https://ghost-touch-api.onrender.com/api/v1/health |
| Source | https://github.com/Ratnesh-101/ghost-touch |

## What is in the repo
| Folder | Contents |
|---|---|
| `frontend/src/core/` | Pure logic: hit-testing, haptic engine, geometry. No browser APIs. |
| `frontend/src/drivers/` | Vibration, sound, speech, camera, storage |
| `frontend/src/screens/` | Start, Capture, Explore, Saved, Build, Correct, Teach |
| `backend/app/` | FastAPI, vision providers, validation, Raw Mode (OpenCV) |
| `.kiro/` | Specs, steering files, hooks (must stay committed) |
| `docs/` | Build log, Kiro write-up, briefs, agent reports |
| `submissions/` | Devpost draft and checklists (**public on GitHub**) |

**Stack:** React, Vite and TypeScript; FastAPI and Python; tests with Vitest, fast-check, Playwright and pytest; deployed on Vercel and Render.

## Who built what (use this wording honestly)
- **Kiro:** the spec (56 requirements, properties up to P208), steering, hooks, most of the pure core and most property tests, plus a few fixes. 134 commits carry the `kiro:` prefix, out of more than 1,100.
- **Antigravity (agy):** most screens, drivers, the backend, and nearly all changes from 2 to 4 December.
- **Claude Code:** planning, review, testing, documents, and some small direct fixes.
- **Opus agents:** planned and judged the recent work.

## What we did from 2 to 4 December

**Intro and Halloween look**
- Animated intro that speaks all four lines, moves until it ends, and plays on the first tap each time the app opens.
- Stitched Frankenstein "Ghost Host" whose eyes wake one at a time.
- Moon, cobwebs, bats, graveyard; a faint frame behind the diagram screen.

**Touch and accessibility**
- Corner heartbeat on by default.
- Bar chart says the bar, not "Centre.", at the screen's middle.
- Stay on line made noticeable (hold 60 ms, reach 32 px).
- Guide my finger switched on by default; typed "guide me to A" now works.
- Help explains what the buzzes and tones mean.

**App polish**
- Logo at the top left on every screen after Start; tapping it goes home.
- Phone Back button behaves properly; shared header and theme.
- Settings opens as a popup; a "Read all" button for long messages.

**Photos**
- An app update can no longer reload the page while you take or upload a photo.
- `.HEIC` photos are accepted (library `heic-to`, licence **LGPL-3.0**, the app itself is MIT).
- Written side lengths: spoken while tracing and in the opening summary.

**Documents**
- Removed testing sessions that never happened.
- Corrected test counts and claims about who wrote the hooks.

## 30 Nov to 5 Dec: graph landmarks (STEM for Tomorrow)
- Finds every peak, trough and x-axis crossing on a graph curve (before: only the highest and lowest point).
- Commands, typed or spoken: next or previous peak, next trough, next zero, and how many peaks, troughs or zeros.
- Guide leads the finger to the landmark. Ask receives the counts and left-to-right order, not numeric values.
- Accuracy (our test with the live backend, synthetic images, not photos): counts right on 7 of 8; 4 of those 7 were luck, because the backend infers an equation rather than tracing the curve. A fix was made but not deployed (Render still serves an old commit), so it was reverted.

## Where the work departs from Kiro's spec
`.kiro/` was **not** updated. A judge who reads it could notice:
- Heartbeat is on by default (spec says off).
- A Halloween frame on the diagram screen (spec says none there).
- A different sound when a diagram opens (spec says no new or changed sound).
- Stay on line numbers changed.
- HEIC is not in the accepted file types.
- Spoken side lengths, the home logo and the intro are not described.

**Kiro's tests were edited by a non-Kiro tool** for the heartbeat default and the Stay on line numbers. This is disclosed in `docs/KIRO_WRITEUP.md`.

## Honest limitations
- **No blind or low-vision student has tried it.**
- **Graph landmarks:** computer-only checks; 7 of 8 counts were right on synthetic images, but 4 of those 7 were luck, because the backend infers an equation rather than tracing the curve.
- Most recent changes were checked only in an emulated phone and automated tests.
- TalkBack, real vibration strength, device voices and the microphone need a real phone.
- Hindi and Gujarati text is machine-translated and not reviewed.
- Judge scores from AI agents (about 6.5 to 8.5 out of 10) are not real judges.

## Switches
| Switch | How |
|---|---|
| Halloween layer | Settings, "Spooky effects", or `VITE_FEATURE_SPOOKY=0` |
| Intro | `VITE_FEATURE_INTRO=0` |
| Guide | Settings, or `VITE_FEATURE_GUIDE=0` |
| Heartbeat, Stay on line | Settings, "More settings" |

Environment variables are set in Vercel; redeploy after changing one.

## Run it on your computer
```bash
cd frontend && npm install && npm run dev    # app
cd frontend && npm test                      # unit tests (needs Node 22)
cd frontend && npx playwright test           # browser tests
```

## Submissions
- **Kiroween 2026:** submitted 5 Dec; it includes much of the new work.
- **STEMergent:** submitted.
- **STEM for Tomorrow:** window 30 Nov 2026 10:30 AM IST to 19 Dec 2026 1:30 PM IST (18 Dec 11:59 PM PST). Required: title, description, technical implementation, screenshots or demo, repo, video (2 to 5 minutes), acknowledgments. Drafts: `docs/stem/DEVPOST.md` and `docs/stem/DEMO_SCRIPT.md`.

## Ideas for later
- Try it with real blind students (the Blind People's Association, if they agree).
- A native speaker reviews Hindi and Gujarati.
- Update `.kiro/` with Kiro so the spec matches the app.
- Check each hackathon's rules before changing the app after submitting.
