import { describe, expect, it } from 'vitest';
import { cosine, search, tokenStats } from './sim';

describe('tokens', () => {
  it('English prose is about three or more characters per token', () => {
    expect(tokenStats('english').perToken).toBeGreaterThanOrEqual(3);
  });
  it('Telugu text needs far more tokens per character', () => {
    expect(tokenStats('telugu').perToken).toBeLessThan(2);
  });
});

describe('semantic search', () => {
  it('cosine of a vector with itself is 1', () => {
    expect(cosine([1, 2, 3], [1, 2, 3])).toBeCloseTo(1);
  });
  it('embeddings find the refund article without shared words', () => {
    expect(search('refund', false, false)).toMatchObject({ key: 'found' });
    expect(search('refund', false, false).scored[0]?.id).toBe('d1');
  });
  it('keyword search finds nothing when no words are shared', () => {
    expect(search('refund', true, false).key).toBe('noMatch');
    expect(search('delivery', true, false).key).toBe('found');
  });
  it('mixing embedding models returns the wrong document', () => {
    expect(search('refund', false, true).key).toBe('wrong');
  });
});
