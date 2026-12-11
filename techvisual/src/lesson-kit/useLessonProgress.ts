import { useCallback, useEffect, useRef } from 'react';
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
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          onSeen();
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [onSeen]);
  return ref;
}
