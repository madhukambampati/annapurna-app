import { storage, STORAGE_KEYS } from './storage';

// Separate from earned progress. Drafts are private, disposable, and never imported.
const areas = ['visual-practice', 'guided-practice', 'diagram', 'experiment', 'breakIt', 'practice', 'quiz', 'lesson-prediction'] as const;
export type DraftArea = typeof areas[number];
export interface Draft {
  lessonId: string;
  active: DraftArea;
  fields: Record<string, unknown>;
}

const KEY = STORAGE_KEYS.lessonDrafts;
const MAX_DRAFTS = 24;
const MAX_LENGTH = 320 * 1024;
const MAX_LESSON = 96 * 1024;
const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const isArea = (v: unknown): v is DraftArea => areas.some(area => area === v);

export function parseDrafts(raw: string | null): Draft[] {
  if (!raw || raw.length > MAX_LENGTH) return [];
  try {
    const rows: unknown = JSON.parse(raw);
    if (!Array.isArray(rows)) return [];
    const drafts: Draft[] = [];
    for (const row of rows.slice(0, MAX_DRAFTS)) {
      if (!isRecord(row) || typeof row.lessonId !== 'string' || !/^[a-z0-9-]{1,96}$/.test(row.lessonId)
        || !isArea(row.active) || !isRecord(row.fields) || Object.keys(row.fields).length > 128
        || JSON.stringify(row).length > MAX_LESSON || drafts.some(d => d.lessonId === row.lessonId)) continue;
      drafts.push({ lessonId: row.lessonId, active: row.active, fields: row.fields });
    }
    return drafts;
  } catch {
    return [];
  }
}

export const draftSnapshot = () => storage.get(KEY);
// A workshop may mount many fields at once. Decode the same snapshot once.
// Writers always take a fresh copy, so changing a field cannot mutate a reader.
let cachedRaw: string | null = null;
let cachedRows: Draft[] = [];
export function lessonDraft(lessonId: string) {
  const raw = draftSnapshot();
  if (raw !== cachedRaw) {
    cachedRows = parseDrafts(raw);
    cachedRaw = raw;
  }
  return cachedRows.find(row => row.lessonId === lessonId);
}

const listeners = new Set<() => void>();
let failed = false;
export const draftSaveFailed = () => failed;
export function subscribeDrafts(listener: () => void) {
  const changed = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) listener();
  };
  listeners.add(listener);
  window.addEventListener('storage', changed);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', changed);
  };
}

function save(rows: Draft[]) {
  const keep = rows.slice(0, MAX_DRAFTS);
  let data = JSON.stringify(keep);
  while (data.length > MAX_LENGTH && keep.length > 1) {
    keep.pop();
    data = JSON.stringify(keep);
  }
  return keep.length ? storage.set(KEY, data) : storage.remove(KEY);
}

function report(ok: boolean) {
  failed = !ok;
  for (const fn of listeners) fn();
  return ok;
}

export function discardDraft(lessonId: string) {
  return report(save(parseDrafts(draftSnapshot()).filter(d => d.lessonId !== lessonId)));
}

export function writeDraftField(lessonId: string, active: DraftArea, field: string, value: unknown) {
  const rows = parseDrafts(draftSnapshot());
  const fields = rows.find(d => d.lessonId === lessonId)?.fields ?? {};
  const name = active + '/' + field;
  try {
    if (value === undefined) delete fields[name];
    else {
      const limit = field === 'editor' ? 64 * 1024 : 24 * 1024;
      if (JSON.stringify(value).length > limit) return report(false);
      fields[name] = value;
    }
    const keys = Object.keys(fields);
    const rest = rows.filter(d => d.lessonId !== lessonId);
    if (!keys.length) return report(save(rest));
    // Clearing a submitted quiz should reveal the previous practice position.
    const area = keys.some(k => k.startsWith(active + '/')) ? active : keys.at(-1)?.split('/')[0];
    if (!isArea(area)) return report(false);
    const row = { lessonId, active: area, fields };
    if (JSON.stringify(row).length > MAX_LESSON || keys.length > 128) return report(false);
    return report(save([row, ...rest]));
  } catch {
    return report(false);
  }
}
