import type { MessageKey } from '../i18n/messages';

export type CategoryId =
  | 'ai'
  | 'programming'
  | 'systemDesign'
  | 'networking'
  | 'devops'
  | 'kubernetes'
  | 'testing'
  | 'cloud'
  | 'databases'
  | 'security';

/** "planned" lessons are listed but not yet published. */
export type LessonStatus = 'planned' | 'published';

export interface LessonEntry {
  /** Stable id; also the URL slug and the content folder name. */
  id: string;
  category: CategoryId;
  status: LessonStatus;
}

/**
 * The approved lessons (see REQUIREMENTS.md): the five MVP lessons, four
 * programming-basics lessons (owner, 2026-12-04) and three AI lessons
 * (owner, 2026-12-05). Do not add a lesson here without owner approval.
 */
export const LESSONS: readonly LessonEntry[] = [
  { id: 'how-llms-work', category: 'ai', status: 'published' },
  { id: 'rag', category: 'ai', status: 'published' },
  { id: 'ai-agent-loop', category: 'ai', status: 'published' },
  { id: 'classes-and-objects', category: 'programming', status: 'published' },
  { id: 'hashing', category: 'programming', status: 'published' },
  { id: 'stack-and-queue', category: 'programming', status: 'published' },
  { id: 'linked-list', category: 'programming', status: 'published' },
  { id: 'load-balancing', category: 'systemDesign', status: 'published' },
  { id: 'open-a-website', category: 'networking', status: 'published' },
  { id: 'docker-image-vs-container', category: 'devops', status: 'published' },
  { id: 'kubernetes-node-failure', category: 'kubernetes', status: 'published' },
  { id: 'api-testing', category: 'testing', status: 'published' },
];

/** Categories shown on the home page as "Coming soon" only. */
export const COMING_SOON_CATEGORIES: readonly CategoryId[] = ['cloud', 'databases', 'security'];

export const categoryKey = (c: CategoryId) => `category.${c}` as MessageKey;
export const lessonTitleKey = (id: string) => `lessons.${id}.title` as MessageKey;
export const lessonSummaryKey = (id: string) => `lessons.${id}.summary` as MessageKey;

export function findLesson(slug: string | undefined): LessonEntry | undefined {
  return LESSONS.find((l) => l.id === slug);
}
