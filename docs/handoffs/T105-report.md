# T105 Report: Spookier app (judge feedback)

- **Date:** 2026-12-03
- **Tool:** Antigravity (planned by Claude Code, T105)

## Files changed (agy-owned only)

| File | Change |
|---|---|
| `frontend/src/components/SpookyGhost.tsx` | Redrawn as Frankenstein creature head (`viewBox="0 0 240 200"`, crooked flat top, jagged hair fringe, forehead scar + 5 stitches, eye sockets, mismatched slit eyes, stitched grimace, copper neck bolts; moon removed) |
| `frontend/src/components/SpookyExploreFrame.tsx` | **New.** Decorative Explore frame (`data-testid="spooky-explore-frame"`, top/bottom fog, moon, cobweb, watching eyes), gated by `isSpookyActive()` |
| `frontend/src/screens/Explore.tsx` | Mounted `<SpookyExploreFrame />` as first child of `<main className="gt-explore ...">`; added `playSpookySting(drivers, 'creak')` at both back paths (`handleBack` and `subscribeBack`) immediately before `onBack()` |
| `frontend/src/components/start/WakeIntro.tsx` | Added mount `useEffect` calling `playSpookySting(drivers, 'swell')` |
| `frontend/src/drivers/audio.ts` | Added `playSting?(kind: 'creak' | 'swell')` to `AudioDriver`, exported `STING_CREAK_MS`, `STING_SWELL_MS`, `STING_MAX_GAIN`, and implemented `WebAudioDriver.playSting` |
| `frontend/src/drivers/stings.ts` | **New.** `playSpookySting(drivers, kind)` gated by `isSpookyActive()` |
| `frontend/src/styles/tokens.css` | Added `--gt-spooky-stitch`, `--gt-spooky-socket`, `--gt-spooky-bolt`, `--gt-spooky-lurch-ms`, `--gt-spooky-smoulder-ms` |
| `frontend/src/styles/spooky.css` | Updated ghost animation to `gt-spooky-creature-lurch` + `gt-spooky-eye-smoulder`; added `.gt-spooky-frame*` rules (`z-index: -1`, `pointer-events: none`), keyframes, and `prefers-reduced-motion: reduce` twins |
| `frontend/src/i18n/index.ts` | Updated `settings.spooky.hint` in `en`, `hi`, and `gu` |
| `frontend/tests/spooky.explore-frame.test.tsx` | **New.** Tests null when off, `aria-hidden`, no text/focusables/`<title>`, no colour literals |
| `frontend/tests/spooky.stings.test.ts` | **New.** Tests `WebAudioDriver.playSting`, `playSpookySting` flag gate, and Explore Back/pointermove integration |
| `frontend/e2e/spooky.spec.ts` | Replaced `"the Explore screen has no fog or spooky decorative element"` with `"the Explore frame is decorative, behind the canvas and leaves Explore styles unchanged"` |
| `docs/handoffs/T105-report.md` | This report |

(`frontend/tests/spooky.ghost.test.tsx` required no edits; all existing a11y/off-state/no-colour-literal assertions pass with the new creature SVG.)

## Sound parameters as built (`frontend/src/drivers/audio.ts`)

- `STING_CREAK_MS = 650`, `STING_SWELL_MS = 3200`, `STING_MAX_GAIN = 0.05`.
- **Gate:** `WebAudioDriver.playSting` returns immediately if `ctx === undefined` (locked), `activeToneHz !== null`, `activeGuideHz !== null`, or an earcon is playing (`earconRestoreAt !== null && now < earconRestoreAt`). Uses its own oscillator(s) + gain to `ctx.destination` and disconnects on `onended`. Only `setTargetAtTime` is used.
- **`creak`:** 1 `sawtooth` oscillator, 650 ms (`0.65 s`). Gain targets `0.05` at `t0` (`tc = 0.01`), `0` at `t0 + 0.60` (`tc = 0.03`). Frequency stick-slip schedule (`tc = 0.015`): `[0, 110], [0.06, 150], [0.11, 95], [0.17, 160], [0.24, 90], [0.31, 140], [0.38, 80], [0.46, 120], [0.54, 70]` Hz (all `< 200 Hz`, below the speech band).
- **`swell`:** 2 `sine` oscillators at `55 Hz` and `58.3 Hz`, shared gain targeting `0.05` at `t0` (`tc = 0.6`), `0` at `t0 + 2.4` (`tc = 0.4`), stopped at `t0 + 3.2`.
- **Known limit:** The creak overlaps the first words of the Capture greeting by up to 650 ms; it is kept under 200 Hz at gain 0.05 so it should not mask speech, but this is untested on a phone.

## Declined judge suggestion: "creature line at corners"

- **Declined on purpose.** Blind/low-vision students rely on the exact corner/line/bar/axis speech wording and timing during tracing. No spoken text at corners, lines, bars, axes, Walk, Hunt, or Ask was modified. Corner spookiness is delivered visually via the Explore frame's smouldering watching eyes (`.gt-spooky-frame__eyes`) instead.

## Translation review needed (machine-written)

`settings.spooky.hint` was updated in `frontend/src/i18n/index.ts` and needs native-speaker review:
- `en`: `'Fog, moon, creaks and creature jokes.'`
- `hi`: `'कोहरा, चाँद, चरमराहट और जीव के मज़ाक।'`
- `gu`: `'ધુમ્મસ, ચંદ્ર, કિચૂડાટ અને પ્રાણીની મજાક.'`

## Needs from Kiro / Owner (spec & test amendments)

1. **Spec amendment (`.kiro/specs/ghost-touch/requirements.md`):** Update Requirements `56.1`, `56.2`, and `56.8` to reflect the owner's override allowing the decorative behind-canvas Explore frame (`SpookyExploreFrame`) and the two non-tracing sound stings (`creak` on leaving Explore, `swell` on WakeIntro mount).
2. **Existing test broken by `settings.spooky.hint` override (`frontend/tests/spooky.s1.test.tsx`):** Not in agy's owned file list, left untouched for the reviewer/Kiro:
   - Line 112 (`spooky strings (56.3, 56.10) > English text is as specified`):
     `expect(t('settings.spooky.hint')).toBe('Fog, glowing eyes and creature jokes.');`
   - Line 177 (`Settings switch and Simple preset (56.3b, 56.3c) > shows a named, 48 px, checked-by-default switch with its hint`):
     `expect(container.querySelector(\`#${hintId}\`)?.textContent).toBe('Fog, glowing eyes and creature jokes.');`

## Verification & Definition of Done

- `npm --prefix frontend exec -- tsc -p frontend --noEmit` -> **passed** (exit 0).
- `npm --prefix frontend run build` -> **passed** (exit 0, built `dist/`).
- `npm --prefix frontend test` -> **278 of 279 test files passed; 3,588 tests passed, 2 failed, 1 todo (3,591 total) in 260.86s.** All `spooky.css.test.ts`, `spooky.ghost.test.tsx`, `spooky.explore-frame.test.tsx`, `spooky.stings.test.ts`, and `*.prop.test.ts` suites passed. The only failures are the 2 expected string-override assertions in `frontend/tests/spooky.s1.test.tsx` listed above.
- `VITE_FEATURE_SPOOKY=0 npm run build` -> **not run** (headless runner `scripts/agy-run.sh` restricts shell commands to the exact allowlist without env prefixes). Verified by inspection: `SpookyExploreFrame` and `playSpookySting` both gate on `isSpookyActive()`, which returns `false` when `VITE_FEATURE_SPOOKY === '0'`.
- **Playwright & screenshots (Start, Capture, Explore on/off, reduced motion):** Not run by agy (`npx playwright` is outside the headless runner allowlist; brief assigns Playwright execution to the reviewer). Canvas container and `explore.css` are untouched; `SpookyExploreFrame` sits at `z-index: -1` with `pointer-events: none` behind Explore content.
