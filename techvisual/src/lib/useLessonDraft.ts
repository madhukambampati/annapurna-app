import { createContext, useContext, useLayoutEffect, useMemo, useSyncExternalStore, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { subscribeDrafts, draftSnapshot, parseDrafts, lessonDraft, writeDraftField, type DraftArea } from './lessonDrafts';

export interface Scope { lessonId: string; area: DraftArea; prefix: string }
export const DraftContext = createContext<Scope | null>(null);

/** A field belongs to the mounted lesson, activity and optional sub-panel.
 * Never persist initial values, fire evidence callbacks, or evaluate code on restore. */
export function useDraftState<T>(
  field: string, initial: T | (() => T), decode: (raw: unknown) => T | undefined,
): [T, Dispatch<SetStateAction<T>>] {
  const scope = useContext(DraftContext);
  const name = scope && field ? scope.prefix + field : '';
  const key = scope && name ? scope.lessonId + '/' + scope.area + '/' + name : '';
  function restore() {
    if (scope && name) {
      const raw = lessonDraft(scope.lessonId)?.fields[scope.area + '/' + name];
      if (raw !== undefined) {
        try {
          const parsed = decode(raw);
          if (parsed !== undefined) return parsed;
        } catch { /* Isolate damaged data to this one field. */ }
      }
    }
    return typeof initial === 'function' ? (initial as () => T)() : initial;
  }
  const [value, setValue] = useState<T>(restore);
  const [bound, setBound] = useState(key);
  if (bound !== key) {
    setBound(key);
    setValue(restore);
  }
  const last = useRef({ key, value });
  useLayoutEffect(() => {
    const previous = last.current;
    last.current = { key, value };
    if (scope && name && previous.key === key && !Object.is(previous.value, value)) {
      writeDraftField(scope.lessonId, scope.area, name, value);
    }
  }, [key, name, scope, value]);
  return [value, setValue];
}

/** Readers on Home and My Learning are notified when another tab edits a draft. */
export function useLessonDrafts() {
  const raw = useSyncExternalStore(subscribeDrafts, draftSnapshot, () => null);
  return useMemo(() => parseDrafts(raw), [raw]);
}
