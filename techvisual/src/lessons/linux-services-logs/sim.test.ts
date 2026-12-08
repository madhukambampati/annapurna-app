import { describe, expect, it } from 'vitest';
import { BURST, run, search } from './sim';

describe('systemd restart policy', () => {
  it('on-failure recovers from a one-off crash', () => {
    expect(run('once', 'on-failure')).toMatchObject({ state: 'active', restarts: 1 });
  });
  it('a service that always crashes hits the start limit', () => {
    expect(run('always', 'always')).toMatchObject({ state: 'failed', restarts: BURST });
  });
  it('Restart=no leaves a crashed service failed', () => {
    expect(run('once', 'no').state).toBe('failed');
  });
  it('a job that exits 0 is not restarted by on-failure, but is by always', () => {
    expect(run('clean', 'on-failure').state).toBe('inactive');
    expect(run('clean', 'always').state).toBe('loop');
  });
});

describe('journal search', () => {
  it('narrower queries return fewer lines', () => {
    expect(search('all', false, true).lines).toBeGreaterThan(search('err', false, true).lines);
  });
  it('a reboot clears a volatile journal', () => {
    expect(search('err', true, false)).toMatchObject({ found: false, key: 'lost' });
    expect(search('err', true, true).found).toBe(true);
  });
});
