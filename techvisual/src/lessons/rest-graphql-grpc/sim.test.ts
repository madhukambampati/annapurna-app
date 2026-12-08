import { describe, expect, it } from 'vitest';
import { resolvers, screen } from './sim';

describe('one screen, three API styles', () => {
  it('plain REST needs many requests and round trips', () => {
    expect(screen('rest', 10, 150)).toEqual({ requests: 12, kb: 42, ms: 600, key: 'slow' });
  });
  it('an include parameter or GraphQL needs one request; GraphQL sends less data', () => {
    expect(screen('restInclude', 10, 150)).toMatchObject({ requests: 1, kb: 42, ms: 150 });
    expect(screen('graphql', 10, 150)).toMatchObject({ requests: 1, kb: 4.3, ms: 180, key: 'fast' });
  });
});

describe('GraphQL resolvers', () => {
  it('without batching, one query per order (N+1)', () => {
    expect(resolvers(100, false)).toEqual({ queries: 101, ms: 303, key: 'nPlusOne' });
  });
  it('a DataLoader batches them into two queries', () => {
    expect(resolvers(100, true)).toMatchObject({ queries: 2, key: 'batched' });
  });
});
