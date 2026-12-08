import { describe, expect, it } from 'vitest';
import { questionProblems } from '../platform/quiz/quiz';
import { ASSESSMENTS } from './assessments';
import { CAREER_PATHS } from './careers';
import { assessmentPool, drawQuestions, QUESTION_BANK, shuffleOptions } from './assessmentBank';
import { TOPICS } from './topics';

describe('assessment question bank', () => {
  it('includes every lesson quiz question and one question per scenario', () => {
    expect(QUESTION_BANK.filter((q) => q.id.startsWith('scenario-')).length).toBe(32);
    expect(QUESTION_BANK.filter((q) => q.id.startsWith('lesson-')).length).toBeGreaterThanOrEqual(60);
    expect(new Set(QUESTION_BANK.map((q) => q.id)).size).toBe(QUESTION_BANK.length);
  });
  it('has only well-formed questions with known topics', () => {
    const topics = new Set(TOPICS.map((t) => t.id));
    for (const q of QUESTION_BANK) {
      expect(questionProblems(q), q.id).toEqual([]);
      expect(topics.has(q.topic), q.id).toBe(true);
    }
  });
  it.each(ASSESSMENTS.map((a) => [a.id, a] as const))('%s has enough questions for an attempt', (_id, a) => {
    expect(assessmentPool(a).length).toBeGreaterThanOrEqual(a.count);
  });
  it('draws are reproducible from the seed and differ between seeds', () => {
    const a = ASSESSMENTS.find((x) => x.id === 'devops')!;
    expect(drawQuestions(a, 42).map((q) => q.id)).toEqual(drawQuestions(a, 42).map((q) => q.id));
    expect(drawQuestions(a, 42).map((q) => q.id)).not.toEqual(drawQuestions(a, 7).map((q) => q.id));
  });
  it('shuffling options keeps the same correct answers', () => {
    for (const q of QUESTION_BANK.slice(0, 40)) {
      const s = shuffleOptions(q, 123);
      expect(s.correct.map((i) => s.options[i]).sort()).toEqual(q.correct.map((i) => q.options[i]).sort());
      expect([...s.options].sort()).toEqual([...q.options].sort());
    }
  });
});

describe('assessments per career path', () => {
  it('every career path has exactly one assessment, and every pathId is a real path', () => {
    for (const p of CAREER_PATHS) expect(ASSESSMENTS.filter((a) => a.pathId === p.id).length, p.id).toBe(1);
    for (const a of ASSESSMENTS) if (a.pathId) expect(CAREER_PATHS.some((p) => p.id === a.pathId), a.id).toBe(true);
  });

  it('completion criteria name the path assessment by its real title', () => {
    for (const p of CAREER_PATHS) {
      const a = ASSESSMENTS.find((x) => x.pathId === p.id)!;
      const line = p.completion.find((c) => /assessment/i.test(c));
      if (line) expect(line.toLowerCase(), p.id).toContain(a.title.toLowerCase());
    }
  });
});
