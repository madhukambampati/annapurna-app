import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { AppShell } from '../components/AppShell';
import { I18nProvider } from '../i18n/I18nProvider';
import SearchPage from './SearchPage';

afterEach(() => {
  cleanup();
  history.replaceState(null, '', '/');
});

function open(path: string) {
  history.replaceState(null, '', path);
  render(
    <BrowserRouter>
      <I18nProvider lang="en">
        <AppShell>
          <Routes>
            <Route path="/" element={<h1>Home</h1>} />
            <Route path="/search" element={<SearchPage />} />
          </Routes>
        </AppShell>
      </I18nProvider>
    </BrowserRouter>,
  );
}

it('shares only the catalogue query and filters without storing a draft in the header', async () => {
  open('/');
  const field = screen.getByTestId('header-search');
  const marker = 'C++ & Git #1';
  fireEvent.change(field, { target: { value: marker } });
  fireEvent.submit(field.closest('form')!);
  expect(await screen.findByTestId('search-input')).toHaveValue(marker);
  expect(screen.getByTestId('header-search')).toHaveValue('');
  expect(screen.getByRole('searchbox', { name: 'Site search' })).toBeInTheDocument();
  expect(location.pathname + location.search).toBe('/search?q=C%2B%2B+%26+Git+%231');
  fireEvent.change(screen.getByTestId('search-kind'), { target: { value: 'lesson' } });
  await waitFor(() => expect(location.search).toBe('?q=C%2B%2B+%26+Git+%231&type=lesson'));
  expect(screen.getByTestId('search-input')).toHaveValue(marker);
  expect(JSON.stringify([history.state, document.title, localStorage, sessionStorage])).not.toContain(marker);
  fireEvent.click(screen.getByRole('link', { name: /TechVisual – Home/ }));
  await screen.findByRole('heading', { name: 'Home' });
  fireEvent.submit(screen.getByTestId('header-search').closest('form')!);
  expect(await screen.findByTestId('search-input')).toHaveValue('');
});

it('opens old topic bookmarks and keeps the selected technology when accepting a spelling correction', async () => {
  open('/search?q=variabels&topic=programming');
  expect(await screen.findByTestId('search-input')).toHaveValue('variabels');
  await waitFor(() => expect(location.search).toBe('?q=variabels&tech=programming'));
  fireEvent.click(screen.getByTestId('search-suggestion'));
  await waitFor(() => expect(screen.getByTestId('search-input')).toHaveValue('variables'));
  expect(location.search).toBe('?q=variables&tech=programming');
});

it('ignores unknown filters while preserving real choices and unrelated campaign parameters', async () => {
  open('/search?type=bogus&level=intermediate&tech=missing&utm_source=demo');
  await waitFor(() => expect(location.search).toBe('?level=intermediate&utm_source=demo'));
  expect(screen.getByTestId('search-kind')).toHaveValue('');
  expect(screen.getByTestId('search-level')).toHaveValue('intermediate');
  expect(screen.getByTestId('search-topic')).toHaveValue('');
  expect(screen.getByTestId('search-results')).toBeInTheDocument();
});

it('bounds and normalizes direct links before using them', async () => {
  open('/search?type=lesson&type=path&level=wrong&tech=git&q=%0A' + 'x'.repeat(140));
  await waitFor(() => expect(location.search).toBe('?type=lesson&tech=git&q=' + 'x'.repeat(100)));
  expect(screen.getByTestId('search-input')).toHaveValue('x'.repeat(100));
  expect(screen.getByTestId('search-kind')).toHaveValue('lesson');
  expect(screen.getByTestId('search-topic')).toHaveValue('git');
});

it('keeps language courses searchable separately from lessons and career paths', async () => {
  open('/search?type=programming&tech=programming&level=beginner');
  const results = await screen.findByTestId('search-results');
  expect(screen.getByTestId('search-kind')).toHaveValue('programming');
  expect([...results.querySelectorAll('a')].map(a => a.pathname)).toEqual([
    '/programming', '/programming/python', '/programming/javascript', '/programming/typescript', '/programming/java', '/programming/rust',
  ]);
  fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'pythn' } });
  expect(await screen.findByTestId('search-suggestion')).toHaveTextContent('python');
  expect(results.querySelector('a')).toHaveAttribute('href', '/programming/python');
  fireEvent.change(screen.getByTestId('search-kind'), { target: { value: 'lesson' } });
  await waitFor(() => expect(results.querySelector('a')).toHaveAttribute('href', '/learn/programming/variables-types-and-memory'));
  expect(results.querySelector('a[href^="/programming"]')).toBeNull();
});
