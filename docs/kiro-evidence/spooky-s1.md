# Spooky lab, lane S1: flag and Settings switch (Requirement 56.3, task 97)

Scope: the flag, the Settings switch, the `html.gt-spooky` class and the strings for the switch. No CSS, no effect, no joke, no new sound, vibration or speech. Nothing on Explore. Nothing was committed.

## What changed
| File | Change |
|---|---|
| `frontend/src/config/features.ts` | `STORAGE_KEY_SPOOKY` (`gt_spooky_enabled`), `isSpookyEnvOn()` (off only for exactly `"0"`), `isSpookyActive(settingValue)` (setting off only for `false` or `"false"`), `getStoredSpookySetting()` (unset means on), `setStoredSpookySetting()`, `subscribeSpooky()`, `_resetSpookySettingForTesting()` |
| `frontend/src/vite-env.d.ts` | `VITE_FEATURE_SPOOKY?: string` |
| `frontend/src/components/LabSettings.tsx` | native switch (`<input type="checkbox" role="switch">`, 48 x 48 px, label "Spooky effects", hint "Fog, glowing eyes and creature jokes."), not rendered when the build flag is `"0"`; spoken "Spooky effects on." / "Spooky effects off." as one utterance; Simple writes `"false"` in the same action and speaks only the existing preset line; Standard, Explorer and Reset never turn it back on |
| `frontend/src/App.tsx` | an effect toggles `gt-spooky` on `document.documentElement` at start and at once on a switch change; removes it on unmount |
| `frontend/src/i18n/index.ts` | `settings.spooky`, `settings.spooky.hint`, `settings.spooky.on`, `settings.spooky.off` in `en`, `hi`, `gu` (hi and gu plain, machine-written, no jokes) |
| `docs/user-test/translation-review.csv` and `.md` | four rows for a native speaker |
| `frontend/tests/spooky.s1.test.tsx` | 16 tests: truth table, storage, strings, switch, Simple preset, class |

## Decisions to check
- `core/presets.ts` is **not** edited. Requirement 56.3c says the pure `PRESETS` table and its six values stay unchanged, and a seventh key would break `presetOf` and its snapshots. The Simple behaviour lives in `handleSelectPreset` in `LabSettings.tsx`. The spec wins over the lane brief.
- Strings: the brief's wording ("Spooky effects") is used instead of the spec's example "Spooky lab effects". Keys follow the spec (`settings.spooky`). If the owner wants the spec wording, change one string.
- The switch sits in the always-visible part of Settings, below the presets, not under "More settings", so it is easy to find with TalkBack.
- `isSpookyActive()` takes `unknown` so junk storage values count as on, as the truth table says.
- Line endings: the files that were CRLF stay CRLF (my inserted lines were converted to match); `App.tsx` and `i18n/index.ts` were LF and stay LF.

## Not done in this lane (still open in task 97)
- `drivers/spooky.ts`, `.env.example` and the rest of 97.5 (the class is applied from `App.tsx`, as the brief asked).
- 97.2, 97.3, 97.4, 97.6 to 97.8 belong to other lanes. No subtask is ticked because none is complete.
- No mutation check on the new tests was run in this lane.

## Gate
- `npx tsc --noEmit`: exit 0, no errors.
- `npx vitest run tests/spooky.s1.test.tsx tests/labSettings tests/presets tests/features tests/settings.presets tests/lab.i18n tests/capture.lab tests/guide.ui.explore tests/i18n`: 9 files, 120 tests passed. Full output in `docs/kiro-evidence/spooky-s1-run.txt`.
- The full suite and `npm run build` were not run in this lane.

## Not tried
Nothing here has been seen on a phone or with TalkBack. The native checkbox-as-switch announcement in TalkBack is untested.
