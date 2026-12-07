import { useEffect, useReducer } from 'react';
import { createTimeline, timelineReducer, type TimelineAction, type TimelineState } from '../timeline';

/** Milliseconds each step is shown while playing. */
export const DEFAULT_STEP_MS = 2200;

/** Step timeline with timer-based autoplay. Nothing else (such as audio) can hold a step. */
export function useTimeline(total: number, stepMs = DEFAULT_STEP_MS): [TimelineState, (a: TimelineAction) => void] {
  const [state, dispatch] = useReducer(timelineReducer, total, createTimeline);

  useEffect(() => {
    if (state.total !== total) dispatch({ type: 'reset', total });
  }, [state.total, total]);

  useEffect(() => {
    if (!state.playing) return;
    const id = window.setTimeout(() => dispatch({ type: 'tick' }), stepMs);
    return () => window.clearTimeout(id);
  }, [state.playing, state.index, stepMs]);

  return [state, dispatch];
}
