import { describe, expect, it } from 'vitest';
import { mistakes, run } from './sim';

describe('state backends', () => {
  it('a lock makes the second apply wait instead of colliding', () => {
    expect(run('remoteLock', 'concurrent').key).toBe('locked');
  });
  it('without a lock the last write wins', () => {
    expect(run('remoteNoLock', 'concurrent').key).toBe('lostUpdate');
  });
  it('local state on another machine plans to create everything again', () => {
    expect(run('local', 'otherMachine')).toMatchObject({ key: 'noState', plan: 'addAll' });
  });
  it('remote state is shared with other machines', () => {
    expect(run('remoteNoLock', 'otherMachine').key).toBe('fine');
  });
});

describe('state mistakes', () => {
  it('a console edit shows up as drift in the plan', () => {
    expect(mistakes({ consoleEdit: true, stateRm: false, stateInGit: false, forceUnlock: false })).toMatchObject({ key: 'drift', change: 1 });
  });
  it('state rm leaves an orphan that the plan wants to create again', () => {
    expect(mistakes({ consoleEdit: false, stateRm: true, stateInGit: false, forceUnlock: false })).toMatchObject({ key: 'damaged', add: 1 });
  });
});
