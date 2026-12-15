import { describe, expect, it } from 'vitest';
import { findLesson, LESSONS, lessonPath } from '../lessons/registry';
import { emptyProgress, finishedStudy, visit, type Progress } from '../platform/progress/model';
import { learningOrder, recommendNext } from '../platform/roadmap/roadmap';
import { CAREER_PATHS, pathSkills } from './careers';
import { isItemDone, learnerSkillStatuses } from './completion';
import { findLabEntry } from './labIndex';
import { afterLesson } from './lessonTarget';
import { nextSkillResource, resumeTarget } from './nextStudy';
import { findProject } from './projects';
import { orderedTopicLessons } from './sequence';
import { SKILLS } from './skills';
import { STUDY_LINKS } from './studyLinks';
import type { ItemKey } from './types';

const now = new Date('2026-12-14T12:00:00Z');

// Model completed local activities without using the recommendation code to set their order.
function complete(p: Progress, key: ItemKey) {
  const id = key.slice(key.indexOf(':') + 1);
  if (key.startsWith('lesson:')) p.lessons[id] = { sections: ['quiz'], workshopPassed: true };
  else if (key.startsWith('lab:')) p.labs[id] = { tasks: findLabEntry(id)!.taskIds, completedAt: now.toISOString() };
  else if (key.startsWith('scenario:')) p.scenarios[id] = { solvedAt: now.toISOString(), hintsUsed: 0, wrongAttempts: 0 };
  else if (key.startsWith('project:')) p.checklists['project-' + id] = findProject(id)!.steps.map(step => step.id);
  else throw Error('Unhandled skill resource ' + key);
}

describe('detailed skill map suggestions', () => {
  it.each(CAREER_PATHS)('reaches every available skill on $id without skipping a prerequisite or repeating work', path => {
    const p = emptyProgress();
    const order = learningOrder(SKILLS, pathSkills(path));
    let statuses = learnerSkillStatuses(p);
    for (let skill = recommendNext(order, statuses); skill; skill = recommendNext(order, statuses)) {
      const target = nextSkillResource(skill, p)!;
      expect(isItemDone(p, target.key), target.key).toBe(false);
      const id = target.key.split(':')[1]!;
      const activity = target.kind === 'lesson' ? findLesson(id) : target.kind === 'lab' ? findLabEntry(id) : undefined;
      for (const prior of activity?.prerequisites ?? []) {
        expect(finishedStudy(p, prior), target.key + ' needs ' + prior).toBe(true);
      }
      complete(p, target.key);
      expect(isItemDone(p, target.key)).toBe(true);
      statuses = learnerSkillStatuses(p);
    }
    for (const id of order) expect(['done', 'planned']).toContain(statuses[id]!.status);
  });

  it('leads into asynchronous programming one unfinished prerequisite at a time', () => {
    const p = emptyProgress();
    for (const id of ['variables-types-memory', 'control-flow-functions', 'async-programming']) {
      expect(nextSkillResource('programming-basics', p)?.key).toBe('lesson:' + id);
      complete(p, `lesson:${id}`);
    }
  });
});

describe('direct lesson recommendations without a selected career or topic', () => {
  it('offers the missing foundations across all lesson routes and skips ones already completed', () => {
    for (const lesson of LESSONS) {
      const sequence = orderedTopicLessons(lesson.topic);
      const index = sequence.indexOf(lesson);
      const p = visit(emptyProgress(), `lesson:${lesson.id}`, now);
      const earlier = sequence.slice(0, index + 1);
      for (const entry of earlier) complete(p, `lesson:${entry.id}`);
      const next = sequence[index + 1];
      if (!next) {
        expect(afterLesson(lesson, p).endOfSequence).toBe(true);
        continue;
      }
      // Follow each suggestion through to the original destination. No topic
      // selection is needed to find a missing cross-subject prerequisite.
      while (!finishedStudy(p, next.id)) {
        const target = afterLesson(lesson, p);
        expect(resumeTarget(p)?.url).toBe(target.url);
        const link = STUDY_LINKS.find(s => s.url === target.url)!;
        expect(link.kind).toBe('lesson');
        const suggested = findLesson(link.key.slice(7))!;
        expect(finishedStudy(p, suggested.id)).toBe(false);
        for (const prior of suggested.prerequisites) {
          expect(finishedStudy(p, prior), lesson.id + ' → ' + suggested.id + ' needs ' + prior).toBe(true);
        }
        if (suggested.topic !== lesson.topic) expect(target.studyTopic).toBe(lesson.topic);
        complete(p, link.key);
      }
    }
  });

  it('does not send a returning learner into another subject for an already completed lesson', () => {
    const p = emptyProgress();
    complete(p, 'lesson:kubernetes-node-failure');
    expect(afterLesson(findLesson('pods-deployments')!, p).url).toBe(lessonPath(findLesson('probes-requests-limits')!));
  });
});
