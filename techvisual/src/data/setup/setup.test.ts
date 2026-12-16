import { describe, expect, it } from 'vitest';
import type { LessonContent } from '../../content/schema';
import { LESSONS, lessonPath } from '../../lessons/registry';
import { LAB_INDEX } from '../labIndex';
import { PROJECTS } from '../projects';
import { ciSteps } from './ci';
import { browserProjects } from './browserProjects';
import { lessonGuide } from './lessons';
import { projectGuides } from './projects';
import type { Recipe } from './recipe';
import { toolGuides } from './tools';

const lessons = import.meta.glob<LessonContent>('../../../content/*/en.json', { eager: true, import: 'default' });

function checkGuide(guide: Recipe) {
  expect(guide.title).toBeTruthy();
  expect(guide.steps.length).toBeGreaterThanOrEqual(2);
  expect(guide.source).toMatch(/^https:\/\//);
  expect(guide.recovery).toBeTruthy();
  expect(guide.expected).toBeTruthy();
  expect([...guide.steps, guide.code].join('\n')).not.toMatch(/undefined|\$k\b/);
}

describe('optional local walkthroughs', () => {
  it('pairs every published lesson with an in-browser experiment and a setup guide', () => {
    for (const lesson of LESSONS) {
      const content = lessons['../../../content/' + lesson.id + '/en.json']!;
      expect(content.experiment.intro, lesson.id).toBeTruthy();
      checkGuide(lessonGuide(lesson.id, content));
    }
  });

  it('offers working routes and optional setup for all projects', () => {
    const destinations = new Set([...LAB_INDEX.map(l => l.url), ...LESSONS.map(l => lessonPath(l) + '#experiment')]);
    for (const project of PROJECTS) {
      const practice = browserProjects[project.id]!;
      expect(practice.task, project.id).toBeTruthy();
      if (practice.url === '#workbench-heading') expect(project.id).toMatch(/^checkout-/);
      else expect(destinations.has(practice.url), project.id).toBe(true);
      checkGuide(projectGuides[project.id]!);
    }
  });

  it('pairs project CI tasks with setup and verification instructions and a working simulation link', () => {
    for (const project of PROJECTS.filter(p => p.steps.some(step => step.id === 'ci'))) {
      expect(ciSteps[project.id], project.id).toHaveLength(2);
    }
    const targets = [...LESSONS, ...PROJECTS].map(target => target.id);
    for (const id of Object.keys(ciSteps)) expect(targets).toContain(id);
    expect(LAB_INDEX.map(l => l.url)).toContain('/labs/jenkins');
  });

  it('keeps PRs local and targets the isolated practice cluster for every kubectl action', () => {
    const review = toolGuides['git-pull-requests']!.steps.join('\n');
    expect(review).toContain('git diff main...review');
    expect(review).not.toMatch(/git push|git remote/);
    for (const guide of Object.values(toolGuides)) {
      const commands = guide.steps.flatMap(step => step.split('\n').slice(1));
      for (const line of commands) {
        if (line.startsWith('kubectl ') && line !== 'kubectl version --client') {
          expect(line).toMatch(/^kubectl --kubeconfig=tv-kind.yaml /);
        }
      }
    }
  });
});
