import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { emptyTerminal, MAX_LINE_LENGTH, runLine } from '../platform/terminal/terminal';
import { Terminal } from './Terminal';

afterEach(cleanup);

const initial = emptyTerminal(['Simulated shell']);
const choices = ['git status', 'git switch -c example', 'git log'];
const field = () => screen.getByRole<HTMLInputElement>('textbox');
const type = (value: string) => fireEvent.change(field(), { target: { value } });
const paste = (text: string) => fireEvent.paste(field(), { clipboardData: { getData: () => text } });
const run = () => fireEvent.click(screen.getByRole('button', { name: 'Run' }));
const ctrl = (key: string) => fireEvent.keyDown(field(), { key, ctrlKey: true });

it('inserts a starter only when requested, with focus and no automatic run', () => {
  const onRun = vi.fn();
  const starter = { line: 'git status' };
  const view = (prefill?: { line: string }) => <Terminal state={initial} onRun={onRun} label="Git" prefill={prefill} />;
  const { rerender } = render(view());
  rerender(view(starter));
  expect(field()).toHaveFocus();
  expect(field()).toHaveValue('git status');
  type('git log');
  rerender(view(starter));
  expect(field()).toHaveValue('git log');
  rerender(view({ ...starter }));
  expect(field()).toHaveValue('git status');
  expect(onRun).not.toHaveBeenCalled();
  run();
  expect(onRun).toHaveBeenCalledWith('git status');
});

it('uses only visible suggestions, respects partial input and lets Tab move focus', () => {
  const onRun = vi.fn();
  render(<Terminal state={initial} onRun={onRun} suggestions={choices} label="Git" />);
  const tab = (shiftKey = false) => fireEvent.keyDown(field(), { key: 'Tab', shiftKey });
  expect(tab()).toBe(true);
  type('git s');
  expect(tab(true)).toBe(true);
  expect(tab()).toBe(false);
  expect(screen.getByRole('status')).toHaveTextContent('git status · git switch');
  expect(tab()).toBe(true);
  type('git st');
  expect(tab()).toBe(false);
  expect(field()).toHaveValue('git status');
  expect(tab()).toBe(true);
  type('git st');
  field().setSelectionRange(0, 0);
  expect(tab()).toBe(true);
  type('abc');
  expect(tab()).toBe(true);
  expect(onRun).not.toHaveBeenCalled();
});

it('offers command names on Tab in practice without showing chips or executing the result', () => {
  const onRun = vi.fn();
  render(<Terminal state={initial} onRun={onRun} practice completions={['git status', 'git switch']} label="Git" />);
  expect(screen.queryByText('git status')).toBeNull();
  type('git st');
  expect(fireEvent.keyDown(field(), { key: 'Tab' })).toBe(false);
  expect(field()).toHaveValue('git status');
  expect(screen.getByRole('status')).toHaveTextContent('Check the command');
  expect(fireEvent.keyDown(field(), { key: 'Tab' })).toBe(true);
  expect(onRun).not.toHaveBeenCalled();
  fireEvent.keyDown(field(), { key: 'Enter' });
  expect(onRun).toHaveBeenCalledExactlyOnceWith('git status');
});

it.each([false, true])('Ctrl+A and Ctrl+E move the caret without changing the draft (practice=%s)', practice => {
  const onRun = vi.fn();
  render(<Terminal state={initial} onRun={onRun} label="Git" practice={practice} />);
  type('git status');
  field().setSelectionRange(2, 4);
  expect(ctrl('a')).toBe(false);
  expect([field().selectionStart, field().selectionEnd]).toEqual([0, 0]);
  expect(ctrl('e')).toBe(false);
  expect([field().selectionStart, field().selectionEnd]).toEqual([10, 10]);
  expect(field()).toHaveValue('git status');
  expect(onRun).not.toHaveBeenCalled();
});

it.each([false, true])('repeats the empty Enter notice without logging or running a command (practice=%s)', practice => {
  const onRun = vi.fn();
  render(<Terminal state={initial} onRun={onRun} label="Git" practice={practice} />);
  const status = screen.getByRole('status');
  type('   ');
  fireEvent.keyDown(field(), { key: 'Enter' });
  expect(status).toHaveTextContent('Type a command');
  const firstNotice = status.firstChild;
  fireEvent.keyDown(field(), { key: 'Enter' });
  expect(status).toHaveTextContent('Type a command');
  expect(status.firstChild).not.toBe(firstNotice);
  expect(screen.getByRole('log')).toHaveTextContent(/^Simulated shell$/);
  expect(onRun).not.toHaveBeenCalled();
});

it('edits at the cursor and leaves copying selected text to the browser', () => {
  const onRun = vi.fn();
  render(<Terminal state={initial} onRun={onRun} label="Git" />);
  type('git add price.py');
  field().setSelectionRange(8, 8);
  expect(ctrl('w')).toBe(false);
  expect(field()).toHaveValue('git price.py');
  expect(field().selectionStart).toBe(4);
  expect(ctrl('k')).toBe(false);
  expect(field()).toHaveValue('git ');
  type('git help');
  field().setSelectionRange(4, 4);
  expect(ctrl('u')).toBe(false);
  expect(field()).toHaveValue('help');
  field().select();
  expect(ctrl('c')).toBe(true);
  expect(field()).toHaveValue('help');
  field().setSelectionRange(4, 4);
  expect(ctrl('c')).toBe(false);
  expect(field()).toHaveValue('');
  expect(onRun).not.toHaveBeenCalled();
});

it('clears display while preserving history, draft, simulation and subsequent output', () => {
  const onRun = vi.fn();
  const state = runLine(initial, 'pwd', () => ({ lines: ['/home/ops'] }));
  const { rerender } = render(<Terminal state={state} onRun={onRun} label="Linux" />);
  type('df');
  expect(ctrl('l')).toBe(false);
  expect(screen.getByRole('log')).toBeEmptyDOMElement();
  expect(field()).toHaveValue('df');
  fireEvent.keyDown(field(), { key: 'ArrowUp' });
  expect(field()).toHaveValue('pwd');
  expect(onRun).not.toHaveBeenCalled();
  rerender(<Terminal state={runLine(state, 'df', () => ({ lines: ['99%'] }))} onRun={onRun} label="Linux" />);
  expect(screen.getByRole('log')).toHaveTextContent('99%');
  expect(screen.getByRole('log')).not.toHaveTextContent('/home/ops');
});

it.each([false, true])('rejects empty commands and pasted batches without executing or losing the draft (practice=%s)', practice => {
  const onRun = vi.fn();
  render(<Terminal state={initial} onRun={onRun} label="Git" practice={practice} />);
  run();
  expect(screen.getByRole('status')).toHaveTextContent('Type a command');
  expect(screen.getByRole('log')).toHaveTextContent(/^Simulated shell$/);
  type('git status');
  expect(paste('a\r\nb')).toBe(false);
  expect(screen.getByRole('status')).toHaveTextContent('one command at a time');
  expect(field()).toHaveValue('git status');
  run();
  expect(paste('a'.repeat(MAX_LINE_LENGTH))).toBe(false);
  expect(screen.getByRole('status')).toHaveTextContent('300 characters');
  run();
  expect(onRun).not.toHaveBeenCalled();
  expect(paste(' --short')).toBe(true);
  type('git status --short');
  run();
  expect(onRun).toHaveBeenCalledWith('git status --short');
});

it('warns at the limit and cannot run a silently truncated command', () => {
  const onRun = vi.fn();
  render(<Terminal state={initial} onRun={onRun} label="Linux" />);
  const full = 'a'.repeat(MAX_LINE_LENGTH);
  type(full);
  expect(screen.getByRole('status')).toHaveTextContent('Limit reached');
  type(full + 'z');
  expect(field()).toHaveAttribute('aria-invalid', 'true');
  expect(field()).toHaveValue(full);
  run();
  expect(onRun).not.toHaveBeenCalled();
  type('pwd');
  run();
  expect(onRun).toHaveBeenCalledWith('pwd');
});
