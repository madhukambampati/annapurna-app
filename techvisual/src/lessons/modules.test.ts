import { describe, expect, it } from 'vitest';
import { hasContent } from '../content/loader';
import { PUBLISHED_LANGUAGES } from '../i18n/languages';
import { LESSON_MODULES } from './modules';
import { LESSONS } from './registry';

describe('published lessons', () => {
  it('every published lesson has code and content in every language', () => {
    for (const l of LESSONS.filter((x) => x.status === 'published')) {
      expect(LESSON_MODULES[l.id], l.id).toBeDefined();
      for (const lang of PUBLISHED_LANGUAGES) expect(hasContent(l.id, lang), `${l.id}/${lang}`).toBe(true);
    }
  });

  it('only registered lessons have modules', () => {
    for (const id of Object.keys(LESSON_MODULES)) expect(LESSONS.some((l) => l.id === id), id).toBe(true);
  });
});
