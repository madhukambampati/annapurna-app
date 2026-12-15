import { findLesson, type LessonEntry } from '../lessons/registry';
import { finishedStudy, isLabComplete, lessonRatio, type Progress } from '../platform/progress/model';
import { isItemDone } from './completion';
import { guidedRoadmap, roadmapListId } from './guidedRoadmaps';
import { findLabEntry } from './labIndex';
import { orderedTopicLessons, withPrerequisites } from './sequence';
import { TOPIC_START } from './topicStart';
import type { ItemKey } from './types';

export function studySequence(topic: string): LessonEntry[] {
  const before = TOPIC_START[topic]?.before ?? [];
  const ids = [...before, ...orderedTopicLessons(topic).map(l => l.id)];
  return withPrerequisites(ids.map<ItemKey>(id => `lesson:${id}`)).map(key => findLesson(key.slice(7))!);
}

export function duration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

function estimate(key: ItemKey): number {
  const [kind, id] = key.split(':');
  if (kind === 'lesson') return findLesson(id!)!.minutes;
  if (kind === 'lab') return findLabEntry(id)!.minutes;
  if (kind === 'path') return plan(id!).reduce((sum, step) => sum + step.minutes, 0);
  return kind === 'project' ? 90 : 30;
}

function plan(id: string) {
  const seen = new Set<ItemKey>();
  return guidedRoadmap(id)!.steps.map(step => {
    const resources = withPrerequisites(step.resources, seen);
    // A repeated lab can be used for a different task later in the roadmap.
    for (const key of step.resources) if (!resources.includes(key)) resources.push(key);
    return { ...step, resources, minutes: resources.reduce((sum, key) => sum + estimate(key), 0) };
  });
}

function credit(p: Progress, key: ItemKey): number {
  const [kind, id] = key.split(':');
  if (kind === 'lesson') return finishedStudy(p, id!) ? 1 : lessonRatio(p, id!);
  if (kind === 'lab') {
    const lab = findLabEntry(id)!;
    const tasks = p.labs[lab.id]?.tasks ?? [];
    return isLabComplete(p, lab.id) ? 1 : lab.taskIds.filter(task => tasks.includes(task)).length / lab.taskIds.length;
  }
  if (kind === 'path') return journey(id!, p).percent / 100;
  return isItemDone(p, key) ? 1 : 0;
}

export function journey(pathId: string, p: Progress) {
  const checked = p.checklists[roadmapListId(pathId)] ?? [];
  const steps = plan(pathId).map(step => {
    const prior = step.completedByPath;
    const inherited = Boolean(prior && guidedRoadmap(prior)?.steps.every(s =>
      p.checklists[roadmapListId(prior)]?.includes(s.id)));
    return { ...step, inherited, done: inherited || checked.includes(step.id) };
  });
  const done = steps.filter(step => step.done).length;
  const current = steps.find(step => !step.done);
  // Reserve one unit for the learner's independent demonstration.
  const partial = current ? current.resources.reduce((sum, key) => sum + credit(p, key), 0) / (current.resources.length + 1) : 0;
  return {
    steps, current, done,
    percent: Math.round(100 * (done + partial) / steps.length),
    minutes: steps.reduce((sum, step) => sum + step.minutes, 0),
  };
}
