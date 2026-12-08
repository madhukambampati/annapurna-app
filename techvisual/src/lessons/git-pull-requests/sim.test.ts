import { describe, expect, it } from 'vitest';
import { protect, review } from './sim';

describe('pull request size', () => {
  it('large pull requests take longer and let more defects through', () => {
    const small = review(200, true), large = review(1500, true);
    expect(large.hours).toBeGreaterThan(small.hours);
    expect(large.caughtPct).toBeLessThan(small.caughtPct);
    expect(large.escaped).toBeGreaterThan(small.escaped);
  });
  it('CI halves the defects that escape', () => {
    expect(review(1000, true).escaped).toBeLessThan(review(1000, false).escaped);
  });
});

describe('branch protection', () => {
  it('without required pull requests, anything lands on main', () => {
    expect(protect('failing', false, true, true)).toMatchObject({ landed: true, key: 'direct' });
  });
  it('required CI stops failing tests; required review stops what only a person sees', () => {
    expect(protect('failing', true, true, false).stoppedBy).toBe('ci');
    expect(protect('secret', true, true, true).stoppedBy).toBe('review');
    expect(protect('secret', true, true, false).key).toBe('mergedSecret');
  });
});
