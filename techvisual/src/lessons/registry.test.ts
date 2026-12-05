import { describe, expect, it } from 'vitest';
import en from '../i18n/ui/en.json';
import { COMING_SOON_CATEGORIES, LESSONS, categoryKey, findLesson, lessonSummaryKey, lessonTitleKey } from './registry';

describe('lesson registry', () => {
  it('contains exactly the approved lessons', () => {
    expect(LESSONS.map((l) => l.id)).toEqual([
      'how-llms-work',
      'rag',
      'ai-agent-loop',
      'classes-and-objects',
      'hashing',
      'stack-and-queue',
      'linked-list',
      'load-balancing',
      'open-a-website',
      'docker-image-vs-container',
      'kubernetes-node-failure',
      'api-testing',
    ]);
  });

  it('uses URL-safe ids', () => {
    for (const l of LESSONS) expect(l.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('has UI strings for every lesson and category', () => {
    const keys = new Set(Object.keys(en));
    for (const l of LESSONS) {
      expect(keys.has(lessonTitleKey(l.id)), l.id).toBe(true);
      expect(keys.has(lessonSummaryKey(l.id)), l.id).toBe(true);
      expect(keys.has(categoryKey(l.category)), l.category).toBe(true);
    }
    for (const c of COMING_SOON_CATEGORIES) expect(keys.has(categoryKey(c)), c).toBe(true);
  });

  it('does not list a lesson category as coming soon', () => {
    for (const l of LESSONS) expect(COMING_SOON_CATEGORIES).not.toContain(l.category);
  });

  it('finds lessons by slug', () => {
    expect(findLesson('api-testing')?.category).toBe('testing');
    expect(findLesson('nope')).toBeUndefined();
    expect(findLesson(undefined)).toBeUndefined();
  });
});
