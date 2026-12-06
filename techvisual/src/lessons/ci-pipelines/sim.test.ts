import { describe, expect, it } from 'vitest';
import { pipeline, trust } from './sim';

describe('pipeline timing', () => {
  const slow = { cache: false, parallel: false, failFast: false, e2eOnPr: true };
  it('a sequential pipeline without cache is slow', () => {
    expect(pipeline(slow).total).toBe(32);
  });
  it('cache and parallel stages make it much faster', () => {
    expect(pipeline({ ...slow, cache: true, parallel: true }).total).toBe(16.5);
  });
  it('running cheap checks first gives feedback in minutes', () => {
    expect(pipeline({ ...slow, cache: true, failFast: true }).lintFeedback).toBe(1.5);
  });
  it('skipping e2e on pull requests lets some bugs reach main', () => {
    expect(pipeline({ ...slow, e2eOnPr: false }).caughtBeforeMerge).toBeLessThan(100);
  });
});

describe('trusting CI', () => {
  const ok = { libraryRelease: false, lockfile: false, hardcodedSecret: false, secretScan: false, branchProtection: true };
  it('an unpinned dependency breaks the build without a code change', () => {
    expect(trust({ ...ok, libraryRelease: true }).key).toBe('brokeOvernight');
    expect(trust({ ...ok, libraryRelease: true, lockfile: true }).key).toBe('ok');
  });
  it('secret scanning blocks a committed key', () => {
    expect(trust({ ...ok, hardcodedSecret: true }).key).toBe('leaked');
    expect(trust({ ...ok, hardcodedSecret: true, secretScan: true }).key).toBe('ok');
  });
});
