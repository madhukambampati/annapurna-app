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

it('submits free text in memory, shares only filters and clears the query when leaving', async () => {
  open('/');
  const marker = 'privatequeryxyz';
  const field = screen.getByTestId('header-search');
  fireEvent.change(field, { target: { value: marker } });
  fireEvent.submit(field.closest('form')!);
  expect(await screen.findByTestId('search-input')).toHaveValue(marker);
  expect(field).toHaveValue('');
  expect(location.pathname + location.search).toBe('/search');
  fireEvent.change(screen.getByTestId('search-kind'), { target: { value: 'lesson' } });
  await waitFor(() => expect(location.search).toBe('?type=lesson'));
  expect(screen.getByTestId('search-input')).toHaveValue(marker);
  expect(JSON.stringify([history.state, document.title, localStorage, sessionStorage])).not.toContain(marker);
  fireEvent.click(screen.getByRole('link', { name: /TechVisual – Home/ }));
  await screen.findByRole('heading', { name: 'Home' });
  fireEvent.submit(field.closest('form')!);
  expect(await screen.findByTestId('search-input')).toHaveValue('');
});

it('can open old bookmarks, then removes the old query without losing the topic', async () => {
  open('/search?q=variabels&topic=programming');
  expect(await screen.findByTestId('search-input')).toHaveValue('variabels');
  await waitFor(() => expect(location.search).toBe('?topic=programming'));
  fireEvent.click(screen.getByTestId('search-suggestion'));
  expect(screen.getByTestId('search-input')).toHaveValue('variables');
  expect(location.search).toBe('?topic=programming');
});
