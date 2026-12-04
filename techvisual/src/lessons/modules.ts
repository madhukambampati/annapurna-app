import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { LessonContent } from '../content/schema';

export type LessonComponent = ComponentType<{ content: LessonContent }>;

/** Code for each published lesson, loaded only when its page is opened. */
export const LESSON_MODULES: Record<string, LazyExoticComponent<LessonComponent>> = {
  'load-balancing': lazy(() => import('./load-balancing/Lesson')),
};
