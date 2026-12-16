import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider } from '../../i18n/I18nProvider';
import { LessonDraftScope } from '../../lib/DraftGroup';
import { writeDraftField } from '../../lib/lessonDrafts';
import { progressStore } from '../../platform/progress/store';
import { ACTIVITIES, CODE_GUIDES } from './activities';
import * as python from './pythonTrace';
import { Workshop } from './Workshop';

afterEach(() => {
  cleanup();
  progressStore.clearAll();
  vi.restoreAllMocks();
});

const button = (label: string) => screen.getByText(label, { selector: 'button' });
const click = (label: string) => fireEvent.click(button(label));
const editor = () => screen.getByLabelText('Edit Python code');

function reopen(id: string, hash = '', state?: string) {
  cleanup();
  const evidence = vi.fn();
  render(<MemoryRouter initialEntries={[{ pathname: '/', hash, state }]}><I18nProvider lang="en">
    <LessonDraftScope lessonId={id} area="visual-practice">
      <Workshop lessonId={id} guide={(ACTIVITIES[id] ?? CODE_GUIDES[id])!} meaning={(ACTIVITIES[id] ?? CODE_GUIDES[id])!.see} onProgress={evidence} />
    </LessonDraftScope>
  </I18nProvider></MemoryRouter>);
  expect(evidence).not.toHaveBeenCalled();
}

describe('visual workshop drafts', () => {
  it('restores edited Python and the visible line without running or awarding anything on mount', () => {
    const id = 'variables-types-memory';
    const run = vi.spyOn(python, 'tracePython');
    reopen(id);
    click('Run next line');
    click('Continue to Predict');
    click('3');
    click('Continue to Interact');
    click('Run to the end');
    click('Continue to Understand');
    click('Continue to Practise');
    const source = 'tickets = 4\ntickets = tickets + 1\nprint(tickets)';
    fireEvent.change(editor(), { target: { value: source } });
    click('Run next line');
    run.mockClear();
    reopen(id);
    expect(run).not.toHaveBeenCalled();
    expect(screen.getByText('Practise', { selector: 'h3' })).toHaveTextContent('5 of 8');
    expect(editor()).toHaveValue(source);
    expect(screen.getByTestId('trace-memory')).toHaveTextContent('tickets4');
    expect(button('Continue to Break')).toBeDisabled();
    click('Run next line');
    expect(screen.getByTestId('trace-memory')).toHaveTextContent('tickets5');
    click('Run next line');
    reopen(id);
    expect(screen.getByTestId('trace-output')).toHaveTextContent('5');
    click('Continue to Break');
    click('Load broken code');
    click('Run to the end');
    reopen(id);
    expect(screen.getByTestId('trace-caption')).toHaveTextContent('cannot add text and a number');
    click('Continue to Fix');
    fireEvent.change(editor(), { target: { value: CODE_GUIDES[id]!.starter } });
    click('Run to the end');
    click('Continue to Validate');
    click('tickets = 1');
    reopen(id);
    expect(screen.getByTestId('workshop-answer')).toHaveTextContent('Not quite');
    expect(screen.queryByText('Take the lesson quiz')).toBeNull();
    click('tickets = tickets + 1');
    expect(screen.getByText('Take the lesson quiz')).toBeVisible();
    click('Previous');
    fireEvent.change(editor(), { target: { value: 'print(3)' } });
    reopen(id);
    expect(button('Continue to Validate')).toBeDisabled();
    expect(editor()).toHaveValue('print(3)');
    fireEvent.change(editor(), { target: { value: CODE_GUIDES[id]!.starter } });
    click('Run to the end');
    click('Continue to Validate');
    expect(screen.queryByTestId('workshop-answer')).toBeNull();
    expect(screen.queryByText('Take the lesson quiz')).toBeNull();
  });

  it('replays the demonstration without losing an unfinished repair after revisiting Predict', () => {
    const id = 'variables-types-memory';
    reopen(id);
    click('Run next line');
    click('Continue to Predict');
    click('3');
    click('Continue to Interact');
    click('Run to the end');
    click('Continue to Understand');
    click('Continue to Practise');
    fireEvent.change(editor(), { target: { value: 'tickets = 4\ntickets = tickets + 1\nprint(tickets)' } });
    click('Run to the end');
    click('Continue to Break');
    click('Load broken code');
    click('Run to the end');
    click('Continue to Fix');
    fireEvent.change(editor(), { target: { value: 'tickets =' } });
    click('Previous');
    expect(editor()).toHaveValue('tickets =');
    click('Continue to Fix');
    click('Predict');
    click('2');
    click('3');
    click('Continue to Interact');
    reopen(id);
    click('Run to the end');
    expect(screen.getByTestId('trace-output')).toHaveTextContent('3');
    click('Continue to Understand');
    click('Continue to Practise');
    expect(editor()).toHaveValue('tickets =');
  });

  it.each(Object.keys(ACTIVITIES))('%s keeps the selected setup and current scene, including a failure', id => {
    const a = ACTIVITIES[id]!;
    reopen(id);
    click('I’ve looked at the starting setup');
    click('Continue to Predict');
    click(a.predict.options[a.predict.correct]!);
    reopen(id);
    expect(screen.getByTestId('workshop-answer')).toHaveTextContent('Correct.');
    click('Continue to Interact');
    for (let i = 1; i < a.positions; i++) click(a.run);
    click('Continue to Understand');
    click('Continue to Practise');
    click(a.choices[1]!);
    click(a.run);
    const current = screen.getByTestId('workshop-result').textContent;
    reopen(id);
    expect(button(a.choices[1]!)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('workshop-result').textContent).toBe(current);
    for (let i = 2; i < a.positions; i++) click(a.run);
    click('Continue to Break');
    click(a.faultLabel);
    const failed = screen.getByTestId('workshop-result').textContent;
    click('Continue to Fix');
    reopen(id);
    expect(button('Continue to Validate')).toBeDisabled();
    expect(screen.getByTestId('workshop-result').textContent).toBe(failed);
    click(a.fixLabel);
  });

  it('focuses the restored first step only for an explicit workshop resume', () => {
    const id = 'variables-types-memory';
    reopen(id);
    click('Run next line');
    reopen(id, '#visual-practice', 'resume');
    expect(screen.getByText('See', { selector: 'h3' })).toHaveFocus();
    click('Continue to Predict');
    reopen(id, '#quiz', 'resume');
    expect(screen.getByText('Predict', { selector: 'h3' })).not.toHaveFocus();
    reopen(id, '#visual-practice');
    expect(screen.getByText('Predict', { selector: 'h3' })).not.toHaveFocus();
  });

  it('rejects malformed navigation and scene fields without granting progress', () => {
    const id = 'open-a-website';
    writeDraftField(id, 'visual-practice', 'verified', 50);
    writeDraftField(id, 'visual-practice', 'highest', 7);
    writeDraftField(id, 'visual-practice', 'stage', 7);
    writeDraftField(id, 'visual-practice', 'scene', { input: 9, position: -1, fault: [], fixed: true });
    reopen(id);
    expect(button('Continue to Predict')).toBeDisabled();
    expect(screen.getByTestId('workshop-result')).toHaveTextContent('Request in progress');
    expect(progressStore.get().lessons[id]).toBeUndefined();
  });
});
