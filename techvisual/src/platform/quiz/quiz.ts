/**
 * Quiz engine (pure). Questions are multiple choice with one or more correct
 * options. Grading is deterministic: an answer is correct only when the
 * selected set equals the correct set exactly. Subjective answers (interviews,
 * assignments) are never auto-graded; they use rubrics instead.
 */

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  /** Indexes of the correct options. More than one makes it "select all that apply". */
  correct: number[];
  /** Why the correct answer is correct (and, ideally, why the others are not). */
  explanation: string;
  /** Why each distractor fails, keyed by its original index before display shuffling. */
  optionFeedback?: Record<number, string>;
  /** Topic id for weak-area analysis. */
  topic?: string;
  /** Evidence shown with the question (for example command output), as preformatted lines. */
  context?: string[];
}

export type Answers = Record<string, number[]>;

export interface QuestionResult {
  id: string;
  correct: boolean;
  selected: number[];
}

export interface QuizResult {
  score: number;
  total: number;
  results: QuestionResult[];
  byTopic: Record<string, { correct: number; total: number }>;
}

export const isMulti = (q: QuizQuestion) => q.correct.length > 1;

const sameSet = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((x) => b.includes(x));

export function gradeQuiz(questions: readonly QuizQuestion[], answers: Answers): QuizResult {
  const byTopic: QuizResult['byTopic'] = {};
  const results = questions.map((q) => {
    const selected = [...new Set(answers[q.id] ?? [])].filter((i) => i >= 0 && i < q.options.length);
    const correct = sameSet(selected, q.correct);
    if (q.topic) {
      const t = (byTopic[q.topic] ??= { correct: 0, total: 0 });
      t.total++;
      if (correct) t.correct++;
    }
    return { id: q.id, correct, selected };
  });
  return { score: results.filter((r) => r.correct).length, total: questions.length, results, byTopic };
}

/** Toggle an option in the learner's answer (radio behaviour for single-answer questions). */
export function selectOption(answers: Answers, q: QuizQuestion, index: number): Answers {
  const current = answers[q.id] ?? [];
  const next = isMulti(q) ? (current.includes(index) ? current.filter((i) => i !== index) : [...current, index].sort()) : [index];
  return { ...answers, [q.id]: next };
}

/** Structural problems with a question (used by content tests). */
export function questionProblems(q: QuizQuestion): string[] {
  const problems: string[] = [];
  if (!q.prompt.trim()) problems.push('empty prompt');
  if (q.options.length < 2) problems.push('fewer than two options');
  if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== q.options.length) problems.push('duplicate options');
  if (q.correct.length === 0) problems.push('no correct option');
  if (q.correct.some((i) => !Number.isInteger(i) || i < 0 || i >= q.options.length)) problems.push('correct index out of range');
  if (new Set(q.correct).size !== q.correct.length) problems.push('duplicate correct index');
  if (q.explanation.trim().length < 20) problems.push('explanation too short');
  if (q.optionFeedback !== undefined) {
    const wrong = q.options.map((_, i) => i).filter(i => !q.correct.includes(i));
    const reasons = wrong.map(i => q.optionFeedback?.[i]);
    if (Object.keys(q.optionFeedback ?? {}).length !== wrong.length ||
        reasons.some(reason => typeof reason !== 'string' || !reason.trim()) ||
        new Set(reasons).size !== wrong.length) {
      problems.push('supply a distinct reason for each incorrect option');
    }
  }
  return problems;
}

/** Deterministic shuffle (seeded) so an assessment can mix questions repeatably. */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const out = [...items];
  let s = seed >>> 0 || 1;
  const rnd = () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Stable numeric hash of a string (FNV-1a), for seeding display order. */
export function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Display order of a question's options: shuffled, but the same on every
 * visit (seeded by the question id), so the correct answer's position gives
 * nothing away. Answers are still stored and graded by original index.
 */
export const optionOrder = (q: Pick<QuizQuestion, 'id' | 'options'>): number[] =>
  seededShuffle(q.options.map((_, i) => i), hashString(`quiz:${q.id}`));
