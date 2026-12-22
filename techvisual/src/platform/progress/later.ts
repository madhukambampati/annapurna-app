/**
 * Progress written by a later release (pure). An open tab or an offline copy
 * can be older than the record it reads. Entries this build has never heard
 * of are set aside, carried along untouched and written back. They earn no
 * credit here and are never shown. Invalid values under a known name are
 * still damage and follow the normal repair.
 */
import { parseItemKey } from '../../data/types';
import { assessmentSpec, checklistIds, hintCount, labTasks, lessonSpec, publishedKey } from './catalogue';
import { isObj, SECTION_IDS, studioKeys, type Obj } from './ids';
import { taskIds } from './pythonBuild';

/** One unfamiliar value, or items missing from a list, with its location. */
export interface LaterEntry { path: string[]; value: unknown; list?: true }

/** Everything older builds understand. Any other field has its own storage key. */
export const MAIN_FIELDS: ReadonlySet<string> = new Set([
  'version', 'lessons', 'quizzes', 'labs', 'scenarios', 'checklists', 'assessments', 'assessmentBests',
  'bookmarks', 'recent', 'activityDays', 'careerPath', 'studyPath', 'studyTopic', 'studio',
]);

const isName = (v: unknown): v is string =>
  typeof v === 'string' && /^[A-Za-z][\w-]{0,79}$/.test(v) && v !== 'constructor' && v !== 'prototype';
const isLaterKey = (v: unknown) => typeof v === 'string' && v.length <= 92 && !!parseItemKey(v) && !publishedKey(v);
const isCount = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 0;
const isLaterAttempt = (v: unknown) => isObj(v) && isName(v.id) && !assessmentSpec(v.id) &&
  isCount(v.score) && isCount(v.total) && Number(v.total) > 0 && typeof v.at === 'string' && isObj(v.byTopic);

export function setAside(raw: Obj): { known: Obj; later: LaterEntry[] } {
  const later: LaterEntry[] = [];
  type Visit = (value: unknown, path: string[], key: string) => unknown;
  function object(value: unknown, path: string[], familiar: (key: string) => boolean, visit?: Visit): unknown {
    if (!isObj(value)) return value;
    // Own properties only. Assigning a hostile __proto__ would hide it.
    return Object.fromEntries(Object.entries(value).flatMap(([key, item]) => {
      const at = [...path, key];
      if (familiar(key) || !isName(key)) {
        const rest = visit ? visit(item, at, key) : item;
        return rest === undefined ? [] : [[key, rest]];
      }
      later.push({ path: at, value: item });
      return [];
    }));
  }
  function items(value: unknown, path: string[], unfamiliar: (item: unknown) => boolean): unknown {
    if (!Array.isArray(value)) return value;
    const extra = value.filter(unfamiliar);
    if (!extra.length) return value;
    later.push({ path, value: extra, list: true });
    const rest = value.filter(item => !unfamiliar(item));
    // These two are only saved when they hold something.
    return rest.length || !['practice', 'assessmentBests'].includes(path.at(-1)!) ? rest : undefined;
  }
  const fields = (...names: string[]) => (key: string) => names.includes(key);
  const record = (known: (id: string) => boolean, own: string[], visit?: Visit): Visit =>
    (value, path) => object(value, path, known, (item, at) => object(item, at, fields(...own), visit));
  const names = (value: unknown, path: string[], known: readonly string[]) =>
    items(value, path, item => isName(item) && !known.includes(item));

  const sections: Record<string, Visit> = {
    lessons: record(id => !!lessonSpec(id), ['sections', 'workshopPassed', 'lastVisited'], (v, p, key) =>
      key === 'sections' ? names(v, p, SECTION_IDS) : v),
    quizzes: record(id => id.startsWith('lesson-') && !!lessonSpec(id.slice(7)), ['best', 'total', 'attempts', 'last']),
    labs: record(id => !!labTasks(id), ['tasks', 'practice', 'completedAt'], (v, p, key) =>
      key === 'tasks' ? names(v, p, labTasks(p[1]!)!) : key === 'practice' ? names(v, p, ['guided', 'challenge']) : v),
    scenarios: record(id => hintCount(id) !== undefined, ['solvedAt', 'hintsUsed', 'wrongAttempts']),
    checklists: (value, path) => object(value, path, id => !!checklistIds(id), (v, p, id) => names(v, p, checklistIds(id)!)),
    assessments: (v, p) => items(v, p, isLaterAttempt),
    assessmentBests: (v, p) => items(v, p, isLaterAttempt),
    bookmarks: (v, p) => items(v, p, isLaterKey),
    recent: (v, p) => items(v, p, item => isObj(item) && isLaterKey(item.key) && typeof item.at === 'string'),
    studio: (v, p) => items(v, p, item => isName(item) && !studioKeys.has(item)),
    pythonBuild: (value, path) => object(value, path, fields(...taskIds), (item, at) =>
      object(item, at, fields('checks', 'helped', 'passedAt', 'review'), (v, p, key) =>
        key === 'review' ? object(v, p, fields('checks', 'helped', 'passedAt')) : v)),
  };
  const selection: Record<string, string> = { careerPath: 'path:', studyPath: 'path:', studyTopic: 'topic:' };
  const known = object(raw, [], key => MAIN_FIELDS.has(key) || key === 'pythonBuild',
    (value, path, key) => Object.hasOwn(sections, key) ? sections[key]!(value, path, key) : value) as Obj;
  for (const [key, prefix] of Object.entries(selection)) {
    const id = known[key];
    if (typeof id !== 'string' || !isLaterKey(prefix + id)) continue;
    later.push({ path: [key], value: id });
    delete known[key];
  }
  return { known, later };
}

/** Return set-aside entries to their places. Current values always win. */
export function putBack(progress: Obj, later: readonly LaterEntry[]): Obj {
  if (!later.length) return progress;
  const out = structuredClone(progress);
  const studying = out.studyPath !== undefined || out.studyTopic !== undefined;
  for (const { path, value, list } of later) {
    const key = path.at(-1)!;
    if (studying && path.length === 1 && (key === 'studyPath' || key === 'studyTopic')) continue;
    let parent: unknown = out;
    for (const [i, step] of path.slice(0, -1).entries()) {
      if (!isObj(parent)) break;
      if (i === 0 && step === 'pythonBuild') parent[step] ??= {};
      parent = Object.hasOwn(parent, step) ? parent[step] : undefined;
    }
    // A learner may have cleared this lab or list since it was read.
    if (!isObj(parent)) continue;
    if (!list) {
      if (!Object.hasOwn(parent, key)) parent[key] = value;
      continue;
    }
    const current = Array.isArray(parent[key]) ? parent[key] as unknown[] : [];
    const seen = new Set(current.map(item => JSON.stringify(item)));
    const extra = (value as unknown[]).filter(item => !seen.has(JSON.stringify(item)));
    // Attempts keep a bounded tail, so unfamiliar ones go before our own.
    parent[key] = key.startsWith('assessment') ? [...extra, ...current] : [...current, ...extra];
  }
  return out;
}
