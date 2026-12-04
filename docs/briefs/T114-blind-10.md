# T114 — Blind student 8/10 to 10/10: first touch names the bar, Help explains what you feel, earcon out of the voice range

Planner: Claude Code (planner C). Builder: Antigravity, AFTER T112 (planner A) and T113 (planner B) are merged into the working tree.
**No commit, no push, no branch.** Never open `.env`. Do not touch `frontend/dist`.
Do not edit `src/core/`, `*.prop.test.ts` or `.kiro/`. Do not change any tuned haptic value or pattern. Do not weaken or edit an existing test.
The canvas never resizes. Nothing new is spoken while the student traces.

`Explore.tsx` is also edited by T111 (uncommitted) and T112. This brief touches only the `handlePointerDown` centre lines (section 1c). Re-find them by text, not line number.

## How this was found
Walked in code and with Playwright against the preview on :4180 (speech, `navigator.vibrate` and oscillator starts logged with timestamps; script and logs in the planner scratchpad `judge4/planC/`). Real flow: launch, Start, intro, Capture, sample, Explore entry, quick tap at centre, long hold at centre, horizontal sweep, for all three samples.

What the probe recorded (400 x 860 viewport, canvas 364 x 534):

| Moment | Heard / felt |
|---|---|
| Bar chart entry | earcon oscillators 392, 311, 247 Hz at t=6424 ms, entry speech at t=6425 ms (1 ms later) |
| Bar chart, quick tap at centre | `vib 25` (centre tick), `vib 80` (line), speak **"Centre."**, then lift. No bar name. |
| Bar chart, 2.5 s hold at centre | line buzz, then **"Q2"** only after ~840 ms (line dwell), no value |
| Triangle, quick tap at centre | "Centre." (empty space, correct) |
| Sine, quick tap at centre | "Centre." (on the x-axis, correct) |

## Ranked by harm

| # | Problem | Harm | Fix here? |
|---|---|---|---|
| 1 | Bar chart: first touch at centre says "Centre." instead of the bar, the bar name comes ~0.8 s late, and a quick tap loses it entirely | The owner's complaint. The first thing a student touches on a bar chart tells them nothing about the data | Yes, section 1 |
| 2 | Nothing in the app says what the sensations mean (steady buzz = line, two quick taps = corner, tone height = height), and Help's touch line has no TalkBack variant | A first-time blind user must guess the whole vocabulary | Yes, section 2 |
| 3 | The `awaken` earcon (392 to 247 Hz) starts 1 ms before the entry summary, in the pitch range of the TTS voice | The first word of the summary is masked | Yes, section 3 (pitch). Timing is a phone question |
| 4 | A quick tap (under ~300 ms) on any element: the name is cut 300 to 400 ms after lift | Req 37.1 requires this. A tap to ask "what is here?" is cut | **Needs Kiro** (section 5) |
| 5 | "y = sin(x)" is spoken as written; TTS says "sin", not "sine" | Comprehension, minor | **Needs Kiro** (`core/speakable.ts`) |

### Why problem 1 happens (confirmed in code)
- `Explore.tsx` `handlePointerDown`: `checkCentreTick(..., isNewHold = true)` returns `speakCentre: true` on the first hold within 24 px of the centre. `centreAnnouncements = [t('explore.centre')]` is passed as `extraAnnouncements` to `applyMoveResult`, and `mergeAnnouncements` (`flow/explore.ts`) puts it **first** in the one utterance.
- Bar sample geometry: Q2 right edge `x1 = 0.47`, canvas centre `x = 0.5`. In the test rig (scene 400 px) that is 12 px away, inside the 14 px line radius, so `hitTest` returns `{ kind: 'line', elementKind: 'bar-edge', id: 'q2' }`. The engine says nothing on a line, so the utterance is just "Centre.". The bar name only comes from the line dwell (`LINE_DWELL_MS = 800`, `lineName` gives the label only, "Q2").
- On a phone where the centre lands inside a bar, the utterance is "Centre. Q2, 25": the name is pushed back by about 0.5 s, and the lift stop of Req 37.1 (`liftSpeechQuietTimer`, 300 ms) cuts it, so the student hears "Centre." and nothing else.

### Spec check
Req 13.3: the system "SHALL speak 'Centre.' **at most once**, on the first hold that starts inside that radius". Leaving it out, or putting the bar's own sentence in its place, keeps to that. The centre tick (`vibrate(CENTRE_TICK_MS)`) is unchanged, so the centre is still marked by touch. Nothing new is spoken while tracing: this only changes the one utterance a hold already makes when it starts. Kiro should add a one-line note to 13.3 afterwards (section 5). It does not block the build.

---

## 1. Fix: the first centre touch names the element (Req 13.3)

### 1a. `frontend/src/flow/explore.ts`: add two pure helpers right after `checkCentreTick`
`step` and `initialState` are already imported from `../core/hapticEngine`, and `Target` from `../core/hitTest`. Add no other imports.

```ts
/**
 * The engine's own sentence for a bar ("Q2, 25"), or null when the bar is missing or its value is
 * not finite. It runs the pure engine on a fresh state, so the wording is the bar interior wording
 * exactly. The tone in that step is thrown away.
 */
export function barWords(scene: DiagramScene, barId: string): string | null {
  const bars = scene.bars ?? [];
  const bar = bars.find((b) => b.id === barId);
  if (!bar || !Number.isFinite(bar.value)) return null;
  const finite = bars.map((b) => b.value).filter((v) => Number.isFinite(v));
  const maxValue = Math.max(...finite);
  const { effects } = step(initialState(), {
    kind: 'move',
    t: 0,
    target: { kind: 'bar', id: bar.id, label: bar.label, value: bar.value, maxValue },
    yNorm: 0,
  });
  const speech = effects.find((e) => e.kind === 'speak');
  return speech?.kind === 'speak' ? speech.text : null;
}

/**
 * Words for a hold that starts at the centre (Requirement 13.3, T114). `centreWords` is
 * `[t('explore.centre')]` when "Centre." is due on this hold, otherwise `[]`.
 * - Nothing due: nothing is added, whatever the target.
 * - On a corner or inside a bar: the engine already speaks the name, so "Centre." is left out
 *   and the name comes first. The 25 ms centre tick still marks the centre.
 * - On a bar edge: the bar's own "label, value" takes the place of "Centre.".
 * - Anywhere else (a side, a curve, an axis, empty space): "Centre." as before.
 */
export function holdStartWords(
  scene: DiagramScene,
  target: Target,
  centreWords: readonly string[],
): readonly string[] {
  if (centreWords.length === 0) return centreWords;
  if (target.kind === 'vertex' || target.kind === 'bar') return [];
  if (target.kind === 'line' && target.elementKind === 'bar-edge') {
    const words = barWords(scene, target.id);
    return words === null ? centreWords : [words];
  }
  return centreWords;
}
```

### 1b. Leave `checkCentreTick` alone
`firstHoldSpoken` is still used up on that first hold, so "Centre." is never said later in that visit. That is "at most once", as 13.3 says. `flow.explore.test.ts` and `explore.gesture.prop.test.ts` stay as they are.

### 1c. `frontend/src/screens/Explore.tsx` `handlePointerDown`
Today:
```ts
    // R3-01: Centre announcement merged into applyMoveResult instead of speaking directly
    const centreAnnouncements = centreResult.speakCentre ? [t('explore.centre')] : [];

    // Process move pipeline at the touch point
    const moveResult = processPointerMove(
      ...
    );
    const compassAnnouncements = [ ... ];
    checkLineDwell(moveResult.target, coords, now, lang);
    applyMoveResult(moveResult, lang, centreAnnouncements, compassAnnouncements);
```
Change it to the following. Move the `centreAnnouncements` line below `checkLineDwell`, and keep the literal texts that `h7.explore.fixes.test.ts` checks for: `centreResult.speakCentre ? [t('explore.centre')] : []` and `applyMoveResult(moveResult, lang, centreAnnouncements, compassAnnouncements)`.
```ts
    // Process move pipeline at the touch point
    const moveResult = processPointerMove( ...unchanged... );
    const compassAnnouncements = [ ...unchanged... ];
    checkLineDwell(moveResult.target, coords, now, lang);
    // R3-01 + T114: centre words merged into applyMoveResult; on a corner or bar the name comes
    // first and "Centre." is left out, and on a bar edge the bar's own sentence replaces it (Req 13.3).
    const centreAnnouncements = holdStartWords(
      scene,
      moveResult.target,
      centreResult.speakCentre ? [t('explore.centre')] : [],
    );
    if (
      moveResult.target.kind === 'line' &&
      moveResult.target.elementKind === 'bar-edge' &&
      centreAnnouncements.length > 0 &&
      centreAnnouncements[0] !== t('explore.centre')
    ) {
      // The bar was just named: the 800 ms line dwell must not say "Q2" again on this rest.
      lineDwellRef.current = { ...lineDwellRef.current, spoken: true };
    }
    applyMoveResult(moveResult, lang, centreAnnouncements, compassAnnouncements);
```
Import `holdStartWords` from `../flow/explore` in the existing import block (keep it alphabetical with `checkCentreTick`). Do not change `applyMoveResult`, the `askActive` early-return branch, the centre tick, or any vibrate or tone call.

### 1d. Tests that must FAIL first
New file `frontend/tests/t114.holdStart.test.ts` (pure, no DOM):
1. `holdStartWords(bars, {kind:'bar', id:'q2', label:'Q2', value:25, maxValue:32}, ['Centre.'])` gives `[]`.
2. vertex target with `['Centre.']` gives `[]`.
3. `{kind:'line', elementKind:'bar-edge', id:'q2'}` on `public/samples/barchart.json` with `['Centre.']` gives `['Q2, 25']`.
4. `segment`, `polyline`, `axis` line targets and `{kind:'none'}` with `['Centre.']` give `['Centre.']`.
5. Any target with `[]` gives `[]`. This is the guard that no new speech appears on later holds.
6. `barWords(barchart, 'nope')` gives `null`, and so does a bar with value `NaN`. `barWords(barchart, 'q4')` gives `'Q4, 32'`.
(Cases 1 to 3 and 6 fail today because the functions do not exist.)

New file `frontend/tests/t114.centreBar.test.tsx` (`// @vitest-environment jsdom`, uses `tests/support/exploreRig.tsx`, so coordinates are scene px and the centre is `(SIZE/2, SIZE/2)`):
1. **Bar edge at centre.** `withExplore({ scene: barchart })`, `clearCalls()`, `down(200, 200)`: `spoken()[0]` is `'Q2, 25'` and no utterance starts with `Centre`. Then `advance(1500)` with no move: no further utterance equals `'Q2'`. (Fails today: today it is `'Centre.'` then `'Q2'`.)
2. **Inside a bar at centre.** A one-bar scene `{kind:'bar_chart', bars:[{id:'mid', x0:0.35, x1:0.65, y_top:0.2, y_base:0.9, label:'Mid', value:7}], axes:{x_axis_y:0.95, y_axis_x:0.05}}` (make it pass the scene guard). `down(200, 200)`: `spoken()[0]` is `'Mid, 7'`. (Fails today: `'Centre. Mid, 7'`.)
3. **Quick tap still names the bar first.** Bar sample: `down(200,200)`, `advance(50)`, `up(200,200)`, `advance(400)`: `spoken()[0]` starts with `'Q2'`, and `stopSpeaking` was called (Req 37.1 is unchanged and asserted).
4. **Regression guard, passes before and after.** Sine sample, `down(200,200)` (on the x-axis): `spoken()[0]` starts with `'Centre.'`. A second hold at the centre after `up` speaks no `'Centre.'`.
5. **Haptics unchanged, passes before and after.** For tests 1 and 2, `vibrations()` contains `[25]` (the centre tick) and the same line and bar calls as a run with `holdStartWords` replaced by the identity. Simpler: assert the exact vibrate list recorded before the change.

---

## 2. Fix: Help says what you feel, and how to touch with TalkBack (Req 50, wording only)

Req 50.7 allows the lane to reword (`design.md`: "the lane may reword, the meaning stays"). The touch sentence still says what the student does. It now also says what they feel. No new key, so `core/help.ts`, `HELP_KEYS` and P155/P156 do not change.

`frontend/src/i18n/index.ts`, values of `help.touch` only:
- en: `'Drag one finger to feel the diagram. With TalkBack, double-tap and hold, then drag. A steady buzz is a line, two quick taps are a corner, and a higher tone means higher up.'`
- hi: `'चित्र महसूस करने के लिए एक उंगली खींचें। टॉकबैक के साथ, डबल-टैप करके दबाए रखें, फिर खींचें। लगातार कंपन एक रेखा है, दो छोटे झटके एक कोना हैं, और ऊँची आवाज़ का मतलब ऊपर है।'`
- gu: `'આકૃતિ અનુભવવા માટે એક આંગળી ખેંચો. ટોકબેક સાથે, ડબલ-ટેપ કરીને દબાવી રાખો, પછી ખેંચો. સતત કંપન એક રેખા છે, બે નાના ઝટકા એક ખૂણો છે, અને ઊંચો સૂર એટલે ઉપર.'`

The English starts with the old sentence, so `explore.helpTap.test.tsx:233` (`toContain('Drag one finger to feel the diagram')`) still passes. `navigation.hint.test.ts` tests `explore.gestureHint` and `host.explore.next`, not this key. Do not touch those two keys.
Update the `help.touch (spoken)` row in `docs/user-test/translation-review.csv` and `.md` with the three new values, and note "T114: machine-written hi/gu, needs native review".

Test that must FAIL first, `frontend/tests/t114.helpLegend.test.tsx`: with the rig, press the Help button. The one spoken utterance contains `'double-tap and hold'`, `'buzz'`, `'corner'` and `'tone'`. In `hi` it contains `'टॉकबैक'`, and in `gu` it contains `'ટોકબેક'`. None of the three contains verified, correct, checked or approved. Help still makes no `vibrate` or `setTone` call.

---

## 3. Fix: `awaken` earcon one octave up (out of the voice range)

`frontend/src/drivers/audio.ts`, `case 'awaken'`: same augmented triad, same timing and gain, one octave up:
```ts
    case 'awaken':
      // Eerie descending augmented triad, one octave above the speaking voice so it does not mask
      // the first words of the entry summary (T114): G5 -> Eb5 -> B4 (same timing as success)
      return [
        { hz: 784, durationMs: 80, delayMs: 0, gain: 0.07 },
        { hz: 622, durationMs: 80, delayMs: 90, gain: 0.07 },
        { hz: 494, durationMs: 140, delayMs: 180, gain: 0.08 },
      ];
```
`drivers.audio.earcons.test.ts` still passes: same delays and durations as `success`, gain at most 0.08, still descending. No haptic, no theremin, no other earcon changes. Requirement 39 (one sound, one meaning) still holds: it falls where `success` rises.

Test that must FAIL first, `frontend/tests/t114.awakenPitch.test.ts`: every `getEarconSteps('awaken')` step has `hz >= 480` (above a TTS voice's pitch, roughly 100 to 300 Hz), and the steps still descend. It fails today because the last step is 247 Hz.

Not done here: holding the entry speech back until the earcon ends (about 320 ms). That needs a delayed `speak` in `App.tsx` `handleScene`, which T113 is editing, and a cancel on the first touch, or the late summary would cut the student's first label. Only do it if the phone test in section 6 says the pitch change is not enough.

---

## 4. Files Antigravity may edit
- `frontend/src/flow/explore.ts` (section 1a only)
- `frontend/src/screens/Explore.tsx` (section 1c only, plus the one import)
- `frontend/src/i18n/index.ts` (three `help.touch` values)
- `frontend/src/drivers/audio.ts` (the `awaken` case)
- `docs/user-test/translation-review.csv`, `docs/user-test/translation-review.md` (the one row)
- New: `frontend/tests/t114.holdStart.test.ts`, `t114.centreBar.test.tsx`, `t114.helpLegend.test.tsx`, `t114.awakenPitch.test.ts`
- New: `docs/handoffs/T114-report.md`, and a `docs/BUILD_LOG.md` entry (tool = Antigravity)

## 5. For Kiro (do not build; the owner hands these to Kiro)
1. **13.3 note** (after the build): "On the first centre hold, when the target is a corner or a bar, its name is spoken and 'Centre.' is left out. On a bar edge the bar's 'label, value' takes the place of 'Centre.'. The tick is unchanged (T114)."
2. **Req 37.1 tap exception (decision)**: a hold shorter than 300 ms is a tap, used to ask "what is here?". Should its element name be spoken in full instead of stopped 300 to 400 ms after lift? Today every quick tap loses the name. This is spec-mandated, so only Kiro can change it.
3. **Math speech** in `core/speakable.ts`: say "sin(x)" as "sine of x" and "=" as "equals" in titles and curve names. This is core work, with a property test.

## 6. Definition of Done
1. All four new test files were red before the change, except the guard cases 1d-4 and 1d-5 (green both times). Paste the red test names in the report.
2. `cd frontend && npx tsc --noEmit` is clean.
3. `npm test` is fully green, and no existing test was edited. In particular these pass untouched: `h7.explore.fixes.test.ts`, `flow.explore.test.ts`, `explore.p12.test.ts`, `explore.gesture.prop.test.ts`, `explore.helpTap.test.tsx`, `explore.helpButton.test.tsx`, `help.prop.test.ts`, `drivers.audio.earcons.test.ts`, `spooky.awaken.test.tsx`, `explore.holdLifecycle.test.tsx`, `explore.quietSpeech.test.tsx`, `navigation.hint.test.ts`, every i18n parity test.
4. `npm run build` succeeds. Do not commit `frontend/dist`.
5. `git diff --stat` shows only the files in section 4. Nothing in `src/core/`, `.kiro/`, `*.prop.test.ts`, CSS, or any canvas size code.
6. `docs/handoffs/T114-report.md` lists: the files changed (a summary, no big diffs), red-then-green test names, tsc/test/build results, anything that did not match this brief, and the phone checks below.
7. Do not commit.

## Phone check for the owner (eyes closed; TalkBack off, then on)
- Bar chart: put a finger at the middle of the screen. You hear the bar first ("Q2, 25" or the bar under your finger), never "Centre." first. Tap quickly once: is the name still cut short? That is item 5.2 for Kiro.
- Triangle and sine: a first touch at the middle still says "Centre.", and the short centre tick is still felt.
- Press Help: is the legend understandable? Do "steady buzz" and "two quick taps" match what the motor actually feels on this phone and on a budget phone?
- Load a sample with spooky on: does the new earcon still clash with the first word of the summary? If yes, the delayed speech of section 3 is the next step.
- TalkBack on: on Explore entry, does TalkBack reading the canvas label overlap the app's summary?
