import { describe, expect, it } from 'vitest';
import { LAB_INDEX, findLabEntry } from '../data/labIndex';
import { LABS, labPath } from '../data/labs';
import labs from '../data/labIndex.json?raw';
import progress from '../data/progressIndex.json?raw';
import links from '../data/studyLinks.json?raw';
import questions from '../data/lessonQuestions.json?raw';
import { CATALOGUE_DOCS, labIndex, lessonQuestions, progressIndex, studyLinks } from './catalogueDocs';

const committed = import.meta.glob<string>('../../*.md', { eager: true, query: '?raw', import: 'default' });

describe('catalogue docs', () => {
  it('keeps progress validation in sync with published activities (run npm run docs:catalogue)', () => {
    expect(progress).toBe(progressIndex());
  });
  it('keeps Help in sync with the published lesson questions (run npm run docs:catalogue)', () => {
    expect(questions).toBe(lessonQuestions());
  });
  it('keeps the compact lab index in sync (run npm run docs:catalogue)', () => {
    expect(labs).toBe(labIndex());
  });
  it('matches every published lab and excludes its instructions from the navigation index', () => {
    expect(LAB_INDEX.map(l => l.id)).toEqual(LABS.map(l => l.id));
    for (const lab of LABS) {
      const { id, title, minutes, topic, prerequisites } = lab;
      expect(findLabEntry(id)).toEqual({
        id, title, minutes, topic, prerequisites, url: labPath(id),
        guided: Boolean(lab.guide), taskIds: lab.tasks.map(task => task.id),
      });
    }
  });
  it('keeps the small roadmap index in sync (run npm run docs:catalogue)', () => {
    expect(links).toBe(studyLinks());
  });
  it.each(Object.keys(CATALOGUE_DOCS))('%s is up to date (run npm run docs:catalogue)', (file) => {
    expect(committed[`../../${file}`]).toBe(CATALOGUE_DOCS[file]!());
  });
});
