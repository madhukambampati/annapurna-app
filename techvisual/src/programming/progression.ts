import { checklistIds } from '../platform/progress/catalogue';
import { PASS_RATIO } from '../platform/progress/gamification';
import { bestAssessments, type Progress } from '../platform/progress/model';
import { courseStatus, listFor } from './catalogue';
import type { LanguageId } from './types';

export const codingList = (id: LanguageId) => 'course-' + id;
export const examId = (id: LanguageId) => 'coding-' + id;
export const unitLink = (id: LanguageId, unit: string) => '/programming/' + id + '?unit=' + encodeURIComponent(unit);
export const phases = ['predict', 'trace', 'repair'] as const;
export const codingTasks = ['rate', 'text', 'threshold', 'countdown'] as const;
export const examSize = 8;

// The entire lesson text stays out of the home page, progress validator and dashboard.
export function languageStatus(id: LanguageId, p: Progress) {
  const basics = p.checklists[listFor(id)] ?? [];
  const foundations = courseStatus(basics);
  const saved = p.checklists[codingList(id)] ?? [];
  const items = checklistIds(codingList(id)) ?? [];
  const repairs = items.filter(key => key.startsWith('repair-'));
  const done = repairs.filter(key => phases.every(phase => saved.includes(phase + key.slice(6)))).length;
  const best = bestAssessments(p).get(examId(id));
  const passed = !!best && best.score / best.total >= PASS_RATIO;
  const remaining = items.find(key => !saved.includes(key));
  const next = !foundations.finished ? 'start-' + (foundations.step + 1)
    : !remaining ? 'assessment'
    : remaining.startsWith('project-') ? 'project'
    : remaining.startsWith('task-') ? 'editor'
    : remaining.slice(remaining.indexOf('-') + 1);
  return {
    foundations, saved, done, total: repairs.length, best, passed, next,
    started: !!(basics.length || saved.length || best),
    complete: foundations.finished && !remaining && passed,
    exercises: codingTasks.filter(key => saved.includes('task-' + key)).length,
    project: items.filter(key => key.startsWith('project-')).every(key => saved.includes(key)),
  };
}
