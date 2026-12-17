import { describe, expect, it } from 'vitest';
import type { LessonContent } from '../content/schema';
import { optionOrder, questionProblems, type QuizQuestion } from '../platform/quiz/quiz';
import { ASSESSMENTS } from './assessments';
import { CAREER_PATHS } from './careers';
import { assessmentPool, drawQuestions, QUESTION_BANK, shuffleOptions } from './assessmentBank';
import { assessmentSpec } from '../platform/progress/catalogue';
import { TOPICS } from './topics';

const lessons = import.meta.glob<LessonContent>('../../content/*/en.json', { eager: true, import: 'default' });

function displayedQuestions(questions: readonly QuizQuestion[]) {
  return questions.map((q) => {
    const order = optionOrder(q);
    return { options: order.map((i) => q.options[i]!), correct: q.correct.map((i) => order.indexOf(i)) };
  });
}

// A guesser knows only the displayed position or length. Split weight among tied longest options.
function guessRates(questions: readonly { options: string[]; correct: number[] }[]) {
  const single = questions.filter((q) => q.correct.length === 1 && q.options.length === 4);
  const positions = [0, 0, 0, 0];
  let longest = 0;
  for (const q of single) {
    const correct = q.correct[0]!;
    positions[correct] = (positions[correct] ?? 0) + 1;
    const lengths = q.options.map((o) => o.length);
    const maxLength = Math.max(...lengths);
    if (lengths[correct] === maxLength) longest += 1 / lengths.filter((length) => length === maxLength).length;
  }
  return { count: single.length, longest: longest / single.length, positions: positions.map((n) => n / single.length) };
}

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
    const pool = assessmentPool(a);
    expect(pool.length).toBeGreaterThanOrEqual(a.count);
    const topics: Record<string, number> = {};
    for (const q of pool) topics[q.topic] = (topics[q.topic] ?? 0) + 1;
    expect(assessmentSpec(a.id)).toEqual({ total: a.count, topics });
  });
  it('lesson display order and wording avoid a strong position or length cue', () => {
    const questions = Object.values(lessons).flatMap((lesson) => lesson.quiz ?? []);
    const rates = guessRates(displayedQuestions(questions));
    expect(rates.count).toBeGreaterThan(500);
    expect(rates.longest).toBeLessThan(0.29);
    for (const rate of rates.positions) expect(rate).toBeCloseTo(0.25, 1);
  });

  it('assessment draws avoid a strong position or length cue', () => {
    const draws = ASSESSMENTS.flatMap((assessment) => [42, 97, 183, 271, 556, 839].flatMap((seed) => drawQuestions(assessment, seed)));
    const rates = guessRates(displayedQuestions(draws));
    expect(rates.count).toBeGreaterThan(2_000);
    expect(rates.longest).toBeLessThan(0.30);
    for (const rate of rates.positions) expect(rate).toBeCloseTo(0.25, 1);
  });

  it('inference engineering draws questions only from its serving and attention lessons', () => {
    const inference = ASSESSMENTS.find((a) => a.id === 'inference-engineering')!;
    const questions = assessmentPool(inference);
    expect(new Set(questions.map((q) => q.source.lessonId))).toEqual(new Set(['llm-inference-serving', 'attention-transformers']));
    expect(drawQuestions(inference, 1)).toHaveLength(8);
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
  it('keeps explanations with the selected option after an assessment reshuffles choices', () => {
    const authored = QUESTION_BANK.filter(q => q.optionFeedback);
    expect(authored.length).toBeGreaterThanOrEqual(37);
    for (const q of authored) {
      const shuffled = shuffleOptions(q, 123);
      expect(questionProblems(shuffled)).toEqual([]);
      shuffled.options.forEach((option, i) => {
        expect(shuffled.optionFeedback?.[i]).toBe(q.optionFeedback?.[q.options.indexOf(option)]);
      });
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

describe('focused assessments after the 418716dd retest', () => {
  it.each(['aws', 'azure', 'etl-testing', 'selenium', 'cypress', 'jenkins', 'spark', 'power-bi'])('%s asks 15 distinct questions with targeted review links', id => {
    const assessment = ASSESSMENTS.find(a => a.id === id)!;
    const draw = drawQuestions(assessment, 123);
    expect(draw).toHaveLength(15);
    expect(new Set(draw.map(q => q.prompt)).size).toEqual(15);
    for (const q of draw) {
      expect(q.source.lessonId ?? q.source.labId).toEqual(assessment.labId ?? id);
      expect(q.explanation.trim().length).toBeGreaterThan(28);
    }
    const longest = draw.filter(q => q.options[q.correct[0]!]!.length > Math.max(...q.options.filter((_,i) => !q.correct.includes(i)).map(s => s.length)));
    expect(longest.length).toBeLessThanOrEqual(7);
  });
});
