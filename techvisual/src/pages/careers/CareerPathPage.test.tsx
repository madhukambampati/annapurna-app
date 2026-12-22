import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { CAREER_PATHS } from '../../data/careers';
import { duration, journey } from '../../data/journey';
import { findProject } from '../../data/projects';
import { I18nProvider } from '../../i18n/I18nProvider';
import { findStudyLink } from '../../data/studyLinks';
import { roadmapListId } from '../../data/guidedRoadmaps';
import { emptyProgress, SECTION_IDS } from '../../platform/progress/model';
import { progressStore } from '../../platform/progress/store';
import { bridges } from '../../studio/paths/bridges';
import { codingPractice } from '../../data/pathProgramming';
import { LANGUAGE_COURSES } from '../../programming/catalogue';
import { studySessions } from './studySessions';
import { sessionPlans } from './sessionPlans';
import CareerPathPage from './CareerPathPage';

afterEach(() => {
  cleanup();
  progressStore.clearAll();
});

function renderPath(id: string) {
  render(<MemoryRouter initialEntries={['/career-paths/' + id]}>
    <I18nProvider lang="en">
      <Routes>
        <Route path="/career-paths/:pathId" element={<CareerPathPage />} />
        <Route path="/learn/*" element={<p>Lesson</p>} />
      </Routes>
    </I18nProvider>
  </MemoryRouter>);
}

function expectSuggestion(url: string) {
  expect(screen.getByTestId('start-journey')).toHaveAttribute('href', url);
  expect(screen.getByTestId('next-resource')).toHaveAttribute('href', url);
  expect(screen.getByTestId('guided-roadmap').querySelector('[data-next="true"] a')).toHaveAttribute('href', url);
}

describe('career roadmap guidance', () => {
  it.each(CAREER_PATHS)('aligns both starts with the first activity and lists project estimates once on $id', ({ id }) => {
    renderPath(id);

    const { minutes, steps } = journey(id, emptyProgress());
    expect(screen.getByTestId('path-overview')).toHaveTextContent(`${steps.length} steps · about ${duration(minutes)} of guided practice · 0% of roadmap complete`);
    expect(screen.getByTestId('path-coverage')).toHaveTextContent('skills with material here');
    const coding = codingPractice(id)!;
    const courses = screen.getByTestId('path-coding');
    expect(courses.closest('[data-step]')).toHaveAttribute('data-step', coding.step);
    expect([...courses.querySelectorAll('a')].map(link => link.getAttribute('href')))
      .toEqual(coding.languages.map(lang => '/programming/' + lang));
    for (const lang of coding.languages) expect(LANGUAGE_COURSES.some(c => c.id === lang)).toBe(true);
    for (const step of journey(id, emptyProgress()).steps) {
      const parts = studySessions(step.resources, id, step.id);
      expect(parts.flatMap(p => p.items)).toEqual(step.resources);
      const plan = sessionPlans[id + '/' + step.id];
      if (step.resources.length > 8) {
        expect(plan, id + '/' + step.id).toBeDefined();
        expect(parts.map(p => p.title)).toEqual(plan!.map(([title]) => title));
        expect(new Set(parts.map(p => p.title)).size).toBe(parts.length);
        expect(parts.every(p => p.title.length <= 32 && p.items.length >= 2 && p.items.length <= 5)).toBe(true);
        expect(parts.some(p => p.later)).toBe(true);
      } else {
        expect(plan).toBeUndefined();
        expect(parts.every(p => p.title && p.items.length >= 1 && p.items.length <= 3)).toBe(true);
      }
    }
    const overview = screen.getByTestId('guided-roadmap').querySelector('.roadmap-overview')!;
    expect(overview).toHaveTextContent(duration(minutes) + ' guided time');
    const projects = new Set(steps.flatMap(s => s.resources).filter(key => key.startsWith('project:')));
    const estimates = overview.querySelectorAll('details li');
    expect(estimates).toHaveLength(projects.size);
    for (const key of projects) {
      const project = findProject(key.slice(8))!;
      expect(overview).toHaveTextContent('Independent project time is extra');
      expect(overview).toHaveTextContent(project.title + ' · ' + project.hours);
    }

    expectSuggestion(findStudyLink(steps[0]!.resources[0]!)!.url);
    const extra = screen.getByRole('region', {name: 'Apply this skill to a new problem'});
    const bridge = bridges[id]!;
    expect(extra.querySelector('a')).toHaveAttribute('href', '/engineering/' + bridge.module);
    expect(extra.querySelector('a[href$="#check"]')).toBeInTheDocument();
    if (bridge.track) {
      expect(extra.querySelector('a[href^="/specializations/"]')).toHaveAttribute('href', '/specializations/' + bridge.track);
      expect(extra.querySelector('a[href^="/engineering/cases/"]')).toHaveAttribute('href', '/engineering/cases/' + (bridge.incident ?? bridge.track));
      expect(extra.querySelector('a[href^="/engineering/projects/"]')).toHaveAttribute('href', '/engineering/projects/' + bridge.track);
    }
  });

  it('resumes the right delivery topic and starts at the next unfinished activity', () => {
    const p = emptyProgress();
    p.checklists[roadmapListId('devops')] = ['shell-git'];
    for (const id of ['open-a-website', 'ip-subnets', 'http-methods-status-codes', 'docker-image-vs-container']) {
      p.lessons[id] = { sections: [...SECTION_IDS] };
    }
    progressStore.replace(p);
    renderPath('devops');
    const next = findStudyLink('lesson:docker-volumes-networking')!;
    expectSuggestion(next.url);
    const group = document.querySelector('#milestone-delivery')!;
    expect(group.querySelector('select')).toHaveDisplayValue('2. Containers · Up next');
    expect(group.querySelector('.session-controls')).toHaveTextContent('Next topic · CI/CD with Jenkins');
    expect(group.querySelector('[data-next=true]')).toBeVisible();
    fireEvent.change(group.querySelector('select')!, { target: { value: '0' } });
    expect(group.querySelector('.session-controls')).toHaveTextContent('Up next for you · Containers');
    expect(group.querySelector('[data-next=true]')).not.toBeVisible();
    expectSuggestion(next.url);
    expect(progressStore.get().checklists).toEqual(p.checklists);
  });

  it('explains the independent follow and bookmark actions on a path already being studied', () => {
    progressStore.replace({ ...emptyProgress(), studyPath: 'qa-engineer' });
    renderPath('qa-engineer');
    expect(screen.getByText('You’re studying this path.').parentElement).toHaveTextContent('Follow sets your main path in My Learning. Bookmark saves a link for later.');
    fireEvent.click(screen.getByTestId('bookmark'));
    expect(screen.getByTestId('follow-path')).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByTestId('follow-path'));
    expect(progressStore.get().careerPath).toBe('qa-engineer');
    fireEvent.click(screen.getByTestId('follow-path'));
    expect(progressStore.get().careerPath).toBeUndefined();
    expect(progressStore.get().bookmarks).toContain('path:qa-engineer');
  });

  it('resumes the first gap on the open roadmap without changing the followed path', () => {
    const p = emptyProgress();
    p.careerPath = 'devops';
    p.lessons['variables-types-memory'] = { sections: [...SECTION_IDS] };
    progressStore.replace(p);
    renderPath('ai-engineer');

    expectSuggestion(findStudyLink('lesson:control-flow-functions')!.url);
    fireEvent.click(screen.getByTestId('next-resource'));
    expect(progressStore.get()).toMatchObject({ studyPath: 'ai-engineer', careerPath: 'devops' });
  });

  it('waits for required practice confirmation and then advances both suggestions together', () => {
    const p = emptyProgress();
    for (const id of ['variables-types-memory', 'control-flow-functions']) p.lessons[id] = { sections: [...SECTION_IDS] };
    progressStore.replace(p);
    renderPath('ai-engineer');

    expect(screen.queryByTestId('next-resource')).toBeNull();
    fireEvent.click(screen.getByLabelText('Mark Step 1 complete'));
    expectSuggestion(findStudyLink('lesson:ml-training-overfitting')!.url);
  });

  it('labels extra skill practice as optional after completing the checklist', () => {
    const p = emptyProgress();
    p.checklists[roadmapListId('qa-engineer')] = journey('qa-engineer', p).steps.map(step => step.id);
    progressStore.replace(p);
    renderPath('qa-engineer');

    expect(screen.queryByTestId('start-journey')).toBeNull();
    expect(screen.getByTestId('next-skill')).toHaveTextContent('Optional practice');
  });
});
