# T130: update expectations for spoken side lengths

Brief by Claude Code. The owner approved changing older tests for T129 (docs/briefs/T129-lengths.md), which now speaks written side lengths. Do not change product code.

1. `frontend/tests/cornerCompass.test.ts` (the 3 failing tests) and `frontend/tests/explore.rawNames.test.tsx` (1 failing test): update ONLY the expected strings so they match the new wording for scenes whose facts give lengths (see the product code in `frontend/src/flow/explore.ts`, `overview.ts` and `i18n/index.ts` for exact en/hi/gu text). Keep every other assertion; a scene with no length fact must still expect the old words. Do not loosen an exact-string check into a contains check.
2. `frontend/e2e/t112.usability.spec.ts`, the landscape 832x384 "Read all chip" test: the opening message is now longer, so at the default font it may be clipped. Keep its purpose: when the card's text is clipped there is a Read all chip >= 48px, inside the viewport and above the canvas; when it is not clipped there is no chip. Assert whichever matches the real layout at default font, then keep all the 200% font assertions unchanged.
Report old -> new for every changed line in `docs/handoffs/T130-report.md`. Run only tsc. Do not commit.
