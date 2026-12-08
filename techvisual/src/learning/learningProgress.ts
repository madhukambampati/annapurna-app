import { LESSONS } from '../lessons/registry';
import { QA_ACTIVITIES } from './catalogue';
import { INCIDENT_IDS, isIncidentId, type IncidentId } from './rolloutIncidents/catalogue';
import { isTrack, type TrackId } from './tracks';
import { loadProgress, parseProgress, saveProgress, SECTION_IDS } from '../lib/progress';
import { storage, STORAGE_KEYS } from '../lib/storage';

type QaActivity = typeof QA_ACTIVITIES[number]['progress'];

interface LearningProgress extends Partial<Record<QaActivity, boolean>> {
  selected: boolean;
  incident: boolean;
  track?: TrackId;
  rollout?: boolean;
  rolloutIncidents?: IncidentId[];
  trackLabs?: TrackId[];
  bookmarks?: string[];
}

const empty = (): LearningProgress => ({ selected: false, incident: false });
const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

const lessonIds = new Set(LESSONS.filter((lesson) => lesson.status === 'published').map(({ id }) => id));

function isLearning(value: unknown): value is LearningProgress {
  return isRecord(value) && typeof value.selected === 'boolean' && typeof value.incident === 'boolean' &&
    QA_ACTIVITIES.every(({ progress }) => value[progress] === undefined || typeof value[progress] === 'boolean') &&
    (value.rollout === undefined || typeof value.rollout === 'boolean') &&
    (value.rolloutIncidents === undefined || (Array.isArray(value.rolloutIncidents) &&
      value.rolloutIncidents.length <= INCIDENT_IDS.length && value.rolloutIncidents.every(isIncidentId))) &&
    (value.track === undefined || isTrack(value.track)) &&
    (value.trackLabs === undefined || (Array.isArray(value.trackLabs) && value.trackLabs.length <= 4 && value.trackLabs.every(isTrack))) &&
    (value.bookmarks === undefined || (Array.isArray(value.bookmarks) && value.bookmarks.length <= lessonIds.size &&
      value.bookmarks.every((id) => typeof id === 'string' && lessonIds.has(id))));
}

function normalizeLearning(data: LearningProgress): LearningProgress {
  const normalized: LearningProgress = {
    selected: data.selected,
    incident: data.incident,
    ...(data.rollout && { rollout: true }),
    ...(data.rolloutIncidents && { rolloutIncidents: [...new Set(data.rolloutIncidents)] }),
    ...(!data.selected && data.track && { track: data.track }),
    ...(data.trackLabs && { trackLabs: [...new Set(data.trackLabs)] }),
    ...(data.bookmarks && { bookmarks: [...new Set(data.bookmarks)] }),
  };
  for (const { progress } of QA_ACTIVITIES) {
    if (data[progress]) normalized[progress] = true;
  }
  return normalized;
}

export function loadLearning(): LearningProgress {
  try {
    const data: unknown = JSON.parse(storage.get(STORAGE_KEYS.learning) ?? 'null');
    return isLearning(data) ? normalizeLearning(data) : empty();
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
  if (saveLearning(normalizeLearning(data.learning))) return 'saved';
  if (previous === null) storage.remove(STORAGE_KEYS.progress);
  else storage.set(STORAGE_KEYS.progress, previous);
  return 'unavailable';
}

export function resetLearning() {
  const lessonsRemoved = storage.remove(STORAGE_KEYS.progress);
  const activitiesRemoved = storage.remove(STORAGE_KEYS.learning);
  return lessonsRemoved && activitiesRemoved;
}
