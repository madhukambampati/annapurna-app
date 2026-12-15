import index from '../../data/progressIndex.json' with { type: 'json' };
import { parseItemKey } from '../../data/types';

// Only metadata generated from the same content that renders each activity.
type Lookup<T> = Readonly<Record<string, T>>;
interface ProgressCatalogue {
  lessons: Lookup<{ questions: number; criteria: number }>;
  labs: Lookup<readonly string[]>;
  scenarios: Lookup<number>;
  comparisons: readonly string[];
  topics: readonly string[];
  checklists: Lookup<readonly string[]>;
  assessments: Lookup<{ total: number; topics: Lookup<number> }>;
}
const catalogue: ProgressCatalogue = index;
function lookup<T>(items: Lookup<T>, id: string): T | undefined {
  return Object.hasOwn(items, id) ? items[id] : undefined;
}
export const lessonSpec = (id: string) => lookup(catalogue.lessons, id);
export const labTasks = (id: string) => lookup(catalogue.labs, id);
export const hintCount = (id: string) => lookup(catalogue.scenarios, id);
export const assessmentSpec = (id: string) => lookup(catalogue.assessments, id);

export function checklistIds(listId: string): readonly string[] | undefined {
  const assignment = /^lesson-(.+)-assignment$/.exec(listId);
  if (!assignment) return lookup(catalogue.checklists, listId);
  const spec = lessonSpec(assignment[1]!);
  return spec && Array.from({ length: spec.criteria }, (_, i) => `criterion-${i + 1}`);
}

export function publishedKey(key: string): boolean {
  const parsed = parseItemKey(key);
  if (!parsed) return false;
  const { kind, id } = parsed;
  switch (kind) {
    case 'topic': return catalogue.topics.includes(id);
    case 'lesson': return !!lessonSpec(id);
    case 'lab': return !!labTasks(id);
    case 'scenario': return hintCount(id) !== undefined;
    case 'compare': return catalogue.comparisons.includes(id);
    case 'path': return !!checklistIds('roadmap-' + id);
    case 'assessment': return !!assessmentSpec(id);
    default: return !!checklistIds(kind + '-' + id);
  }
}
