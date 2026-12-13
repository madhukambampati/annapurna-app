import type { ComponentType } from 'react';
import type { LessonContent } from '../content/schema';

export type LessonComponent = ComponentType<{ content: LessonContent }>;

// Keep every simulation in its own chunk. The page requests only the selected
// loader, at the same time as the matching lesson text.
const files = import.meta.glob<{ default: LessonComponent }>('./*/Lesson.tsx');
export const LESSON_MODULES = Object.fromEntries(
  Object.entries(files).map(([path, load]) => [path.split('/')[1]!, load]),
);
