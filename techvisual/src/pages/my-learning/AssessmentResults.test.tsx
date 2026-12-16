import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { I18nProvider } from '../../i18n/I18nProvider';
import { addAssessment, emptyProgress, MAX_ASSESSMENTS, type Progress } from '../../platform/progress/model';
import { progressStore } from '../../platform/progress/store';
import MyLearningPage from './MyLearningPage';

afterEach(() => {
  cleanup();
  progressStore.clearAll();
});

function submit(progress: Progress, id: 'aws' | 'etl-testing', score: number, minute: number) {
  const now = new Date(Date.UTC(2025, 8, 1, 0, minute));
  const topic = id === 'aws' ? 'cloud' : 'data-engineering';
  return addAssessment(progress, {
    id, at: now.toISOString(), score, total: 15, byTopic: { [topic]: { correct: score, total: 15 } },
  }, now);
}

function dashboard(progress: Progress) {
  progressStore.replace(progress);
  render(<MemoryRouter><I18nProvider lang="en"><MyLearningPage /></I18nProvider></MemoryRouter>);
}

it('shows a first unsuccessful attempt even with no XP, quiz score or recent items', () => {
  dashboard(submit(emptyProgress(), 'etl-testing', 0, 0));
  expect(screen.queryByTestId('empty-state')).toBeNull();
  expect(screen.getByTestId('stat-xp')).toHaveTextContent('0');
  expect(screen.getByTestId('stat-quizzes')).toHaveTextContent('0');
  expect(screen.getByTestId('stats')).toHaveTextContent('1 saved assessment attempt');
  const row = screen.getByTestId('assessment-history-etl-testing');
  expect(within(row).getByRole('link')).toHaveAttribute('href', '/assessments/etl-testing');
  expect(row).toHaveTextContent('0 of 15 (0%)');
  expect(row).toHaveTextContent('Not passed yet');
});

it('groups subject attempts, keeps best credit on retakes and sorts by the latest attempt', () => {
  const first = submit(emptyProgress(), 'etl-testing', 15, 0);
  const other = submit(first, 'aws', 9, 1);
  dashboard(submit(other, 'etl-testing', 12, 2));
  expect(screen.getByTestId('stats')).toHaveTextContent('3 saved assessment attempts');
  const rows = within(screen.getByTestId('assessment-results')).getAllByRole('row');
  expect(rows[1]).toHaveTextContent('ETL testing fundamentals');
  expect(within(rows[1]!).getAllByRole('cell').map(c => c.textContent)).toEqual(['2', '12 of 15 (80%)', '15 of 15 (100%)', 'Passed']);
  expect(within(rows[2]!).getAllByRole('cell').map(c => c.textContent)).toEqual(['1', '9 of 15 (60%)', '9 of 15 (60%)', 'Not passed yet']);
});

it('preserves the archived best and describes saved counts once older attempts roll off', () => {
  let p = submit(emptyProgress(), 'etl-testing', 15, 0);
  p = submit(p, 'etl-testing', 4, 1);
  for (let n = 0; n < MAX_ASSESSMENTS; n++) p = submit(p, 'aws', 10, n + 2);
  dashboard(p);
  expect(screen.getByTestId('stat-assessments')).toHaveTextContent(String(MAX_ASSESSMENTS + 1));
  expect(screen.getByTestId('assessment-results')).toHaveTextContent('Older attempts may no longer be saved');
  const etl = screen.getByTestId('assessment-history-etl-testing');
  expect(within(etl).getAllByRole('cell').map(c => c.textContent)).toEqual(['1', 'Only the earlier best is saved', '15 of 15 (100%)', 'Passed']);
});
