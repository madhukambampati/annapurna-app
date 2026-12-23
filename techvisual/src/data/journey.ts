import { findLesson, type LessonEntry } from '../lessons/registry';
import { finishedStudy, isLabComplete, lessonRatio, type Progress } from '../platform/progress/model';
import { isItemDone } from './completion';
import { guidedRoadmap, roadmapListId } from './guidedRoadmaps';
import { findLabEntry } from './labIndex';
import { PATH_TOPICS } from './pathTopics';
import { orderedTopicLessons, withPrerequisites } from './sequence';
import { TOPIC_START } from './topicStart';
import type { ItemKey } from './types';

export function studySequence(topic: string): LessonEntry[] {
  const before = TOPIC_START[topic]?.before ?? [];
  const ids = [...before, ...orderedTopicLessons(topic).map(l => l.id)];
  return withPrerequisites(ids.map<ItemKey>(id => `lesson:${id}`)).map(key => findLesson(key.slice(7))!);
}

/** A course's own lessons, numbered in order, each with the lessons from other courses it relies on. */
export function courseSteps(topic: string) {
  const own = new Set(orderedTopicLessons(topic));
  const steps: { lesson: LessonEntry; prep: LessonEntry[] }[] = [];
  let prep: LessonEntry[] = [];
  for (const lesson of studySequence(topic)) {
    if (own.has(lesson)) {
      steps.push({ lesson, prep });
      prep = [];
    } else prep.push(lesson);
  }
  return steps;
}

export function duration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function guidedMinutes(key: ItemKey): number {
  const [kind, id] = key.split(':');
  if (kind === 'lesson') return findLesson(id!)!.minutes;
  if (kind === 'lab') return findLabEntry(id)!.minutes;
  if (kind === 'path') return plan(id!).reduce((sum, step) => sum + step.minutes, 0);
  return kind === 'project' ? 90 : 30;
}

function plan(id: string) {
  const seen = new Set<ItemKey>();
  return guidedRoadmap(id)!.steps.map(step => {
    // Explicit reviews belong in this step too. Let the prerequisite walk
    // place them before the activity that uses them, without repeating the
    // rest of the foundations already covered in earlier steps.
    for (const key of step.resources) seen.delete(key);
    const resources = withPrerequisites(step.resources, seen);
    return { ...step, resources, minutes: resources.reduce((sum, key) => sum + guidedMinutes(key), 0) };
  });
}

/**
 * The numbered steps shown to learners: runs of adjacent activities within a
 * saved milestone. A milestone's own practice and check sit in its last step.
 */
function topicsOf(pathId: string, step: ReturnType<typeof plan>[number]) {
  const plans = PATH_TOPICS[pathId]?.[step.id] ?? [{ title: step.title, extra: [] }];
  let start = 0;
  return plans.map((topic, i) => {
    const last = i === plans.length - 1;
    // An outdated boundary may move an activity to the last step, never hide it.
    const end = last || !topic.through ? step.resources.length : step.resources.indexOf(topic.through, start) + 1 || start;
    const resources = step.resources.slice(start, end);
    start = end;
    return {
      id: plans.length === 1 ? step.id : `${step.id}-${i + 1}`,
      milestone: step.id, first: i === 0, last,
      title: topic.title, about: topic.about ?? step.title, extra: topic.extra, resources,
      minutes: resources.reduce((sum, key) => sum + guidedMinutes(key), 0),
    };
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

export function roadmapComplete(pathId: string, p: Progress): boolean {
  return !journey(pathId, p).current;
}

export function journey(pathId: string, p: Progress) {
  const checked = p.checklists[roadmapListId(pathId)] ?? [];
  const steps = plan(pathId).map(step => {
    // Derive completion from current evidence. Do not turn earned progress into
    // a permanent self-check that survives a reset or a different backup.
    const inherited = Boolean(step.completedByPath && roadmapComplete(step.completedByPath, p));
    const complete = step.resources.length > 0 && step.resources.every(key =>
      key === `path:${step.completedByPath}` ? inherited : isItemDone(p, key));
    const automatic = complete && !step.requiresConfirmation;
    const done = automatic || checked.includes(step.id);
    const units = step.resources.length + (step.requiresConfirmation ? 1 : 0);
    const fraction = done ? 1 : step.resources.reduce((sum, key) => sum + credit(p, key), 0) / Math.max(1, units);
    return { ...step, inherited, automatic, confirm: complete && !done, done, fraction };
  });
  const done = steps.filter(step => step.done).length;
  const current = steps.find(step => !step.done);
  const topics = steps.flatMap(step => topicsOf(pathId, step).map(topic => {
    const finished = topic.resources.filter(key => isItemDone(p, key) || (key.startsWith('path:') && step.inherited)).length;
    return {
      ...topic, finished,
      // Practice that needs the learner's own confirmation keeps its step open.
      done: step.done || (finished === topic.resources.length && !(topic.last && step.requiresConfirmation)),
    };
  }));
  // Every step has the same weight. Work done out of order counts immediately.
  const percent = Math.round(100 * steps.reduce((sum, step) => sum + step.fraction, 0) / steps.length);
  return {
    steps, current, done, topics,
    percent: current ? Math.min(99, percent) : 100,
    minutes: steps.reduce((sum, step) => sum + step.minutes, 0),
  };
}
