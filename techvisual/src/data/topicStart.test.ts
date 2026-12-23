import { describe, expect, it } from 'vitest';
import { findLesson, lessonsInTopic } from '../lessons/registry';
import { courseSteps } from './journey';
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

  it.each(TOPICS.map(({ id }) => [id]))('numbers %s from easier to harder lessons, with outside background before the step that needs it', (id) => {
    const steps = courseSteps(id);
    const lessons = steps.map(step => step.lesson);
    expect(lessons).toEqual(orderedTopicLessons(id));
    const parts = TOPIC_START[id]!.parts ?? [{ from: lessons[0]!.id, title: '' }];
    const starts = parts.map(part => lessons.findIndex(l => l.id === part.from));
    expect(starts[0]).toBe(0);
    expect(starts).toEqual([...new Set(starts)].sort((a, b) => a - b));
    const levels = ['beginner', 'intermediate', 'advanced'];
    starts.forEach((from, i) => {
      const ranks = lessons.slice(from, starts[i + 1]).map(l => levels.indexOf(l.level));
      expect(ranks, id).toEqual([...ranks].sort());
    });
    const seen = new Set<string>();
    for (const { lesson, prep } of steps) {
      for (const l of prep) {
        expect(lessons).not.toContain(l);
        expect(seen.has(l.id)).toBe(false);
        seen.add(l.id);
      }
      for (const p of lesson.prerequisites) expect(seen.has(p), `${p} before ${lesson.id}`).toBe(true);
      seen.add(lesson.id);
    }
  });
});
