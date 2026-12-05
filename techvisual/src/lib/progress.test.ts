import { describe, expect, it } from 'vitest';
import {
  completionRatio, isLessonComplete, loadProgress, markSection, markVisited, parseProgress, saveProgress, SECTION_IDS,
} from './progress';
import { createSafeStorage } from './storage';

describe('progress', () => {
  it('parses corrupt or unexpected data as empty', () => {
    expect(parseProgress(null)).toEqual({});
    expect(parseProgress('{not json')).toEqual({});
    expect(parseProgress('[1,2]')).toEqual({});
    expect(parseProgress('"str"')).toEqual({});
  });

  it('drops unknown sections and duplicates', () => {
    const raw = JSON.stringify({ lb: { sections: ['analogy', 'bogus', 'analogy', 3], lastVisited: 5 }, x: null });
    expect(parseProgress(raw)).toEqual({ lb: { sections: ['analogy'] } });
  });

  it('marks sections immutably and idempotently', () => {
    const a = {};
    const b = markSection(a, 'lb', 'diagram');
    expect(a).toEqual({});
    expect(b.lb!.sections).toEqual(['diagram']);
    expect(markSection(b, 'lb', 'diagram')).toBe(b);
  });

  it('computes completion', () => {
    let d = {};
    for (const s of SECTION_IDS.slice(0, 3)) d = markSection(d, 'lb', s);
    expect(completionRatio(d, 'lb')).toBe(0.5);
    expect(isLessonComplete(d, 'lb')).toBe(false);
    for (const s of SECTION_IDS) d = markSection(d, 'lb', s);
    expect(isLessonComplete(d, 'lb')).toBe(true);
    expect(completionRatio(d, 'other')).toBe(0);
  });

  it('records the last visit', () => {
    const d = markVisited({}, 'lb', new Date('2026-01-02T03:04:05Z'));
    expect(d.lb).toEqual({ sections: [], lastVisited: '2026-01-02T03:04:05.000Z' });
  });

  it('saves and loads through safe storage', () => {
    const store = createSafeStorage(() => window.localStorage);
    const d = markSection({}, 'lb', 'interview');
    expect(saveProgress(d, store)).toBe(true);
    expect(loadProgress(store)).toEqual(d);
  });
});
