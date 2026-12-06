/** Shared types for the platform catalogue (see LESSON_SCHEMA.md). */

export type Level = 'beginner' | 'intermediate' | 'advanced';
export const LEVELS: readonly Level[] = ['beginner', 'intermediate', 'advanced'];

/** Published items have a working page; planned items are listed but not linked or indexed. */
export type Availability = 'published' | 'planned';

/** Every addressable item, used for bookmarks, recent items, search and progress. */
export type ItemKind = 'lesson' | 'topic' | 'path' | 'lab' | 'scenario' | 'project' | 'compare' | 'interview' | 'assessment' | 'workplace';

/** "lesson:rag", "lab:kubernetes-cluster" … */
export type ItemKey = `${ItemKind}:${string}`;

export const itemKey = (kind: ItemKind, id: string): ItemKey => `${kind}:${id}`;

export function parseItemKey(key: string): { kind: ItemKind; id: string } | null {
  const m = /^(lesson|topic|path|lab|scenario|project|compare|interview|assessment|workplace):([a-z0-9-]+)$/.exec(key);
  return m ? { kind: m[1] as ItemKind, id: m[2]! } : null;
}

export interface Reference {
  title: string;
  url: string;
}
