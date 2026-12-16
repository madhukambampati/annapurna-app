import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../i18n/I18nProvider';
import { LessonDraftScope } from '../../lib/DraftGroup';
import { lessonDraft, writeDraftField } from '../../lib/lessonDrafts';
import { previewDiagram } from '../../pages/enginePreview/diagram';
import en from '../../../content/engine-preview/en.json';
import { DiagramViews } from './DiagramViews';

const id = 'load-balancing';
const total = previewDiagram.steps.length;
const click = (id: string) => fireEvent.click(screen.getByTestId(id));
const seek = (step: number) => fireEvent.change(screen.getByTestId('ctrl-seek'), { target: { value: String(step) } });

function setup(onFinished?: () => void) {
  return render(
    <I18nProvider lang="en">
      <LessonDraftScope lessonId={id} area="diagram">
        <DiagramViews beginner={previewDiagram} technical={previewDiagram} strings={en.strings} title={en.title} onFinished={onFinished} />
      </LessonDraftScope>
    </I18nProvider>,
  );
}

afterEach(() => vi.useRealTimers());

describe('diagram resume', () => {
  it('restores the chosen view, speed and frame paused, and keeps each view independent', () => {
    vi.useFakeTimers();
    const first = setup();
    expect(lessonDraft(id)).toBeUndefined();
    click('ctrl-next');
    click('view-technical');
    expect(screen.getByTestId('ctrl-seek')).toHaveValue('1');
    seek(3);
    fireEvent.change(screen.getByTestId('ctrl-speed'), { target: { value: '2' } });
    click('ctrl-play');
    first.unmount();

    const second = setup();
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByTestId('view-technical')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('ctrl-play')).toHaveAttribute('data-playing', 'false');
    expect(screen.getByTestId('diagram-viewport')).toHaveAttribute('data-frozen', 'true');
    expect(screen.getByTestId('ctrl-seek')).toHaveValue('3');
    expect(screen.getByTestId('ctrl-speed')).toHaveValue('2');
    click('ctrl-play');
    expect(screen.getByTestId('diagram-viewport')).toHaveAttribute('data-frozen', 'false');
    click('view-beginner');
    expect(screen.getByTestId('ctrl-seek')).toHaveValue('2');
    expect(screen.getByTestId('ctrl-speed')).toHaveValue('1');
    click('ctrl-restart');
    second.unmount();
    setup();
    expect(screen.getByTestId('ctrl-seek')).toHaveValue('1');
  });

  it('credits all visited frames across visits without counting a seek or re-awarding on mount', () => {
    const finished = vi.fn();
    const first = setup(finished);
    const slider = screen.getByTestId('ctrl-seek');
    expect(Array.from(slider.parentElement!.querySelectorAll('.range-endpoints > span'), el => el.textContent)).toEqual(['1', String(total)]);
    expect(slider).toHaveAttribute('aria-valuetext', screen.getByTestId('step-progress').textContent!);
    click('ctrl-next');
    seek(total);
    expect(slider).toHaveAttribute('aria-valuetext', screen.getByTestId('step-progress').textContent!);
    first.unmount();
    const second = setup(finished);
    expect(screen.getByTestId('ctrl-seek')).toHaveValue(String(total));
    expect(finished).not.toHaveBeenCalled();
    for (let step = 3; step < total; step++) seek(step);
    expect(finished).toHaveBeenCalledTimes(1);
    second.unmount();
    setup(finished);
    expect(finished).toHaveBeenCalledTimes(1);
    click('ctrl-restart');
    for (let step = 2; step <= total; step++) click('ctrl-next');
    expect(finished).toHaveBeenCalledTimes(2);
  });

  it('ignores invalid or stale view, frame, speed and visited values', () => {
    writeDraftField(id, 'diagram', 'view', 'missing');
    writeDraftField(id, 'diagram', 'beginner/frame', total);
    writeDraftField(id, 'diagram', 'beginner/speed', 0);
    writeDraftField(id, 'diagram', 'beginner/visited', Array(total - 1).fill(0));
    const finished = vi.fn();
    setup(finished);
    expect(screen.getByTestId('view-beginner')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('ctrl-seek')).toHaveValue('1');
    expect(screen.getByTestId('ctrl-speed')).toHaveValue('1');
    click('ctrl-next');
    expect(finished).not.toHaveBeenCalled();
  });
});
