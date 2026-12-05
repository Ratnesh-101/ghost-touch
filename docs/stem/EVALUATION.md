# Graph landmarks: evaluation with the live vision backend

Date: 5 December 2026. Done by Claude Code. Not Kiro's work.

**Question:** when a textbook-style graph is photographed and read by the live backend, are the peak, trough and zero (x-axis crossing) counts right?

**Short answer:** on 7 of 8 synthetic graphs the counts matched with the live backend. A change to stop guessing equations was tried live and made it worse (4 of 8), so it was reverted. No miss was caused by `frontend/src/core/landmarks.ts`. But in 4 of those 7 matches the returned curve was not the drawn curve, and the count matched by luck. The cause is our backend's **equation route** (`backend/app/graphs/`): it asks the model for an equation and axis range, then replaces the traced curve with one sampled from that equation. When no formula is printed, its prompt tells the model to "infer the simplest standard function", so it invents one. So a matching count does not yet mean the app reads graphs correctly.

## Method

These are **synthetic images, not photos of real textbooks.**

1. Eight graphs were drawn as SVG in Chromium in textbook style: axes with arrows, tick labels, light gridlines, an italic figure title, and a black curve (one blue, hand-drawn style).
2. Each was made to look like a phone photo: page tilted in 3D (5 to 8 degrees) and rotated (2 to 4 degrees) on a dark background, blur of about 1 px, uneven light (a bright corner, dark edges), grain, and JPEG quality 62, 1600 × 1200 px.
3. The expected counts were computed from the real function, sampled 20,000 times over the drawn range. The ends of the range do not count as peaks or troughs.
4. Each image was sent to `POST https://ghost-touch-api.onrender.com/api/v1/scene` (field `image`), after waking it with `/api/v1/health`. 14 requests in total.
5. The real `findLandmarks` from `frontend/src/core/landmarks.ts` was run on each returned scene with Node, without changing it.

Repeat requests for the same image returned in under 0.6 s with the same scene, so the backend caches results by image. The repeats are therefore not independent tries; only the line graph's repeat came from the model again, because the first try failed.

## Results

Counts are peaks / troughs / zeros. "Curve faithful?" means whether the returned polyline follows the drawn curve.

| Image | Mode, kind | Points | x-axis | Expected | Found | Count right? | Curve faithful? |
|---|---|---|---|---|---|---|---|
| g1 sine, 2 periods (title "y = sin x") | ai, function_graph | 100 | yes, right height | 2/2/4 | 2/2/4 | yes | no: drawn from the title formula starting at x = 0; drawn curve starts at x = 0.3. Zeros shifted about 0.2 of the width |
| g2 damped oscillation (formula in title) | ai, function_graph | 100 | yes, right | 2/3/6 | 2/3/6 | yes | mostly: zeros about 0.04 of the width to the right |
| g3 cubic y = x³ − 4x | ai, function_graph | 88 | yes, right | 1/1/3 | 1/1/3 | yes | yes, within about 0.05 |
| g4 parabola y = x² − 4 | ai, function_graph | 100 | yes, 0.60 (true 0.55) | 0/1/2 | 0/1/2 | yes | yes |
| g5 straight line y = ½x + 1, try 1 | **raw**, unknown (`provider_error`) | 0 | no | 0/0/1 | none (not a graph) | **no** | no curve |
| g5 straight line, try 2 | ai, function_graph | **9** | yes, but at 0.50 (true 0.67) | 0/0/1 | 0/0/"about 1" | yes, by luck | no: the line touches the axis only at its right end; the drawn line crosses a quarter of the way across |
| g6 sin x + 0.4, 4 peaks | ai, function_graph | 100 | yes, right | 4/4/8 | 4/"about 3"/7 | **no** | no: the model squeezed 4 periods into less width, so the last trough sits at the right edge and the last crossing is missing |
| g7 hand-drawn, jittery sine | ai, function_graph | 100 | yes, right | 2/1/3 | 2/1/3 | yes | no: a clean sine from the title, not the jittery stroke; starts on the axis instead of above it |
| g8 bumpy curve, no formula printed | ai, function_graph | 100 | yes, right | 3/2/4 | 3/2/**6** | **no** | no: the model invented `y = exp(-0.3x) sin(2x)` and drew that |

Graphs whose counts were right: 6 of 8 on the first try, 7 of 8 counting the line's second try.

## Why the misses happened

Every function_graph scene except the line's second try came from the equation route. Its facts ("The x axis runs from 0 to 12", "x tick marks at …") are the ones `backend/app/graphs/facts.py` writes, and each curve has exactly 100 points (`DEFAULT_SAMPLES`). The sine and hand-drawn sine were shifted because the model put the left edge at x = 0 instead of 0.3.

- **g6:** the returned polyline really has a fourth trough at x = 0.98, but the curve rises only 0.038 after it before the edge. `findLandmarks` needs 0.04 to count a trough, and it marked the trough count "about", as designed. The missing eighth crossing is not in the polyline. Cause: the x range read by the equation route was wrong, not landmarks code.
- **g8:** no formula was printed, so the equation route, as its prompt allows, inferred `y = exp(-0.3x) sin(2x)` and sampled that. The derived facts ("crosses the x-axis at 0, 1.57, 3.14, …") describe the invented curve too, and Ask receives them. `findLandmarks` counted that invented curve correctly. Cause: the equation-route prompt.
- **g5 try 1:** the backend reported `provider_error` and fell back to Raw Mode. That is the vision provider failing, not landmarks.
- **g5 try 2:** 9 points, although the prompt asks for 40 to 150; with fewer than 20 samples the app says "about 1", as designed.

**No bug was found in `landmarks.ts` or in the landmark commands.** On every returned polyline, the counts it gave matched what that polyline contains.

## Prompt change tried live and reverted

A first draft proposed changing the `function_graph` line of `BASE_PROMPT_TEMPLATE` in `backend/app/vision/prompts.py`. **That would not help:** the traced curve it shapes is thrown away whenever the equation route returns an equation. The change belongs in `GRAPH_PROMPT` in `backend/app/graphs/route.py`. Smallest version, replace

```
  sin cos tan exp ln log sqrt abs. Take it from the label or legend if one is printed; otherwise
  infer the simplest standard function that matches the curve (line, parabola, sine, cosine,
  exponential...). If you cannot name a function with confidence, or the image is not a graph of
```
with
```
  sin cos tan exp ln log sqrt abs. Take it ONLY from a label or legend printed in the image;
  never guess one from the curve's shape. If none is printed, or the image is not a graph of
```

With no equation, the pipeline keeps the model's traced curve (`test_unreadable_equation_keeps_the_traced_polyline`). That fixes invented curves like g8, but unlabelled graphs then depend on tracing, which the equation route was added to avoid. It does not fix the wrong x range on g1, g6 and g7. The owner approved trying it.

### Live before/after test (5 December)

The change (`700f5fc`, with a test in `backend/tests/test_graphs.py`; backend suite and CI passed) was deployed by hand; `/api/v1/status` reported `700f5fc` before the test. Ten new images were sent: the same 8 graphs re-rendered 1 degree more rotated (so the cache could not answer), a right triangle labelled 3, 4 and 5 cm, and a bar chart (12, 7, 15, 9). "Before" is the first run on the old prompt; "after" is this run. One model answer per image each time, so some difference is run-to-run variation.

| Image | Expected | Before | After | Route after |
|---|---|---|---|---|
| g1 sine, formula printed | 2/2/4 | 2/2/4 | 2/2/4 | equation |
| g2 damped, formula printed (in t) | 2/3/6 | 2/3/6 | **2/2/4 wrong** | traced, 11 points |
| g3 cubic, formula printed | 1/1/3 | 1/1/3 | 1/1/3 | equation |
| g4 parabola, formula printed | 0/1/2 | 0/1/2 | 0/1/2 | equation |
| g5 line, formula printed | 0/0/1 | Raw Mode, then 0/0/about 1 by luck | 0/0/1, axis now right | equation |
| g6 4 peaks, formula printed | 4/4/8 | 4/about 3/7 wrong | 4/about 3/7 wrong | equation |
| g7 hand-drawn, "Sketch of y = sin x" | 2/1/3 | 2/1/3 | **0/1/1 wrong** | traced, 22 points |
| g8 no formula | 3/2/4 | 3/2/6 wrong | **1/1/3 wrong** (about) | traced, 16 points |
| triangle 3-4-5 cm | A, B, C, 3 sides, lengths | not sent | A, B, C, 3 sides, AB = 3 cm, BC = 4 cm, AC = 5 cm, angle B = 90° | geometry |
| bar chart 12/7/15/9 | 4 bars | not sent | Mon 12, Tue 7, **Wed 16**, Thu 9 | bar chart |

**Verdict: worse, reverted.** Graph counts right on 4 of 8 after, against 7 of 8 before (6 of 8 on first tries). Without a guessed equation the model's own traces had only 11 to 22 points, far below the 40 to 150 the prompt asks for, and lost peaks; g8 (the case the change was for) got no better. Two graphs with a printed formula (g2 written in t, g7 as "Sketch of …") also fell back to tracing. Geometry and bar reading were not affected by this change (it touches only the graph route); the bar Wed read 16 instead of 15 is a model misreading. The revert is `c370e542`. The equation route as it was, with an inferred equation, is again what `main` holds.

**Better next step (not done):** the trace itself is the weak part. Ideas for the owner: reject a traced function_graph with fewer than 40 points and retry, or keep the guessed equation but only when its curve stays close to the traced one.

## Limits

- Synthetic images only: clean printed fonts, one curve per graph, no shading, no page curl, no glare, no hands, no second figure on the page.
- One model answer per image (the cache stops repeats); the model's answers can vary from try to try.
- Seven of the eight graphs had the formula in the title, which let the model skip tracing. Real textbooks often print the formula too, so this is realistic, but it hides how well the model traces.
- Only counts were scored closely; positions were checked by eye against the true values.

## What the owner must still test with real photos

1. Photograph 5 to 10 real textbook or worksheet graphs on the phone, including some **without** a printed formula, a curve that does not start at the origin, and a straight line.
2. For each, compare "how many peaks / troughs / zeros" with the drawn graph, and trace the curve by finger to check it follows the drawn line, not a cleaner version.
3. Check that a graph with two curves gives "about" counts.
4. Note how often the backend falls back to Raw Mode with `provider_error`.
5. After any prompt change, repeat this test with new photos.
