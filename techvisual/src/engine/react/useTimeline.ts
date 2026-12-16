import { useCallback, useEffect, useReducer, useRef } from 'react';
import { createTimeline, timelineReducer, type TimelineAction, type TimelineState } from '../timeline';

/** Shortest time each step is shown while playing, in milliseconds. */
export const DEFAULT_STEP_MS = 2200;

/** Reading pace used to time autoplay: a slow, careful reader (words per minute). */
const READING_WPM = 160;
/** Time to look at the diagram before and after reading. */
const LOOK_MS = 1500;

/**
 * How long a step should stay on screen while playing so that its caption can
 * be read at a comfortable pace, then divided by the chosen playback speed.
 * Never shorter than DEFAULT_STEP_MS / speed.
 */
export function readingTimeMs(text: string, speed = 1): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const reading = (words / READING_WPM) * 60_000 + LOOK_MS;
  return Math.round(Math.max(DEFAULT_STEP_MS, reading) / speed);
}

/**
 * Step timeline with timer-based autoplay. While `hold` is true (for example,
 * while the optional Read aloud voice is still speaking), a step that is due
 * to advance waits; it advances as soon as the hold is released.
 */
export function useTimeline(
  total: number, duration: number | ((index: number) => number) = DEFAULT_STEP_MS, hold = false, initialIndex = 0,
): [TimelineState, (a: TimelineAction) => void] {
  // Restore the frame, never a running timer or a prior speaking session.
  const [state, dispatch] = useReducer(timelineReducer, total, n => ({ ...createTimeline(n), index: initialIndex }));
  const stepMs = typeof duration === 'number' ? duration : duration(state.index);
  const holdRef = useRef(hold);
  const elapsed = useRef({ index: 0, fraction: 0 });
  // The step whose timer ran out while held; it advances when the hold is released.
  const dueRef = useRef<number | null>(null);

  useEffect(() => {
    if (state.total !== total) dispatch({ type: 'reset', total });
  }, [state.total, total]);

  useEffect(() => {
    dueRef.current = null;
    const index = state.index;
    if (elapsed.current.index !== index) elapsed.current = { index, fraction: 0 };
    if (!state.playing) return;
    const current = elapsed.current;
    const start = performance.now();
    const left = (1 - elapsed.current.fraction) * stepMs;
    const id = window.setTimeout(() => {
      if (holdRef.current) dueRef.current = index;
      else dispatch({ type: 'tick' });
    }, left);
    return () => {
      window.clearTimeout(id);
      // Preserve the fraction read through a pause or speed change.
      current.fraction = Math.min(1, current.fraction + (performance.now() - start) / stepMs);
    };
  }, [state.playing, state.index, stepMs]);

  useEffect(() => {
    holdRef.current = hold;
    if (!hold && dueRef.current !== null && dueRef.current === state.index && state.playing) {
      dueRef.current = null;
      dispatch({ type: 'tick' });
    }
  }, [hold, state.index, state.playing]);

  const control = useCallback((action: TimelineAction) => {
    // Restart on the first frame has the same index but needs a fresh timer.
    if (action.type === 'restart' || action.type === 'reset') elapsed.current = { index: 0, fraction: 0 };
    dispatch(action);
  }, []);
  return [state, control];
}
