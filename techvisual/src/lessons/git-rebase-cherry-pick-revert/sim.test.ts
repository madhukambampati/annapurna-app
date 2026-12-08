import { describe, expect, it } from 'vitest';
import { apply, pushAfterRebase } from './sim';

describe('moving and undoing commits', () => {
  it('rebase rewrites the branch commits into a linear history', () => {
    expect(apply('rebase', false)).toMatchObject({ created: 2, rewritten: 2, shape: 'linear', unsafe: false });
  });
  it('rebasing a shared branch is unsafe', () => {
    expect(apply('rebase', true).unsafe).toBe(true);
  });
  it('merge, cherry-pick and revert only add commits', () => {
    for (const c of ['merge', 'cherry', 'revert'] as const) expect(apply(c, true)).toMatchObject({ rewritten: 0, unsafe: false });
    expect(apply('merge', false).shape).toBe('branched');
  });
});

describe('pushing after a rebase', () => {
  it('a normal push is rejected', () => {
    expect(pushAfterRebase('normal', false).result).toBe('rejected');
  });
  it('--force overwrites a teammate commit; --force-with-lease refuses', () => {
    expect(pushAfterRebase('force', true)).toMatchObject({ result: 'overwritten', lost: 1 });
    expect(pushAfterRebase('lease', true).result).toBe('refused');
    expect(pushAfterRebase('lease', false).result).toBe('updated');
  });
});
