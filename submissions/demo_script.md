# Ghost Touch: Demo Video Shot List (target 2:50, hard limit 3:00)

> **This is the single demo script.** `docs/DEMO_SCRIPT.md` is superseded and mirrors this file. Kiro is on screen for about 80 s (1:20 to 2:40): the spec (Requirement 53), a save-hook, and the steering haptic table. Do not shorten these shots to fit other content; cut elsewhere.

One example runs through the whole video: **a right triangle**. The viewer feels it, hears it, asks it a question, then sees how Kiro specified it. No feature is shown twice.

## Rules for this edit

- App is already running on the phone before the camera rolls. No sign-up, no login, no typing on screen.
- Cut every load, spinner and cold-start wait. If the backend is asleep, warm it first (`/api/v1/health`) and still cut any wait in the edit.
- Clips are short: 4 to 12 seconds each, hard cuts.
- Audio: phone speaker (motor hum, speech, tone) plus the narration. No music. No copyrighted sound, no logos or trademarked marks in frame (cover the phone brand, no brand stickers, no third-party app icons).
- The person on screen is a blind or low-vision student. Use them only with written, informed consent: `[PLACEHOLDER: signed consent for the student, or for a sighted helper tracing with eyes closed]`. Show hands and screen only unless the consent covers faces. Do not claim any outcome, quote or result from them that has not been recorded: `[PLACEHOLDER: real quote from student, with consent, or leave silent]`.
- Never joke about darkness or blindness. The creature is the spooky part, never the user.
- On-screen text: white on near-black, large, max 8 words, sits 1.5 s or longer.

## Shot list

| Time | Shot | What the viewer sees and hears | On-screen text | Narration (voice-over) |
|---|---|---|---|---|
| **0:00-0:15** | **Cold open: app already running.** Close on a hand. The right-triangle sample is already open on Explore. The student drags a finger along a side, buzz holds; reaches corner, double pulse, the phone says "C". Then holds the phone up and says "How long is AC?"; the phone answers aloud. One continuous take, trimmed. | Hand and screen only. Motor hum and speech are audible. | `0:00` "No sign-up. Already running." then `0:08` "Touch + voice. One phone." | None for the first 5 s, so the buzz and the spoken "C" land. Then: "This is Ghost Touch. Feel a diagram you cannot see." |
| **0:15-0:25** | **The need.** Printed textbook page with a triangle, beside the same phone. | Static, two-shot. | "Tactile graphics: slow, costly" | "Tactile versions are slow and expensive. Most blind students already carry a phone." `[PLACEHOLDER: cost figure and its source, only if it will be cited on screen]` |
| **0:25-0:35** | **Ghost Host greets and names the next tap (Requirement 53).** Start screen. The creature speaks its greeting aloud (as shipped: "Hi, I'm Ghost Host. I turn diagrams into touch and sound. Tap anywhere to begin."). Finger taps; Capture opens and the host speaks one next-step line (as shipped: "Take a photo of a diagram, choose an image, or try a sample. Samples work without internet."). Finger taps "Try a sample". Cut straight to the 0:35 shot. Then a 2 s inset of Requirement 53 acceptance criteria 1 and 3 (greeting, one next-step line, at most 25 words) next to the phone, so the spec and the spoken line connect. | Phone speaker audio must carry the host voice clearly. Use the wording actually shipped at filming time; re-read `host.start.greeting` and `host.capture.next` in `frontend/src/i18n/index.ts` before recording. | "The creature greets. It says the next tap." | None. Let the host voice speak. `[PLACEHOLDER: one clumsy-creature joke line, only if the shipped wording contains one; Requirement 53 allows jokes about the creature, never the user, and never on permission errors. If none ships, film the greeting and next-step line only.]` |
| **0:35-0:45** | **Photo to diagram.** Phone camera frames the textbook triangle. Shutter. Cut straight to Explore (spinner and wait removed). | No menus. | "One photo" | "A teacher or parent takes one photo. A vision model reads it into structured data." |
| **0:45-1:05** | **Trace it again, from the photo.** Finger follows the three sides and three corners. Screen overlay shows green line glow. | The same triangle, now from the photo. Keep the buzz audible. | "Line = buzz. Corner = pulse. Label = voice." | "A line buzzes. A corner pulses and speaks its name. The pitch and timing are fixed values we tuned by hand." |
| **1:05-1:20** | **Fallback is spoken, not silent.** Cut to a messy photo. The phone announces the Raw Mode notice and Explore opens on edge outlines. | Screen plus clearly audible speech. | "Can't read it? It says so." | "If the AI cannot read a diagram, it says so out loud and gives rough outlines to follow." |
| **1:20-1:35** | **Transition to the build.** Hard cut from the phone to the Kiro IDE, already open on `.kiro/specs/ghost-touch/requirements.md`. | Mouse already at the spec. No typing, no file-picker. | "How it was built: Kiro" | "Now, how we built it. Without Kiro, this would be code with no written rules behind it." |
| **1:35-2:05** | **Spec shot: Requirement 53.** Screen capture of `requirements.md` scrolled to **Requirement 53: Ghost Host, a friendly guide voice on every screen**. Slow pan from the heading, to the User Story, then to acceptance criterion 4 (error lines: plain action first, joke clause last, at most 8 words) and criterion 6 (no joke from the second failure in a row). Highlight the lines as they are read. | Legible text at 1080p. Zoom to at least 150 %. | Callout 1: "Requirement 53: written BEFORE any code". Callout 2: "No joke after the 2nd failure." | "Every behaviour starts as a requirement. Requirement 53 is the app's spoken voice. It says an error gives the plain action first, with at most one short joke about the creature, never about the user. And after a second failure in a row, no joke at all." |
| **2:05-2:25** | **Hook & Kiro evidence shot.** (i) Open `.kiro/hooks/prop-tests-on-save.json` and show the matcher and command. (ii) In a terminal run: `npm --prefix frontend exec -- vitest run tests/hapticEngine.prop.test.ts tests/pitch.prop.test.ts tests/hitTest.prop.test.ts` (cut the wait). (iii) Show `frontend/tests/kiro.hooks.test.ts` passing. (iv) Show `docs/kiro-evidence/canvas-resize-bug.md` and `docs/kiro-evidence/t92-spec-first.md`. (v) Show the output of `git log --oneline --grep "^kiro:"`. | JSON matcher and command visible; terminal runs the property test command by hand (no live hook run); `kiro.hooks.test.ts` passing; both evidence notes; and `git log --oneline --grep "^kiro:"` output. | "The command this hook runs, run by hand: Kiro's monthly limit was reached" | "The prop-tests-on-save hook defines this matcher and command. Because Kiro's monthly limit was reached, we run the exact hook command by hand, along with kiro.hooks.test.ts, our recorded Kiro evidence notes, and the kiro commit log." |
| **2:25-2:40** | **Steering shot.** Open `.kiro/steering/tech.md` on the haptic vocabulary table, hold on the rows for "On a line", "Vertex / corner" and the hit radii. | Table readable, rows highlighted. | "Steering: the tuned haptic values live in one place" | "Steering files give the agent the project's rules every time: stack, structure, and the haptic table. Change it only there." |
| **2:40-2:50** | **Close.** Title card on dark background, no music. | Ghost Touch, repo URL, live URL. | "github.com/Ratnesh-101/ghost-touch" and "ghost-touch-iota.vercel.app" | "Ghost Touch. Next: sessions with blind students." |

Runtime: 2:50, 10 s under the limit as safety margin.

## Claims policy for narration (check before export)

- Say what was run on one phone and only that: `[PLACEHOLDER: current device-test status, copy from docs/PHONE_TEST.md or the owner]`. Do not say "tested with blind students" unless a recorded, consented session exists.
- Hindi and Gujarati strings are machine-translated and not reviewed by a native speaker. Do not show or mention them as verified.
- No accuracy percentage for photo reading. `[PLACEHOLDER: benchmark number, only if measured]`
- Do not describe any Raw Mode, Guide or Share behaviour as verified on a phone unless the owner has confirmed it.
- Do not say the code is bug-free or secure.
- Roles: Kiro wrote the specs, steering, pure core and property tests. Do not credit Kiro for the screens or drivers.

## Capture checklist (before filming)

1. Phone: Chrome on Android, vibration on, volume up, notifications off, brand covered.
2. Warm the backend by opening `https://ghost-touch-api.onrender.com/api/v1/health` until it returns `{"ok":true}`.
3. Pre-load the right-triangle sample, so the first frame is already Explore.
4. Kiro IDE: open `requirements.md` at Requirement 53, `prop-tests-on-save.json` and `tech.md` in three tabs; hide the account panel and any tokens; no `.env` file in view.
5. Record the narration separately, in a quiet room, after the picture is cut.
6. Upload and add captions: `[PLACEHOLDER: YouTube URL, public, under 3 minutes]`.

