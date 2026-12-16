import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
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
