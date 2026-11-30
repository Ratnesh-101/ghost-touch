# Live test: floating ghost, https://ghost-touch-iota.vercel.app (2026-11-30)

Deploy check: the home page bundle `assets/index-Cc9fgxpp.js` contains `spooky-ghost`, so the new build is live (no wait needed).
Method: Playwright, Pixel 7 profile, 390x844 viewport, one browser at a time. All `/api/` requests aborted. No backend calls, no uploads.

| id | result | evidence |
|---|---|---|
| 1 Start ghost structure | PASS | SPAN, aria-hidden=true, display block, pointer-events none, empty text, inside `.gt-start-surface`; rect L270 T699 R366 B811 inside 390x844; no overlap with `.gt-start__action-badge` |
| 2 Tap targets | PASS | 1 visible button on Start; elementFromPoint at Wake centre = badge (ghost false); tap starts app, 3 utterances, "Take photo" visible |
| 3 Settings switch | PASS | Switch checked true->false; `gt_spooky_enabled=false`; after reload ghost null; switch on again -> stored `true`, ghost back |
| 4 localStorage false before load | PASS | ghost absent; html class has no `gt-spooky` |
| 5 Reduced motion | PASS | 0 animations on spooky/mascot elements (0 running); ghost still display block, opacity 0.45 |
| 6 200% font | PASS | scrollWidth 390 = innerWidth 390; Wake badge centre hit = badge, not ghost |
| 7 Explore has no ghost | PASS | Triangle sample opened (1 canvas); ghost null, explore-hunt null |
| 8 Hindi / Gujarati | PASS | `gt_language` hi and gu: ghost present, no horizontal overflow (390/390) |
| 9 Console / page errors | PASS (noted) | Console errors 9, all for aborted `/api/` requests (expected); non-API console errors 0; page errors 0 |

Screenshots (390x844):
- Start, ghost on: C:\Users\Admin\AppData\Local\Temp\claude\34e8f85f16ba9e56\94f91917-23b2-4996-bf65-fa41bfac5709\scratchpad\hg\start-ghost-on.png
- Start, ghost off (setting): C:\Users\Admin\AppData\Local\Temp\claude\34e8f85f16ba9e56\94f91917-23b2-4996-bf65-fa41bfac5709\scratchpad\hg\start-ghost-off.png
- Start, 200% font: C:\Users\Admin\AppData\Local\Temp\claude\34e8f85f16ba9e56\94f91917-23b2-4996-bf65-fa41bfac5709\scratchpad\hg\start-200pct.png

Real defects: none found by these checks.
Notes: under reduced motion the ghost stays rendered at 0.45 opacity with no running animations. The first run of check 3 failed only because my script read `aria-checked` (native checkbox has none); fixed with `isChecked()` and rerun. Checks 7 needed a selector fix (sample button name is an aria-label), also script-side only.

Not verified: feel and haptics on the real phone, TalkBack/screen-reader announcements of the ghost (it is aria-hidden), real voices, actual rendering on a physical Pixel 7 or budget Android, Settings switch label read by TalkBack, ghost visual quality/glow, Hindi/Gujarati text quality, Explore interaction beyond render.

Conclusion: the new floating ghost is live and passes all 9 checks at 390x844 on the Pixel 7 profile, with no tap-target or overflow regressions.
