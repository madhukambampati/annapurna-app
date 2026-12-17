import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { hasCommandPractice } from '../../data/commandLabs';
import { LABS } from '../../data/labs';
import { LEVELS } from '../../data/types';
import { I18nProvider } from '../../i18n/I18nProvider';
import LabsPage from './LabsPage';

afterEach(cleanup);

it('offers a beginner-first directory and combines difficulty with guided command practice', () => {
  render(<MemoryRouter><I18nProvider lang="en"><LabsPage /></I18nProvider></MemoryRouter>);
  const cards = () => screen.queryAllByTestId(/^lab-card-/).map(card => card.dataset.testid?.slice('lab-card-'.length));
  const level = screen.getByRole('combobox', { name: 'Difficulty' });
  const guided = screen.getByRole('checkbox', { name: /guided command/ });
  const ordered = LEVELS.flatMap(value => LABS.filter(lab => lab.level === value));
  expect(cards()).toEqual(ordered.map(lab => lab.id));
  fireEvent.change(level, { target: { value: 'beginner' } });
  const beginner = LABS.filter(lab => lab.level === 'beginner').map(lab => lab.id);
  expect(cards()).toEqual(beginner);
  fireEvent.click(guided);
  expect(cards()).toEqual(beginner.filter(hasCommandPractice));
  fireEvent.change(level, { target: { value: 'advanced' } });
  expect(cards()).toEqual([]);
  expect(screen.getByText(/No labs match both filters/)).toBeVisible();
  fireEvent.click(guided);
  expect(cards()).toEqual(LABS.filter(lab => lab.level === 'advanced').map(lab => lab.id));
});
