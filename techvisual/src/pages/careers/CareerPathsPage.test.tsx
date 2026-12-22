import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { CAREER_PATHS } from '../../data/careers';
import { I18nProvider } from '../../i18n/I18nProvider';
import CareerPathsPage from './CareerPathsPage';

function openDirectory() {
  render(<MemoryRouter><I18nProvider lang="en"><CareerPathsPage/></I18nProvider></MemoryRouter>);
  return screen.getByRole('searchbox', { name: 'Search career paths by role or tool' });
}

describe('career discovery', () => {
  it('leads with manual QA when searching for a testing role from scratch', () => {
    const input = openDirectory();
    for (const value of ['tester', 'testing', 'fresher', 'how to become a software tester']) {
      fireEvent.change(input, { target: { value } });
      expect(screen.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent('Software QA Engineer');
    }
    fireEvent.change(input, { target: { value: 'ETL tester' } });
    expect(screen.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent('ETL Testing');
  });

  it('combines interest with a private search, announces counts and lets learners start over', () => {
    const input = openDirectory();
    const marker = 'private-query-418';
    fireEvent.change(input, { target: { value: 'Power BI' } });
    expect(screen.getByRole('heading', { name: 'Matching paths (1)' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Data Analyst' })).toHaveAttribute('href', '/career-paths/data-analyst');
    fireEvent.click(screen.getByRole('button', { name: 'Find mistakes' }));
    expect(screen.getByText('No matching career paths')).toBeVisible();
    fireEvent.change(input, { target: { value: marker } });
    expect(document.title + location.href + JSON.stringify(localStorage)).not.toContain(marker);
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(CAREER_PATHS.length);
  });

  it('can clear an acronym without losing the active interest', () => {
    const input = openDirectory();
    fireEvent.click(screen.getByRole('button', { name: 'Keep services running' }));
    fireEvent.change(input, { target: { value: 'SRE' } });
    expect(screen.getByRole('link', { name: 'Site Reliability Engineer' })).toBeVisible();
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Keep services running' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('link', { name: 'AI Engineer' })).toBeNull();
  });
});

it('finds a specialization by role name without replacing the original career', () => {
  const input = openDirectory();
  fireEvent.change(input, { target: { value: 'LLMOps' } });
  expect(screen.getByRole('link', { name: 'LLMOps Engineer specialization' })).toHaveAttribute('href', '/specializations/llmops');
  expect(screen.queryByText('No matching career paths')).toBeNull();
  fireEvent.change(input, { target: { value: 'Site Reliability Engineer' } });
  expect(screen.getByRole('link', {name: 'Site Reliability Engineer'})).toHaveAttribute('href', '/career-paths/sre');
  expect(screen.getByRole('link', {name: 'Site Reliability Engineer specialization'})).toHaveAttribute('href', '/specializations/sre');
});
