import { describe, expect, it } from 'vitest';
import { resolve, semantic } from './sim';

describe('resolving a conflict', () => {
  it('only combining both sides keeps both intentions', () => {
    expect(resolve('combine', false)).toMatchObject({ keepsMain: true, keepsFeature: true, correct: true });
    expect(resolve('ours', false)).toMatchObject({ keepsFeature: false, key: 'ours' });
    expect(resolve('theirs', false)).toMatchObject({ keepsMain: false, key: 'theirs' });
  });
  it('leftover markers make the file invalid', () => {
    expect(resolve('markers', false).valid).toBe(false);
  });
  it('running the tests catches a wrong resolution before commit', () => {
    expect(resolve('ours', true).key).toBe('caught');
  });
});

describe('semantic conflicts', () => {
  it('merge cleanly but break main unless CI tests the merged result', () => {
    expect(semantic(true, true, 'branch')).toMatchObject({ textConflict: false, broken: true, key: 'mainBroken' });
    expect(semantic(true, true, 'merged').key).toBe('caught');
    expect(semantic(true, false, 'branch').key).toBe('fine');
  });
});
