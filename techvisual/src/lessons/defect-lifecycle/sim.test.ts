import { describe, expect, it } from 'vitest';
import { report, triage } from './sim';

describe('bug report quality', () => {
  it('a report with only steps is often sent back', () => {
    expect(report(true, false, false, false)).toEqual({ chance: 45, minutes: 80, key: 'bounced' });
  });
  it('a complete report is reproduced quickly', () => {
    expect(report(true, true, true, true)).toEqual({ chance: 100, minutes: 15, key: 'clear' });
    expect(report(true, false, true, false).key).toBe('questions');
  });
});

describe('severity vs priority', () => {
  it('a blocker for a few users with a workaround is not urgent', () => {
    expect(triage('blocker', 'few', true).priority).toBe('P3');
  });
  it('a trivial bug everyone sees can outrank it', () => {
    expect(triage('trivial', 'all', false).priority).toBe('P3');
    expect(triage('minor', 'all', false).priority).toBe('P2');
  });
  it('a blocker for everyone with no workaround is P1', () => {
    expect(triage('blocker', 'all', false).priority).toBe('P1');
  });
});
