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
// Extra practice never changes the completion requirements of an existing course.
export const extraTasks = ['difference', 'sum', 'shift'] as const;
export const writingTasks = [...codingTasks, ...extraTasks] as const;
export type WritingTask = typeof writingTasks[number];
// Only offer editing when the complete displayed listing runs in the interpreter.
// The programming tests replay these examples with every slider value.
export const editableModules: Record<LanguageId, number[]> = {
  python: [1, 2, 3, 4, 5], javascript: [1, 2, 3, 4], typescript: [1, 2, 4], java: [1, 2, 3], rust: [1, 3],
};
export function practiceLink(language: LanguageId, task: WritingTask, from: string) {
  return unitLink(language, 'editor') + '&practice=' + task + '&from=' + encodeURIComponent(from);
}
export const examSize = 8;

// The original Python qualification is still recognised. Check the exact IDs,
// never a count. No new prediction, trace, repair or project is marked by this.
export const originalPythonTopics = new Set([
  'type-conversion', 'division', 'truth', 'string-slices', 'string-methods', 'split-join',
  'string-formatting', 'loop-control', 'list-copy', 'tuple-unpacking', 'sets',
  'dictionary-counts', 'matrices', 'sorting', 'function-scope', 'exceptions', 'file-reading',
  'modules', 'class-state', 'inheritance', 'polymorphism', 'annotations', 'generators',
  'decorators', 'json', 'timestamps', 'async-await', 'workers', 'boundary-tests',
]);

const originalJavaTopics = new Set([
  'division', 'boolean-logic', 'switch', 'for-loop', 'string-equality',
  'string-methods', 'substring', 'string-builder', 'arrays', 'matrices',
  'constructors', 'static-fields', 'encapsulation', 'method-overloading', 'inheritance',
  'method-overriding', 'abstraction', 'interfaces', 'exceptions', 'generics',
  'array-list', 'sets', 'maps', 'record-enum', 'lambdas',
  'streams', 'files', 'atomic-counter', 'boundary-tests', 'jdbc',
  'dependency-injection', 'future-composition',
]);
const originalJavaScriptTopics = new Set([
  'string-positions', 'string-methods', 'format-labels', 'numeric-input', 'strict-equality',
  'missing-counts', 'switch-routing', 'loop-controls', 'array-copies', 'matrices',
  'transform-lists', 'numeric-sort', 'object-updates', 'sets-and-maps', 'closures',
  'method-receiver', 'prototype-chain', 'private-fields', 'method-overriding', 'exact-patterns',
  'json-errors', 'promise-chains', 'event-loop', 'module-imports', 'fetch-response',
  'dom-events', 'form-values', 'safe-text', 'boundary-tests',
]);
const originalTypeScriptTopics = new Set([
  'strings', 'slicing', 'conversion', 'conditions', 'array-transform',
  'tuples', 'matrices', 'interfaces', 'literal-unions', 'unknown',
  'classes', 'overriding', 'overloads', 'generics', 'exhaustive',
  'keyof', 'utility-types', 'mapped-types', 'conditional-types', 'template-types',
  'strict-null', 'modules', 'promises', 'errors', 'runtime-validation',
  'testing',
]);
const originalRustTopics = new Set([
  'numeric-types', 'boolean-operators', 'string-methods', 'string-append', 'utf8-length',
  'slices', 'arrays', 'grid-coordinates', 'loop-control', 'vectors',
  'mutable-borrows', 'hash-maps', 'struct-methods', 'enum-match', 'option',
  'result', 'generics', 'traits', 'lifetimes', 'closures',
  'iterators', 'modules', 'buffered-logs', 'thread-join', 'channels',
  'cargo-tests',
]);
const originalTopics: Partial<Record<LanguageId, ReadonlySet<string>>> = { python: originalPythonTopics, java: originalJavaTopics, javascript: originalJavaScriptTopics, typescript: originalTypeScriptTopics, rust: originalRustTopics };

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
  const pending = items.filter(key => !key.startsWith('practice-') && !saved.includes(key));
  const pendingTopic = (key: string) => key.slice(key.indexOf('-') + 1);
  const original = originalTopics[id];
  const legacyOnly = !!original && foundations.finished && passed && pending.length > 0 &&
    pending.every(key => /^(predict|trace|repair)-/.test(key) && !original.has(pendingTopic(key)));
  // A pre-existing in-progress workshop keeps its place ahead of untouched additions.
  const underway = original && pending.find(key => /^(trace|repair)-/.test(key) && saved.includes('predict-' + pendingTopic(key)));
  const remaining = underway || pending[0];
  // An existing learner who has already opened the original modules resumes there.
  const firstMissing = pending.find(key => /^(predict|trace|repair)-first-/.test(key));
  const next = firstMissing && (basics.length === 0 || underway === firstMissing) ? pendingTopic(firstMissing)
    : !foundations.finished ? 'start-' + (foundations.step + 1)
    : !remaining ? 'assessment'
    : remaining.startsWith('project-') ? 'project'
    : remaining.startsWith('task-') ? 'editor'
    : pendingTopic(remaining);
  return {
    foundations, saved, done, total: repairs.length, best, passed, next,
    started: !!(basics.length || saved.length || best),
    legacyOnly,
    complete: legacyOnly || (foundations.finished && !remaining && passed),
    exercises: codingTasks.filter(key => saved.includes('task-' + key)).length,
    project: items.filter(key => key.startsWith('project-')).every(key => saved.includes(key)),
  };
}
