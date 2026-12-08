import { expect, it } from 'vitest';
import { searchMatcher } from './search';

it('matches case-insensitive terms across fields in any order', () => {
  const matches = searchMatcher('  Probe READINESS  ');
  expect(matches('Troubleshoot a failed readiness', 'Evidence from the HTTP probe')).toBe(true);
  expect(matches('Container failed', 'Evidence from the HTTP probe')).toBe(false);
  expect(searchMatcher('   ')('No filter')).toBe(true);
});
