import { describe, expect, it } from 'vitest';
import links from '../data/studyLinks.json?raw';
import questions from '../data/lessonQuestions.json?raw';
import { CATALOGUE_DOCS, lessonQuestions, studyLinks } from './catalogueDocs';

const committed = import.meta.glob<string>('../../*.md', { eager: true, query: '?raw', import: 'default' });

describe('catalogue docs', () => {
  it('keeps Help in sync with the published lesson questions (run npm run docs:catalogue)', () => {
    expect(questions).toBe(lessonQuestions());
  });
  it('keeps the small roadmap index in sync (run npm run docs:catalogue)', () => {
    expect(links).toBe(studyLinks());
  });
  it.each(Object.keys(CATALOGUE_DOCS))('%s is up to date (run npm run docs:catalogue)', (file) => {
    expect(committed[`../../${file}`]).toBe(CATALOGUE_DOCS[file]!());
  });
});
