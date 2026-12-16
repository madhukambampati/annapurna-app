import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import en from '../../../content/git-pull-requests/en.json';
import type { LessonContent } from '../../content/schema';
import { I18nProvider } from '../../i18n/I18nProvider';
import { diagram } from '../../lessons/git-pull-requests/diagram';
import { BREAK_IT, EXPERIMENT } from '../../lessons/git-pull-requests/sim';
import { LessonDraftScope } from '../../lib/DraftGroup';
import { writeDraftField } from '../../lib/lessonDrafts';
import { progressStore } from '../../platform/progress/store';
import GuidedLesson from './GuidedLesson';
import { lessonPrediction } from './lessonPredictions';

const id = 'git-pull-requests';
const content = en as LessonContent;
const area = 'guided-practice';
const button = (name: string) => screen.getByText(name, { selector: 'button' });
const click = (name: string) => fireEvent.click(button(name));
const slider = () => screen.getByTestId('pr-exp-lines');

function open(onProgress = vi.fn(), focusOnStart = false) {
  return render(<MemoryRouter><I18nProvider lang="en">
    <LessonDraftScope lessonId={id} area={area}>
      <GuidedLesson lessonId={id} content={content} diagram={diagram} focusOnStart={focusOnStart}
        Experiment={() => null} BreakIt={() => null} models={{ experiment: EXPERIMENT, breakIt: BREAK_IT }}
        onProgress={onProgress} />
    </LessonDraftScope>
  </I18nProvider></MemoryRouter>);
}

afterEach(() => { progressStore.clearAll(); });

describe('resume a guided model lesson', () => {
  it('restores active checks and comparisons and keeps the challenge independent of the experiment', () => {
    let view = open();
    for (let i = 1; i < diagram.steps.length; i++) fireEvent.click(screen.getByTestId('ctrl-next'));
    click('Continue to Predict');
    const question = lessonPrediction(id, content, EXPERIMENT);
    click(question.options[question.correct]!);
    view.unmount();

    const progress = vi.fn();
    view = open(progress);
    expect(screen.getByRole('heading', { name: 'Predict · 2 of 8' })).not.toHaveFocus();
    expect(screen.getByTestId('workshop-answer')).toHaveTextContent('Correct');
    expect(progress).not.toHaveBeenCalled();
    click('Continue to Interact');
    expect(screen.getByRole('heading', { name: 'Interact · 3 of 8' })).toHaveFocus();
    fireEvent.change(slider(), { target: { value: '650' } });
    view.unmount();

    view = open(progress, true);
    expect(screen.getByRole('heading', { name: 'Interact · 3 of 8' })).toHaveFocus();
    expect(slider()).toHaveValue('650');
    expect(screen.getByTestId('pr-exp-comparison')).toHaveTextContent('Before');
    click('Continue to Understand');
    click('Continue to Practise');
    expect(slider()).toHaveValue('200');
    fireEvent.change(slider(), { target: { value: '2000' } });
    click('Verify this outcome');
    view.unmount();

    open(progress);
    expect(slider()).toHaveValue('2000');
    expect(button('Continue to Break')).toBeEnabled();
    fireEvent.change(slider(), { target: { value: '300' } });
    expect(button('Continue to Break')).toBeDisabled();
    expect(progress.mock.calls).toEqual([['interact'], ['understand']]);
  });

  it('retains broken controls in Fix without reusing the Break verification', () => {
    writeDraftField(id, area, 'stage', 5);
    const view = open();
    fireEvent.click(screen.getByTestId('pr-break-change-failing'));
    click('Verify this outcome');
    click('Continue to Fix');
    view.unmount();
    const progress = vi.fn();
    open(progress);
    expect(screen.getByTestId('pr-break-change-failing')).toBeChecked();
    expect(button('Continue to Validate')).toBeDisabled();
    expect(button('Verify this outcome')).toBeDisabled();
    fireEvent.click(screen.getByTestId('pr-break-change-good'));
    click('Verify this outcome');
    expect(button('Continue to Validate')).toBeEnabled();
    expect(progress).not.toHaveBeenCalled();
  });

  it.each([{ lines: 251, ci: true }, { lines: 2050, ci: true }, { lines: 250, ci: 'yes' }, { lines: null }])(
    'discards incompatible controls %o before evaluating the model', inputs => {
      writeDraftField(id, area, 'stage', 2);
      writeDraftField(id, area, 'experiment/modelRun', { inputs });
      open();
      expect(slider()).toHaveValue('200');
      expect(button('Continue to Understand')).toBeDisabled();
    },
  );

  it('does not award completion or display a pass from an inconsistent draft', () => {
    writeDraftField(id, area, 'stage', 7);
    writeDraftField(id, area, 'verifiedStage', 7);
    writeDraftField(id, area, 'validation', (id.length + 1) % content.troubleshooting.length);
    const progress = vi.fn();
    open(progress);
    expect(screen.queryByText('Take the lesson quiz')).not.toBeInTheDocument();
    expect(screen.queryByTestId('workshop-answer')).not.toBeInTheDocument();
    expect(progress).not.toHaveBeenCalled();
    expect(progressStore.get().lessons[id]).toBeUndefined();
  });
});
