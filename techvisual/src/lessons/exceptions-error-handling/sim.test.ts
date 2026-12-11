import { describe, expect, it } from 'vitest';
import { leaks, parseQuantity } from './sim';

describe('error handling styles', () => {
  it('no handler turns bad input into a 500', () => {
    expect(parseQuantity('abc', 'none')).toMatchObject({ code: 500, key: 'crash' });
  });
  it('a catch-all hides the problem', () => {
    expect(parseQuantity('empty', 'catchAll')).toMatchObject({ code: 200, key: 'swallowed', logged: false });
  });
  it('a specific handler with validation returns 400 for bad and negative input', () => {
    expect(parseQuantity('abc', 'specific').code).toBe(400);
    expect(parseQuantity('-2', 'specific').code).toBe(400);
    expect(parseQuantity('-2', 'none').key).toBe('accepted');
    expect(parseQuantity('3', 'none').key).toBe('ok');
  });
});

describe('cleanup', () => {
  it('failed requests leak connections without finally', () => {
    expect(leaks(100, 10, false)).toEqual({ failed: 10, leaked: 10, free: 10, key: 'leaking' });
    expect(leaks(200, 50, false)).toEqual({ failed: 100, leaked: 20, free: 0, key: 'exhausted' });
  });
  it('finally / with returns every connection', () => {
    expect(leaks(200, 50, true)).toMatchObject({ leaked: 0, free: 20, key: 'clean' });
  });
});
