import { describe, expect, it } from 'vitest';
import { headerBugs, respond, retryable } from './sim';

describe('status codes', () => {
  it('success codes depend on the method', () => {
    expect(respond('GET', 'ok').code).toBe(200);
    expect(respond('POST', 'ok').code).toBe(201);
    expect(respond('DELETE', 'ok').code).toBe(204);
  });
  it('201 Created points to the new resource', () => {
    expect(respond('POST', 'ok').headers).toContainEqual(['Location', '/orders/1043']);
  });
  it('401 means not authenticated, 403 means not allowed', () => {
    expect(respond('GET', 'noAuth').code).toBe(401);
    expect(respond('GET', 'forbidden').code).toBe(403);
  });
  it('only idempotent requests are retried automatically on 429 or 503', () => {
    expect(retryable('GET', 503)).toBe(true);
    expect(retryable('POST', 503)).toBe(false);
    expect(retryable('GET', 404)).toBe(false);
  });
});

describe('header bugs', () => {
  it('caching personal data publicly leaks it', () => {
    expect(headerBugs({ cachePublic: true, corsMissing: false, wrongContentType: false }).key).toBe('leak');
  });
  it('a missing CORS header breaks only browsers', () => {
    expect(headerBugs({ cachePublic: false, corsMissing: true, wrongContentType: false }).key).toBe('cors');
  });
});
