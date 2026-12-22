import { describe, expect, it } from 'vitest';
import { findLesson, LESSONS } from '../lessons/registry';
import { emptyProgress, SECTION_IDS } from '../platform/progress/model';
import { CAREER_PATHS, pathSkills } from './careers';
import { guidedRoadmap, roadmapListId } from './guidedRoadmaps';
import { journey } from './journey';
import { currentPath, pathStudy } from './nextStudy';
import { PATH_TOPICS } from './pathTopics';
import { findSkill } from './skills';
import { findStudyLink } from './studyLinks';

it('covers exactly the published paths', () => {
  expect(Object.keys(PATH_TOPICS).sort()).toEqual(CAREER_PATHS.map(p => p.id).sort());
});

describe.each(CAREER_PATHS)('$id numbered steps', path => {
  const { steps, topics, minutes } = journey(path.id, emptyProgress());

  it('splits each saved milestone at real boundaries without moving, dropping or repeating an activity', () => {
    expect(Object.keys(PATH_TOPICS[path.id]!)).toEqual(guidedRoadmap(path.id)!.steps.map(s => s.id));
    for (const step of steps) {
      const own = topics.filter(t => t.milestone === step.id);
      expect(own.flatMap(t => t.resources)).toEqual(step.resources);
      const plans = PATH_TOPICS[path.id]![step.id]!;
      expect(own.map(t => t.last)).toEqual(plans.map((_, i) => i === plans.length - 1));
      // Every boundary must name the activity that really ends that step.
      plans.forEach((p, i) => { if (i < plans.length - 1) expect(own[i]!.resources.at(-1), p.title).toBe(p.through); });
    }
    expect(topics.reduce((sum, t) => sum + t.minutes, 0)).toBe(minutes);
  });

  it('is short enough to read at a glance', () => {
    expect(topics.length).toBeGreaterThanOrEqual(4);
    expect(topics.length).toBeLessThanOrEqual(12);
    expect(new Set(topics.map(t => t.title)).size).toBe(topics.length);
    expect(new Set(topics.map(t => t.id)).size).toBe(topics.length);
    for (const t of topics) {
      expect(t.resources.length, t.title).toBeGreaterThanOrEqual(1);
      expect(t.resources.length, t.title).toBeLessThanOrEqual(8);
      expect(t.title.length, t.title).toBeLessThanOrEqual(38);
      expect(t.about.length, t.about).toBeLessThanOrEqual(75);
    }
  });

  it('places every unscheduled lesson and lab from the skill map once, after what it needs', () => {
    const scheduled = new Set(topics.flatMap(t => t.resources));
    const expected = [...new Set(pathSkills(path).flatMap(id => findSkill(id)!.resources))]
      .filter(k => /^(lesson|lab):/.test(k) && findStudyLink(k) && !scheduled.has(k));
    expect(topics.flatMap(t => t.extra).sort()).toEqual(expected.sort());
    const firstAt = new Map<string, number>();
    topics.forEach((t, i) => { for (const k of [...t.resources, ...t.extra]) if (!firstAt.has(k)) firstAt.set(k, i); });
    topics.forEach((t, i) => t.extra.forEach((key, n) => {
      if (!key.startsWith('lesson:')) return;
      for (const id of findLesson(key.slice(7))!.prerequisites) {
        const need = `lesson:${id}` as const;
        const at = firstAt.get(need);
        if (at !== undefined) expect(at, `${key} needs ${need}`).toBeLessThanOrEqual(i);
        if (t.extra.includes(need)) expect(t.extra.indexOf(need), `${key} needs ${need}`).toBeLessThan(n);
      }
    }));
  });

  it('keeps credit for each milestone a learner already ticked', () => {
    for (const step of steps) {
      const p = emptyProgress();
      p.checklists[roadmapListId(path.id)] = [step.id];
      const after = journey(path.id, p);
      expect(after.topics.filter(t => t.done).map(t => t.milestone)).toEqual(topics.filter(t => t.milestone === step.id).map(() => step.id));
      expect(after.percent).toBe(Math.min(99, Math.round(100 / steps.length)));
    }
  });
});

it('follows the learner from topic to topic and ends at the milestone check', () => {
  const p = emptyProgress();
  p.studyPath = 'devops';
  const finish = (...ids: string[]) => { for (const id of ids) p.lessons[id] = { sections: [...SECTION_IDS] }; };
  expect(currentPath(p)).toMatchObject({ index: 0, check: 2, topic: { title: 'Linux' } });
  // Work done ahead counts for its own step and does not move the learner past a gap.
  finish('git-commits-history');
  expect(currentPath(p)).toMatchObject({ index: 0, topic: { title: 'Linux', finished: 0 } });
  expect(currentPath(p, 'lesson:git-branches-merging')).toMatchObject({ index: 1, topic: { title: 'Git', finished: 1 } });
  p.checklists[roadmapListId('devops')] = ['shell-git'];
  finish('open-a-website', 'ip-subnets', 'http-methods-status-codes');
  const now = currentPath(p)!;
  expect(now).toMatchObject({ index: 4, topic: { title: 'Docker' }, next: { key: 'lesson:docker-image-vs-container' } });
  expect(now.checkUrl).toBe('/career-paths/devops#milestone-delivery-6');
});

it('keeps a step with its own practice open until the learner confirms it', () => {
  const path = CAREER_PATHS.find(p => p.id === 'ai-engineer')!;
  const p = emptyProgress();
  for (const lesson of LESSONS) p.lessons[lesson.id] = { sections: [...SECTION_IDS] };
  expect(pathStudy(path, p)).toMatchObject({ index: 0, next: undefined, topic: { title: 'Python', finished: 2, done: false } });
  p.checklists[roadmapListId('ai-engineer')] = ['python'];
  expect(pathStudy(path, p)).toMatchObject({ index: 1, topic: { title: 'Machine learning basics' } });
});
