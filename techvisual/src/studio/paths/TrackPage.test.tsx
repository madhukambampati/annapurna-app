import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { CAREER_PATHS } from '../../data/careers';
import { I18nProvider } from '../../i18n/I18nProvider';
import { emptyProgress, exportProgress, importProgress, SECTION_IDS } from '../../platform/progress/model';
import { progressStore } from '../../platform/progress/store';
import { modules } from '../catalog';
import { applied } from '../titles';
import { bridges } from './bridges';
import { tracks } from './index';
import { foundationLessons, trackPlan } from './plan';
import TrackPage from './TrackPage';

afterEach(() => {
  cleanup();
  progressStore.clearAll();
});

const openTrack = (id: string) => render(<MemoryRouter initialEntries={['/specializations/' + id]}>
  <I18nProvider lang="en">
    <Routes><Route path="/specializations/:id" element={<TrackPage/>}/></Routes>
  </I18nProvider>
</MemoryRouter>);

describe('specialization progress', () => {
  it('resolves every bridge, shares all experiments and keeps unknown routes out', () => {
    const reachable = tracks.flatMap(t => t.modules);
    const ids = modules.map(m => m.id);
    expect(new Set(reachable)).toEqual(new Set(ids));
    for (const path of CAREER_PATHS) expect(ids).toContain(bridges[path.id]!.module);
    openTrack('unknown');
    expect(screen.getByTestId('not-found')).toBeVisible();
  });

  it.each(tracks)('opens $id on a foundation, restores both progress layers and counts work once', track => {
    const p = emptyProgress();
    const page = openTrack(track.id);
    expect(screen.getByRole('heading', {name: track.title, level: 1})).toBeVisible();
    const initial = trackPlan(track, p);
    expect(page.container.querySelector('.specialty-next a')).toHaveAttribute('href', initial.next!.href);
    expect(initial.earned).toBe(0);
    const foundation = foundationLessons(track).filter(l => !track.reviewOnly?.includes(l.id));
    expect(initial.minutes).toBe(foundation.reduce((sum, l) => sum + l.minutes, 0)
      + modules.filter(m => track.modules.includes(m.id)).reduce((sum, m) => sum + m.minutes, 0)
      + applied.filter(a => a.id === track.id).reduce((sum, a) => sum + a.minutes, 0));
    expect(initial.total).toBe(foundation.length + 2 * track.modules.length + 2);
    p.careerPath = 'qa-engineer';
    for (const l of foundation) p.lessons[l.id] = { sections: [...SECTION_IDS] };
    const first = track.modules[0]!;
    expect(trackPlan(track, p).next?.href).toBe('/engineering/' + first);
    p.studio = ['lab:' + first];
    expect(trackPlan(track, p).next?.href).toBe('/engineering/' + first + '#check');
    p.studio = track.modules.flatMap(id => ['lab:' + id, 'check:' + id]);
    expect(trackPlan(track, p).next?.href).toBe('/engineering/cases/' + track.id);
    p.studio.push('case:' + track.id);
    expect(trackPlan(track, p).next?.href).toBe('/engineering/projects/' + track.id);
    p.studio.push('project:' + track.id);
    const result = importProgress(exportProgress(p, new Date('2026-01-01T00:00:00Z')));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.progress.careerPath).toBe('qa-engineer');
    const restored = trackPlan(track, result.progress);
    expect(restored.earned).toBe(restored.total);
    expect(restored.next).toBeUndefined();
  });

  it('keeps the interview draft private and requires a try before showing guidance', () => {
    const page = openTrack('agent-reliability');
    const text = screen.getByRole('textbox');
    const show = screen.getByRole('button', { name: 'Compare with a model answer' });
    expect(show).toBeDisabled();
    fireEvent.change(text, { target: { value: 'private-marker-never-save' } });
    fireEvent.click(show);
    expect(screen.getByText('Follow-up question')).toBeVisible();
    expect(JSON.stringify(localStorage) + document.title + location.href).not.toContain('private-marker-never-save');
    page.unmount();
    openTrack('agent-reliability');
    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(screen.queryByText('Follow-up question')).toBeNull();
  });
});

it('puts all five evaluation lessons before the labs and keeps prerequisite reviews optional', () => {
  const view = openTrack('llm-evaluation');
  const track = tracks.find(t => t.id === 'llm-evaluation')!;
  const progress = emptyProgress();
  const before = trackPlan(track, progress);
  const lessons = before.groups[0]!;
  expect(lessons.map(l => l.title)).toEqual([
    'How an LLM writes a reply', 'Prompt engineering and structured output',
    'Test case design techniques', 'Evaluating LLM applications', 'The AI agent loop',
  ]);
  expect(lessons[2]!.review?.map(l => l.href)).toEqual(['/learn/testing/requirements-acceptance-criteria']);
  expect(lessons[3]!.review?.map(l => l.href)).toEqual(['/learn/ai/rag']);
  expect(before.total).toBe(35);
  expect(track.modules).toHaveLength(14);
  expect(view.container.querySelector('.specialty-next')).toHaveTextContent('5 foundation lessons · 14 labs');
  for (const lesson of lessons) expect(screen.getByRole('link', { name: lesson.title })).toBeVisible();
  for (const [index, id] of track.foundation.entries()) {
    expect(trackPlan(track, progress).next?.href).toBe(lessons[index]!.href);
    progress.lessons[id] = { sections: [...SECTION_IDS] };
  }
  expect(trackPlan(track, progress).next?.href).toBe('/engineering/' + track.modules[0]);
  fireEvent.click(screen.getByText('Optional practice · Score three return requests'));
  fireEvent.click(screen.getByText('Check your reasoning'));
  expect(screen.getByText(/One of three/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'Evaluating LLM applications' })).toHaveAttribute('href', '/learn/ai/evaluating-llm-applications');
  expect(view.container.querySelector('.specialty-next')).toHaveTextContent('0 of ' + before.total + ' tasks');
  expect(view.container.querySelector('.specialty-next a')).toHaveAttribute('href', before.next!.href);
});
