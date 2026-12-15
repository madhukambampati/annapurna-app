import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { CAREER_PATHS } from '../../data/careers';
import { duration, journey } from '../../data/journey';
import { findProject } from '../../data/projects';
import { I18nProvider } from '../../i18n/I18nProvider';
import { findLesson, lessonPath } from '../../lessons/registry';
import { emptyProgress } from '../../platform/progress/model';
import CareerPathPage from './CareerPathPage';

afterEach(cleanup);

describe('career roadmap guidance', () => {
  it.each(CAREER_PATHS)('labels guided time and gives each independent build estimate once on $id', ({ id }) => {
    render(<MemoryRouter initialEntries={['/career-paths/' + id]}>
      <I18nProvider lang="en">
        <Routes><Route path="/career-paths/:pathId" element={<CareerPathPage />} /></Routes>
      </I18nProvider>
    </MemoryRouter>);

    const { minutes, steps } = journey(id, emptyProgress());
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

    if (['mobile', 'inference-engineering', 'ml-engineer', 'data-engineer', 'database-engineer', 'fde'].includes(id)) {
      expect(screen.getByTestId('next-resource')).toHaveAttribute('href', lessonPath(findLesson('variables-types-memory')!));
    }
  });
});
