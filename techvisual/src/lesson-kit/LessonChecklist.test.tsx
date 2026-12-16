import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nProvider } from '../i18n/I18nProvider';
import { emptyProgress, finishedStudy, markSection, passWorkshop, SECTION_IDS, type Progress } from '../platform/progress/model';
import { LessonChecklist } from './LessonChecklist';

afterEach(cleanup);

const id = 'load-balancing';
const now = new Date();
const goal = 'Score at least 80% (4 of 5 correct).';

function checklist(progress: Progress) {
  return <MemoryRouter><I18nProvider lang="en">
    <LessonChecklist record={progress.lessons[id]} complete={finishedStudy(progress, id)} quizGoal={goal} />
  </I18nProvider></MemoryRouter>;
}

describe('lesson checklist', () => {
  it('describes every credit action, with a link to the part that earns it', () => {
    const progress = markSection(emptyProgress(), id, 'quiz', now);
    const { rerender } = render(checklist(progress));
    fireEvent.click(screen.getByText('Full lesson checklist'));
    expect(screen.getByText(/finish all 7 parts/)).toBeVisible();
    expect(screen.getAllByText('To do')).toHaveLength(6);
    expect(screen.getAllByText('Done')).toHaveLength(1);
    const links = screen.getAllByRole('link');
    expect(links.map(link => link.getAttribute('href'))).toEqual(SECTION_IDS.map(section => '/#' + section));
    for (const link of links) expect(link).toHaveAccessibleDescription();
    expect(screen.getByRole('link', { name: 'See how it works' })).toHaveAccessibleDescription(/visit every frame/);
    expect(screen.getByRole('link', { name: 'Interview prep' })).toHaveAccessibleDescription(/reveal its answer/);
    expect(screen.getByText(goal)).toBeVisible();

    rerender(checklist(SECTION_IDS.reduce((p, section) => markSection(p, id, section, now), progress)));
    expect(screen.getByText(/Lesson complete/)).toBeVisible();
    expect(screen.getAllByText('Done')).toHaveLength(7);
  });

  it('recognises the alternate workshop route without demanding extra sections', () => {
    const progress = passWorkshop(markSection(emptyProgress(), id, 'analogy', now), id, now);
    const { rerender } = render(checklist(progress));
    fireEvent.click(screen.getByText('Full lesson checklist'));
    expect(screen.getByText(/You finished the workshop/)).toBeVisible();
    expect(screen.getByText('To do').closest('li')).toHaveTextContent(goal);
    expect(screen.getAllByText('Optional')).toHaveLength(5);
    rerender(checklist(markSection(progress, id, 'quiz', now)));
    expect(screen.getByText(/Lesson complete/)).toBeVisible();
    expect(screen.getByText(/You passed the workshop and quiz/)).toBeVisible();
    expect(screen.queryByText('To do')).toBeNull();
  });
});
