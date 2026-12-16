import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { ASSESSMENTS } from '../../data/assessments';
import { findDoc } from '../../data/catalog';
import { LEVELS } from '../../data/types';
import { I18nProvider } from '../../i18n/I18nProvider';
import AssessmentsPage from './AssessmentsPage';

afterEach(cleanup);

it('filters assessments by the same level as their catalogue entry and shows the correct badge', () => {
  render(<MemoryRouter initialEntries={['/assessments?level=invalid']}><I18nProvider lang="en"><AssessmentsPage /></I18nProvider></MemoryRouter>);
  const filter = screen.getByRole('combobox', { name: 'Difficulty' });
  const list = within(screen.getByTestId('assessment-list'));
  expect(filter).toHaveValue('');
  expect(list.getAllByRole('listitem')).toHaveLength(ASSESSMENTS.length);
  for (const level of LEVELS) {
    const expected = ASSESSMENTS.filter(a => a.level === level);
    expect(expected.length).toBeGreaterThan(0);
    fireEvent.change(filter, { target: { value: level } });
    expect(list.getAllByRole('listitem')).toHaveLength(expected.length);
    for (const a of expected) {
      expect(list.getByTestId('assessment-card-' + a.id)).toHaveTextContent(new RegExp(level, 'i'));
      expect(findDoc('assessment:' + a.id)?.level).toBe(level);
    }
  }
  fireEvent.change(filter, { target: { value: '' } });
  expect(list.getAllByRole('listitem')).toHaveLength(ASSESSMENTS.length);
});
