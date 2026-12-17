import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { BookmarkButton } from '../../components/ui';
import { I18nProvider } from '../../i18n/I18nProvider';
import * as download from '../../lib/downloadProgress';
import { LAB_STORAGE_KEYS, storage, STORAGE_KEYS } from '../../lib/storage';
import { emptyProgress, exportProgress, localDay, setCareerPath, startRoadmap, toggleBookmark } from '../../platform/progress/model';
import { createProgressStore, progressStore } from '../../platform/progress/store';
import RootLayout from '../RootLayout';
import MyLearningPage from './MyLearningPage';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  progressStore.clearAll();
});

const backup = exportProgress(setCareerPath(emptyProgress(), 'devops'), new Date());
const click = (id: string) => fireEvent.click(screen.getByTestId(id));
const choose = (text = async () => backup) =>
  fireEvent.change(screen.getByTestId('import-file'), { target: { files: [{ size: backup.length, text }] } });
const dashboard = () => render(<MemoryRouter><I18nProvider lang="en"><MyLearningPage /></I18nProvider></MemoryRouter>);
const denyWrites = () => vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
  throw new DOMException('Full', 'QuotaExceededError');
});

it('shows an active path without asking its learner to choose a path or implying a follow', () => {
  const p = startRoadmap(emptyProgress(), 'qa-engineer');
  p.activityDays = [localDay(new Date())];
  progressStore.replace(p);
  dashboard();
  expect(screen.getByTestId('studying-path')).toHaveTextContent('Software QA Engineer');
  expect(screen.getByText(/Following is optional/)).toHaveTextContent('Bookmark saves a link');
  expect(screen.queryByText(/You are not following a path/)).toBeNull();
  expect(screen.queryByTestId('my-path')).toBeNull();
  expect(screen.getByText(/1 active day ·/)).toBeVisible();
  expect(progressStore.get().careerPath).toBeUndefined();
});

it('distinguishes the path being studied from the one followed', () => {
  progressStore.replace(startRoadmap(setCareerPath(emptyProgress(), 'devops'), 'qa-engineer'));
  dashboard();
  expect(screen.getByTestId('studying-path')).toHaveTextContent('Software QA Engineer');
  expect(screen.getByTestId('my-path')).toHaveTextContent('Following DevOps Engineer as your main path');
  expect(screen.getByText(/0 active days ·/)).toBeVisible();
});

it('keeps the prior record, workspace and current tab intact when a restore exceeds quota', async () => {
  const previous = toggleBookmark(emptyProgress(), 'lesson:rag');
  progressStore.replace(previous);
  storage.set(STORAGE_KEYS.terraform, 'saved-plan');
  storage.set(STORAGE_KEYS.git, 'saved-branch');
  dashboard();
  const writes = denyWrites();
  choose();
  await screen.findByTestId('import-confirm');
  click('import-replace');
  expect(screen.getByTestId('data-message')).toHaveTextContent('Could not save');
  expect(progressStore.get()).toEqual(previous);
  expect(createProgressStore(storage).get()).toEqual(previous);
  expect(storage.get(STORAGE_KEYS.terraform)).toBe('saved-plan');
  expect(storage.get(STORAGE_KEYS.git)).toBe('saved-branch');

  writes.mockRestore();
  choose();
  await screen.findByTestId('import-confirm');
  click('import-replace');
  expect(createProgressStore(storage).get().careerPath).toBe('devops');
  expect(storage.get(STORAGE_KEYS.terraform)).toBeNull();
  expect(storage.get(STORAGE_KEYS.git)).toBeNull();
  expect(screen.getByTestId('data-message')).toHaveTextContent('Progress imported.');
});

it.each(Object.values(LAB_STORAGE_KEYS))('reports a successful restore with blocked %s cleanup', async key => {
  storage.set(key, 'saved-work');
  dashboard();
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {});
  choose();
  await screen.findByTestId('import-confirm');
  click('import-replace');
  expect(createProgressStore(storage).get().careerPath).toBe('devops');
  expect(storage.get(key)).toBe('saved-work');
  expect(screen.getByTestId('data-message')).toHaveTextContent('could not confirm removal');
});

it('refuses future activity before showing a replacement prompt', async () => {
  progressStore.replace(toggleBookmark(emptyProgress(), 'lesson:rag'));
  dashboard();
  choose(async () => exportProgress({ ...emptyProgress(), activityDays: ['9999-12-31'] }, new Date()));
  await screen.findByText(/invalid scores, dates or activities/);
  expect(screen.queryByTestId('import-confirm')).toBeNull();
  expect(createProgressStore(storage).get().bookmarks).toEqual(['lesson:rag']);
});

it('warns on the first failed bookmark and offers a current export until saving works', () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const saveCopy = vi.spyOn(download, 'downloadProgress').mockImplementation(() => {});
  render(<MemoryRouter initialEntries={['/learn/ai/rag']}>
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/learn/ai/rag" element={<BookmarkButton itemKey="lesson:rag" label="RAG" />} />
      </Route>
    </Routes>
  </MemoryRouter>);
  expect(screen.queryByTestId('storage-warning')).toBeNull();
  const writes = denyWrites();
  click('bookmark');
  expect(screen.getByRole('alert')).toHaveTextContent('before reloading');
  fireEvent.click(screen.getByRole('button', { name: 'Export a copy' }));
  expect(saveCopy).toHaveBeenCalledWith(expect.objectContaining({ bookmarks: ['lesson:rag'] }));
  expect(storage.get(STORAGE_KEYS.progress)).toBeNull();
  writes.mockRestore();
  click('bookmark');
  expect(screen.queryByTestId('storage-warning')).toBeNull();
  expect(createProgressStore(storage).get().bookmarks).toEqual([]);
});

it('warns on denied deletion, shows remaining progress and still attempts other keys', () => {
  progressStore.replace(toggleBookmark(emptyProgress(), 'lesson:rag'));
  storage.set(STORAGE_KEYS.terraform, 'saved-plan');
  const remove = Storage.prototype.removeItem;
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(function (this: Storage, key) {
    if (key === STORAGE_KEYS.progress) throw new DOMException('Blocked', 'SecurityError');
    remove.call(this, key);
  });
  dashboard();
  click('reset-progress');
  click('reset-confirm-yes');
  expect(screen.getByTestId('data-message')).toHaveTextContent('clear this site’s data');
  expect(screen.getByTestId('bookmarks')).toBeInTheDocument();
  expect(createProgressStore(storage).get().bookmarks).toEqual(['lesson:rag']);
  expect(storage.get(STORAGE_KEYS.terraform)).toBeNull();
});

it('cancels pending imports on reset and explains what happens to downloads', async () => {
  storage.set(STORAGE_KEYS.language, 'te');
  storage.set(STORAGE_KEYS.git, 'saved-branch');
  window.sessionStorage.setItem(STORAGE_KEYS.search, 'private query');
  dashboard();
  choose();
  await screen.findByTestId('import-confirm');
  click('reset-progress');
  expect(screen.queryByTestId('import-confirm')).toBeNull();
  expect(screen.getByText(/Offline lessons, optional model files/)).toBeVisible();
  click('reset-confirm-yes');
  expect(screen.getByTestId('data-message')).toHaveTextContent('were deleted');
  expect(storage.get(STORAGE_KEYS.language)).toBeNull();
  expect(storage.get(STORAGE_KEYS.git)).toBeNull();
  expect(window.sessionStorage.getItem(STORAGE_KEYS.search)).toBeNull();
});

it('offers the damaged original before deletion, even after a failed download', () => {
  const raw = '  {"version":2,"private":"<b>private-marker</b>"\r\n';
  storage.set(STORAGE_KEYS.progress, raw);
  window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEYS.progress }));
  const saveCopy = vi.spyOn(download, 'downloadRawProgress')
    .mockImplementationOnce(() => { throw new Error('Download blocked'); })
    .mockImplementation(() => {});
  dashboard();
  expect(document.body.innerHTML).not.toContain('private-marker');
  click('download-raw-progress');
  expect(screen.getByText(/download could not start/)).toBeVisible();
  expect(storage.get(STORAGE_KEYS.damagedProgress)).toBe(raw);
  click('reset-progress');
  expect(screen.getByTestId('reset-confirm')).toHaveTextContent('download the raw backup');
  click('download-raw-progress');
  expect(saveCopy).toHaveBeenLastCalledWith(raw);
  expect(screen.getByText(/Check your downloads/)).toBeVisible();
  expect(storage.get(STORAGE_KEYS.damagedProgress)).toBe(raw);
  click('reset-confirm-yes');
  expect(screen.queryByTestId('download-raw-progress')).toBeNull();
  expect(storage.get(STORAGE_KEYS.damagedProgress)).toBeNull();
});

it('reports a partial deletion if the browser blocks removal of the tab’s search', () => {
  window.sessionStorage.setItem(STORAGE_KEYS.search, 'private query');
  progressStore.replace(toggleBookmark(emptyProgress(), 'lesson:rag'));
  const remove = Storage.prototype.removeItem;
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(function (this: Storage, key) {
    if (this === window.sessionStorage && key === STORAGE_KEYS.search) throw new DOMException('Blocked', 'SecurityError');
    remove.call(this, key);
  });
  dashboard();
  click('reset-progress');
  click('reset-confirm-yes');
  expect(screen.getByTestId('data-message')).toHaveTextContent('Could not confirm complete deletion');
  expect(storage.get(STORAGE_KEYS.progress)).toBeNull();
  expect(window.sessionStorage.getItem(STORAGE_KEYS.search)).toBe('private query');
  window.sessionStorage.clear();
});

it('announces a repaired save without a dialog and clears the notice on an explicit restore', async () => {
  storage.set(STORAGE_KEYS.progress, '{"version":2,"careerPath":"devops","quizzes":false}');
  window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEYS.progress }));
  dashboard();
  const notice = screen.getByTestId('progress-recovery');
  expect(notice).toHaveAttribute('role', 'status');
  expect(notice).toHaveTextContent('recovered');
  expect(screen.getByTestId('my-path')).toHaveTextContent('DevOps');
  expect(screen.queryByRole('alertdialog')).toBeNull();
  choose();
  await screen.findByTestId('import-confirm');
  click('import-replace');
  expect(screen.queryByTestId('progress-recovery')).toBeNull();
  expect(screen.getByTestId('download-raw-progress')).toBeVisible();
});

it('ignores a file read that finishes after the learner confirms deletion', async () => {
  dashboard();
  let finish!: (text: string) => void;
  choose(() => new Promise(resolve => { finish = resolve; }));
  click('reset-progress');
  click('reset-confirm-yes');
  await act(async () => finish(backup));
  expect(screen.queryByTestId('import-confirm')).toBeNull();
  expect(screen.getByTestId('data-message')).toHaveTextContent('were deleted');
});
