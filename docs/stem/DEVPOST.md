# Ghost Touch (Devpost draft)

Hackathon: STEM for Tomorrow on Devpost. Deadline: Dec 18 2026, 11:59 PM PST [CHECK RULES]. Target track: Computer Science & AI, or Open Innovation [CHECK RULES].

## Problem
STEM diagrams in textbooks are pictures. A blind or low-vision student cannot see a graph's peaks or where the curve crosses the x-axis. Tactile graphics are slow and costly to make, and most students do not have one.

## Solution
Ghost Touch is a web app (PWA) for Android Chrome. A student photographs a diagram. A vision AI turns it into structured data: points, lines, bars, labels and facts. The student drags a finger over the screen:
- the phone vibrates along lines and gives a double pulse at corners, with the label spoken;
- a graph plays a tone that rises and falls with its height;
- the student can ask questions by voice or by typing.

**New in this hackathon: graph landmarks.** For a graph curve the app now finds every local peak, trough and x-axis crossing (zero). Commands: "next peak", "previous peak", "next trough", "next zero", and "how many peaks / troughs / zeros". Commands can be typed or spoken, in English, Hindi and Gujarati. Guide leads the finger to the landmark (Guide must be on in Settings). Ask receives the counts and the left-to-right order, not numeric values. If a graph has no x-axis, zeros are reported as unknown.

## Impact
- Gives a blind or low-vision student a way to find and count the features of a graph by touch and sound, on an ordinary Android phone.
- Before this work the app found only the highest and lowest point of a curve.
- Impact has not been measured. No blind or low-vision student has tried the app yet.

## Technical implementation
- **Frontend:** React, Vite and TypeScript. The pure logic lives in `frontend/src/core/` (no browser APIs). Browser features (vibration, audio, speech, camera) live in `frontend/src/drivers/`.
- **Landmarks:** `frontend/src/core/landmarks.ts` smooths the curve and finds peaks, troughs and zeros, with a confidence value for each.
- **Backend:** FastAPI and Python. A vision model extracts the scene. If it fails, Raw Mode uses OpenCV edge detection.
- **Ask:** the scene facts, including the landmark facts, go to a text model that answers in one or two sentences.
- **Tests:** Vitest with fast-check (property tests), Playwright (browser tests), pytest.

## Technologies
React 19, Vite 8, TypeScript, Vitest, fast-check, Playwright, vite-plugin-pwa, FastAPI, Pydantic, Python, OpenCV (headless), Google Gemini (vision), Web Speech API, Web Audio API, Vibration API. Deployed on Vercel (frontend) and Render (backend). Full list: `ACKNOWLEDGMENTS.md`.

## What is new and what is pre-existing
- **New (after commit `993f94f`, built for this hackathon):** graph landmarks, its commands, Guide support, and the Ask facts.
- **Pre-existing (up to `993f94f`):** the core app: diagram capture and vision extraction, Raw Mode, touch haptics and tones, voice and typed Ask, and graph reading of the highest and lowest point. This work was also submitted to STEMergent and Kiroween 2026. See `SUMMARY.md`.

## AI disclosure
Most code in this project was written by AI tools: Kiro, Antigravity (`agy`, with Gemini models) and Claude Code (with Claude models). The owner, Ratnesh Singh, directed and reviewed the work. Graph landmarks was written by Claude (Opus) agents through Claude Code. Git author names do not show which tool wrote what. The git history was rewritten before this hackathon (co-author trailers removed, authorship corrected).

## Testing status
- Verified on a computer: type check clean; 3777 unit tests passed (1 todo); production build OK; 334 browser tests passed (2 skipped).
- Not verified: on a phone, real voice recognition, live Ask answers, or a real photographed graph.

## Limitations
- No blind or low-vision student has tried the app.
- Built and checked only in Chrome on a computer for the new landmarks feature. Vibration works only on Android Chrome; iOS has no web vibration.
- Vision extraction can be imprecise; a photo may not give a usable graph.
- Free-tier backend on Render can take 30 to 60 seconds to wake up.
- Hindi and Gujarati text is machine translated and not reviewed.
- Accessibility with TalkBack has not been tested in the full app.
