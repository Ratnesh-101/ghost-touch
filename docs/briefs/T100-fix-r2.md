# T100 fix round 2 (spooky layer). Small and urgent: the laptop is on low battery.
Read `docs/briefs/T100-spookier.md` limits, then only the files you change. Never open `.env*`. Edit only: `frontend/src/styles/spooky.css`, `frontend/src/styles/intro.css`, `frontend/src/screens/Capture.tsx`, report `docs/handoffs/T100-fix-r2-report.md`.
Found by an Opus Playwright review (screenshot `docs/reports/verify/360-100-intro.png`):
1. At 360x640 the intro ghost covers the caption ("corners as vibration"). `intro.css` around line 342 pins it 112 px wide at bottom right. On short or narrow screens (for example `max-height: 760px`) make it much smaller and lower, or hide it, so it never overlaps the caption or progress dots, including at 200% root font.
2. The ghost is missing on Capture (brief item 7). Render `<SpookyGhost />` on Capture, and style it under `html.gt-spooky .gt-capture .gt-spooky-ghost` in spooky.css (behind content, small, bottom corner, pointer-events none), never overlapping a button or text at 360x640. Follow how Start does it, including the reduced-motion twin.
3. At 200% root font the moon halo and bat 1 sit behind the word "Touch" in the Start title (`spooky.css` about lines 141 and 176). Move or size them in px so they stay clear of the title.
4. The Settings corner cobweb lines cross the "Close settings" button. Move or shrink the cobweb so it does not touch it.
5. The three bats are too small and dark to notice: make them about 1.5 times bigger and a little brighter, still clear of text.
Definition of Done (only these, do NOT run the unit test suite): `npm --prefix frontend exec -- tsc -p frontend --noEmit` and `npm --prefix frontend run build`.
