import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../i18n/I18nProvider';
import { storage, STORAGE_KEYS } from '../../lib/storage';
import LabPage from '../../pages/labs/LabPage';
import { emptyProgress } from '../../platform/progress/model';
import { progressStore } from '../../platform/progress/store';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  storage.remove(STORAGE_KEYS.linux);
  progressStore.replace(emptyProgress());
});

function openLab(hash = '') {
  return render(<MemoryRouter initialEntries={['/labs/linux-server' + hash]}>
    <I18nProvider lang="en">
      <Routes><Route path="/labs/:labId" element={<LabPage />} /></Routes>
    </I18nProvider>
  </MemoryRouter>);
}

it('starts in Watch with optional reading and resumes a full lab even before the first task is earned', async () => {
  const view = openLab();
  expect(screen.getByRole('link', { name: 'Watch' })).toHaveAttribute('aria-current', 'page');
  expect(await screen.findByTestId('command-workshop', {}, { timeout: 3000 })).toHaveAttribute('data-mode', 'watch');
  expect(screen.getByText(/Optional reading/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
  expect(screen.getByTestId('practice-progress')).toHaveTextContent('1 of');
  expect(screen.getByTestId('terminal-output')).not.toHaveTextContent('journalctl -u shop-api');
  fireEvent.click(screen.getByRole('link', { name: 'Full lab' }));
  expect(screen.queryByTestId('command-workshop')).toBeNull();
  fireEvent.change(screen.getByTestId('terminal-input'), { target: { value: 'pwd' } });
  fireEvent.click(screen.getByTestId('terminal-run'));
  view.unmount();
  openLab();
  expect(screen.getByRole('link', { name: 'Full lab' })).toHaveAttribute('aria-current', 'page');
  expect(await screen.findByTestId('terminal-output')).toHaveTextContent('/home/ops');
});

it('separates a Linux practice reset from clearing saved progress and announces both', async () => {
  openLab();
  const run = await screen.findByTestId('terminal-run', {}, { timeout: 3000 });
  const send = (value: string) => {
    fireEvent.change(screen.getByTestId('terminal-input'), { target: { value } });
    fireEvent.click(run);
  };
  const output = screen.getByTestId('terminal-output');
  const initial = output.textContent;
  send('   ');
  expect(output.textContent).toBe(initial);
  for (const command of [
    'df -h', 'du -sh /var/log/shop/*', 'truncate -s 0 /var/log/shop/debug.log', 'systemctl restart shop-api',
    'kill 2417', 'kill -9 2417', 'chmod +x /opt/backup.sh', '/opt/backup.sh',
  ]) send(command);
  expect(await screen.findByText('Lab tasks complete')).toBeVisible();
  expect(screen.getByTestId('linux-status')).toHaveTextContent('active (running)');
  const saved = progressStore.get().labs['linux-server'];
  expect(saved?.tasks).toHaveLength(5);
  vi.useFakeTimers();
  fireEvent.click(screen.getByTestId('sim-reset'));
  const feedback = screen.getByTestId('lab-reset-feedback');
  expect(feedback).toHaveAttribute('role', 'status');
  expect(feedback).toHaveTextContent('Simulation reset. Your completed tasks still count.');
  expect(screen.getByTestId('linux-status')).toHaveTextContent('failed');
  expect(screen.getByText(/You earned these tasks in a previous run/)).toBeVisible();
  expect(progressStore.get().labs['linux-server']).toEqual(saved);
  act(() => vi.advanceTimersByTime(5100));
  expect(feedback).toHaveTextContent(/^$/);
  fireEvent.click(screen.getByTestId('lab-start-over'));
  fireEvent.click(screen.getByTestId('lab-start-over-confirm'));
  expect(feedback).toHaveTextContent('Task progress cleared.');
  expect(screen.getByText('Your next lab task')).toBeVisible();
  expect(progressStore.get().labs['linux-server']).toBeUndefined();
});
