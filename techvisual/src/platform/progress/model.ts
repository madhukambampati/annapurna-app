/**
 * Local progress engine (pure). One versioned JSON document holds everything a
 * learner has done. It never leaves the browser unless the learner exports it.
 * Parsing is defensive: unknown, corrupt or hostile data is dropped field by
 * field, never thrown. XP, levels, streaks and achievements are derived from
 * this data (see gamification.ts), never stored.
 */

import { parseItemKey, type ItemKey } from '../../data/types';

export const SECTION_IDS = ['analogy', 'explanation', 'diagram', 'experiment', 'breakIt', 'interview', 'quiz'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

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
  bookmarks: ItemKey[];
  recent: RecentItem[];
  /** Days (YYYY-MM-DD, learner's local date) with any learning activity. */
  activityDays: string[];
  careerPath?: string;
  studyTopic?: string;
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

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const isId = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= MAX_ID && /^[a-z0-9][a-z0-9-]*$/.test(v);
const isIso = (v: unknown): v is string => typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v));
const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 100000;
const isSection = (v: unknown): v is SectionId => typeof v === 'string' && (SECTION_IDS as readonly string[]).includes(v);
const uniq = <T,>(xs: T[]) => [...new Set(xs)];

function record<T>(v: unknown, parse: (x: unknown) => T | null): Record<string, T> {
  const out: Record<string, T> = {};
  if (!isObj(v)) return out;
  for (const [k, x] of Object.entries(v)) {
    if (!isId(k)) continue;
    const parsed = parse(x);
    if (parsed !== null) out[k] = parsed;
  }
  return out;
}

const parseLesson = (v: unknown): LessonRecord | null => {
  if (!isObj(v)) return null;
  const sections = Array.isArray(v.sections) ? uniq(v.sections.filter(isSection)) : [];
  return { sections, ...(v.workshopPassed === true ? { workshopPassed: true as const } : {}), ...(isIso(v.lastVisited) ? { lastVisited: v.lastVisited } : {}) };
};

const parseScore = (v: unknown): ScoreRecord | null => {
  if (!isObj(v) || !isCount(v.best) || !isCount(v.total) || !isCount(v.attempts) || !isIso(v.last) || v.best > v.total || v.total === 0) return null;
  return { best: v.best, total: v.total, attempts: v.attempts, last: v.last };
};

const parseLab = (v: unknown): LabRecord | null => {
  if (!isObj(v)) return null;
  const tasks = Array.isArray(v.tasks) ? uniq(v.tasks.filter(isId)) : [];
  return { tasks, ...(isIso(v.completedAt) ? { completedAt: v.completedAt } : {}) };
};

const parseScenario = (v: unknown): ScenarioRecord | null => {
  if (!isObj(v) || !isIso(v.solvedAt) || !isCount(v.hintsUsed) || !isCount(v.wrongAttempts)) return null;
  return { solvedAt: v.solvedAt, hintsUsed: v.hintsUsed, wrongAttempts: v.wrongAttempts };
};

const parseChecklist = (v: unknown): string[] | null => (Array.isArray(v) ? uniq(v.filter(isId)) : null);

function parseAssessment(v: unknown): AssessmentAttempt | null {
  if (!isObj(v) || !isId(v.id) || !isIso(v.at) || !isCount(v.score) || !isCount(v.total) || v.score > v.total) return null;
  const byTopic = record(v.byTopic, (x) =>
    isObj(x) && isCount(x.correct) && isCount(x.total) && x.correct <= x.total ? { correct: x.correct, total: x.total } : null,
  );
  return { id: v.id, at: v.at, score: v.score, total: v.total, byTopic };
}

const isKey = (v: unknown): v is ItemKey => typeof v === 'string' && v.length <= MAX_ID + 12 && parseItemKey(v) !== null;

/** Turn any stored or imported value into valid progress. */
export function parseProgress(data: unknown): Progress {
  if (!isObj(data) || data.version !== 2) return emptyProgress();
  const recent = Array.isArray(data.recent)
    ? data.recent.filter((r): r is RecentItem => isObj(r) && isKey(r.key) && isIso(r.at)).map((r) => ({ key: r.key, at: r.at }))
    : [];
  return {
    version: 2,
    lessons: record(data.lessons, parseLesson),
    quizzes: record(data.quizzes, parseScore),
    labs: record(data.labs, parseLab),
    scenarios: record(data.scenarios, parseScenario),
    checklists: record(data.checklists, parseChecklist),
    assessments: Array.isArray(data.assessments)
      ? data.assessments.map(parseAssessment).filter((a): a is AssessmentAttempt => a !== null).slice(-MAX_ASSESSMENTS)
      : [],
    bookmarks: Array.isArray(data.bookmarks) ? uniq(data.bookmarks.filter(isKey)) : [],
    recent: recent.slice(0, MAX_RECENT),
    activityDays: Array.isArray(data.activityDays) ? uniq(data.activityDays.filter(isDay)).sort().slice(-MAX_ACTIVITY_DAYS) : [],
    ...(isId(data.studyTopic) ? { studyTopic: data.studyTopic } : {}),
    ...(isId(data.careerPath) ? { careerPath: data.careerPath } : {}),
  };
}

/** Version 1 stored only lesson sections: `{ [lessonId]: { sections, lastVisited } }`. */
export function migrateV1(data: unknown): Progress {
  const p = emptyProgress();
  p.lessons = record(data, parseLesson);
  return p;
}

/** Read the raw stored strings (v2 first, then v1). */
export function loadFromRaw(v2: string | null, v1: string | null): Progress {
  const parse = (raw: string | null): unknown => {
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };
  const d2 = parse(v2);
  if (isObj(d2) && d2.version === 2) return parseProgress(d2);
  const d1 = parse(v1);
  return isObj(d1) ? migrateV1(d1) : emptyProgress();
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

export function completeLabTask(p: Progress, labId: string, taskId: string, allTasks: readonly string[], now: Date): Progress {
  const current = p.labs[labId] ?? { tasks: [] };
  if (current.tasks.includes(taskId)) return p;
  const tasks = [...current.tasks, taskId];
  const done = allTasks.every((t) => tasks.includes(t));
  const rec: LabRecord = { tasks, ...(current.completedAt ? { completedAt: current.completedAt } : done ? { completedAt: now.toISOString() } : {}) };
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
  return touchDay({ ...p, assessments: [...p.assessments, a].slice(-MAX_ASSESSMENTS) }, now);
}

export function setCareerPath(p: Progress, id: string | undefined): Progress {
  const { careerPath: _ignored, studyTopic, ...rest } = p;
  void studyTopic;
  void _ignored;
  return id ? { ...rest, careerPath: id } : rest;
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
  return JSON.stringify({ format: EXPORT_FORMAT, exportedAt: now.toISOString(), progress: p }, null, 2);
}

export type ImportResult = { ok: true; progress: Progress } | { ok: false; error: 'tooLarge' | 'notJson' | 'wrongFormat' | 'incomplete' };

/** Sections every export contains. A file missing one would silently wipe that part of the learner's progress (QA TV-021). */
const OBJECT_SECTIONS = ['lessons', 'quizzes', 'labs', 'scenarios', 'checklists'] as const;
const LIST_SECTIONS = ['assessments', 'bookmarks', 'recent', 'activityDays'] as const;

export function importProgress(text: string): ImportResult {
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
  return { ok: true, progress: parseProgress(raw) };
}
