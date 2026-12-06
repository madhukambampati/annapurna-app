import { describe, expect, it } from 'vitest';
import { diagramContentKeys, validateDiagram, type DiagramConfig } from '../engine';
import { stringKeyDiff, validateLessonContent } from '../content/validate';
import type { LessonContent } from '../content/schema';
import { placeholders } from '../i18n/format';
import { modelKeys, modelProblems, type PanelModel } from '../lesson-kit/model';

/**
 * Standard content checks for a lesson (used from each lesson's content.test.ts):
 * valid diagram, complete English content with every key the panels need.
 * When a Telugu file exists it must also be complete, have identical keys and
 * placeholders, and be marked machine-drafted unless approved. Lessons added
 * while Telugu is unpublished may skip it (`te` omitted).
 */
export function lessonContentSuite(opts: {
  id: string;
  diagram: DiagramConfig;
  en: unknown;
  te?: unknown;
  /** Keys the panels build dynamically (e.g. `exp.status.${status}`) and so must exist. */
  requiredKeys?: string[];
  /** Declarative panels: their keys are required and their structure is checked. */
  models?: PanelModel[];
}) {
  const en = opts.en as LessonContent;
  const te = opts.te as LessonContent | undefined;
  const panelKeys = [...Object.keys(en.strings).filter((k) => k.startsWith('exp.') || k.startsWith('break.')), ...(opts.models ?? []).flatMap(modelKeys)];

  describe(`${opts.id} content`, () => {
    it('diagram is valid', () => {
      expect(validateDiagram(opts.diagram)).toEqual([]);
    });

    for (const m of opts.models ?? []) {
      it(`panel ${m.testId} is well formed and deterministic`, () => {
        expect(modelProblems(m)).toEqual([]);
      });
    }

    for (const [lang, content] of te ? ([['en', en], ['te', te]] as const) : ([['en', en]] as const)) {
      it(`${lang} content is complete`, () => {
        expect(content._meta.language).toBe(lang);
        expect(
          validateLessonContent(content, [...diagramContentKeys(opts.diagram), ...panelKeys, ...(opts.requiredKeys ?? [])]),
        ).toEqual([]);
      });
    }

    if (!te) return;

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
