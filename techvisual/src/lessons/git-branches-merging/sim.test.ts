import { describe, expect, it } from 'vitest';
import { merge, threeWay } from './sim';

describe('merging a branch', () => {
  it('fast-forwards when main has not moved', () => {
    expect(merge(2, 0, false)).toMatchObject({ kind: 'fastForward', added: 2, parents: 1 });
  });
  it('makes a merge commit with two parents when both branches moved', () => {
    expect(merge(2, 1, false)).toMatchObject({ kind: 'mergeCommit', added: 3, parents: 2, mainCommits: 6 });
  });
  it('--no-ff always makes a merge commit', () => {
    expect(merge(1, 0, true).kind).toBe('mergeCommit');
  });
  it('is already up to date when the branch has no new commits', () => {
    expect(merge(0, 2, false)).toMatchObject({ kind: 'upToDate', added: 0 });
  });
});

describe('three-way merge', () => {
  it('conflicts only when both sides change the same line differently', () => {
    expect(threeWay('t10', 't30').conflicts).toBe(1);
    expect(threeWay('t30', 't30').conflicts).toBe(0);
    expect(threeWay('t10', 'retries')).toMatchObject({ conflicts: 0, lines: [{ value: '10' }, { value: '5' }] });
  });
});
