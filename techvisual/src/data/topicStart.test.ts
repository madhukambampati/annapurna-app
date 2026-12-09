import { describe, expect, it } from 'vitest';
import { findLesson, lessonsInTopic } from '../lessons/registry';
import { LESSON_SEQUENCE, orderedTopicLessons } from './sequence';
import { TOPIC_START } from './topicStart';
import { TOPICS } from './topics';

describe('technology learning order', () => {
  it('gives every catalogue a starting point', () => {
    expect(Object.keys(TOPIC_START).sort()).toEqual(TOPICS.map(({ id }) => id).sort());
  });

  it.each(TOPICS.map(({ id }) => [id]))('shows all %s lessons in dependency order and links starting prerequisites', (id) => {
    const ordered = orderedTopicLessons(id);
    const start = TOPIC_START[id]!;
    const first = ordered[0]!;
    expect(ordered.length, id).toBeGreaterThan(0);
    expect(ordered.map((lesson) => lesson.id).sort()).toEqual(lessonsInTopic(id).map((lesson) => lesson.id).sort());
    expect(ordered.map((lesson) => LESSON_SEQUENCE.indexOf(lesson.id))).toEqual(
      ordered.map((lesson) => LESSON_SEQUENCE.indexOf(lesson.id)).sort((a, b) => a - b),
    );
    for (const p of first.prerequisites) expect(start.before, id).toContain(p);
    for (const p of start.before) expect(findLesson(p)?.topic, p).not.toBe(id);
    for (const p of start.before) expect(findLesson(p), p).toBeDefined();
  });
});
