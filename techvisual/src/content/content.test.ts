import { describe, expect, it } from 'vitest';
import { diagramContentKeys, validateDiagram } from '../engine';
import { previewDiagram } from '../pages/enginePreview/diagram';
import previewEn from '../../content/engine-preview/en.json';
import previewTe from '../../content/engine-preview/te.json';
import { stringKeyDiff, validateLessonContent } from './validate';
import type { LessonContent } from './schema';

const lesson = (over: Partial<LessonContent> = {}): LessonContent => ({
  _meta: { language: 'te', status: 'machine-drafted, needs owner review', lastReviewed: '2026-12-04' },
  title: 'T',
  metaDescription: 'D',
  analogy: { paragraphs: ['a'] },
  explanation: { paragraphs: ['e'] },
  experiment: { intro: 'x' },
  breakIt: { intro: 'b' },
  interview: Array.from({ length: 5 }, (_, i) => ({ question: `q${i}`, answer: `a${i}` })),
  strings: { k: 'v' },
  objectives: ['o1', 'o2', 'o3'],
  problem: { paragraphs: ['p'] },
  config: { intro: 'c', examples: [] },
  mistakes: [],
  troubleshooting: [],
  workplace: { paragraphs: ['w'] },
  quiz: [],
  assignment: { task: 't', steps: ['s1', 's2'], doneWhen: ['d'] },
  summary: ['s'],
  simplifications: [],
  references: [],
  ...over,
});

describe('validateLessonContent', () => {
  it('accepts complete content', () => {
    expect(validateLessonContent(lesson(), ['k'])).toEqual([]);
  });

  it('reports missing parts', () => {
    const problems = validateLessonContent(
      lesson({
        _meta: { language: 'te', status: 'draft', lastReviewed: '4/12/2026' },
        title: ' ',
        interview: [{ question: 'q', answer: '' }],
      }),
      ['k', 'missing'],
    ).join('\n');
    expect(problems).toMatch(/Telugu content must be marked/);
    expect(problems).toMatch(/lastReviewed/);
    expect(problems).toMatch(/missing title/);
    expect(problems).toMatch(/exactly 5 questions/);
    expect(problems).toMatch(/interview item 0/);
    expect(problems).toMatch(/missing string "missing"/);
  });

  it('English content must have the full lesson structure', () => {
    const problems = validateLessonContent(lesson({ _meta: { language: 'en', status: 'draft', lastReviewed: '2026-12-04' }, summary: ['coming soon'] }), ['k']).join('\n');
    expect(problems).toMatch(/mistakes needs at least 3/);
    expect(problems).toMatch(/quiz needs at least 5/);
    expect(problems).toMatch(/references needs at least 2/);
    expect(problems).toMatch(/placeholder text/i);
  });

  it('diffs string keys between languages', () => {
    expect(stringKeyDiff({ a: '1', b: '2' }, { b: '2', c: '3' })).toEqual(['a', 'c']);
  });
});

describe('engine preview content', () => {
  it('diagram is structurally valid', () => {
    expect(validateDiagram(previewDiagram)).toEqual([]);
  });

  it('both languages define every key the diagram uses', () => {
    for (const file of [previewEn, previewTe]) {
      const strings = file.strings as Record<string, string>;
      for (const key of diagramContentKeys(previewDiagram)) {
        expect(strings[key], `${file._meta.language}: ${key}`).toBeTruthy();
      }
    }
    expect(stringKeyDiff(previewEn.strings, previewTe.strings)).toEqual([]);
  });

  it('Telugu is marked machine-drafted', () => {
    expect(previewTe._meta.status).toBe('machine-drafted, needs owner review');
  });
});
