import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../i18n/I18nProvider';
import type { TutorResponse } from '../../platform/tutor/protocol';
import TutorPage from './TutorPage';

let worker: LocalWorker;
class LocalWorker extends EventTarget {
  postMessage = vi.fn();
  terminate = vi.fn();
  send(data: TutorResponse) {
    act(() => { this.dispatchEvent(new MessageEvent('message', { data })); });
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('Worker', function () {
    worker = new LocalWorker();
    return worker;
  });
  vi.stubGlobal('isSecureContext', true);
  vi.stubGlobal('navigator', { storage: { getDirectory: vi.fn() } });
  render(<MemoryRouter><I18nProvider lang="en"><TutorPage /></I18nProvider></MemoryRouter>);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const status = () => screen.getByTestId('tutor-status');
function startThenCancel() {
  click('Set up on-device AI');
  click('Confirm model download');
  click('Cancel loading');
  expect(worker.postMessage).toHaveBeenLastCalledWith({ type: 'cancel' });
}

it('distinguishes an empty cache from a successfully removed model', () => {
  click('Remove downloaded model');
  expect(worker.postMessage).toHaveBeenCalledExactlyOnceWith({ type: 'remove' });
  worker.send({ type: 'absent' });
  expect(status()).toHaveTextContent('No saved model files');
  click('Remove downloaded model');
  worker.send({ type: 'removed' });
  expect(status()).toHaveTextContent('files were removed');
});

it('keeps cancellation in effect if a ready message was already queued', () => {
  startThenCancel();
  worker.send({ type: 'progress', percent: 100 });
  expect(status()).toHaveTextContent('Cancelling');
  worker.send({ type: 'ready' });
  expect(status()).toHaveTextContent('cancelled');
  expect(worker.terminate).toHaveBeenCalledOnce();
  expect(screen.queryByRole('checkbox')).toBeNull();
});

it('stops an unresponsive worker and ignores its messages after retry', () => {
  startThenCancel();
  const old = worker;
  act(() => { vi.advanceTimersByTime(2000); });
  expect(old.terminate).toHaveBeenCalledOnce();
  expect(status()).toHaveTextContent('cancelled');
  click('Set up on-device AI');
  click('Confirm model download');
  old.send({ type: 'ready' });
  expect(status()).toHaveTextContent('Checking for a saved model');
  worker.send({ type: 'ready' });
  expect(status()).toHaveTextContent('AI is ready');
});
