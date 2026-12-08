import { describe, expect, it } from 'vitest';
import { deliver, stop } from './sim';

describe('signals', () => {
  it('a handled SIGTERM lets the program finish and exit 0', () => {
    expect(deliver('TERM', true)).toMatchObject({ exit: 0, cleanup: true, file: 'complete' });
  });
  it('unhandled SIGTERM terminates with 128 + 15', () => {
    expect(deliver('TERM', false)).toMatchObject({ exit: 143, file: 'partial' });
    expect(deliver('INT', false).exit).toBe(130);
  });
  it('SIGKILL cannot be handled', () => {
    expect(deliver('KILL', true)).toMatchObject({ exit: 137, cleanup: false });
  });
  it('SIGSTOP pauses, SIGHUP reloads when handled', () => {
    expect(deliver('STOP', true).state).toBe('stopped');
    expect(deliver('HUP', true)).toMatchObject({ state: 'running', key: 'reload' });
  });
});

describe('container stop', () => {
  it('finishes gracefully inside the grace period', () => {
    expect(stop(5, 10, false, true)).toMatchObject({ graceful: true, exit: 0, seconds: 5 });
  });
  it('is killed when shutdown takes longer than the grace period', () => {
    expect(stop(20, 10, false, true)).toMatchObject({ graceful: false, exit: 137, seconds: 10 });
  });
  it('shell form never passes SIGTERM on, so the app is always killed', () => {
    expect(stop(1, 30, true, true)).toMatchObject({ graceful: false, exit: 137, seconds: 30 });
  });
});
