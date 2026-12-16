import { describe, expect, it } from 'vitest';
import { LESSONS } from '../lessons/registry';
import { COMPARISONS } from './comparisons';
import { TOPICS } from './topics';

describe('comparisons', () => {
  const lessons = new Set(LESSONS.map((l) => l.id));
  const topics = new Set(TOPICS.map((t) => t.id));
  it('have unique ids', () => expect(new Set(COMPARISONS.map((c) => c.id)).size).toBe(COMPARISONS.length));
  it.each(COMPARISONS.map((c) => [c.id, c] as const))('%s is complete', (_id, c) => {
    expect(topics.has(c.topic)).toBe(true);
    expect(c.rows.length).toBeGreaterThanOrEqual(4);
    expect(c.chooseA.length && c.chooseB.length && c.myths.length).toBeTruthy();
    expect(c.references.length).toBeGreaterThan(0);
    for (const r of c.references) expect(r.url).toMatch(/^https:\/\//);
    expect(c.lessons.length).toBeGreaterThan(0);
    for (const l of c.lessons) expect(lessons.has(l)).toBe(true);
    for (const r of c.rows) expect(r.a && r.b && r.criterion).toBeTruthy();
  });
});
