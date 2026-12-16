import { useCallback, useEffect } from 'react';
import { itemKey } from '../data/types';
import { markSection, visit, type SectionId } from '../platform/progress/model';
import { progressStore } from '../platform/progress/store';

/** Records the visit and section completion for a lesson in local progress. */
export function useLessonProgress(lessonId: string): (section: SectionId) => void {
  useEffect(() => {
    progressStore.update((p) => visit(p, itemKey('lesson', lessonId), new Date()));
  }, [lessonId]);

  return useCallback(
    (section: SectionId) => progressStore.update((p) => markSection(p, lessonId, section, new Date())),
    [lessonId],
  );
}

/** Calls `onSeen` once when the element has been scrolled into view. */
export function useSeenOnce<T extends HTMLElement = HTMLElement>(onSeen: () => void) {
  // A guided workshop replaces the full lesson without unmounting its parent.
  // Attach to the actual section each time the learner returns to the text.
  return useCallback((el: T | null) => {
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting && e.intersectionRect.height > 0)) {
          onSeen();
          io.disconnect();
        }
      },
      // A long explanation can exceed two phone screens. Observe its
      // entrance into the reading area, excluding the fixed navigation.
      { threshold: [0, 0.01], rootMargin: '-64px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [onSeen]);
}
