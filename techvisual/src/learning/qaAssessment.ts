export const QA_QUESTIONS = [
  { id: 'reproduction', answer: 1 },
  { id: 'isolation', answer: 2 },
  { id: 'release', answer: 0 },
] as const;

export type QuestionId = typeof QA_QUESTIONS[number]['id'];

export function gradeQa(answers: Partial<Record<QuestionId, number>>) {
  const answered = QA_QUESTIONS.filter(({ id }) => answers[id] !== undefined).length;
  return {
    submitted: answered === QA_QUESTIONS.length,
    correct: QA_QUESTIONS.filter(({ id, answer }) => answers[id] === answer).map(({ id }) => id),
  };
}
