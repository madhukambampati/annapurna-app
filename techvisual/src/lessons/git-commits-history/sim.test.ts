import { describe, expect, it } from 'vitest';
import { history, MESSAGES, rewrite, shortHash, stageAndCommit } from './sim';

describe('staging and committing', () => {
  it('commits only what was staged', () => {
    const r = stageAndCommit(true, true, 'app', true);
    expect(r.committed).toEqual(['app.py']);
    expect(r.notStaged).toEqual(['README.md']);
    expect(r.key).toBe('partial');
  });
  it('git add . then commit takes every change', () => {
    expect(stageAndCommit(true, true, 'all', true)).toMatchObject({ committed: ['app.py', 'README.md'], notStaged: [], key: 'all' });
  });
  it('commit with nothing staged commits nothing', () => {
    expect(stageAndCommit(true, false, 'none', true)).toMatchObject({ committed: [], key: 'nothing' });
  });
  it('staged changes wait for the next commit', () => {
    expect(stageAndCommit(true, false, 'app', false)).toMatchObject({ waiting: ['app.py'], key: 'staged' });
  });
});

describe('commit ids', () => {
  it('are stable and short', () => {
    expect(shortHash('abc')).toBe(shortHash('abc'));
    expect(shortHash('abc')).toMatch(/^[0-9a-f]{7}$/);
    expect(new Set(history(MESSAGES)).size).toBe(MESSAGES.length);
  });
  it('changing one commit changes it and every later commit, never earlier ones', () => {
    expect(rewrite(1).map((r) => r.changed)).toEqual([false, true, true, true]);
    expect(rewrite(3).map((r) => r.changed)).toEqual([false, false, false, true]);
    expect(rewrite(null).some((r) => r.changed)).toBe(false);
  });
});
