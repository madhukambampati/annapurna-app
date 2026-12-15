import { describe, expect, it } from 'vitest';
import en from './ui/en.json';
import te from './ui/te.json';
import { interpolate, messageKeys, placeholders } from './format';
import { isLang, isPublishedLang } from './languages';
import { DRAFT_STATUS } from './messages';
import { getHomeLanguage, getStoredLang, pickInitialLang, storeLang, switchLangInPath } from './preference';
import { createSafeStorage } from '../lib/storage';

describe('interpolate', () => {
  it('replaces known placeholders and keeps unknown ones visible', () => {
    expect(interpolate('Step {current} of {total}', { current: 2, total: 5 })).toBe('Step 2 of 5');
    expect(interpolate('Hi {name}', {})).toBe('Hi {name}');
    expect(interpolate('plain')).toBe('plain');
  });
});

describe('UI message files', () => {
  // Only the homepage and Help offer Telugu. Lesson translations are unpublished.
  it('Telugu has no keys that English lacks', () => {
    const enKeys = new Set(messageKeys(en));
    expect(messageKeys(te).filter((k) => !enKeys.has(k))).toEqual([]);
  });

  it('placeholders match between languages', () => {
    for (const key of messageKeys(te)) {
      const e = (en as Record<string, unknown>)[key] as string;
      const t = (te as Record<string, unknown>)[key] as string;
      expect(placeholders(t), key).toEqual(placeholders(e));
    }
  });

  it('no message is empty', () => {
    for (const file of [en, te]) {
      for (const key of messageKeys(file)) {
        expect(((file as Record<string, unknown>)[key] as string).trim(), key).not.toBe('');
      }
    }
  });

  it('Telugu UI strings are marked as machine-drafted until the owner approves', () => {
    expect(['approved', DRAFT_STATUS]).toContain(te._meta.status);
  });
});

describe('language preference', () => {
  it('validates language codes', () => {
    expect(isLang('te')).toBe(true);
    expect(isLang('hi')).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });

  it('only published lesson languages are picked outside the homepage', () => {
    expect(isPublishedLang('en')).toBe(true);
    expect(isPublishedLang('te')).toBe(false);
    expect(pickInitialLang('te', ['te-IN'])).toBe('en');
    expect(pickInitialLang('en', ['te-IN'])).toBe('en');
    expect(pickInitialLang(null, ['fr'])).toBe('en');
    expect(pickInitialLang(null, [])).toBe('en');
  });

  it('stores and reads the choice, ignoring junk', () => {
    const store = createSafeStorage(() => window.localStorage);
    storeLang('en', store);
    expect(getStoredLang(store)).toBe('en');
    storeLang('te', store);
    expect(getHomeLanguage(store)).toBe('te');
    expect(getStoredLang(store)).toBeNull();
    window.localStorage.setItem('techvisual.lang', 'xx');
    expect(getHomeLanguage(store)).toBe('en');
    expect(getStoredLang(store)).toBeNull();
  });

  it('swaps the language segment of a path', () => {
    expect(switchLangInPath('/en/load-balancing', 'te')).toBe('/te/load-balancing');
    expect(switchLangInPath('/te', 'en')).toBe('/en');
    expect(switchLangInPath('/', 'te')).toBe('/te');
    expect(switchLangInPath('/unknown/x', 'te')).toBe('/te');
  });
});
