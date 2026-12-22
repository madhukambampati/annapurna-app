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
import CareerPathPage from './CareerPathPage';

// jsdom has no layout, so it does not implement scrolling.
Element.prototype.scrollIntoView ??= () => {};

afterEach(() => {
  cleanup();
  progressStore.clearAll();
});

function renderPath(id: string, hash = '') {
  render(<MemoryRouter initialEntries={['/career-paths/' + id + hash]}>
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

    const { minutes, steps, topics } = journey(id, emptyProgress());
    expect(screen.getByTestId('path-overview')).toHaveTextContent(`${topics.length} steps · about ${duration(minutes)}`);
    const more = screen.getByTestId('path-more');
    expect(more).not.toHaveAttribute('open');
    expect(more).toContainElement(screen.getByTestId('path-coverage'));
    const guide = screen.getByTestId('guided-roadmap');
    expect(guide).not.toContainElement(more);
    const coding = codingPractice(id)!;
    const courses = screen.getByTestId('path-coding');
    const beside = topics.find(t => t.id === courses.closest('[data-step]')!.getAttribute('data-step'))!;
    expect(beside.milestone).toBe(coding.step);
    expect([...courses.querySelectorAll('a')].map(link => link.getAttribute('href')))
      .toEqual(coding.languages.map(lang => '/programming/' + lang));
    for (const lang of coding.languages) expect(LANGUAGE_COURSES.some(c => c.id === lang)).toBe(true);

    // Every numbered step shows its own activities in order, and each
    // milestone keeps one practice task, one goal and one tick box.
    const cards = [...guide.querySelectorAll('[data-step]')];
    expect(cards.map(card => card.getAttribute('data-step'))).toEqual(topics.map(t => t.id));
    cards.forEach((card, i) => {
      expect(card.querySelector('summary')).toHaveTextContent(`Step ${i + 1}. ${topics[i]!.title}`);
      expect([...card.querySelectorAll('.study-order .study-link')].map(a => a.getAttribute('href')))
        .toEqual(topics[i]!.resources.map(key => findStudyLink(key)!.url));
      expect([...card.querySelectorAll('[data-testid="step-extra"] a')].map(a => a.getAttribute('href')))
        .toEqual(topics[i]!.extra.map(key => findStudyLink(key)!.url));
    });
    for (const step of steps) {
      expect(guide).toHaveTextContent(step.learn);
      expect(guide).toHaveTextContent(step.practice);
      expect(guide).toHaveTextContent(step.doneWhen);
    }
    expect(guide.querySelectorAll('.milestone-practice input[type="checkbox"]')).toHaveLength(steps.length);
    const projects = new Set(steps.flatMap(s => s.resources).filter(key => key.startsWith('project:')));
    expect(more.querySelectorAll('[data-testid="project-time"] li')).toHaveLength(projects.size);
    for (const key of projects) {
      const project = findProject(key.slice(8))!;
      expect(more).toHaveTextContent(project.title + ' · ' + project.hours);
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
    const docker = document.querySelector('#milestone-delivery-2')!;
    expect(docker).toHaveAttribute('open');
    expect(docker.querySelector('summary')).toHaveTextContent('Step 5. Docker');
    expect(docker.querySelector('summary')).toHaveTextContent('You are here');
    expect(document.querySelector('[data-step="delivery-1"]')).toHaveAttribute('data-state', 'done');
    expect(screen.getByTestId('guided-roadmap')).toHaveTextContent('4 of 12 steps complete');
    expect(progressStore.get().checklists).toEqual(p.checklists);
  });

  it.each([
    ['devops', 'delivery', 'delivery-1'],
    ['devops', 'delivery-6', 'delivery-6'],
    ['ai-engineer', 'python', 'python'],
  ])('opens %s link #milestone-%s at step %s', (path, anchor, step) => {
    renderPath(path, '#milestone-' + anchor);
    expect(document.getElementById('milestone-' + step)).toHaveAttribute('open');
  });

  it('opens the closed details section for a link into it', () => {
    renderPath('ai-engineer', '#roadmap-badge');
    expect(screen.getByTestId('path-more')).toHaveAttribute('open');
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
