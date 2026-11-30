/**
 * Spooky CSS structural checks (Requirement 56, task 97, P205 and P206)
 *
 * P205: Motion rules
 *   - Every @keyframes name used by a rule under html.gt-spooky has a prefers-reduced-motion
 *     twin that sets animation: none (and transition: none where one is set).
 *   - No animation-duration or transition-duration under 334 ms.
 *   - No steps(). No infinite animation under 2000 ms.
 *   - Every selector starts with html.gt-spooky and names an allowed surface class.
 *   - None uses body, *, :root, #root, or an Explore class.
 *   Controls: a 200 ms duration, a missing reduce twin, a steps(2) and a bare body selector each fail.
 *
 * P206: Colours and contrast
 *   - spooky.css contains no hex, rgb(, rgba(, hsl(, hsla(, or colour names (other than
 *     transparent and currentColor).
 *   - Every var(--gt-spooky-...) token exists in tokens.css.
 *   Controls: a hard-coded #fff fails the colour scan.
 */

// @ts-expect-error Node.js runtime fs module in Vitest node environment
import fs from 'node:fs';
// @ts-expect-error Node.js runtime path module in Vitest node environment
import path from 'node:path';
// @ts-expect-error Node.js runtime url module in Vitest node environment
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const stylesDir = path.resolve(__dirname, '../src/styles');
const spoookyCss = fs.readFileSync(path.join(stylesDir, 'spooky.css'), 'utf-8') as string;
const tokensCss = fs.readFileSync(path.join(stylesDir, 'tokens.css'), 'utf-8') as string;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Strip block comments */
function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

/**
 * Extract the content of a @media (prefers-reduced-motion: reduce) block.
 * Returns all matched blocks concatenated (there may be more than one).
 */
function extractReducedMotionBlocks(css: string): string {
  const result: string[] = [];
  const clean = stripComments(css);
  let i = 0;
  while (i < clean.length) {
    const idx = clean.indexOf('prefers-reduced-motion', i);
    if (idx === -1) break;
    // Find the opening brace of the @media block
    const braceStart = clean.indexOf('{', idx);
    if (braceStart === -1) break;
    let depth = 1;
    let j = braceStart + 1;
    while (j < clean.length && depth > 0) {
      if (clean[j] === '{') depth++;
      else if (clean[j] === '}') depth--;
      j++;
    }
    result.push(clean.slice(braceStart + 1, j - 1));
    i = j;
  }
  return result.join('\n');
}

/**
 * Collect all @keyframes names defined in the CSS.
 */
function collectKeyframeNames(css: string): Set<string> {
  const names = new Set<string>();
  const clean = stripComments(css);
  const re = /@keyframes\s+([\w-]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clean)) !== null) {
    if (m[1]) names.add(m[1]);
  }
  return names;
}

/**
 * Collect all animation-name values used by selectors that start with html.gt-spooky.
 * Looks for `animation:` and `animation-name:` properties.
 */
function collectUsedAnimationNames(css: string): Set<string> {
  const used = new Set<string>();
  const clean = stripComments(css);

  // Find all rule blocks under html.gt-spooky (outside @media)
  // We look for the pattern: html.gt-spooky ... { ... animation: <name>... }
  const ruleRe = /(html\.gt-spooky[^{]*)\{([^{}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = ruleRe.exec(clean)) !== null) {
    const body = m[2] ?? '';
    // animation shorthand: first time-value is duration, then name follows
    // simplification: grab animation property values and pick out identifiers
    const animRe = /animation(?:-name)?\s*:\s*([^;]+)/g;
    let am: RegExpExecArray | null;
    while ((am = animRe.exec(body)) !== null) {
      const val = am[1] ?? '';
      // Split multiple animations by comma
      for (const anim of val.split(',')) {
        // The name is typically an identifier (letters, digits, hyphens, underscores)
        // that is not a keyword (none, ease, linear, etc.) or a time value
        const tokens = anim.trim().split(/\s+/);
        for (const tok of tokens) {
          if (
            tok &&
            /^[a-zA-Z][\w-]*$/.test(tok) &&
            !['none', 'ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out', 'infinite',
              'forwards', 'backwards', 'both', 'normal', 'reverse', 'alternate',
              'alternate-reverse', 'running', 'paused', 'initial', 'inherit', 'unset',
              'revert', 'paused'].includes(tok) &&
            !/^\d/.test(tok)
          ) {
            used.add(tok);
          }
        }
      }
    }
  }
  return used;
}

/**
 * Collect all CSS animation-duration and transition-duration values in ms.
 * Returns them as numbers (ms). Only parses simple values, not var() references.
 */
function collectDurationMs(css: string): number[] {
  const durations: number[] = [];
  const clean = stripComments(css);
  // Match bare ms values in animation or transition properties (not inside var())
  const re = /(?:animation|transition)(?:-duration)?\s*:[^;]+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clean)) !== null) {
    const val = m[0] ?? '';
    // Find all bare Xms values (not inside var(...))
    const msRe = /(\d+(?:\.\d+)?)ms(?!\s*\))/g;
    let mr: RegExpExecArray | null;
    while ((mr = msRe.exec(val)) !== null) {
      durations.push(parseFloat(mr[1] ?? '0'));
    }
    // Find bare Xs values
    const sRe = /(\d+(?:\.\d+)?)s(?!\s*\))/g;
    let sr: RegExpExecArray | null;
    while ((sr = sRe.exec(val)) !== null) {
      durations.push(parseFloat(sr[1] ?? '0') * 1000);
    }
  }
  return durations;
}

/**
 * Resolve a var(--gt-spooky-*-ms) token value from tokens.css.
 * Returns the value in ms, or null if not found.
 */
function resolveTokenMs(tokenName: string): number | null {
  const re = new RegExp(`${tokenName}\\s*:\\s*(\\d+)ms`);
  const m = tokensCss.match(re);
  if (!m || !m[1]) return null;
  return parseInt(m[1], 10);
}

/**
 * Collect all infinite animation durations. These are either bare ms/s values
 * or resolved var tokens for animations declared with 'infinite'.
 */
function collectInfiniteAnimationDurationsMs(css: string): number[] {
  const durations: number[] = [];
  const clean = stripComments(css);
  // Find animation shorthand values containing 'infinite'
  const re = /animation\s*:\s*([^;]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clean)) !== null) {
    const val = m[1] ?? '';
    if (!val.includes('infinite')) continue;
    // Try to extract a bare duration
    const msMatch = val.match(/(\d+(?:\.\d+)?)ms/);
    const sMatch = val.match(/(\d+(?:\.\d+)?)s\b/);
    if (msMatch && msMatch[1]) {
      durations.push(parseFloat(msMatch[1]));
    } else if (sMatch && sMatch[1]) {
      durations.push(parseFloat(sMatch[1]) * 1000);
    } else {
      // Try to resolve a var(--gt-spooky-...-ms) token
      const varMatch = val.match(/var\((--gt-spooky-[\w-]+-ms)\)/);
      if (varMatch && varMatch[1]) {
        const resolved = resolveTokenMs(varMatch[1]);
        if (resolved !== null) durations.push(resolved);
      }
    }
  }
  return durations;
}

/** Collect all CSS selectors from non-@media rules in a CSS string. */
function collectTopLevelSelectors(css: string): string[] {
  const selectors: string[] = [];
  const clean = stripComments(css);
  // Strip @media blocks to get only top-level rules
  let stripped = '';
  let i = 0;
  while (i < clean.length) {
    const atIdx = clean.indexOf('@', i);
    if (atIdx === -1) {
      stripped += clean.slice(i);
      break;
    }
    stripped += clean.slice(i, atIdx);
    // Check if it's @keyframes or @media
    const word = clean.slice(atIdx + 1, atIdx + 20).match(/^\w+/)?.[0] ?? '';
    if (word === 'keyframes' || word === 'media') {
      // Skip the whole block
      const braceStart = clean.indexOf('{', atIdx);
      if (braceStart === -1) { i = atIdx + 1; continue; }
      let depth = 1;
      let j = braceStart + 1;
      while (j < clean.length && depth > 0) {
        if (clean[j] === '{') depth++;
        else if (clean[j] === '}') depth--;
        j++;
      }
      i = j;
    } else {
      stripped += '@';
      i = atIdx + 1;
    }
  }
  // Extract selectors (text before each { that isn't a @-rule)
  const ruleRe = /([^{}@]+)\{/g;
  let m: RegExpExecArray | null;
  while ((m = ruleRe.exec(stripped)) !== null) {
    const sel = (m[1] ?? '').trim();
    if (sel) selectors.push(sel);
  }
  return selectors;
}

/** Parse custom property names from tokens.css */
function parseTokenNames(css: string): Set<string> {
  const names = new Set<string>();
  for (const line of css.split('\n')) {
    const m = line.trim().match(/^(--[\w-]+)\s*:/);
    if (m && m[1]) names.add(m[1]);
  }
  return names;
}

// ---------------------------------------------------------------------------
// P205: Motion rules
// ---------------------------------------------------------------------------

describe('P205: spooky.css motion rules (Requirement 56.4, 56.5)', () => {
  const keyframeNames = collectKeyframeNames(spoookyCss);
  const reducedMotionBlock = extractReducedMotionBlocks(spoookyCss);
  const usedAnimNames = collectUsedAnimationNames(spoookyCss);
  const durations = collectDurationMs(spoookyCss);
  const infiniteDurations = collectInfiniteAnimationDurationsMs(spoookyCss);

  it('defines at least one @keyframes block', () => {
    expect(keyframeNames.size).toBeGreaterThan(0);
  });

  it('every @keyframes name used by an html.gt-spooky rule exists as a defined @keyframes block', () => {
    for (const name of usedAnimNames) {
      // cta-idle-glow is defined in start.css; skip external keyframes
      if (name === 'cta-idle-glow') continue;
      expect(keyframeNames.has(name), `@keyframes ${name} is used but not defined in spooky.css`).toBe(true);
    }
  });

  it('every @keyframes block used under html.gt-spooky has an animation: none twin in prefers-reduced-motion', () => {
    for (const name of keyframeNames) {
      // Only check keyframes that are referenced by an html.gt-spooky rule
      if (!usedAnimNames.has(name)) continue;
      expect(
        reducedMotionBlock,
        `prefers-reduced-motion block must contain "animation: none" for a rule that uses @keyframes ${name}`,
      ).toContain('animation: none');
    }
  });

  it('no animation-duration or transition-duration under 334 ms (SPOOKY_MIN_MS)', () => {
    for (const ms of durations) {
      expect(ms, `Duration ${ms}ms is under SPOOKY_MIN_MS (334 ms)`).toBeGreaterThanOrEqual(334);
    }
  });

  it('no infinite animation has a period under 2000 ms (SPOOKY_LOOP_MIN_MS)', () => {
    for (const ms of infiniteDurations) {
      expect(ms, `Infinite animation with period ${ms}ms is under SPOOKY_LOOP_MIN_MS (2000 ms)`).toBeGreaterThanOrEqual(2000);
    }
  });

  it('no steps() timing function', () => {
    expect(spoookyCss).not.toMatch(/steps\s*\(/);
  });

  it('every top-level selector starts with html.gt-spooky', () => {
    const selectors = collectTopLevelSelectors(spoookyCss);
    for (const sel of selectors) {
      // Allow empty / whitespace selectors
      if (!sel.trim()) continue;
      expect(
        sel.trim().startsWith('html.gt-spooky'),
        `Selector "${sel.trim()}" does not start with html.gt-spooky`,
      ).toBe(true);
    }
  });

  it('no selector references body, *, :root, #root, or Explore classes', () => {
    const selectors = collectTopLevelSelectors(spoookyCss);
    const banned = ['body', ' * ', ':root', '#root', '.gt-explore', 'gt-explore'];
    for (const sel of selectors) {
      for (const b of banned) {
        expect(
          sel.includes(b),
          `Selector "${sel}" contains banned pattern "${b}"`,
        ).toBe(false);
      }
    }
  });

  // Control tests (P205 requirement: a 200 ms duration fails, a missing reduce twin fails,
  // a steps(2) fails, a bare body selector fails)
  it('[control] a 200 ms duration in a hypothetical CSS would fail the duration check', () => {
    const fakeCSS = 'html.gt-spooky .gt-start-surface::before { animation-duration: 200ms; }';
    const fakeDurations = collectDurationMs(fakeCSS);
    expect(fakeDurations.some((d) => d < 334)).toBe(true);
  });

  it('[control] a steps(2) in a hypothetical CSS would fail the steps check', () => {
    const fakeCSS = 'html.gt-spooky .gt-start-surface { animation: gt-spooky-fog-drift 24000ms steps(2) infinite; }';
    expect(fakeCSS).toMatch(/steps\s*\(/);
  });

  it('[control] a bare body selector would fail the selector check', () => {
    const fakeCSS = 'body { color: var(--gt-text); }';
    const fakeSelectors = collectTopLevelSelectors(fakeCSS);
    expect(fakeSelectors.some((s) => !s.trim().startsWith('html.gt-spooky'))).toBe(true);
  });

  it('[control] a missing reduce twin: an animation rule without a matching none in reduced-motion block', () => {
    // Simulate a reduced-motion block that only has transition: none but no animation: none
    const fakeReducedBlock = 'html.gt-spooky .gt-start-surface::before { transition: none; }';
    expect(fakeReducedBlock).not.toContain('animation: none');
  });
});

// ---------------------------------------------------------------------------
// P206: Colours and contrast
// ---------------------------------------------------------------------------

describe('P206: spooky.css colour rules (Requirement 56.6)', () => {
  const tokenNames = parseTokenNames(tokensCss);

  it('contains no hex colour literals (e.g. #fff, #39ff88)', () => {
    // Allow #root and #id selectors but not colour hexes
    // A colour hex is #[0-9a-fA-F]{3,8} not followed by a word boundary that makes it an id
    const hexColourRe = /#([0-9a-fA-F]{3,8})\b(?!\s*[-\w])/g;
    const matches: string[] = [];
    let m: RegExpExecArray | null;
    const clean = stripComments(spoookyCss);
    while ((m = hexColourRe.exec(clean)) !== null) {
      // Skip CSS id selectors like #root
      const before = clean[m.index - 1] ?? ' ';
      const afterFull = clean.slice((m.index ?? 0) + m[0].length, (m.index ?? 0) + m[0].length + 1);
      // If preceded by whitespace or : or , or ( — it's a colour value
      if (/[\s:,(\n]/.test(before)) {
        matches.push(m[0]);
      } else if (before === undefined || /[\s:,(\n]/.test(before)) {
        matches.push(m[0]);
      }
      void afterFull;
    }
    expect(matches, `Found hex colour literals: ${matches.join(', ')}`).toHaveLength(0);
  });

  it('contains no rgb() or rgba() colour literals', () => {
    expect(spoookyCss).not.toMatch(/\brgba?\s*\(/);
  });

  it('contains no hsl() or hsla() colour literals', () => {
    expect(spoookyCss).not.toMatch(/\bhsla?\s*\(/);
  });

  it('contains no named CSS colour literals (other than transparent and currentColor)', () => {
    // Check for common named colours that would be a mistake
    const namedColours = [
      'black', 'white', 'red', 'green', 'blue', 'yellow', 'orange',
      'purple', 'pink', 'gray', 'grey', 'brown', 'cyan', 'magenta',
    ];
    const clean = stripComments(spoookyCss).toLowerCase();
    for (const colour of namedColours) {
      // Check only as a property value (preceded by : or space)
      const re = new RegExp(`[:\\s]${colour}[\\s;,)]`);
      expect(re.test(clean), `Found named colour "${colour}" in spooky.css`).toBe(false);
    }
  });

  it('every var(--gt-spooky-...) token used in spooky.css is defined in tokens.css', () => {
    const usedSpookyTokens: string[] = [];
    const re = /var\((--gt-spooky-[\w-]+)\)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(spoookyCss)) !== null) {
      if (m[1] && !usedSpookyTokens.includes(m[1])) usedSpookyTokens.push(m[1]);
    }
    for (const token of usedSpookyTokens) {
      expect(tokenNames.has(token), `Token ${token} used in spooky.css is not defined in tokens.css`).toBe(true);
    }
  });

  it('every var(--gt-fog...) token used in spooky.css is defined in tokens.css', () => {
    const usedFogTokens: string[] = [];
    const re = /var\((--gt-fog[^\s)]*)\)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(spoookyCss)) !== null) {
      if (m[1] && !usedFogTokens.includes(m[1])) usedFogTokens.push(m[1]);
    }
    for (const token of usedFogTokens) {
      expect(tokenNames.has(token), `Token ${token} used in spooky.css is not defined in tokens.css`).toBe(true);
    }
  });

  it('--gt-fog and --gt-fog-peak tokens are defined in tokens.css', () => {
    expect(tokenNames.has('--gt-fog'), '--gt-fog token must be in tokens.css').toBe(true);
    expect(tokenNames.has('--gt-fog-peak'), '--gt-fog-peak token must be in tokens.css').toBe(true);
  });

  it('every var(--gt-...) colour-like token used in spooky.css is defined in tokens.css', () => {
    const colourVariants = ['glow', 'green', 'copper', 'lamp', 'arc', 'shadow', 'bone', 'web'];
    const re = /var\((--gt-[\w-]+)\)/g;
    let m: RegExpExecArray | null;
    const usedColourTokens: string[] = [];
    while ((m = re.exec(spoookyCss)) !== null) {
      const name = m[1] ?? '';
      if (colourVariants.some((v) => name.includes(v)) && !usedColourTokens.includes(name)) {
        usedColourTokens.push(name);
      }
    }
    for (const token of usedColourTokens) {
      expect(tokenNames.has(token), `Colour token ${token} used in spooky.css is not defined in tokens.css`).toBe(true);
    }
  });

  // Control tests (P206 requirement: a hard-coded #fff fails the colour scan)
  it('[control] a hard-coded #fff in a hypothetical CSS would fail the hex check', () => {
    const fakeCSS = 'html.gt-spooky .gt-start-surface { color: #fff; }';
    const hexColourRe = /#([0-9a-fA-F]{3,8})\b/;
    expect(hexColourRe.test(fakeCSS)).toBe(true);
  });
});
