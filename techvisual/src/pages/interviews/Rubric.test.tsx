import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { isItemDone } from '../../data/completion';
import { INTERVIEW_SETS, interviewListId, interviewRubricId, rubricPointId } from '../../data/interviews';
import { I18nProvider } from '../../i18n/I18nProvider';
import { storage, STORAGE_KEYS } from '../../lib/storage';
import { totalXp } from '../../platform/progress/gamification';
import { emptyProgress, exportProgress, importProgress, readStoredProgress } from '../../platform/progress/model';
import { progressStore } from '../../platform/progress/store';
import InterviewSetPage from './InterviewSetPage';

afterEach(() => { progressStore.clearAll(); });

function open(set = 'etl-testing') {
  return render(
    <MemoryRouter initialEntries={['/interviews/' + set]}>
      <I18nProvider lang="en">
        <Routes><Route path="/interviews/:pathId" element={<InterviewSetPage />} /></Routes>
      </I18nProvider>
    </MemoryRouter>,
  );
}

describe('interview rubric self-checks', () => {
  it('round-trips all rubric IDs without falsely crediting practice, interviews or XP', () => {
    const p = emptyProgress();
    const now = new Date();
    for (const set of INTERVIEW_SETS) {
      for (const q of set.questions) {
        const id = interviewRubricId(set.pathId, q.id);
        expect(p.checklists[id]).toBeUndefined();
        p.checklists[id] = q.rubric.map((_, i) => rubricPointId(i));
      }
      expect(p.checklists[interviewListId(set.pathId)]).toBeUndefined();
      expect(isItemDone(p, 'interview:' + set.pathId)).toBe(false);
    }
    expect(totalXp(p)).toBe(0);
    const json = exportProgress(p, now);
    expect(importProgress(json, now)).toEqual({ ok: true, progress: p });
    expect(readStoredProgress(JSON.stringify(p), null, now)).toEqual({ progress: p, recovery: null });
  });

  it('rejects fabricated rubric points in a backup and repairs damaged local data conservatively', () => {
    const p = emptyProgress();
    const id = interviewRubricId('etl-testing', 'case-0');
    p.checklists[id] = ['1', '4', 'arbitrary'];
    p.checklists[interviewRubricId('etl-testing', 'missing')] = ['1'];
    expect(importProgress(exportProgress(p, new Date()))).toEqual({ ok: false, error: 'invalidRecords' });
    expect(readStoredProgress(JSON.stringify(p), null).progress.checklists).toEqual({ [id]: ['1'] });
  });

  it('saves only ticks, preserves them independently of the practice mark and separates duplicate question IDs', () => {
    const view = open();
    const card = () => within(screen.getByTestId('question-case-0'));
    const reveal = () => fireEvent.click(card().getByTestId('reveal-case-0'));
    const marker = 'private-rehearsal-marker';
    fireEvent.change(card().getByRole('textbox'), { target: { value: marker } });
    reveal();
    fireEvent.click(card().getAllByRole('checkbox')[1]!);
    expect(card().getByTestId('score-case-0')).toHaveTextContent('1 of 3');
    expect(screen.getByTestId('interview-set')).toHaveTextContent('0 of 6 practised');
    const mark = card().getByTestId('practised-case-0');
    fireEvent.click(mark);
    fireEvent.click(mark);
    expect(card().getAllByRole('checkbox')[1]).toBeChecked();
    const saved = storage.get(STORAGE_KEYS.progress);
    expect(saved).not.toContain(marker);
    const loaded = readStoredProgress(saved, null);
    expect(loaded.recovery).toBeNull();
    view.unmount();
    progressStore.replace(loaded.progress);
    const other = open('aws');
    reveal();
    expect(card().getByTestId('score-case-0')).toHaveTextContent('0 of 3');
    other.unmount();
    open();
    expect(card().getByRole('textbox')).toHaveValue('');
    expect(card().getByText('1 of 3 rubric points')).toBeVisible();
    reveal();
    expect(card().getAllByRole('checkbox')[1]).toBeChecked();
    expect(card().getByTestId('practised-case-0')).toHaveAttribute('aria-pressed', 'false');
  });
});
