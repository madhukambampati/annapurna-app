import { storage as defaultStorage, STORAGE_KEYS, type SafeStorage } from './storage';

/** Lesson sections a learner can complete. */
export const SECTION_IDS = ['analogy', 'explanation', 'diagram', 'experiment', 'breakIt', 'interview'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export interface LessonProgress {
  sections: SectionId[];
  /** ISO date string of the last visit. */
  lastVisited?: string;
}

export type ProgressData = Record<string, LessonProgress>;

const isSection = (v: unknown): v is SectionId =>
  typeof v === 'string' && (SECTION_IDS as readonly string[]).includes(v);

/** Parse stored progress defensively: corrupt or foreign data becomes empty progress. */
export function parseProgress(raw: string | null): ProgressData {
  if (!raw) return {};
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return {};
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
  const out: ProgressData = {};
  for (const [lessonId, value] of Object.entries(data as Record<string, unknown>)) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(lessonId)) continue;
    if (!value || typeof value !== 'object') continue;
    const v = value as Record<string, unknown>;
    const sections = Array.isArray(v.sections) ? [...new Set(v.sections.filter(isSection))] : [];
    out[lessonId] = {
      sections,
      ...(typeof v.lastVisited === 'string' ? { lastVisited: v.lastVisited } : {}),
    };
  }
  return out;
}

export function markSection(data: ProgressData, lessonId: string, section: SectionId): ProgressData {
  const current = data[lessonId] ?? { sections: [] };
  if (current.sections.includes(section)) return data;
  return { ...data, [lessonId]: { ...current, sections: [...current.sections, section] } };
}

export function markVisited(data: ProgressData, lessonId: string, when: Date): ProgressData {
  const current = data[lessonId] ?? { sections: [] };
  return { ...data, [lessonId]: { ...current, lastVisited: when.toISOString() } };
}

export function isLessonComplete(data: ProgressData, lessonId: string): boolean {
  const sections = data[lessonId]?.sections ?? [];
  return SECTION_IDS.every((s) => sections.includes(s));
}

export function completionRatio(data: ProgressData, lessonId: string): number {
  return (data[lessonId]?.sections.length ?? 0) / SECTION_IDS.length;
}

export function loadProgress(store: SafeStorage = defaultStorage): ProgressData {
  return parseProgress(store.get(STORAGE_KEYS.progress));
}

export function saveProgress(data: ProgressData, store: SafeStorage = defaultStorage): boolean {
  return store.set(STORAGE_KEYS.progress, JSON.stringify(data));
}
