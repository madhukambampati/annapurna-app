import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import requirements from '../../content/requirements-acceptance-criteria/en.json';
import { questionProblems } from '../platform/quiz/quiz';
import { Quiz } from './Quiz';

afterEach(cleanup);

const questions = [
  { id: 'web', prompt: 'Which is a status code?', options: ['200', 'GET', 'POST'], correct: [0], explanation: '200 indicates a successful request.' },
];

it('leaves focus alone in a lesson until retry, clears grading and focuses the first displayed option', () => {
  const onRetry = vi.fn();
  const onGraded = vi.fn();
  render(<Quiz questions={questions} onRetry={onRetry} onGraded={onGraded} />);
  const first = screen.getAllByRole('radio')[0]!;
  expect(first).not.toHaveFocus();
  fireEvent.click(screen.getByLabelText('200'));
  fireEvent.click(screen.getByTestId('quiz-submit'));
  expect(screen.getByTestId('quiz-result')).toHaveAttribute('data-score', '1');
  fireEvent.click(screen.getByTestId('quiz-retry'));
  expect(onRetry).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId('quiz-result')).not.toBeInTheDocument();
  expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
  expect(screen.getByTestId('quiz-submit')).toBeDisabled();
  expect(first).toHaveFocus();
  fireEvent.click(screen.getByLabelText('GET'));
  fireEvent.click(screen.getByTestId('quiz-submit'));
  expect(onGraded).toHaveBeenCalledTimes(2);
  expect(screen.getByTestId('quiz-result')).toHaveAttribute('data-score', '0');
});

it('starts an assessment on the first displayed option', () => {
  render(<Quiz questions={questions} focusOnStart />);
  expect(screen.getAllByRole('radio')[0]).toHaveFocus();
});

function submitChoices(choices: number[]) {
  choices.forEach((choice, i) => fireEvent.click(screen.getByTestId(`quiz-q-${i}-opt-${choice}`)));
  fireEvent.click(screen.getByTestId('quiz-submit'));
}

it('honours the lesson cutoff, including a passing 4/5 and a failing 3/5', () => {
  render(<Quiz questions={requirements.quiz} requiredScore={4} />);
  submitChoices([3, 0, 0, 0, 0]);
  const result = screen.getByTestId('quiz-result');
  expect(result).toHaveTextContent('You scored 4 out of 5. You passed.');
  expect(result).not.toHaveTextContent(/try again/i);
  expect(screen.getAllByRole('note')[0]).toHaveTextContent('“Fast” gives no time limit.');
  fireEvent.click(screen.getByRole('button', { name: 'Practise again' }));
  submitChoices([3, 1, 0, 0, 0]);
  expect(screen.getByTestId('quiz-result')).toHaveTextContent('You need 4 correct to pass');
  expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled();
});

it('keeps a prior lesson pass distinct from a lower practice score', () => {
  render(<Quiz questions={requirements.quiz} requiredScore={4} previouslyPassed />);
  submitChoices([3, 1, 0, 0, 0]);
  expect(screen.getByTestId('quiz-result')).toHaveTextContent('Your earlier pass still counts.');
});

it('uses the assessment cutoff by default and supports a higher lesson cutoff', () => {
  const ten = Array.from({ length: 10 }, (_, i) => ({ ...questions[0]!, id: String(i) }));
  const { unmount } = render(<Quiz questions={ten} />);
  const choices = [0, 0, 0, 0, 0, 0, 0, 2, 2, 2];
  submitChoices(choices);
  expect(screen.getByTestId('quiz-result')).toHaveTextContent('You passed.');
  unmount();
  render(<Quiz questions={ten} requiredScore={8} />);
  submitChoices(choices);
  expect(screen.getByTestId('quiz-result')).toHaveTextContent('You need 8 correct to pass');
});

it.each([1, 2, 3] as const)('explains only the selected distractor %i after shuffling', choice => {
  render(<Quiz questions={requirements.quiz} />);
  submitChoices(requirements.quiz.map(() => choice));
  requirements.quiz.forEach((q, i) => {
    expect(questionProblems(q)).toEqual([]);
    const note = screen.getAllByRole('note')[i]!;
    expect(note).toHaveTextContent(q.optionFeedback[choice]);
    expect(note).toHaveTextContent(q.explanation);
    expect(note).not.toHaveTextContent(q.optionFeedback[choice === 1 ? 2 : 1]);
  });
});

it('rejects incomplete or repeated explanations for wrong choices', () => {
  const invalidReasons: Record<number, string>[] = [{ 1: 'First' }, { 1: 'First', 2: 'First' }];
  for (const optionFeedback of invalidReasons) {
    expect(questionProblems({ ...questions[0]!, optionFeedback })).toContain('supply a distinct reason for each incorrect option');
  }
});

it('describes the disabled submit control with the remaining count, including after retry', () => {
  render(<Quiz questions={[...questions, { ...questions[0]!, id: 'second' }]} testId="assessment" submitLabel="Submit and score" />);
  const submit = () => screen.getByRole('button', { name: 'Submit and score' });
  expect(submit()).toBeDisabled();
  expect(submit()).toHaveAccessibleDescription('2 questions left to answer');
  fireEvent.click(screen.getByTestId('quiz-q-0-opt-0'));
  expect(submit()).toHaveAccessibleDescription('1 question left to answer');
  fireEvent.click(screen.getByTestId('quiz-q-1-opt-0'));
  expect(submit()).toBeEnabled();
  expect(submit()).not.toHaveAttribute('aria-describedby');
  fireEvent.click(submit());
  fireEvent.click(screen.getByTestId('assessment-retry'));
  expect(submit()).toHaveAccessibleDescription('2 questions left to answer');
});
