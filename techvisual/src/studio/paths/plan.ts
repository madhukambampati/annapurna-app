import { withPrerequisites } from '../../data/sequence';
import { findLesson, lessonPath } from '../../lessons/registry';
import { finishedStudy, type Progress } from '../../platform/progress/model';
import { modules } from '../catalog';
import { applied } from '../titles';
import type { Track } from './index';

export interface Activity {
  type: 'Lesson' | 'Lab' | 'Case' | 'Project';
  title: string;
  href: string;
  minutes: number;
  done: boolean;
  check?: { done: boolean; href: string };
  review?: { title: string; href: string }[];
}

export function foundationLessons(track: Track) {
  return withPrerequisites(track.foundation.map(id => `lesson:${id}` as const))
    .map(key => findLesson(key.slice(7))!);
}

/** All completion derives from the same lesson and studio records that backups restore. */
export function trackPlan(track: Track, progress: Progress) {
  const done = new Set(progress.studio);
  const foundations: Activity[] = [];
  // Keep prerequisite reading beside the first lesson that uses it. Only
  // required lessons contribute to time, progress and the next-step button.
  const review: NonNullable<Activity['review']> = [];
  for (const lesson of foundationLessons(track)) {
    const link = { title: lesson.title, href: lessonPath(lesson) };
    if (track.reviewOnly?.includes(lesson.id)) {
      review.push(link);
      continue;
    }
    foundations.push({
      ...link, type: 'Lesson', minutes: lesson.minutes,
      done: finishedStudy(progress, lesson.id), review: review.splice(0),
    });
  }
  const stages = track.stages.map(s => s.modules.map((id): Activity => {
    const { title, minutes } = modules.find(m => m.id === id)!;
    const href = '/engineering/' + id;
    return {
      type: 'Lab', title, minutes, href, done: done.has('lab:' + id),
      check: { done: done.has('check:' + id), href: href + '#check' },
    };
  }));
  const application = applied.filter(a => a.id === track.id).map((a): Activity => ({
    type: a.kind === 'case' ? 'Case' : 'Project', title: a.title, href: a.path,
    minutes: a.minutes, done: done.has(a.kind + ':' + track.id),
  }));
  const groups = [foundations, ...stages, application];
  const activities = groups.flat();
  const minutes = activities.reduce((sum, a) => sum + a.minutes, 0);
  const tasks = activities.flatMap(a => a.check
    ? [a, { ...a.check, title: 'Check · ' + a.title }]
    : [a]);
  const next = tasks.find(a => !a.done);
  return { groups, minutes, next, total: tasks.length, earned: tasks.filter(a => a.done).length };
}
