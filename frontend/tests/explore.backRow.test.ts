// @ts-expect-error Node.js runtime fs module in Vitest node environment
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('Explore Back button layout (T106 bug 4)', () => {
  const cssPath = new URL('../src/styles/explore.css', import.meta.url);
  const css = fs.readFileSync(cssPath, 'utf-8') as string;
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');

  it('places .gt-explore__back inside .gt-explore__actions on its own full row (flex-basis: 100%)', () => {
    const ruleRegex = /([^{}]+)\{([^{}]*)\}/g;
    let found = false;
    let match: RegExpExecArray | null;
    while ((match = ruleRegex.exec(stripped)) !== null) {
      const selector = match[1] ?? '';
      const body = match[2] ?? '';
      const hasBackRule = selector
        .split(',')
        .some((s) => /\.gt-explore__actions[\s\S]*\.gt-explore__back\b/.test(s));
      if (hasBackRule && /flex-basis\s*:\s*100%\s*;/.test(body)) {
        found = true;
        break;
      }
    }
    expect(found).toBe(true);
  });
});
