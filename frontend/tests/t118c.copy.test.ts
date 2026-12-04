/**
 * Lane T118c: copy fixes (i18n) for host.saved.emptyNext and typed Ask error lines.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { lintHostLine } from '../src/core/hostPolicy';
import { setLang, t, tables, type Lang } from '../src/i18n';

const LANGS: readonly Lang[] = ['en', 'hi', 'gu'] as const;

const TYPED_KEYS = [
  'ask.errorTimeout.typed',
  'ask.errorBusy.typed',
  'ask.errorServer.typed',
  'ask.errorBadResponse.typed',
  'ask.errorServerUnreachable.typed',
] as const;

const ALL_KEYS = ['host.saved.emptyNext', ...TYPED_KEYS] as const;

const TECHNICAL_WORDS = [
  'timed out',
  'server',
  'request',
  'network',
  'permission denied',
  'error',
  'validation',
] as const;

afterEach(() => {
  setLang('en');
});

describe('T118c i18n copy fixes', () => {
  it.each(LANGS)('resolves all new/updated keys to non-empty translated strings (%s)', (lang) => {
    setLang(lang);
    for (const key of ALL_KEYS) {
      expect(tables[lang][key]).toBeDefined();
      const value = t(key);
      expect(value.trim()).not.toBe('');
      expect(value).not.toBe(key);
      if (lang !== 'en') {
        expect(value).not.toBe(tables.en[key]);
      }
    }
  });

  it('English host.saved.emptyNext mentions photo, not "try a sample", and passes lint', () => {
    setLang('en');
    const line = t('host.saved.emptyNext');
    expect(line.toLowerCase()).not.toContain('try a sample');
    expect(line.toLowerCase()).toContain('photo');
    expect(lintHostLine(line, 'en').problems).toEqual([]);
  });

  it('English .typed error lines contain Send, omit "box below", and avoid technical words', () => {
    setLang('en');
    for (const key of TYPED_KEYS) {
      const line = t(key);
      expect(line).toContain('Send');
      expect(line.toLowerCase()).not.toContain('box below');
      for (const word of TECHNICAL_WORDS) {
        expect(line.toLowerCase()).not.toContain(word);
      }
      expect(lintHostLine(line, 'en', 'error').problems).toEqual([]);
    }
  });
});
