import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { commandPracticeFor } from '../data/commandLabs';
import { STORAGE_KEYS } from '../lib/storage';
import CommitPractice from './CommitPractice';
import JoinPractice from './JoinPractice';

afterEach(cleanup);

it('keeps the first practice specific and the follow-up labs available', () => {
  expect(commandPracticeFor('sql-tables-joins')?.inline).toBe('join');
  expect(commandPracticeFor('git-commits-history')?.inline).toBe('commit');
  expect(commandPracticeFor('sql-indexes-query-plans')?.id).toBe('database');
  expect(commandPracticeFor('sql-indexes-query-plans')?.inline).toBeUndefined();
  expect(commandPracticeFor('git-branches-merging')?.id).toBe('git');
  expect(commandPracticeFor('git-branches-merging')?.inline).toBeUndefined();
});

it('runs both joins, explains unmatched orders and requires two different results', () => {
  const complete = vi.fn();
  render(<JoinPractice onComplete={complete} />);
  const run = (value: string) => {
    fireEvent.change(screen.getByLabelText('SQL JOIN clause'), { target: { value } });
    fireEvent.click(screen.getByRole('button', { name: 'Run query' }));
  };
  run('JOIN orders ON customers.id = orders.id');
  expect(screen.getByRole('status')).toHaveTextContent('find its owner');
  expect(screen.queryByRole('table')).toBeNull();
  run('JOIN orders ON customers.id = orders.customer_id');
  const result = within(screen.getByRole('table'));
  expect(result.getAllByText('Asha')).toHaveLength(2);
  expect(result.queryByText('Chen')).toBeNull();
  run('inner join orders on orders.customer_id=customers.id;');
  expect(complete).not.toHaveBeenCalled();
  run('LEFT JOIN orders ON customers.id = orders.customer_id');
  expect(result.getByText('Chen')).toBeVisible();
  expect(result.getAllByText('NULL')).toHaveLength(2);
  expect(screen.getByRole('status')).toHaveTextContent('Practice complete');
  expect(complete).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByText('Reset practice'));
  expect(screen.queryByRole('table')).toBeNull();
  run('left outer join orders on customers.id = orders.customer_id');
  expect(screen.getByRole('status')).toHaveTextContent('Start the line with INNER JOIN');
  run('JOIN orders ON customers.id=orders.customer_id; DROP TABLE orders');
  expect(screen.queryByRole('table')).toBeNull();
  expect(complete).toHaveBeenCalledOnce();
});

it('starts with an edited file and commits only after staging, separate from saved Git work', () => {
  const complete = vi.fn();
  const saved = localStorage.getItem(STORAGE_KEYS.git);
  render(<CommitPractice onComplete={complete} />);
  const run = (value: string) => {
    fireEvent.change(screen.getByLabelText('Git command'), { target: { value } });
    fireEvent.click(screen.getByRole('button', { name: 'Run command' }));
  };
  expect(screen.getAllByText('Missing')).toHaveLength(2);
  run('git commit -m "Too soon"');
  expect(screen.getByRole('status')).toHaveTextContent('Stage README.md');
  run('git add price.py');
  expect(screen.getByRole('status')).toHaveTextContent('That file has no new lines');
  run('git add README.md');
  expect(screen.getAllByText('Missing')).toHaveLength(1);
  run('git diff --staged');
  expect(screen.getByRole('status')).toHaveTextContent('+Run tests with pytest');
  run('git commit -m "No closing quote');
  expect(screen.getByRole('status')).toHaveTextContent('Close the quote');
  expect(complete).not.toHaveBeenCalled();
  run('git commit -m "Explain tests"');
  expect(screen.queryByText('Missing')).toBeNull();
  expect(screen.getByRole('status')).toHaveTextContent('Practice complete');
  run('git log --oneline');
  expect(screen.getByRole('status')).toHaveTextContent('Explain tests');
  run('git add README.md');
  expect(screen.getByRole('status')).toHaveTextContent('already saved');
  expect(complete).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByText('Reset practice'));
  expect(screen.getAllByText('Missing')).toHaveLength(2);
  expect(localStorage.getItem(STORAGE_KEYS.git)).toBe(saved);
});
