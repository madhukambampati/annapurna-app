/**
 * Local progress engine (pure). One versioned JSON document holds everything a
 * learner has done. It never leaves the browser unless the learner exports it.
 * Parsing is defensive: unknown, corrupt or hostile data is dropped field by
 * field, never thrown. XP, levels, streaks and achievements are derived from
 * this data (see gamification.ts), never stored.
 */

import { mergeBuild, parseBuild, type PythonBuild } from './pythonBuild';
import { isObj, SECTION_IDS, studioKeys, type Obj, type SectionId } from './ids';
import { MAIN_FIELDS, putBack, setAside, type LaterEntry } from './later';
import { assessmentSpec, checklistIds, hintCount, labTasks, lessonSpec, publishedKey } from './catalogue';
import { hasCommandPractice, type CommandLab, type ManualMode } from '../../data/commandLabs';
import { parseItemKey, type ItemKey } from '../../data/types';

export { SECTION_IDS, type SectionId };

export interface LessonRecord {
  workshopPassed?: true;
  sections: SectionId[];
  lastVisited?: string;
}

export interface ScoreRecord {
  best: number;
  total: number;
  attempts: number;
  last: string;
}

export interface LabRecord {
  /** Lab task ids the learner has completed. */
  tasks: string[];
  /** Independent exercises. Watching never awards credit or changes full-lab XP. */
  practice?: ManualMode[];
  completedAt?: string;
}

export interface ScenarioRecord {
  solvedAt: string;
  hintsUsed: number;
  /** Wrong root-cause or fix submissions before solving. */
  wrongAttempts: number;
}

export interface AssessmentAttempt {
  id: string;
  at: string;
  score: number;
  total: number;
  /** Correct/total per topic, for weak-area analysis. */
  byTopic: Record<string, { correct: number; total: number }>;
}

export interface RecentItem {
  key: ItemKey;
  at: string;
}

export interface Progress {
  version: 2;
  lessons: Record<string, LessonRecord>;
  quizzes: Record<string, ScoreRecord>;
  labs: Record<string, LabRecord>;
  scenarios: Record<string, ScenarioRecord>;
  /** Checklist item ids ticked per project or workplace assignment. */
  checklists: Record<string, string[]>;
  assessments: AssessmentAttempt[];
  /** Best older results that have rolled out of the 100-attempt window. */
  assessmentBests?: AssessmentAttempt[];
  bookmarks: ItemKey[];
  recent: RecentItem[];
  /** Days (YYYY-MM-DD, learner's local date) with any learning activity. */
  activityDays: string[];
  /** Explicit Follow preference, independent of the last opened roadmap. */
  careerPath?: string;
  studyPath?: string;
  studyTopic?: string;
  /** Additive, optional so pre-studio exports round-trip unchanged. */
  studio?: string[];
  pythonBuild?: PythonBuild;
  /** Entries from a later release, carried along untouched (later.ts). */
  later?: LaterEntry[];
}

export const MAX_RECENT = 12;
export const MAX_ACTIVITY_DAYS = 400;
export const MAX_ASSESSMENTS = 100;
const MAX_ID = 80;

export const emptyProgress = (): Progress => ({
  version: 2,
  lessons: {},
  quizzes: {},
  labs: {},
  scenarios: {},
  checklists: {},
  assessments: [],
  bookmarks: [],
  recent: [],
  activityDays: [],
});

/* ---------- defensive parsing ---------- */

const isId = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= MAX_ID && /^[a-z0-9][a-z0-9-]*$/.test(v);
const isDay = (v: unknown): v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const instant = Date.parse(v);
  return Number.isFinite(instant) && new Date(instant).toISOString().slice(0, 10) === v;
};
const isIso = (v: unknown, now?: Date): v is string =>
  typeof v === 'string' && v.length <= 40 && isDay(v.slice(0, 10)) &&
  /^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(v) &&
  Number.isFinite(Date.parse(v)) && (!now || Date.parse(v) <= now.getTime());
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 100000;
const isSection = (v: unknown): v is SectionId => typeof v === 'string' && (SECTION_IDS as readonly string[]).includes(v);
const uniq = <T,>(xs: T[]) => [...new Set(xs)];

function record<T>(v: unknown, parse: (x: unknown, id: string) => T | null): Record<string, T> {
  const out: Record<string, T> = {};
  if (!isObj(v)) return out;
  for (const [k, x] of Object.entries(v)) {
    if (!isId(k)) continue;
    const parsed = parse(x, k);
    if (parsed !== null) out[k] = parsed;
  }
  return out;
}

function parseLesson(v: unknown, id: string, now?: Date): LessonRecord | null {
  if (!lessonSpec(id) || !isObj(v)) return null;
  const sections = Array.isArray(v.sections) ? uniq(v.sections.filter(isSection)) : [];
  return { sections, ...(v.workshopPassed === true ? { workshopPassed: true as const } : {}), ...(isIso(v.lastVisited, now) ? { lastVisited: v.lastVisited } : {}) };
}

function parseScore(v: unknown, key: string, now?: Date): ScoreRecord | null {
  const total = key.startsWith('lesson-') && lessonSpec(key.slice(7))?.questions;
  if (!total || !isObj(v) || v.total !== total || !isCount(v.best) || v.best > total ||
      !isCount(v.attempts) || !v.attempts || !isIso(v.last, now)) return null;
  return { best: v.best, total, attempts: v.attempts, last: v.last };
}

function parseLab(v: unknown, id: string, now?: Date): LabRecord | null {
  const required = labTasks(id);
  if (!required || !isObj(v) || !Array.isArray(v.tasks)) return null;
  const tasks = uniq(v.tasks.filter((t): t is string => isId(t) && required.includes(t)));
  const complete = required.length > 0 && tasks.length === required.length;
  const practice = hasCommandPractice(id) && Array.isArray(v.practice)
    ? uniq(v.practice.filter((mode): mode is ManualMode => mode === 'guided' || mode === 'challenge'))
    : [];
  return { tasks, ...(practice.length ? { practice } : {}), ...(complete && isIso(v.completedAt, now) ? { completedAt: v.completedAt } : {}) };
}

function parseScenario(v: unknown, id: string, now?: Date): ScenarioRecord | null {
  const limit = hintCount(id);
  if (limit === undefined || !isObj(v) || !isIso(v.solvedAt, now) ||
      !isCount(v.hintsUsed) || v.hintsUsed > limit || !isCount(v.wrongAttempts)) return null;
  return { solvedAt: v.solvedAt, hintsUsed: v.hintsUsed, wrongAttempts: v.wrongAttempts };
}

function parseChecklist(v: unknown, id: string): string[] | null {
  const allowed = checklistIds(id);
  return allowed && Array.isArray(v) ? uniq(v.filter((i): i is string => isId(i) && allowed.includes(i))) : null;
}

function parseAssessment(v: unknown, now?: Date): AssessmentAttempt | null {
  if (!isObj(v) || !isId(v.id) || !isIso(v.at, now) || !isCount(v.score) || !isObj(v.byTopic)) return null;
  const spec = assessmentSpec(v.id);
  // Before the question banks expanded, these three assessments drew five
  // questions each. Keep their original denominator and verify topic counts.
  const firstEdition = v.total === 5 && ['aws', 'azure', 'etl-testing'].includes(v.id);
  if (!spec || !spec.total || (!firstEdition && v.total !== spec.total) || v.score > spec.total) return null;
  let total = 0;
  let score = 0;
  const byTopic: AssessmentAttempt['byTopic'] = {};
  for (const [topic, x] of Object.entries(v.byTopic)) {
    if (!Object.hasOwn(spec.topics, topic) || !isObj(x) || !isCount(x.total) || !x.total ||
        x.total > spec.topics[topic]! || !isCount(x.correct) || x.correct > x.total) return null;
    byTopic[topic] = { correct: x.correct, total: x.total };
    total += x.total;
    score += x.correct;
  }
  if (total !== v.total || score !== v.score) return null;
  return { id: v.id, at: v.at, score, total, byTopic };
}

const isKey = (v: unknown): v is ItemKey => typeof v === 'string' && v.length <= MAX_ID + 12 && publishedKey(v);

function attempts(raw: unknown, now?: Date): AssessmentAttempt[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(a => parseAssessment(a, now)).filter((a): a is AssessmentAttempt => a !== null);
}

function bestById(records: readonly AssessmentAttempt[]) {
  const best = new Map<string, AssessmentAttempt>();
  for (const a of records) {
    const previous = best.get(a.id);
    if (a.total > 0 && (!previous || a.score / a.total > previous.score / previous.total)) best.set(a.id, a);
  }
  return best;
}

/** Older v2 saves have only the history. Include both sources when reading credit. */
export function bestAssessments(p: Progress) {
  return bestById([...(p.assessmentBests ?? []), ...p.assessments]);
}

/** Keep at most one displaced best per assessment, separately from recent attempts. */
function history(all: AssessmentAttempt[], archived: AssessmentAttempt[]) {
  const assessments = all.slice(-MAX_ASSESSMENTS);
  const bests = [...bestById([...archived, ...all.slice(0, -MAX_ASSESSMENTS)]).values()];
  return { assessments, ...(bests.length ? { assessmentBests: bests } : {}) };
}

export function parseProgress(data: unknown, now?: Date): Progress {
  if (!isObj(data) || data.version !== 2) return emptyProgress();
  const pythonBuild = parseBuild(data.pythonBuild, (s): s is string => isIso(s, now));
  const recent = Array.isArray(data.recent)
    ? data.recent.filter((r): r is RecentItem => isObj(r) && isKey(r.key) && isIso(r.at, now)).map((r) => ({ key: r.key, at: r.at }))
    : [];
  // Activity days store a calendar date without the writer's time zone. A
  // backup from UTC+14 may already include tomorrow on the receiving device.
  const latestDay = now && new Date(now.getTime() + 14 * 3600_000).toISOString().slice(0, 10);
  return {
    version: 2,
    lessons: record(data.lessons, (v, id) => parseLesson(v, id, now)),
    quizzes: record(data.quizzes, (v, id) => parseScore(v, id, now)),
    labs: record(data.labs, (v, id) => parseLab(v, id, now)),
    scenarios: record(data.scenarios, (v, id) => parseScenario(v, id, now)),
    checklists: record(data.checklists, parseChecklist),
    ...(pythonBuild ? { pythonBuild } : {}),
    ...(Array.isArray(data.studio) ? {
      studio: uniq(data.studio.filter((k): k is string => typeof k === 'string' && studioKeys.has(k))),
    } : {}),
    ...history(attempts(data.assessments, now), attempts(data.assessmentBests, now)),
    bookmarks: Array.isArray(data.bookmarks) ? uniq(data.bookmarks.filter(isKey)) : [],
    recent: recent.slice(0, MAX_RECENT),
    activityDays: Array.isArray(data.activityDays)
      ? uniq(data.activityDays.filter((d): d is string => isDay(d) && (!latestDay || d <= latestDay))).sort().slice(-MAX_ACTIVITY_DAYS) : [],
    ...(isId(data.studyTopic) && publishedKey('topic:' + data.studyTopic) ? { studyTopic: data.studyTopic } : {}),
    ...(isId(data.studyPath) && publishedKey('path:' + data.studyPath) ? { studyPath: data.studyPath } : {}),
    ...(isId(data.careerPath) && publishedKey('path:' + data.careerPath) ? { careerPath: data.careerPath } : {}),
  };
}

/** Version 1 stored only lesson sections: `{ [lessonId]: { sections, lastVisited } }`. */
export function migrateV1(data: unknown, now?: Date): Progress {
  const p = emptyProgress();
  p.lessons = record(data, (v, id) => parseLesson(v, id, now));
  return p;
}

export type Recovery = 'repaired' | 'reset' | null;

function parseStored(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Only an existing, damaged v2 record calls for automatic repair. A missing
 * key means a new learner or an older installation with lesson history. */
export function readStoredProgress(v2: string | null, v1: string | null, now?: Date): {
  progress: Progress; recovery: Recovery;
} {
  if (v2 === null) return { progress: migrateV1(parseStored(v1), now), recovery: null };
  const raw = parseStored(v2);
  // An older tab must not mistake a later release's entries for damage.
  if (isObj(raw) && raw.version === 2) {
    const { known, later } = setAside(raw);
    const current = parseProgress(known, now);
    if (sameRecords(known, current)) return { progress: { ...current, ...(later.length ? { later } : {}) }, recovery: null };
  }
  const progress = parseProgress(raw, now);

  // Fall back to valid legacy lessons when the v2 lesson section is damaged.
  // A sound v2 section (including an empty one) remains authoritative.
  const lessons = isObj(raw) && raw.version === 2 ? raw.lessons : null;
  if (v1 !== null && !sameRecords(lessons, progress.lessons)) {
    const legacy = migrateV1(parseStored(v1), now);
    for (const [id, old] of Object.entries(legacy.lessons)) {
      const current = progress.lessons[id];
      if (!current) progress.lessons[id] = old;
      else if (isObj(lessons) && !sameRecords(lessons[id], current)) {
        progress.lessons[id] = { ...old, ...current, sections: uniq([...old.sections, ...current.sections]) };
      }
    }
  }
  const recovery = sameRecords(progress, emptyProgress()) ? 'reset' : 'repaired';
  return { progress, recovery };
}

/* ---------- the second record ---------- */

// Builds up to 169a9a9 delete v2 fields they do not know. Anything added after
// them is saved under its own key, which those builds never read or write.
export interface MoreRecord { pythonBuild?: PythonBuild; later: LaterEntry[]; checked?: string; damaged: boolean }

export function readMore(text: string | null, now?: Date): MoreRecord {
  if (text === null) return { later: [], damaged: false };
  const raw = parseStored(text);
  if (!isObj(raw) || raw.version !== 1) return { later: [], damaged: true };
  const { checked, ...rest } = raw;
  const { known, later } = setAside(rest);
  const pythonBuild = parseBuild(known.pythonBuild, (s): s is string => isIso(s, now));
  return {
    ...(pythonBuild ? { pythonBuild } : {}), later,
    ...(typeof checked === 'string' ? { checked } : {}),
    damaged: !(sameRecords(known.pythonBuild, pythonBuild) || (!pythonBuild && sameRecords(known.pythonBuild, {}))),
  };
}

/** Add the second record, plus practice an older build moved to the damaged copy. */
export function joinProgress(p: Progress, more: MoreRecord, copy: string | null, now?: Date): Progress {
  const lost = copy === null ? null : parseStored(copy);
  const rescued = isObj(lost) ? parseBuild(lost.pythonBuild, (s): s is string => isIso(s, now)) : undefined;
  const pythonBuild = mergeBuild(mergeBuild(more.pythonBuild, p.pythonBuild), rescued);
  const at = (e: LaterEntry) => JSON.stringify(e.path);
  const paths = new Set(more.later.map(at));
  const later = [...more.later, ...(p.later ?? []).filter(e => !paths.has(at(e)))];
  const next = { ...p };
  delete next.pythonBuild;
  delete next.later;
  return { ...next, ...(pythonBuild ? { pythonBuild } : {}), ...(later.length ? { later } : {}) };
}

function document(p: Progress): Obj {
  const { later = [], ...known } = p;
  const all = putBack(known as unknown as Obj, later);
  if (!later.length) return all;
  // Keep the same bounds a later release will check when it reads this back.
  const recent = (all.recent as RecentItem[]).slice().sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, MAX_RECENT);
  return { ...all, recent, ...history(all.assessments as AssessmentAttempt[], (all.assessmentBests ?? []) as AssessmentAttempt[]) };
}

/** Split what is saved: `main` for every build, `more` for this one and later. */
export function savedRecords(p: Progress): { main: Obj; more: Obj; all: Obj } {
  const all = document(p);
  const part = (main: boolean) => Object.fromEntries(Object.entries(all).filter(([key]) => MAIN_FIELDS.has(key) === main));
  return { main: part(true), more: part(false), all };
}

/** Read the raw stored strings (v2 first, then v1). */
export function loadFromRaw(v2: string | null, v1: string | null, now?: Date): Progress {
  return readStoredProgress(v2, v1, now).progress;
}

/* ---------- updates (all pure, return new objects) ---------- */

export const localDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Record that the learner did something today. */
export function touchDay(p: Progress, now: Date): Progress {
  const day = localDay(now);
  if (p.activityDays.includes(day)) return p;
  return { ...p, activityDays: [...p.activityDays, day].sort().slice(-MAX_ACTIVITY_DAYS) };
}

export function markSection(p: Progress, lessonId: string, section: SectionId, now: Date): Progress {
  const current = p.lessons[lessonId] ?? { sections: [] };
  if (current.sections.includes(section)) return p;
  return touchDay({ ...p, lessons: { ...p.lessons, [lessonId]: { ...current, sections: [...current.sections, section] } } }, now);
}

export function visit(p: Progress, key: ItemKey, now: Date): Progress {
  const at = now.toISOString();
  const recent = [{ key, at }, ...p.recent.filter((r) => r.key !== key)].slice(0, MAX_RECENT);
  const parsed = parseItemKey(key);
  let lessons = p.lessons;
  if (parsed?.kind === 'lesson') lessons = { ...lessons, [parsed.id]: { ...(lessons[parsed.id] ?? { sections: [] }), lastVisited: at } };
  return { ...p, recent, lessons };
}

export function toggleBookmark(p: Progress, key: ItemKey): Progress {
  return { ...p, bookmarks: p.bookmarks.includes(key) ? p.bookmarks.filter((b) => b !== key) : [...p.bookmarks, key] };
}

export function recordScore(p: Progress, quizId: string, score: number, total: number, now: Date): Progress {
  if (total <= 0 || score < 0 || score > total) return p;
  const prev = p.quizzes[quizId];
  const rec: ScoreRecord = {
    best: prev && prev.total === total ? Math.max(prev.best, score) : score,
    total,
    attempts: (prev?.attempts ?? 0) + 1,
    last: now.toISOString(),
  };
  return touchDay({ ...p, quizzes: { ...p.quizzes, [quizId]: rec } }, now);
}

/** Forget the tasks done in one lab, so it can be worked through again (QA TV-028). */
export function clearLab(p: Progress, labId: string): Progress {
  if (!p.labs[labId]) return p;
  const labs = { ...p.labs };
  delete labs[labId];
  return { ...p, labs };
}

export function completePractice(p: Progress, labId: CommandLab, mode: ManualMode, now: Date): Progress {
  const current = p.labs[labId] ?? { tasks: [] };
  if (current.practice?.includes(mode)) return p;
  const record = { ...current, practice: [...(current.practice ?? []), mode] };
  return touchDay({ ...p, labs: { ...p.labs, [labId]: record } }, now);
}

export function completeLabTask(p: Progress, labId: string, taskId: string, allTasks: readonly string[], now: Date): Progress {
  const current = p.labs[labId] ?? { tasks: [] };
  if (current.tasks.includes(taskId)) return p;
  const tasks = [...current.tasks, taskId];
  const done = allTasks.every((t) => tasks.includes(t));
  const rec: LabRecord = { ...current, tasks, ...(current.completedAt ? { completedAt: current.completedAt } : done ? { completedAt: now.toISOString() } : {}) };
  return touchDay({ ...p, labs: { ...p.labs, [labId]: rec } }, now);
}

export function solveScenario(p: Progress, id: string, hintsUsed: number, wrongAttempts: number, now: Date): Progress {
  if (p.scenarios[id]) return p;
  return touchDay({ ...p, scenarios: { ...p.scenarios, [id]: { solvedAt: now.toISOString(), hintsUsed, wrongAttempts } } }, now);
}

export function toggleChecklistItem(p: Progress, listId: string, itemId: string, now: Date): Progress {
  const current = p.checklists[listId] ?? [];
  const next = current.includes(itemId) ? current.filter((i) => i !== itemId) : [...current, itemId];
  return touchDay({ ...p, checklists: { ...p.checklists, [listId]: next } }, now);
}

/** Ticks a checklist item (idempotent). Used when an in-browser activity verifies a step. */
export function markChecklistItem(p: Progress, listId: string, itemId: string, now: Date): Progress {
  const current = p.checklists[listId] ?? [];
  if (current.includes(itemId)) return p;
  return touchDay({ ...p, checklists: { ...p.checklists, [listId]: [...current, itemId] } }, now);
}

export function addAssessment(p: Progress, a: AssessmentAttempt, now: Date): Progress {
  return touchDay({ ...p, ...history([...p.assessments, a], p.assessmentBests ?? []) }, now);
}

export function setCareerPath(p: Progress, id: string | undefined): Progress {
  if (!id) {
    const next = { ...p };
    if (next.studyPath === next.careerPath) delete next.studyPath;
    delete next.careerPath;
    return next;
  }
  const next = { ...p, careerPath: id };
  delete next.studyTopic;
  delete next.studyPath;
  return next;
}

/** Opening an activity changes Continue learning, never the Follow preference. */
export function startRoadmap(p: Progress, id: string): Progress {
  if (p.studyPath === id && !p.studyTopic) return p;
  const next = { ...p, studyPath: id };
  delete next.studyTopic;
  return next;
}

/* ---------- lesson helpers ---------- */

export const isLessonComplete = (p: Progress, id: string) => {
  const s = p.lessons[id]?.sections ?? [];
  return SECTION_IDS.every((x) => s.includes(x));
};

export function passWorkshop(p: Progress, id: string, now: Date): Progress {
  const record = p.lessons[id] ?? { sections: [] };
  if (record.workshopPassed) return p;
  return touchDay({ ...p, lessons: { ...p.lessons, [id]: { ...record, workshopPassed: true } } }, now);
}

/** The original seven-part route and guided practice plus the graded quiz both qualify. */
export function finishedStudy(p: Progress, id: string): boolean {
  const record = p.lessons[id];
  return isLessonComplete(p, id) || Boolean(record?.workshopPassed && record.sections.includes('quiz'));
}

export const lessonRatio = (p: Progress, id: string) => (p.lessons[id]?.sections.length ?? 0) / SECTION_IDS.length;

export const isLabComplete = (p: Progress, id: string) => !!p.labs[id]?.completedAt;

/* ---------- export / import ---------- */

export const EXPORT_FORMAT = 'techvisual-progress';
/** Imports larger than this are rejected before parsing. */
export const MAX_IMPORT_BYTES = 512 * 1024;

export function exportProgress(p: Progress, now: Date): string {
  return JSON.stringify({ format: EXPORT_FORMAT, exportedAt: now.toISOString(), progress: document(p) }, null, 2);
}

export type ImportResult = { ok: true; progress: Progress } | { ok: false; error: 'tooLarge' | 'notJson' | 'wrongFormat' | 'incomplete' | 'invalidRecords' };

/** Sections every export contains. A file missing one would silently wipe that part of the learner's progress (QA TV-021). */
const OBJECT_SECTIONS = ['lessons', 'quizzes', 'labs', 'scenarios', 'checklists'] as const;
const LIST_SECTIONS = ['assessments', 'bookmarks', 'recent', 'activityDays'] as const;

// Compare against the bounded, known schema. The input can have arbitrary
// key order and nesting, so only descend along the validated side.
export function sameRecords(raw: unknown, parsed: unknown): boolean {
  if (raw === parsed) return true;
  if (Array.isArray(parsed)) {
    return Array.isArray(raw) && raw.length === parsed.length && parsed.every((v, i) => sameRecords(raw[i], v));
  }
  if (!isObj(parsed) || !isObj(raw)) return false;
  return Object.keys(raw).length === Object.keys(parsed).length &&
    Object.entries(parsed).every(([k, v]) => Object.hasOwn(raw, k) && sameRecords(raw[k], v));
}

export function importProgress(text: string, now?: Date): ImportResult {
  if (text.length > MAX_IMPORT_BYTES) return { ok: false, error: 'tooLarge' };
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'notJson' };
  }
  if (!isObj(data) || data.format !== EXPORT_FORMAT || !isObj(data.progress) || data.progress.version !== 2) {
    return { ok: false, error: 'wrongFormat' };
  }
  const raw = data.progress;
  if (!OBJECT_SECTIONS.every((k) => isObj(raw[k])) || !LIST_SECTIONS.every((k) => Array.isArray(raw[k]))) {
    return { ok: false, error: 'incomplete' };
  }
  // Local reads salvage intact records. A file replacing existing work must
  // be valid in full, or it is rejected before the confirmation dialog.
  const progress = parseProgress(raw, now);
  if (!sameRecords(raw, progress)) return { ok: false, error: 'invalidRecords' };
  return { ok: true, progress };
}
