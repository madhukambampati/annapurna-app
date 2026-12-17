import { lazy } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { I18nProvider } from '../i18n/I18nProvider';
import { useDocumentHead } from '../lib/useDocumentHead';
import { AppShell } from './AppShell';

const lesson = '/learn/testing/test-case-design-techniques';
const lab = '/labs/map-refunds';

function Lesson() {
  useDocumentHead({ title: 'Test design', description: 'Testing', path: lesson });
  return <>
    <h1>Test design</h1>
    <input aria-label="Practice input" />
    <Link to="#quiz">Quiz</Link>
    <Link to="?view=example">Example</Link>
    <Link to={lab}>Continue</Link>
  </>;
}

function Lab() {
  useDocumentHead({ title: 'Map refunds', description: 'Practice', path: lab });
  return <h1>Map refunds</h1>;
}

function setup(entry = lesson) {
  let resolve!: (value: { default: typeof Lab }) => void;
  const chunk = new Promise<{ default: typeof Lab }>(done => { resolve = done; });
  const DelayedLab = lazy(() => chunk);
  render(
    <MemoryRouter initialEntries={[entry]}>
      <I18nProvider lang="en">
        <AppShell>
          <Routes>
            <Route path={lesson} element={<Lesson />} />
            <Route path={lab} element={<DelayedLab />} />
          </Routes>
        </AppShell>
      </I18nProvider>
    </MemoryRouter>,
  );
  return () => act(async () => {
    resolve({ default: Lab });
    await chunk;
  });
}

afterEach(() => {
  cleanup();
  document.getElementById('first-read')?.remove();
  delete document.documentElement.dataset.opening;
  document.head.querySelectorAll('[data-managed]').forEach(tag => tag.remove());
  document.title = '';
});

it('retains lesson state on hash and query changes but removes the lesson as a lab loads', async () => {
  const finish = setup();
  const field = screen.getByLabelText('Practice input');
  fireEvent.change(field, { target: { value: 'draft' } });
  for (const label of ['Quiz', 'Example']) {
    fireEvent.click(screen.getByRole('link', { name: label }));
    expect(screen.getByLabelText('Practice input')).toHaveValue('draft');
  }
  expect(document.title).toBe('Test design');
  fireEvent.click(screen.getByRole('link', { name: 'Continue' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Loading');
  expect(field).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Interactive labs');
  expect(document.title).toContain('Interactive labs');
  expect(document.title).toContain('Loading');
  await finish();
  expect(screen.getByRole('heading', { name: 'Map refunds' })).toBeVisible();
  expect(document.title).toBe('Map refunds');
});

it('a pending initial route leaves its prerendered title intact', async () => {
  document.title = 'Server title';
  const opening = document.createElement('div');
  opening.id = 'first-read';
  document.body.append(opening);
  document.documentElement.dataset.opening = '';
  const finish = setup(lab);
  expect(screen.getByRole('status')).toHaveTextContent('Loading');
  expect(document.title).toBe('Server title');
  expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
  await finish();
  expect(document.title).toBe('Map refunds');
});
