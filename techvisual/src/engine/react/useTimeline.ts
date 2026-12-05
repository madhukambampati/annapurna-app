import { useEffect, useReducer } from 'react';
import { createTimeline, timelineReducer, type TimelineAction, type TimelineState } from '../timeline';

/** Milliseconds each step is shown while playing. */
export const DEFAULT_STEP_MS = 2200;

/**
 * Step timeline with autoplay. `finishedIndex` is used by voice narration:
 * when given, autoplay waits until it equals the current step (that step's
 * narration has ended) before moving on.
 */
export function useTimeline(
  total: number,
  stepMs = DEFAULT_STEP_MS,
  finishedIndex?: number,
): [TimelineState, (a: TimelineAction) => void] {
  const [state, dispatch] = useReducer(timelineReducer, total, createTimeline);

  useEffect(() => {
    if (state.total !== total) dispatch({ type: 'reset', total });
  }, [state.total, total]);

  const hold = finishedIndex !== undefined && finishedIndex !== state.index;
  useEffect(() => {
    if (!state.playing || hold) return;
    const id = window.setTimeout(() => dispatch({ type: 'tick' }), stepMs);
    return () => window.clearTimeout(id);
  }, [state.playing, state.index, stepMs, hold]);

  return [state, dispatch];
}
