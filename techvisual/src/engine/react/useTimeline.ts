import { useEffect, useReducer, useRef } from 'react';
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
export function useTimeline(total: number, stepMs = DEFAULT_STEP_MS, hold = false): [TimelineState, (a: TimelineAction) => void] {
  const [state, dispatch] = useReducer(timelineReducer, total, createTimeline);
  const holdRef = useRef(hold);
  // The step whose timer ran out while held; it advances when the hold is released.
  const dueRef = useRef<number | null>(null);

  useEffect(() => {
    if (state.total !== total) dispatch({ type: 'reset', total });
  }, [state.total, total]);

  useEffect(() => {
    dueRef.current = null;
    if (!state.playing) return;
    const index = state.index;
    const id = window.setTimeout(() => {
      if (holdRef.current) dueRef.current = index;
      else dispatch({ type: 'tick' });
    }, stepMs);
    return () => window.clearTimeout(id);
  }, [state.playing, state.index, stepMs]);

  useEffect(() => {
    holdRef.current = hold;
    if (!hold && dueRef.current !== null && dueRef.current === state.index && state.playing) {
      dueRef.current = null;
      dispatch({ type: 'tick' });
    }
  }, [hold, state.index, state.playing]);

  return [state, dispatch];
}
