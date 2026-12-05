import { describe, expect, it } from 'vitest';
import { createTimeline, isAtEnd, timelineReducer as r, type TimelineState } from './timeline';

const at = (index: number, total = 4, playing = false): TimelineState => ({ index, total, playing });

describe('timeline', () => {
  it('starts paused at step 0', () => {
    expect(createTimeline(3)).toEqual({ index: 0, total: 3, playing: false });
  });

  it('rejects empty timelines', () => {
    expect(() => createTimeline(0)).toThrow();
    expect(() => createTimeline(1.5)).toThrow();
  });

  it('steps forward and back within bounds and pauses', () => {
    expect(r(at(0, 4, true), { type: 'next' })).toEqual(at(1));
    expect(r(at(3), { type: 'next' })).toEqual(at(3));
    expect(r(at(2, 4, true), { type: 'prev' })).toEqual(at(1));
    expect(r(at(0), { type: 'prev' })).toEqual(at(0));
  });

  it('restart returns to step 0 paused', () => {
    expect(r(at(3, 4, true), { type: 'restart' })).toEqual(at(0));
  });

  it('tick only advances while playing and stops at the end', () => {
    expect(r(at(1), { type: 'tick' })).toEqual(at(1));
    expect(r(at(1, 4, true), { type: 'tick' })).toEqual(at(2, 4, true));
    const last = r(at(2, 4, true), { type: 'tick' });
    expect(last).toEqual(at(3, 4, false));
    expect(isAtEnd(last)).toBe(true);
  });

  it('play at the end replays from the start', () => {
    expect(r(at(3), { type: 'play' })).toEqual(at(0, 4, true));
  });

  it('toggle switches play/pause', () => {
    expect(r(at(1), { type: 'toggle' }).playing).toBe(true);
    expect(r(at(1, 4, true), { type: 'toggle' }).playing).toBe(false);
  });

  it('goto clamps and pauses', () => {
    expect(r(at(0, 4, true), { type: 'goto', index: 99 })).toEqual(at(3));
    expect(r(at(2), { type: 'goto', index: -5 })).toEqual(at(0));
  });

  it('single-step timelines never get stuck playing', () => {
    expect(r(at(0, 1), { type: 'play' })).toEqual(at(0, 1, false));
  });

  it('reset rebuilds for a new length', () => {
    expect(r(at(3, 4, true), { type: 'reset', total: 2 })).toEqual(at(0, 2));
  });
});
