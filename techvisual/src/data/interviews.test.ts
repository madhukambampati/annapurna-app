import { describe, expect, it } from 'vitest';
import { CAREER_PATHS } from './careers';
import { CATALOG } from './catalog';
import { INTERVIEW_SETS } from './interviews';

describe('interview sets', () => {
  const published = new Set(CATALOG.map((d) => d.key as string));
  it('cover every focus career path', () => {
    for (const p of CAREER_PATHS.filter((x) => x.focus)) expect(INTERVIEW_SETS.some((s) => s.pathId === p.id), p.id).toBe(true);
  });
  it.each(INTERVIEW_SETS.map((s) => [s.pathId, s] as const))('%s questions are complete', (_id, s) => {
    expect(CAREER_PATHS.some((p) => p.id === s.pathId)).toBe(true);
    expect(new Set(s.questions.map((q) => q.id)).size).toBe(s.questions.length);
    expect(s.questions.length).toBeGreaterThanOrEqual(5);
    expect(s.questions.some((q) => q.kind === 'behavioural')).toBe(true);
    expect(s.questions.some((q) => q.kind === 'scenario')).toBe(true);
    for (const q of s.questions) {
      expect(q.id).toMatch(/^[a-z0-9-]+$/);
      expect(q.answer.length).toBeGreaterThan(0);
      expect(q.rubric.length, q.id).toBeGreaterThanOrEqual(3);
      for (const k of q.practice) expect(published.has(k), `${q.id}: ${k}`).toBe(true);
    }
  });
});
