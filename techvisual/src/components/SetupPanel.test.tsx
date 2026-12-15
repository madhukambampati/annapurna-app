import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import variables from '../../content/variables-types-memory/en.json';
import type { LessonContent } from '../content/schema';
import { I18nProvider } from '../i18n/I18nProvider';
import { SetupPanel, type SetupTarget } from './SetupPanel';

afterEach(cleanup);

function show(target: SetupTarget) {
  render(
    <MemoryRouter initialEntries={['/practice']}>
      <I18nProvider lang="en">
        <SetupPanel {...target} />
      </I18nProvider>
    </MemoryRouter>,
  );
  const summary = screen.getByText('Try it here or set up locally');
  expect(screen.queryByText('On your computer · optional')).not.toBeInTheDocument();
  fireEvent.click(summary);
  expect(screen.getByText('You can finish without installing anything.')).toBeVisible();
  return screen.getByRole('link', { name: 'Practise in this browser' });
}

describe('optional local practice', () => {
  it('opens the lesson experiment first and adapts local instructions to the selected system', async () => {
    const browser = show({ kind: 'lesson', id: 'variables-types-memory', content: variables as LessonContent });
    expect(browser).toHaveAttribute('href', '/practice#experiment');
    expect(await screen.findByText('python3 demo.py')).toBeVisible();
    fireEvent.change(screen.getByLabelText('Show commands for'), { target: { value: 'windows' } });
    expect(screen.getByText('py demo.py')).toBeVisible();
  });

  it('links to the project activity without requiring any terminal commands', async () => {
    const browser = show({ kind: 'project', id: 'ticket-priority' });
    expect(browser).toHaveAttribute('href', '/labs/structure-workbench');
    expect(await screen.findByText('python3 ticket-priority.py')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Review project steps' })).toHaveAttribute('href', '/practice#steps-heading');
  });
});
