import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { dsaLabs } from '../../data/dsaLabs';
import { usePlayback } from './usePlayback';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function renderPlayer(reduced: boolean) {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  return renderHook(() => usePlayback<number>(dsaLabs[0]!));
}

it('plays on the timer, pauses on a manual step, and applies the result only once across replays', () => {
  const { result } = renderPlayer(false);
  const complete = vi.fn();
  act(() => result.current.start([0, 1, 2, 3], complete));
  expect(result.current.controls.playing).toBe(true);
  act(() => { vi.advanceTimersByTime(1250); });
  expect(result.current.frame).toBe(1);
  act(() => result.current.controls.seek(2));
  act(() => { vi.advanceTimersByTime(5000); });
  expect(result.current.frame).toBe(2);
  expect(complete).not.toHaveBeenCalled();
  act(() => result.current.controls.setDelay(620));
  act(() => result.current.controls.seek(2, true));
  act(() => { vi.advanceTimersByTime(620); });
  expect(result.current.finished).toBe(true);
  expect(complete).toHaveBeenCalledTimes(1);
  act(() => result.current.controls.seek(0, true));
  act(() => result.current.controls.seek(3));
  expect(complete).toHaveBeenCalledTimes(1);
});

it('starts paused when motion is reduced and cancels pending work on reset', () => {
  const { result, unmount } = renderPlayer(true);
  const complete = vi.fn();
  act(() => result.current.start([0, 1], complete));
  act(() => { vi.advanceTimersByTime(5000); });
  expect(result.current.frame).toBe(0);
  act(() => result.current.controls.seek(0, true));
  unmount();
  act(() => { vi.advanceTimersByTime(5000); });
  expect(complete).not.toHaveBeenCalled();
});
