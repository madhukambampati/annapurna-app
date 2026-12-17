/**
 * Assessments: timed-free, multiple-choice checks drawn from a question bank.
 * The bank is built from published material only: published lesson quizzes, dedicated lab questions and a
 * root-cause question for every troubleshooting scenario (with its key
 * evidence). Nothing here is invented separately, so every question links back
 * to where it is taught.
 */
import { practiceQuestions } from './practiceQuestions';
import { specialistQuestions } from './specialistPractice';
import type { LessonContent } from '../content/schema';
import { LESSONS, lessonPath } from '../lessons/registry';
import type { QuizQuestion } from '../platform/quiz/quiz';
import { seededShuffle } from '../platform/quiz/quiz';
import { SCENARIOS, scenarioPath } from './scenarios';
import type { Assessment } from './assessments';

export interface BankQuestion extends QuizQuestion {
  topic: string;
  /** Where the material is taught. */
  source: { title: string; url: string; lessonId?: string; labId?: string };
}

// Give the bundler a separate module identity so it can tree-shake every
// non-quiz field and group the quizzes without loading 137 lesson chunks.
const quizzes = import.meta.glob<LessonContent['quiz']>(['../../content/*/en.json', '!../../content/engine-preview/en.json'], {
  query: '?assessment', eager: true, import: 'quiz',
});

const lessonQuestions: BankQuestion[] = LESSONS.flatMap((l) => {
  const quiz = quizzes[`../../content/${l.id}/en.json`];
  return (quiz ?? []).map((q) => ({ ...q, id: `lesson-${l.id}-${q.id}`, topic: l.topic, source: { title: l.title, url: lessonPath(l), lessonId: l.id } }));
});

const scenarioQuestions: BankQuestion[] = SCENARIOS.map((s) => {
  const key = s.evidence.find((e) => e.key)!;
  const cmd = Array.isArray(key.cmd) ? key.cmd[0]! : key.cmd;
  return {
    id: `scenario-${s.id}`,
    prompt: `Incident: ${s.summary} Given the evidence below, what is the most likely root cause?`,
    context: [`$ ${cmd}`, ...key.out.slice(0, 8)],
    options: s.rootCause.map((c) => c.text),
    correct: [s.rootCause.findIndex((c) => c.correct)],
    explanation: s.rootCause.find((c) => c.correct)!.feedback.replace(/^Correct\.\s*/, ''),
    optionFeedback: Object.fromEntries(s.rootCause.flatMap((c, i) => c.correct ? [] : [[i, c.feedback]])),
    topic: s.topic,
    source: { title: s.title, url: scenarioPath(s) },
  };
});

export const QUESTION_BANK: readonly BankQuestion[] = [...lessonQuestions, ...scenarioQuestions, ...specialistQuestions(), ...practiceQuestions];

export const assessmentPool = (a: Assessment) => QUESTION_BANK.filter((q) => (
  (a.topics.length === 0 || a.topics.includes(q.topic))
  && (q.source.labId === a.labId)
  && (!a.lessonIds || (q.source.lessonId !== undefined && a.lessonIds.includes(q.source.lessonId)))
));

/** The questions for one attempt: a seeded random draw, so an attempt is reproducible from its seed. */
export function drawQuestions(a: Assessment, seed: number): BankQuestion[] {
  return seededShuffle(assessmentPool(a), seed)
    .slice(0, a.count)
    .map((q, n) => shuffleOptions(q, seed + n + 1));
}

/** Keep answer keys and explanations attached to their original choices. */
export function shuffleOptions(q: BankQuestion, seed: number): BankQuestion {
  const order = seededShuffle(q.options.map((_, i) => i), seed);
  const shuffled = { ...q, options: order.map((i) => q.options[i]!), correct: order.flatMap((orig, pos) => (q.correct.includes(orig) ? [pos] : [])) };
  if (q.optionFeedback) {
    shuffled.optionFeedback = {};
    for (const [index, reason] of Object.entries(q.optionFeedback)) {
      shuffled.optionFeedback[order.indexOf(Number(index))] = reason;
    }
  }
  return shuffled;
}
