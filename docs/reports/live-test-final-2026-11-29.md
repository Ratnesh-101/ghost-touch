# Live test, final pass, 2026-11-29

Target: https://ghost-touch-iota.vercel.app (production build). Tool: Claude Code driving Playwright Chromium.
Devices: Pixel 7 profile at 390x844, plus Galaxy S24 at 384x832 (DPR 3, touch). `speechSynthesis.speak` and
`navigator.vibrate` were replaced by spies before the page loaded. Drags used CDP touch events.
Backend spend: **1 health GET (the app's own warm-up), 1 Ask, 0 photo uploads.** Every other backend call was aborted
inside the browser and never reached Render. The deployed bundle contains the `explore-hunt` code, so this is the build with Ghost Hunt, running with the flag off.

## Results

| # | Check | Result | Evidence |
|---|---|---|---|
| 1a | Start greeting | PASS | Spoken word for word: `host.start.greeting` ("Hi, I'm Ghost Host. ... With TalkBack, double-tap."), followed by the language offer |
| 1b | Tap on Start | PASS | vibrate `[50]`, then `host.capture.next` spoken word for word. Same on S24 |
| 1c | Warm-up once per session | PASS | /health requests: 1 before reload, still 1 after reload and Start tap in the same context. `gt_warm_session_done` was in sessionStorage. A new context fires again, as designed |
| 2a | Triangle drag | PASS | 25 vibrations (21 x 80 ms, 2 x `[50,90,50]` corners). Spoke "A. Down-right to B." and "B. Left to C." S24: 14 vibrations, 1 corner |
| 2b | Sine drag | PASS | 24 vibrations, 38 theremin frequency sets from 359 to 841 Hz, said "x-axis" |
| 2c | Bar chart drag | PASS | 20 vibrations, 26 tones, spoke "Q2, 25", "Q3, 18", "Q4, 32" |
| 2d | Inset from canvas edge | PASS | Triangle: A, B and C sit 101, 116 and 101 px from the nearest canvas edge (canvas 354x518). A touch exactly at C under the 24 px inset mapping fired the corner pattern. On sine and bars the axes reach x = 0 and 1, and the green pixels end exactly **24 px** from the left and right edges |
| 3a | Ghost hunt hidden | PASS | `[data-testid=explore-hunt]` count is 0 and there is no "Ghost hunt" button on triangle, sine, bars, S24 triangle, or during a Walk |
| 3b | Walk unchanged | PASS | Button is present on triangle and bars and absent on sine. Pressing it spoke "I will walk you through this in 4 steps... Find side CA." and the label changed to "Next step" |
| 4a | Build entry | PASS | One utterance: "Plot a graph. Choose x and y on the sliders, then press Pin." |
| 4b | Settings open and close | PASS | Open: "Settings opened. Choose your language and speech speed, or press Close when done." Close: "Settings closed" |
| 4c | Saved, empty list | PASS | "Saved diagrams. No saved diagrams yet. Press Back, then take a photo or try a sample. It is saved here." |
| 4d | `host.ask.next` once | PASS | When the browser cannot listen, the box is open on entry and `host.ask.next` is joined to the Explore entry line exactly once. Pressing Ask then says only `ask.errorUnsupported`, so the line is not repeated. When the browser can listen, entry does not include it (count 0) and Ask gives the listen-timeout line. Focus goes to `#gt-ask-input` in both cases |
| 5 | Offline after first load | PASS | Service worker ready and in control. 24 entries precached, including all 3 samples. The offline reload worked and the triangle opened, with its entry spoken |
| 6 | Hindi and Gujarati | PASS | Greeting spoken in each script. Tap gave vibrate `[50]` and the translated `host.capture.next`. `html lang` was `hi` / `gu`. Start, Capture and Settings at 100% and 200% font size: 0 px horizontal overflow, 0 unnamed controls, 0 targets under 48 px |
| 7a | Typed Ask (live) | PASS | "How long is AB?" returned HTTP 200 in 5.5 s with "AB is 5 cm long.", spoken after "Thinking..." |
| 7b | Forced failure 1 | PASS* | "I can't reach the internet. Check your connection and try again. Samples still work. My telegraph wire was snipped in two." Focus stayed in `#gt-ask-input` |
| 7c | Forced failure 2 | PASS | Same plain line, no joke. Focus stayed in `#gt-ask-input` |
| 8 | Console and requests | PASS | 0 page errors. The only console errors and failed requests are this test's own aborts of /health and /ask. No 4xx or 5xx from Vercel |
| 9 | Throttled 4G (150 ms RTT, 1.6 Mbps, CPU 4x, cache off) | PASS | 254 KB over 6 requests (JS 201 KB, CSS 17 KB, 2 fonts 17 KB each). DOMContentLoaded 1.8 s, FCP 2.0 s, Start visible 2.0 s, Capture interactive after tap 2.2 s |

*7b order: the plain action comes first and the joke follows. The brief said "joke then plain action", but
`composeErrorLine` in `frontend/src/core/hostPolicy.ts` ("The plain part, then the joke clause") puts the plain
part first on purpose, and the live site matches the code. This is not a defect, but the brief and the spec should use the same wording.

## Real defects

None blocking. Minor findings:
1. **Low, wording.** A network abort of /ask while the phone is online is reported as "I can't reach the internet".
   When the internet works and only the backend is down or blocked, that sends the student to the wrong fix.
   Likely file: `frontend/src/flow/ask.ts` (error mapping around lines 120-153, a fetch `TypeError` mapped to `ask.errorOffline`).
   Possible fix: use `ask.errorOffline` only when `navigator.onLine === false`, and otherwise use `ask.errorFailed` or `ask.errorServer`.
2. **Cosmetic.** In Hindi and Gujarati, the Start screen shows "Ghost Touch" in Latin letters, while Capture shows
   the translated `app.name` (घोस्ट टच / ગોસ્ટ ટચ). Source: the SVG wordmark in `frontend/src/components/Logo.tsx:171`
   is hard-coded. The button's accessible name already uses `t('app.name')`, so screen readers are fine. If the Latin brand is intended, ignore this.
3. **Note.** The listen-timeout line in English carries a joke ("My creature ears fell fast asleep.") on the very first
   timeout. This is allowed by the rules, but check that it is acceptable for a first-time user.

## Could not verify here

- Real vibration strength and timing, and real TTS voices. The spies only prove the calls were made with the right patterns and text.
- TalkBack double-tap, focus order and swipe navigation. Chromium has no screen reader.
- Real speech recognition. Headless Chromium times out, so only the timeout and unsupported paths were tested.
- Photo upload and AI or Raw mode (budget 0 uploads). Whether the live health response was 200: the warm-up was cut off
  by the reload. The Ask call 5.5 s later shows the backend was up.
- Ghost Hunt itself. The flag is off in production, so only its absence was tested.
- The real installed PWA, and offline behaviour on a cold device start (this test used an offline reload in one context).

## A human must still check on a phone

1. Trace all three samples eyes-closed. Corners near the canvas edge should be reachable and feel whole.
2. TalkBack: Start double-tap, Settings open and close announcements, the Ask box focus after an error.
3. Voice Ask with the real microphone, and one camera photo of a textbook triangle.
4. Hindi and Gujarati voices: are they installed, and is the "no voice" fallback line acceptable?
5. Airplane mode after one online visit: open from the home-screen icon and try a sample.

Artifacts (scratchpad, not in the repo): script `live/final.mjs`, results `live/final-results-*.json`,
screenshots `live/final-shots/` (01-start ... 15-ask-failure, s24-*, hi/gu at 100% and 200%).
