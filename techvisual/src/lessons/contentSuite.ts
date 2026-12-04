import { describe, expect, it } from 'vitest';
import { diagramContentKeys, validateDiagram, type DiagramConfig } from '../engine';
import { stringKeyDiff, validateLessonContent } from '../content/validate';
import type { LessonContent } from '../content/schema';
import { placeholders } from '../i18n/format';

/**
 * Standard content checks for a lesson (used from each lesson's content.test.ts):
 * valid diagram, complete content in both languages, identical keys and
 * placeholders, every key the panels need, Telugu marked machine-drafted
 * unless approved.
 */
export function lessonContentSuite(opts: {
  id: string;
  diagram: DiagramConfig;
  en: unknown;
  te: unknown;
  /** Keys the panels build dynamically (e.g. `exp.status.${status}`) and so must exist. */
  requiredKeys?: string[];
}) {
  const en = opts.en as LessonContent;
  const te = opts.te as LessonContent;
  const panelKeys = Object.keys(en.strings).filter((k) => k.startsWith('exp.') || k.startsWith('break.'));

  describe(`${opts.id} content`, () => {
    it('diagram is valid', () => {
      expect(validateDiagram(opts.diagram)).toEqual([]);
    });

    for (const [lang, content] of [['en', en], ['te', te]] as const) {
      it(`${lang} content is complete`, () => {
        expect(content._meta.language).toBe(lang);
        expect(
          validateLessonContent(content, [...diagramContentKeys(opts.diagram), ...panelKeys, ...(opts.requiredKeys ?? [])]),
        ).toEqual([]);
      });
    }

    it('both languages have the same string keys and placeholders', () => {
      expect(stringKeyDiff(en.strings, te.strings)).toEqual([]);
      for (const key of Object.keys(en.strings)) {
        expect(placeholders(te.strings[key]!), key).toEqual(placeholders(en.strings[key]!));
      }
    });

    it('Telugu is marked machine-drafted until approved', () => {
      expect(['machine-drafted, needs owner review', 'approved']).toContain(te._meta.status);
    });
  });
}
