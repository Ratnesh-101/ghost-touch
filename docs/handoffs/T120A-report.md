# T120 Lane A Report — Guide My Finger Default ON

Builder: Antigravity (agy)
Brief: [docs/briefs/T120-sticky-guide.md](../briefs/T120-sticky-guide.md) (Lane A only)

## What Changed

1. **[frontend/src/config/features.ts](../../frontend/src/config/features.ts)**
   - Updated `isGuideEnvOn()` from `import.meta.env.VITE_FEATURE_GUIDE === '1'` to `import.meta.env.VITE_FEATURE_GUIDE !== '0'` so Guide my finger is ON by code default unless explicitly disabled with `"0"`.
   - Updated the file header doc comment and added a doc comment on `isGuideEnvOn()`.
   - Kept `getStoredGuideSetting()` defaulting to `false` (user still opts in via Settings, and the toggle speaks its state).

2. **[frontend/tests/config.features.test.ts](../../frontend/tests/config.features.test.ts)**
   - Updated feature flag tests so `isGuideEnvOn()` expects `true` when `VITE_FEATURE_GUIDE` is unset (`''`) or `'1'`, and `false` when `'0'`.
   - Updated `isGuideActive()` assertions for unset (`true` when setting is `true`, `false` when setting is `false`) and `'0'` (`false` even when setting is `true`).
   - Kept `isShareEnvOn()` and `isShareActive()` expectations unchanged (OFF when unset, ON only for `'1'`).

3. **[frontend/tests/guide.ui.explore.test.tsx](../../frontend/tests/guide.ui.explore.test.tsx)**
   - Updated the unset (`''`) case in the feature-flag test block (`L100-L110`) to expect `isGuideEnvOn() === true`, `isGuideActive() === false` (because stored setting defaults to `false`), and `isGuideActive(true) === true`.
   - Kept all `'0'` cases (`LabSettings` not rendering guide toggle, `Explore` not rendering "Guide me") intact.

4. **[docs/OWNER_CHECKLIST.md](../OWNER_CHECKLIST.md)**
   - Updated the Vercel Feature Flags bullet (`L9`) to note that `VITE_FEATURE_GUIDE` is ON by code default (set `0` only to disable), while `VITE_FEATURE_SHARE=1` still needs to be set in Vercel.

## Not Touched / Skipped

- **`frontend/.env.example`**: Not opened, searched, or edited because the headless run rules prohibit opening, printing, or searching any dot-file whose name contains `env`. Please add `VITE_FEATURE_GUIDE=` (with a comment noting default ON, `"0"` disables) manually if desired.
- **Full vitest suite, `npm --prefix frontend run build`, and Playwright**: Skipped per task instructions (reviewer runs these; targeted vitest with extra args was not in the exact allowed shell command list).

## Verification

- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: **PASS** (exit code 0).

## User-Facing Notes (for Owner)

- Once deployed, open **Settings** and turn on **Guide my finger** (it speaks `"Finger guidance enabled."`).
- To start guiding: in **Explore**, use **Ask** and say `"guide me to A"` / `"take me to A"`, or tap **Guide me** after an Ask answer that names a target. Say `"stop"` or press **Back** to stop.
