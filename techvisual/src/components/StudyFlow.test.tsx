import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nProvider } from '../i18n/I18nProvider';
import { emptyProgress, markSection, passWorkshop, visit, type Progress } from '../platform/progress/model';
import { progressStore } from '../platform/progress/store';
import { findLesson, lessonPath, LESSONS } from '../lessons/registry';
import { orderedTopicLessons } from '../data/sequence';
import { studySequence } from '../data/journey';
import { afterLesson } from '../data/lessonTarget';
import ContinueLearning from './ContinueLearning';
import { NextPreview } from './NextPreview';
import { NextStudy } from './StudyFlow';

const now = new Date('2026-12-11T12:00:00Z');
const url = (id: string) => lessonPath(findLesson(id)!);
const finish = (p: Progress, id: string) => markSection(passWorkshop(p, id, now), id, 'quiz', now);

afterEach(() => {
  cleanup();
  progressStore.replace(emptyProgress());
});

function checkNext(id: string, expected: string, p = emptyProgress()) {
  progressStore.replace(passWorkshop(p, id, now));
  const view = (complete: boolean) => (
    <MemoryRouter>
      <I18nProvider lang="en">
        {complete || p.careerPath || p.studyTopic
          ? <NextStudy item={`lesson:${id}`} recap={complete ? 'Recap' : undefined} />
          : <NextPreview next={afterLesson(findLesson(id)!, progressStore.get())} />}
      </I18nProvider>
    </MemoryRouter>
  );
  const { rerender } = render(view(false));
  expect(within(screen.getByTestId('next-lesson')).getAllByRole('link')[0]).toHaveAttribute('href', expected);
  act(() => progressStore.update(state => markSection(state, id, 'quiz', now)));
  rerender(view(true));
  expect(within(screen.getByTestId('study-next')).getByRole('link', { name: 'Continue' })).toHaveAttribute('href', expected);
}

describe('forward lesson navigation', () => {
  it.each([
    ['test-design-techniques', 'defect-lifecycle'],
    ['load-balancing', 'caching-cdns'],
    ['control-flow-functions', 'classes-and-objects'],
    ['spark', 'data-lakes-warehouses'],
  ] as const)('keeps the suggested destination after the %s quiz', (id, next) => {
    checkNext(id, url(next));
  });

  it('guides a direct Kubernetes visitor through the missing network foundation and back to Kubernetes', () => {
    checkNext('pods-deployments', url('open-a-website'));
    fireEvent.click(within(screen.getByTestId('study-next')).getByRole('link', { name: 'Continue' }));
    const p = progressStore.get();
    expect(p.studyTopic).toBe('kubernetes');
    expect(afterLesson(findLesson('open-a-website')!, p, 'kubernetes', studySequence('kubernetes')).url).toBe(url('load-balancing'));
    expect(afterLesson(findLesson('load-balancing')!, p, 'kubernetes', studySequence('kubernetes')).url).toBe(url('kubernetes-node-failure'));
  });

  it('resumes a direct lesson on the next missing foundation without losing the original subject', () => {
    const p = finish(finish(emptyProgress(), 'pods-deployments'), 'open-a-website');
    progressStore.replace(visit(p, 'lesson:pods-deployments', now));
    render(<MemoryRouter><I18nProvider lang="en"><ContinueLearning /></I18nProvider></MemoryRouter>);
    const link = within(screen.getByTestId('continue-learning')).getByRole('link');
    expect(link).toHaveAttribute('href', url('load-balancing'));
    fireEvent.click(link);
    expect(progressStore.get().studyTopic).toBe('kubernetes');
  });

  it('does not return to earlier ETL lessons when following data engineering', () => {
    const p = finish(emptyProgress(), 'sql-tables-joins');
    checkNext('spark', url('data-lakes-warehouses'), { ...p, studyTopic: 'data-engineering' });
  });

  it('keeps the chosen topic while completing a foundation from another topic', () => {
    checkNext('open-a-website', url('load-balancing'), { ...emptyProgress(), studyTopic: 'system-design' });
  });

  it('advances within a career milestone even if earlier material was skipped', () => {
    checkNext('test-design-techniques', '/labs/map-refunds', { ...emptyProgress(), careerPath: 'qa-automation' });
  });

  it('returns to the milestone check when no later work remains in that step', () => {
    checkNext('control-flow-functions', '/career-paths/ai-engineer#milestone-python', { ...emptyProgress(), careerPath: 'ai-engineer' });
  });

  it('links to review when revisiting a checked step', () => {
    const p = emptyProgress();
    p.checklists['roadmap-ai-engineer'] = ['python'];
    checkNext('variables-types-memory', '/career-paths/ai-engineer', { ...p, careerPath: 'ai-engineer' });
    expect(screen.getByTestId('study-next')).toHaveTextContent('Review your roadmap');
  });

  it('skips already finished lessons without wrapping around at the end', () => {
    const p = finish(emptyProgress(), 'classes-and-objects');
    expect(afterLesson(findLesson('control-flow-functions')!, p).url).toBe(url('stack-and-queue'));
    for (const lesson of LESSONS) {
      for (const sequence of [orderedTopicLessons(lesson.topic), studySequence(lesson.topic)]) {
        const position = sequence.indexOf(lesson);
        expect(position).toBeGreaterThanOrEqual(0);
        const next = afterLesson(lesson, p, lesson.topic, sequence);
        expect(afterLesson(lesson, finish(p, lesson.id), lesson.topic, sequence)).toEqual(next);
        if (next.endOfSequence) expect(next.url).toMatch(/^(\/labs\/|\/learn\/[^/]+#practice$)/);
        else expect(sequence.slice(position + 1).map(lessonPath)).toContain(next.url);
      }
    }
  });
});
