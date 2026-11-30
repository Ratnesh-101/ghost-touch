# Live spooky check: https://ghost-touch-iota.vercel.app (2026-11-30)

Pixel 7 emulation, 390x844 screenshots, one browser at a time. `/api/` requests aborted. No questions asked, no photos uploaded.

| id | result | evidence |
|---|---|---|
| 1 | PASS | HTTP 200; html class="gt-spooky" |
| 2 | PASS (vacuous) | 0 aria-hidden spooky/fog elements on Start; no `.gt-start` container and no spooky DOM element to hide (fog is not a DOM layer here) |
| 3 | PASS | Tap spoke 3 lines, first two: "Hi, I'm Ghost Host. I turn diagrams into touch and sound. Tap anywhere to begin. With TalkBack, double-tap." / "Also available in Hindi and Gujarati. Change language in Settings."; vibrate calls [50] |
| 4 | PASS (note) | "Spooky effects" is `<input type="checkbox" role="switch">` with no aria-checked attribute; native checked=true. Click 1 removed gt-spooky, click 2 restored it. The other Settings switches are buttons with aria-checked |
| 5 | PASS | localStorage gt_spooky_enabled=false before load; html class="" |
| 6 | PASS | Reduced motion: 0 running animations total, 0 on spooky/fog elements |
| 7 | PASS | `[data-testid="explore-hunt"]` is null on triangle Explore |
| 8 | PASS | Page shows "Could not open diagram"; utterance 1: "This shared link is corrupted or incomplete." |
| 9 | PASS | Explore container found; 0 aria-hidden spooky/fog elements |
| 10 | PASS | 0 console errors and 0 page errors outside aborted /api/ calls |

**Real defects**
- Check 4 (minor, a11y consistency): the Spooky switch in `frontend/src/components/LabSettings.tsx` (around lines 531-541, `#lab-settings-spooky-switch`) is a native checkbox with `role="switch"` and no `aria-checked`. Other switches are buttons with `aria-checked`. Screen readers should still get the checked state from the native input, but the pattern is inconsistent. Fix: add `aria-checked={spookyOn}` or convert it to the same button pattern as the other switches.
- Check 2 is vacuous, not a defect: the Start screen has no DOM fog layer. If a fog effect is meant to exist there, it may be CSS-only; confirm on the phone.

**Screenshots** (in `C:\Users\Admin\AppData\Local\Temp\claude\34e8f85f16ba9e56\94f91917-23b2-4996-bf65-fa41bfac5709\scratchpad\hv\`)
- `01-start-390x844.png`
- `02-capture-390x844.png`
- `03-settings-390x844.png`
- Raw results: `...\scratchpad\hv\results.json`; script: `...\scratchpad\hv\live-check.mjs`

**Not verified:** vibration feel, TalkBack behaviour, voice quality, microphone/Ask, photo upload, backend answers, real-device rendering of the fog/eye glow.

**Conclusion:** The live site passes all 10 checks in emulation. The only item to fix is the Spooky switch's missing aria-checked (minor).
