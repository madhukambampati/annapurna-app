import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { AppShell } from '../components/AppShell';
import { I18nProvider } from '../i18n/I18nProvider';
import { clearSearchSession } from '../lib/searchSession';
import { STORAGE_KEYS } from '../lib/storage';
import NotFoundPage from './NotFoundPage';
import SearchPage from './SearchPage';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  clearSearchSession();
  history.replaceState(null, '', '/');
});

function open(path: string) {
  history.replaceState(null, '', path);
  render(
    <BrowserRouter>
      <I18nProvider lang="en">
        <AppShell>
          <Routes>
            <Route path="*" element={<NotFoundPage />} />
            <Route path="/" element={<h1>Home</h1>} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/programming/python" element={<h1>Python</h1>} />
          </Routes>
        </AppShell>
      </I18nProvider>
    </BrowserRouter>,
  );
}

it('opens catalogue results from the missing page without putting the term in the URL or history', async () => {
  open('/nonexistent-page-123');
  const main = within(screen.getByRole('main'));
  const field = main.getByRole('searchbox', { name: 'Search lessons, labs and career paths' });
  const marker = 'C++ & Git #1';
  fireEvent.change(field, { target: { value: '  ' + marker + '  ' } });
  expect(screen.getByTestId('header-search')).toHaveValue('');
  fireEvent.submit(main.getByRole('search'));
  expect(await screen.findByTestId('search-input')).toHaveValue(marker);
  expect(location.pathname + location.search + location.hash).toBe('/search');
  expect(JSON.stringify([history.state, localStorage])).not.toContain(marker);
});

it('names both searches and distinguishes header submissions from live catalogue results', async () => {
  open('/search');
  const site = screen.getByRole('search', { name: 'Site search' });
  const catalogue = screen.getByRole('search', { name: 'Catalogue search and filters' });
  const header = screen.getByRole('combobox', { name: 'Search lessons and resources across TechVisual' });
  const query = screen.getByRole('searchbox', { name: 'Search lessons, labs and career paths' });
  expect(site).toContainElement(header);
  expect(catalogue).toContainElement(query);
  expect(header).toHaveAccessibleDescription(/keeps your filters/);
  expect(screen.getByRole('button', { name: 'Search TechVisual' })).toHaveAccessibleDescription(/keeps your filters/);
  fireEvent.change(query, { target: { value: 'programing' } });
  expect(await screen.findByTestId('search-suggestion')).toHaveTextContent('Did you mean: programming?');
  expect(query).toHaveAccessibleDescription(/results/);
  expect(document.getElementById(query.getAttribute('aria-controls')!)).toContainElement(screen.getByTestId('search-results'));
});

it('ignores a shortcut already handled by an editor or terminal', () => {
  open('/');
  const event = new KeyboardEvent('keydown', { ctrlKey: true, key: 'k', cancelable: true });
  event.preventDefault();
  fireEvent(document, event);
  expect(location.pathname).toBe('/');
});

it('keeps search text in this tab and shares only filters', async () => {
  open('/');
  const field = screen.getByTestId('header-search');
  const marker = 'C++ & Git #1';
  fireEvent.change(field, { target: { value: marker } });
  fireEvent.submit(field.closest('form')!);
  expect(await screen.findByTestId('search-input')).toHaveValue(marker);
  expect(screen.getByTestId('header-search')).toHaveValue('');
  expect(screen.getByRole('combobox', { name: 'Search lessons and resources across TechVisual' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Search TechVisual' })).toBeInTheDocument();
  expect(location.pathname + location.search).toBe('/search');
  fireEvent.change(screen.getByTestId('search-kind'), { target: { value: 'lesson' } });
  await waitFor(() => expect(location.search).toBe('?type=lesson'));
  expect(screen.getByTestId('search-input')).toHaveValue(marker);
  expect(JSON.stringify([location.href, history.state, document.title, localStorage])).not.toContain(marker);
  expect(sessionStorage.getItem(STORAGE_KEYS.search)).toContain(marker);
  fireEvent.click(screen.getByRole('link', { name: /TechVisual – Home/ }));
  await screen.findByRole('heading', { name: 'Home' });
  fireEvent.submit(screen.getByTestId('header-search').closest('form')!);
  expect(await screen.findByTestId('search-input')).toHaveValue('');
});

it('opens old topic bookmarks and keeps the selected technology when accepting a spelling correction', async () => {
  open('/search?q=variabels&topic=programming');
  expect(await screen.findByTestId('search-input')).toHaveValue('variabels');
  await waitFor(() => expect(location.search).toBe('?tech=programming'));
  fireEvent.click(screen.getByTestId('search-suggestion'));
  await waitFor(() => expect(screen.getByTestId('search-input')).toHaveValue('variables'));
  expect(location.search).toBe('?tech=programming');
});

it('ignores unknown filters while preserving real choices and unrelated campaign parameters', async () => {
  open('/search?type=bogus&level=intermediate&tech=missing&utm_source=demo');
  await waitFor(() => expect(location.search).toBe('?level=intermediate&utm_source=demo'));
  expect(screen.getByTestId('search-kind')).toHaveValue('');
  expect(screen.getByTestId('search-level')).toHaveValue('intermediate');
  expect(screen.getByTestId('search-topic')).toHaveValue('');
  expect(screen.getByTestId('search-results')).toBeInTheDocument();
});

it('uses the singular for one match and plural otherwise', async () => {
  open('/search?type=compare&tech=iac');
  expect(await screen.findByRole('heading', { name: '1 result' })).toBeInTheDocument();
  fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'qqqqqqqqqqqq' } });
  expect(await screen.findByRole('heading', { name: '0 results' })).toBeInTheDocument();
  fireEvent.change(screen.getByTestId('search-input'), { target: { value: '' } });
  fireEvent.change(screen.getByTestId('search-topic'), { target: { value: '' } });
  await waitFor(() => expect(screen.getByTestId('search-results').children.length).toBeGreaterThan(1));
  const count = screen.getByTestId('search-results').children.length;
  expect(screen.getByRole('heading', { name: count + ' results' })).toBeInTheDocument();
});

it('bounds and normalizes direct links before using them', async () => {
  open('/search?type=lesson&type=path&level=wrong&tech=git&q=%0A' + 'x'.repeat(140));
  await waitFor(() => expect(location.search).toBe('?type=lesson&tech=git'));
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

it('opens a fresh search without exposing a query from another entry in the same tab', async () => {
  open('/search');
  fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'first search' } });
  expect(sessionStorage.getItem(STORAGE_KEYS.search)).toContain('first search');
  cleanup();
  open('/search');
  expect(await screen.findByTestId('search-input')).toHaveValue('');
  expect(sessionStorage.getItem(STORAGE_KEYS.search)).toBeNull();
});

it('keeps a header submission and changed filters usable when tab storage is blocked', async () => {
  vi.spyOn(window, 'sessionStorage', 'get').mockImplementation(() => {
    throw new DOMException('No storage', 'SecurityError');
  });
  open('/');
  const header = screen.getByTestId('header-search');
  fireEvent.change(header, { target: { value: 'kubernetes' } });
  fireEvent.submit(header.closest('form')!);
  const query = await screen.findByTestId('search-input');
  expect(query).toHaveValue('kubernetes');
  fireEvent.change(query, { target: { value: 'docker' } });
  fireEvent.change(screen.getByTestId('search-kind'), { target: { value: 'lesson' } });
  await waitFor(() => expect(location.search).toBe('?type=lesson'));
  expect(query).toHaveValue('docker');
  expect(JSON.stringify([location.href, history.state, document.title, localStorage])).not.toContain('docker');
});

it('lets the learner explore suggested destinations without submitting a query', async () => {
  open('/');
  const input = screen.getByTestId('header-search');
  expect(input).toHaveAttribute('aria-expanded', 'false');
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: 'kubernetes' } });
  const list = await screen.findByRole('listbox', { name: 'Suggested learning resources' });
  const choices = screen.getAllByRole('option');
  expect(choices).toHaveLength(5);
  expect(input).toHaveAttribute('aria-expanded', 'true');
  expect(input).toHaveAttribute('aria-controls', list.id);
  expect(input).not.toHaveAttribute('aria-activedescendant');
  fireEvent.keyDown(input, { key: 'ArrowDown' });
  expect(input).toHaveAttribute('aria-activedescendant', choices[0]!.id);
  expect(choices[0]).toHaveAttribute('aria-selected', 'true');
  fireEvent.keyDown(input, { key: 'ArrowUp' });
  expect(input).toHaveAttribute('aria-activedescendant', choices.at(-1)!.id);
  fireEvent.change(input, { target: { value: 'zzzzzxxx' } });
  expect(input).not.toHaveAttribute('aria-activedescendant');
  expect(input).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('listbox')).toBeNull();
  expect(sessionStorage.getItem(STORAGE_KEYS.search)).toBeNull();
  expect(location.pathname + location.search).toBe('/');
});

it('clears the suggestions on blur and offers a direct programming course link on refocus', async () => {
  open('/');
  const input = screen.getByTestId('header-search');
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: 'pythn' } });
  const course = { name: /Python programming/ };
  await screen.findByRole('option', course);
  fireEvent.blur(input);
  expect(screen.queryByRole('listbox')).toBeNull();
  fireEvent.focus(input);
  fireEvent.click(await screen.findByRole('option', course));
  await waitFor(() => expect(location.pathname).toBe('/programming/python'));
  expect(location.search).toBe('');
  expect(sessionStorage.getItem(STORAGE_KEYS.search)).toBeNull();
});
