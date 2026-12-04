import { useCallback, useEffect, useRef } from 'react';
import { loadProgress, markSection, markVisited, saveProgress, type SectionId } from '../lib/progress';

/** Records section completion for a lesson in localStorage (never throws). */
export function useLessonProgress(lessonId: string): (section: SectionId) => void {
  const done = useRef(new Set<SectionId>());

  useEffect(() => {
    saveProgress(markVisited(loadProgress(), lessonId, new Date()));
    done.current = new Set(loadProgress()[lessonId]?.sections ?? []);
  }, [lessonId]);

  return useCallback(
    (section: SectionId) => {
      if (done.current.has(section)) return;
      done.current.add(section);
      saveProgress(markSection(loadProgress(), lessonId, section));
    },
    [lessonId],
  );
}

/** Calls `onSeen` once when the element has been scrolled into view. */
export function useSeenOnce(onSeen: () => void) {
  const ref = useRef<HTMLElement | null>(null);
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
