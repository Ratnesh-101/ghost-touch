# Ghost Touch

## One-line pitch

Photograph a textbook diagram, then feel it on an ordinary Android phone: lines buzz, corners tap, curves sing, and the app speaks the labels.

## The problem

Most STEM is drawn. Triangles, circuits, cell diagrams and graphs carry meaning that text alone does not. A blind or low-vision student cannot see them. Tactile graphics solve this, but they are slow and expensive to make, so most students do not get one for most diagrams. Most blind students in India already own a basic Android phone, and that phone has a vibration motor and a speaker.

## Try it

- Live app (PWA, use Chrome on Android): https://ghost-touch-iota.vercel.app
- Source: this repository. Start with [README.md](../README.md).
- Open the app, tap "Wake the creature", pick the Right triangle sample (it works offline), and drag a finger along a line.

## Demo

[PLACEHOLDER: demo GIF or screenshot, e.g. submissions/media/demo.gif, and the demo video URL]

Existing screenshots in the repo: [Start](../docs/design/screenshots/after-start-390x844.png), [Capture](../docs/design/screenshots/after-capture-390x844.png), [Explore](../docs/design/screenshots/after-explore-390x844.png), [Teacher Correction](../docs/design/screenshots/after-correct-390x844.png).

## How it works

1. **Capture.** The student photographs a diagram, picks an image or PDF page, or opens a built-in sample.
2. **Read.** The backend (FastAPI) sends the image to a vision model through a provider interface. Gemini is first in the fallback order, then OpenAI, then Nebius (see [render.yaml](../render.yaml)). The reply must validate against one schema, `DiagramScene` ([backend/app/schema.py](../backend/app/schema.py)). Invalid output gets one retry. If that fails, Raw Mode runs OpenCV edge detection, and the app says so out loud.
3. **Feel.** The student traces the screen with a finger. All coordinates are normalized to 0 to 1. A haptic state machine, `step(state, input) -> { state, effects }`, decides what to do ([frontend/src/core/hapticEngine.ts](../frontend/src/core/hapticEngine.ts)). Drivers then run the effects:
   - On a line: a continuous buzz.
   - At a corner: a "bzzzz-tap" double pulse and the spoken label.
   - On a graph curve: a theremin tone from 200 to 1000 Hz that rises with the curve.
4. **Ask.** The student types a question ("How long is AC?"), or speaks it where Chrome's speech recognition works, and hears a short answer limited to the scene data and its facts, or "I don't know from this diagram." Asking needs a network connection. Voice input has not been tested with a real microphone on a phone yet; the typed box is the reliable path.
5. **Correct.** A teacher or parent can fix what the AI misread.

Design rules: decision logic is pure TypeScript in `frontend/src/core/` with no browser APIs. Browser APIs are called only from `frontend/src/drivers/`. Every screen works with eyes closed and speaks each state change.

## How we used Kiro

Kiro was the planner and the keeper of the rules, not only a code generator. Everything below is in the repo under [.kiro/](../.kiro/).

**Before and after Kiro.** Before Kiro there was a hand-tuned haptic prototype and a list of ideas. After Kiro there was a written spec of 56 requirements, property tests that pin the haptic rules, steering files that hold the tuned values in one place, and hooks defined to re-run tests on save (no firing was recorded in `docs/kiro-evidence/hooks-check.md`). Without those, three different builders (Kiro, Antigravity and Claude Code) would have had no shared rulebook, and the tuned values could have drifted. Requirement 53 below shows the spec-first order. The clearest case of a property catching a real bug is P83: an audit's save-order bug did not reproduce, but the property Kiro wrote for it (300 runs, one injected failure anywhere) found a different real loss of an older saved diagram. Kiro fixed the store and an Antigravity lane fixed the save flow until the property passed ([write-up](../docs/KIRO_WRITEUP.md), commits 4362bb1 and f4b6fbe).

**Who built what.** Kiro wrote the spec, steering, 6 of the 9 hooks (`regenerate-scene-types`, `review-builder-handoff`, `run-tests-on-core-save`, `prop-tests-on-save`, `review-on-stop`, `verify-tests-on-save`), most of the pure core and most property tests, plus a few fixes. Antigravity built most screens, the drivers, the backend vision pipeline, and 3 hooks (`css-guard-on-save`, `a11y-on-save`, `pre-commit-build-log`). Claude Code planned, reviewed and verified, and made some direct fixes. 134 of 1,117 commits carry the kiro: prefix, and all commits are under the owner's name, so authorship comes from docs/BUILD_LOG.md.

**Specs.** The whole product is one spec with 56 requirements, a design and a task list: [requirements.md](../.kiro/specs/ghost-touch/requirements.md), [design.md](../.kiro/specs/ghost-touch/design.md), [tasks.md](../.kiro/specs/ghost-touch/tasks.md) (with [tasks.meta.json](../.kiro/specs/ghost-touch/tasks.meta.json)). The property tests named in the spec check the haptic rules.

**Spec first, shown by Requirement 53 (Ghost Host).** Ghost Host is the app's spoken guide voice. Kiro wrote [Requirement 53](../.kiro/specs/ghost-touch/requirements.md) first (task 92.1, logged 2026-11-27); the spec and the code were committed together on 2026-11-28, so the order is shown by the task log, from an audit of the existing wording. It fixes the greeting, a one-line next step on every screen, a limit of 25 words per line, and rules for jokes (the creature is clumsy, never the user; permission errors, confirmations and facts never carry a joke). Only then did the pure policy helper [frontend/src/core/hostPolicy.ts](../frontend/src/core/hostPolicy.ts) and its property tests ([frontend/tests/hostPolicy.prop.test.ts](../frontend/tests/hostPolicy.prop.test.ts)) get written. The requirement states that it has not been tried on a phone or with TalkBack, and that the Hindi and Gujarati strings are machine-translated until a native speaker reviews them.

**Steering.** Five files always shape the agent: [product.md](../.kiro/steering/product.md), [tech.md](../.kiro/steering/tech.md) (architecture rules and the tuned haptic table), [structure.md](../.kiro/steering/structure.md), [review.md](../.kiro/steering/review.md) (review protocol) and [verify.md](../.kiro/steering/verify.md).

**Hooks.** Nine hooks in [.kiro/hooks/](../.kiro/hooks/) (6 by Kiro, 3 by Antigravity):
[a11y-on-save](../.kiro/hooks/a11y-on-save.json), [css-guard-on-save](../.kiro/hooks/css-guard-on-save.json), [pre-commit-build-log](../.kiro/hooks/pre-commit-build-log.json), [prop-tests-on-save](../.kiro/hooks/prop-tests-on-save.json), [regenerate-scene-types](../.kiro/hooks/regenerate-scene-types.json), [review-builder-handoff](../.kiro/hooks/review-builder-handoff.json), [review-on-stop](../.kiro/hooks/review-on-stop.json), [run-tests-on-core-save](../.kiro/hooks/run-tests-on-core-save.json) and [verify-tests-on-save](../.kiro/hooks/verify-tests-on-save.json). They are defined to run checks on save (for example, on `core/` saves) or trigger a review on stop; no hook firing was recorded.

**Custom agents.** Four agents in [.kiro/agents/](../.kiro/agents/), each with narrow write permissions: [gt-auditor](../.kiro/agents/gt-auditor.json) (read-only audits), [gt-fixer](../.kiro/agents/gt-fixer.json) (spec-first fixes with property tests), [gt-reviewer](../.kiro/agents/gt-reviewer.json) (read-only PR review) and [gt-writer](../.kiro/agents/gt-writer.json) (write-up only).

**Kiro features used.** Specs (requirements, design, tasks), steering files, agent hooks, custom agents, and spec-driven property tests. The demo video shows Requirement 53, the save-hook and the steering haptic table on screen ([demo script](demo_script.md)).

**Evidence.** Session notes and the build log are in [docs/kiro-evidence/](../docs/kiro-evidence/), [docs/BUILD_LOG.md](../docs/BUILD_LOG.md) and [docs/KIRO_WRITEUP.md](../docs/KIRO_WRITEUP.md).

## The Frankenstein angle

We built a creature from spare phone parts:

- **Nerves:** the notification buzzer, the cheapest part in the phone, now carries touch.
- **Eyes:** a vision AI reads the diagram and turns it into structured data.
- **Voice:** a browser synthesizer (Web Audio theremin) and speech output give it a voice.

The creature is the odd one in the story. The student is never the spooky part.

## User testing

No blind or low-vision student has tried Ghost Touch yet.

- TalkBack: the double-tap-and-hold gesture worked in a prototype on a OnePlus Nord CE6 ([docs/research/talkback-spike.md](../docs/research/talkback-spike.md)). It has not been tested in the full app.

## Timeline (honest)

Ghost Touch was started on 31 Oct 2026 with a hand-tuned haptic prototype (prototypes/haptics-test.html). The first commit is 1 Nov; Kiro's spec and steering were committed that day and Kiro built the first core tasks on 2 Nov until its credits ran out. By 6 Nov there was a working MVP, built mostly with Antigravity and Claude Code: the haptic engine, drivers, main screens and the vision backend. On 7 Nov Kiro returned to review the agent-written core and lead a spec-driven rebuild (task 19 onward). The same project was entered in STEMergent Hacks on 16 Nov. Built after 16 Nov for this submission: the Show me highlight and Explore Help button (Requirements 49 and 50, 20 to 22 Nov), Planchette Walk me through and Ghost Hand Make my own graph (51 and 52, 22 Nov), Ghost Host, the spoken guide (53, 27 to 28 Nov), the canvas inset fix (54, 28 Nov), Ghost Hunt (55, 29 Nov; behind a build flag, off on the live site, not phone-tested) and the Spooky lab layer (56, 30 Nov). On 30 Nov the commit history was rewritten to remove co-author trailers, so commit hashes quoted before then changed; content and dates did not. Every step is dated in docs/BUILD_LOG.md.

Language note: Hindi and Gujarati text is machine-translated by AI and has not yet been reviewed by a native speaker [PLACEHOLDER: update if a review happens]; English is the reviewed language. Jokes are English-only by design; Hindi and Gujarati get the plain line.

## Team

Built by Ratnesh Singh, a student at VIT Bhopal. [PLACEHOLDER: other team members, roles and one-line bios, and the personal reason this project matters]

Tools: Kiro (specs, hooks, steering, agents, core logic and its property tests) alongside Antigravity (screens, drivers and wording) and Claude Code (planning, review and gating). The split is recorded in [AGENTS.md](../AGENTS.md) and [docs/BUILD_LOG.md](../docs/BUILD_LOG.md).

## What is next

- Test with more blind and low-vision students and teachers, and tune the haptic values on more phones.
- Native-speaker review of the Hindi and Gujarati strings.
- Test the full app with TalkBack.
- Large-print and high-contrast options for low-vision students.
- Optional features that exist but are off by default, pending phone testing: near-line click cue, sticky line.
- On by default but not yet confirmed on a phone: corner heartbeat, the spoken wake intro and the Halloween layer. The intro and the late changes were not built by Kiro (see docs/KIRO_WRITEUP.md, last section).
- Out of scope for now: iOS (no web vibration in Safari), handwritten diagrams, braille output.

