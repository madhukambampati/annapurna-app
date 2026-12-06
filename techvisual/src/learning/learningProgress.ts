import { loadProgress, parseProgress, saveProgress, SECTION_IDS } from '../lib/progress';
import { storage, STORAGE_KEYS } from '../lib/storage';

interface LearningProgress {
  selected: boolean;
  incident: boolean;
  project?: boolean;
}

const empty = (): LearningProgress => ({ selected: false, incident: false });
const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

function isLearning(value: unknown): value is LearningProgress {
  return isRecord(value) && typeof value.selected === 'boolean' && typeof value.incident === 'boolean' && (value.project === undefined || typeof value.project === 'boolean');
}

export function loadLearning(): LearningProgress {
  try {
    const data: unknown = JSON.parse(storage.get(STORAGE_KEYS.learning) ?? 'null');
    return isLearning(data) ? { selected: data.selected, incident: data.incident, ...(data.project === true && { project: true }) } : empty();
  } catch {
    return empty();
  }
}

export function saveLearning(data: LearningProgress) {
  return storage.set(STORAGE_KEYS.learning, JSON.stringify(data));
}

export const MAX_BACKUP_BYTES = 128 * 1024;

export function exportLearning() {
  return JSON.stringify({ version: 1, sections: loadProgress(), learning: loadLearning() }, null, 2);
}

export function importLearning(raw: string): 'invalid' | 'saved' | 'unavailable' {
  if (new Blob([raw]).size > MAX_BACKUP_BYTES) return 'invalid';
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return 'invalid';
  }
  if (!isRecord(data) || data.version !== 1 || !isLearning(data.learning) || !isRecord(data.sections)) return 'invalid';
  const entries = Object.entries(data.sections);
  if (entries.length > 500 || entries.some(([id, value]) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
    !isRecord(value) || !Array.isArray(value.sections) || value.sections.some((section) => !SECTION_IDS.includes(section)) ||
    (value.lastVisited !== undefined && (typeof value.lastVisited !== 'string' || !Number.isFinite(Date.parse(value.lastVisited)))))) {
    return 'invalid';
  }
  const previous = storage.get(STORAGE_KEYS.progress);
  if (!saveProgress(parseProgress(JSON.stringify(data.sections)))) return 'unavailable';
  if (saveLearning({ selected: data.learning.selected, incident: data.learning.incident, ...(data.learning.project === true && { project: true }) })) return 'saved';
  if (previous === null) storage.remove(STORAGE_KEYS.progress);
  else storage.set(STORAGE_KEYS.progress, previous);
  return 'unavailable';
}

export function resetLearning() {
  const lessonsRemoved = storage.remove(STORAGE_KEYS.progress);
  const activitiesRemoved = storage.remove(STORAGE_KEYS.learning);
  return lessonsRemoved && activitiesRemoved;
}
