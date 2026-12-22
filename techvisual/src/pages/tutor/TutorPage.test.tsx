import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../i18n/I18nProvider';
import { CAREER_QUESTIONS } from '../../platform/tutor/studyNotes';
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

it.each(Object.entries(CAREER_QUESTIONS))('offers a first lesson and two paths in %s without a model', (lang, question) => {
  fireEvent.change(screen.getByLabelText('Answer language'), { target: { value: lang } });
  click(question);
  expect(screen.getByLabelText('Your question')).toHaveValue(question);
  click('Ask');
  const log = screen.getByRole('log');
  expect(log.querySelector('p[lang]')).toHaveAttribute('lang', lang);
  expect(log).toHaveTextContent('Software QA Engineer');
  expect(log.querySelectorAll('a')).toHaveLength(3);
  expect([...log.querySelectorAll('a')].map(a => a.getAttribute('href'))).toEqual([
    '/learn/testing/requirements-acceptance-criteria', '/career-paths/qa-engineer', '/career-paths/business-analyst',
  ]);
});

it('answers an English fresher question in Tenglish with local advice', () => {
  fireEvent.change(screen.getByLabelText('Answer language'), { target: { value: 'te-Latn' } });
  fireEvent.change(screen.getByLabelText('Your question'), {
    target: { value: 'I am a fresher with no coding. Which career should I start with?' },
  });
  click('Ask');
  expect(screen.getByRole('log')).toHaveTextContent('Coding raakapoina');
  expect(screen.queryByTestId('closest-matches')).toBeNull();
});

it('answers a Tenglish programming question locally and opens the relevant exercise', () => {
  fireEvent.change(screen.getByLabelText('Answer language'), { target: { value: 'te-Latn' } });
  fireEvent.change(screen.getByLabelText('Your question'), { target: { value: 'python lo loop ante enti' } });
  click('Ask');
  const log = screen.getByRole('log');
  expect(log.querySelector('p[lang="te-Latn"]')).toHaveTextContent('Loop ante oka panini malli malli cheyadam');
  expect(screen.getByRole('link', { name: 'Python lo practice cheyandi' })).toHaveAttribute('href', '/programming/python?unit=start-3');
  expect(log.querySelector('a[href="/career-paths/ai-engineer"]')).toBeNull();
});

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
