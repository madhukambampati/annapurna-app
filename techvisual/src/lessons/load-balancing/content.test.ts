import { describe, expect, it } from 'vitest';
import { diagramContentKeys, validateDiagram } from '../../engine';
import { stringKeyDiff, validateLessonContent } from '../../content/validate';
import type { LessonContent } from '../../content/schema';
import { placeholders } from '../../i18n/format';
import en from '../../../content/load-balancing/en.json';
import te from '../../../content/load-balancing/te.json';
import { diagram } from './diagram';

const files = { en: en as LessonContent, te: te as LessonContent };

/** Keys the panels look up at runtime (not discoverable from the diagram). */
const PANEL_KEYS = Object.keys(en.strings).filter((k) => k.startsWith('exp.') || k.startsWith('break.'));

describe('load-balancing content', () => {
  it('diagram is valid', () => {
    expect(validateDiagram(diagram)).toEqual([]);
  });

  for (const [lang, content] of Object.entries(files)) {
    it(`${lang} content is complete`, () => {
      expect(validateLessonContent(content, [...diagramContentKeys(diagram), ...PANEL_KEYS])).toEqual([]);
    });
  }

  it('both languages have the same string keys and placeholders', () => {
    expect(stringKeyDiff(en.strings, te.strings)).toEqual([]);
    for (const key of Object.keys(en.strings)) {
      const e = (en.strings as Record<string, string>)[key]!;
      const t = (te.strings as Record<string, string>)[key]!;
      expect(placeholders(t), key).toEqual(placeholders(e));
    }
  });

  it('every event type and status has a string', () => {
    const keys = new Set(Object.keys(en.strings));
    for (const t of ['crashed', 'restarted', 'checkFailed', 'checkPassed', 'removed', 'added', 'noServers']) {
      expect(keys.has(`break.event.${t}`), t).toBe(true);
    }
    for (const s of ['ok', 'busy', 'overloaded']) expect(keys.has(`exp.status.${s}`), s).toBe(true);
  });

  it('Telugu is marked machine-drafted', () => {
    expect(te._meta.status).toBe('machine-drafted, needs owner review');
  });
});
