import { describe, expect, it } from 'vitest';
import { hasContent } from '../content/loader';
import { findTopic } from '../data/topics';
import { LESSON_SEQUENCE } from '../data/sequence';
import { LESSON_MODULES } from './modules';
import { findLesson, findLessonBySlug, LESSONS, lessonPath } from './registry';

describe('lesson registry', () => {
  it('uses unique URL-safe ids and slugs', () => {
    const ids = LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    const paths = LESSONS.map(lessonPath);
    expect(new Set(paths).size).toBe(paths.length);
    for (const l of LESSONS) {
      expect(l.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(l.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('every lesson belongs to a known topic, has code and English content', () => {
    for (const l of LESSONS) {
      expect(findTopic(l.topic), l.id).toBeDefined();
      expect(LESSON_MODULES[l.id], l.id).toBeDefined();
      expect(hasContent(l.id, 'en'), l.id).toBe(true);
      expect(l.minutes).toBeGreaterThan(0);
      expect(l.title.trim()).not.toBe('');
      expect(l.summary.length).toBeLessThanOrEqual(160);
    }
    for (const id of Object.keys(LESSON_MODULES)) expect(findLesson(id), id).toBeDefined();
  });

  it('prerequisites exist and come earlier in the learning sequence', () => {
    for (const l of LESSONS) {
      for (const p of l.prerequisites) {
        expect(findLesson(p), `${l.id} -> ${p}`).toBeDefined();
        expect(LESSON_SEQUENCE.indexOf(p), `${p} before ${l.id}`).toBeLessThan(LESSON_SEQUENCE.indexOf(l.id));
      }
    }
  });

  it('the learning sequence lists every lesson once', () => {
    expect([...LESSON_SEQUENCE].sort()).toEqual(LESSONS.map((l) => l.id).sort());
  });

  it('finds lessons by topic and slug', () => {
    expect(findLessonBySlug('kubernetes', 'self-healing')?.id).toBe('kubernetes-node-failure');
    expect(findLessonBySlug('ai', 'kubernetes')).toBeUndefined();
    expect(lessonPath(findLesson('rag')!)).toBe('/learn/ai/rag');
  });
});
