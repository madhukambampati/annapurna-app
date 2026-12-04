/**
 * Timeline player state machine. Pure and deterministic: the React hook only
 * dispatches actions and schedules TICK on a timer.
 */

export interface TimelineState {
  index: number;
  total: number;
  playing: boolean;
}

export type TimelineAction =
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'toggle' }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'restart' }
  | { type: 'goto'; index: number }
  | { type: 'tick' }
  | { type: 'reset'; total: number };

export function createTimeline(total: number): TimelineState {
  if (!Number.isInteger(total) || total < 1) {
    throw new Error(`Timeline needs at least one step, got ${total}`);
  }
  return { index: 0, total, playing: false };
}

const clamp = (n: number, total: number) => Math.min(Math.max(n, 0), total - 1);

export const isAtEnd = (s: TimelineState) => s.index >= s.total - 1;
export const isAtStart = (s: TimelineState) => s.index <= 0;

export function timelineReducer(state: TimelineState, action: TimelineAction): TimelineState {
  switch (action.type) {
    case 'play':
      // Playing from the last step starts again from the beginning.
      if (isAtEnd(state)) return { ...state, index: 0, playing: state.total > 1 };
      return { ...state, playing: true };
    case 'pause':
      return state.playing ? { ...state, playing: false } : state;
    case 'toggle':
      return timelineReducer(state, { type: state.playing ? 'pause' : 'play' });
    case 'next':
      return { ...state, index: clamp(state.index + 1, state.total), playing: false };
    case 'prev':
      return { ...state, index: clamp(state.index - 1, state.total), playing: false };
    case 'restart':
      return { ...state, index: 0, playing: false };
    case 'goto':
      return { ...state, index: clamp(Math.trunc(action.index), state.total), playing: false };
    case 'tick': {
      if (!state.playing) return state;
      const index = clamp(state.index + 1, state.total);
      return { ...state, index, playing: index < state.total - 1 };
    }
    case 'reset':
      return createTimeline(action.total);
    default: {
      const never: never = action;
      return never;
    }
  }
}
