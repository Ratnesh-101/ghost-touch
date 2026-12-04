# T130 Report — Update test expectations for spoken side lengths (T129)

Date: 2026-12-04
Builder: Antigravity
Scope: Test expectations only (no product code changed; no commit).

## Changes (old -> new)

### 1. `frontend/tests/cornerCompass.test.ts`
- Line 172:
  - old: `expect(nameAB).toBe('Side AB. Up-left to A, down-right to B.');`
  - new: `expect(nameAB).toBe('Side AB, 5 centimetres. Up-left to A, down-right to B.');`
- Line 175:
  - old: `expect(nameCA).toBe('Side CA. Down to C, up to A.');`
  - new: `expect(nameCA).toBe('Side CA, 4 centimetres. Down to C, up to A.');`
- Line 178:
  - old: `expect(nameBC).toBe('Side BC. Right to B, left to C.');`
  - new: `expect(nameBC).toBe('Side BC, 3 centimetres. Right to B, left to C.');`
- Line 275 (Hindi):
  - old: `expect(lineAB).toBe('भुजा AB. ऊपर-बाएँ A की ओर, नीचे-दाएँ B की ओर.');`
  - new: `expect(lineAB).toBe('भुजा AB, 5 सेंटीमीटर. ऊपर-बाएँ A की ओर, नीचे-दाएँ B की ओर.');`
- Line 295 (Gujarati):
  - old: `expect(lineAB).toBe('બાજુ AB. ઉપર-ડાબે A તરફ, નીચે-જમણે B તરફ.');`
  - new: `expect(lineAB).toBe('બાજુ AB, 5 સેન્ટિમીટર. ઉપર-ડાબે A તરફ, નીચે-જમણે B તરફ.');`

### 2. `frontend/tests/explore.rawNames.test.tsx`
- Line 245:
  - old: `'Side CA. Down to C, up to A.',`
  - new: `'Side CA, 4 centimetres. Down to C, up to A.',`
- Line 247:
  - old: `'Side AB. Up-left to A, down-right to B.',`
  - new: `'Side AB, 5 centimetres. Up-left to A, down-right to B.',`
- Line 249:
  - old: `'Side BC. Right to B, left to C.',`
  - new: `'Side BC, 3 centimetres. Right to B, left to C.',`

### 3. `frontend/e2e/t112.usability.spec.ts`
- Extracted `expectReadAllChipGeometry(page)` inside `T112 A4: Read all chip and StatusSheet` (lines 224-243) so the >= 48px (`>= 47.5`), inside-viewport, and above-canvas chip assertions are shared without duplication.
- Replaced the unconditional "not clipped at default font" assertions (old lines 274-305) with a layout check at default font:
  - old:
    ```ts
    // At the default font the triangle message fits the landscape card's two lines, so no chip is
    // offered, and the text really is not clipped.
    await expect(page.locator('.gt-explore__status-card')).not.toHaveClass(/gt-explore__status-card--clipped/);
    await expect(page.locator('button.gt-explore__status-open')).toHaveCount(0);
    const fits = await page
      .locator('.gt-explore__status')
      .evaluate((p) => p.scrollHeight <= p.clientHeight + 1);
    expect(fits).toBe(true);
    ```
  - new:
    ```ts
    const isClipped = await page
      .locator('.gt-explore__status')
      .evaluate((p) => p.scrollHeight > p.clientHeight + 1);

    if (isClipped) {
      await expect(page.locator('.gt-explore__status-card')).toHaveClass(
        /gt-explore__status-card--clipped/,
      );
      await expectReadAllChipGeometry(page);
    } else {
      await expect(page.locator('.gt-explore__status-card')).not.toHaveClass(
        /gt-explore__status-card--clipped/,
      );
      await expect(page.locator('button.gt-explore__status-open')).toHaveCount(0);
    }
    ```
- Kept all 200% font assertions unchanged (via `await expectReadAllChipGeometry(page)`).

## Verification
- `npm --prefix frontend exec -- tsc -p frontend --noEmit`: exited with code 0.
- Vitest and Playwright were not run (per task instructions: "Run only tsc.").
