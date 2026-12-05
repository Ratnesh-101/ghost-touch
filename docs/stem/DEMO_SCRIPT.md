# Ghost Touch: demo video script (STEM for Tomorrow)

Required length: 2 to 5 minutes. This script runs about 3.5 minutes; trim section 1 if needed.

Only claims that are true are in this script. The graph landmarks feature was tested on a computer only. Say so on camera if the phone run is not done yet.

## 1. Problem (about 0:00 to 0:40)
- Diagrams in textbooks are mostly pictures. A blind or low-vision student cannot see a graph's peaks or where it crosses the x-axis.
- Printed tactile graphics are slow and costly to make.
- Most students already have an Android phone.
- On screen: the textbook photo of a sine curve.

## 2. Old vs new (about 0:40 to 1:20)
- **Old:** the app found only the highest and lowest point of a curve. A student could feel the curve, but could not count its peaks or find its zeros.
- **New (graph landmarks):** the app finds every peak, trough and x-axis crossing on the curve. The student can jump to the next peak, count peaks, or count zeros.
- Say plainly: this is new work done for the hackathon, built on an app that already existed.

## 3. Live demo: graph landmarks (about 1:20 to 2:50)
Exact phone steps (Chrome on Android). Use the live app, https://ghost-touch-iota.vercel.app; close and reopen it once so the newest version is active.

1. Open the app and tap **"Wake the creature"**.
2. Open **Capture** and choose the **Sample: sine graph** (Sine wave) sample. It loads without a network call.
3. Open **Settings**. Check that **Guide** is on (it is on by default). Close Settings.
4. Back on the diagram, open **Ask**.
5. Ask: **"how many peaks"**. Let the answer play. Point out that it gives a count only.
6. Ask: **"how many zeros"**. Let the answer play. Point out that zeros are the x-axis crossings.
7. Ask: **"next peak"**. Point out that Guide leads the finger to the peak and the phone buzzes there.
8. Trace the curve with one finger, eyes closed if possible, and show the tone rising and falling.

Notes for the narrator:
- Voice recognition has not been tested on a phone yet. If voice fails on camera, use the typed Ask box and say so.
- Ask answers use the landmark counts and their left-to-right order. They do not give numeric values.
- If the graph has no x-axis, the app says zeros are unknown. Do not demo this unless it has been checked.
- Do not claim the counts are accurate for photographs. On 8 synthetic graphs the counts were right on 7 of 8, but 4 of those 7 were luck: the backend infers an equation rather than tracing the curve. Say this on camera if you mention accuracy.

## 4. Impact and what is next (about 2:50 to 3:30)
- What is true today: the feature works in the desktop test suite and in the browser tests. It is not yet proven on a phone with a real photographed graph.
- Known limitation: counts depend on the equation the model infers from the picture, not on tracing it.
- No blind or low-vision student has tried the app yet. The next step is a testing session with one.
- Hindi and Gujarati text is machine translated and not yet reviewed by a native speaker.
- Close with the creature idea: a buzzer for nerves, a vision model for eyes, a synthesizer for voice.

## Recording checklist
- [ ] Phone run of steps 1 to 8 done and recorded, or the script says the phone run is pending
- [ ] Say on camera that the project was also submitted to STEMergent and Kiroween 2026
- [ ] Credits to AI tools shown on screen (see the AI disclosure in `docs/stem/DEVPOST.md`)
- [ ] No claim about users, testing or scores that is not in this script
