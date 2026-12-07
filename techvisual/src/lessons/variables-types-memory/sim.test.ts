import { describe, expect, it } from 'vitest';
import { aliasing, range, store } from './sim';

describe('fixed-size integers', () => {
  it('know their ranges', () => {
    expect(range('int8')).toEqual({ min: -128, max: 127 });
    expect(range('int32')).toEqual({ min: -2147483648, max: 2147483647 });
    expect(range('python')).toBeUndefined();
  });
  it('wrap around past the maximum', () => {
    expect(store('int8', 127)).toEqual({ stored: 127, overflow: false });
    expect(store('int8', 128)).toEqual({ stored: -128, overflow: true });
    expect(store('int8', 150)).toEqual({ stored: -106, overflow: true });
    expect(store('int16', 300)).toEqual({ stored: 300, overflow: false });
  });
  it('Python ints never overflow', () => {
    expect(store('python', 2 ** 40)).toEqual({ stored: 2 ** 40, overflow: false });
  });
});

describe('two names, one object', () => {
  it('changing a shared list through b also changes a', () => {
    expect(aliasing('list', 'assign', true)).toMatchObject({ a: '[1, 2, 3]', surprise: true, same: true });
  });
  it('a copy keeps a unchanged', () => {
    expect(aliasing('list', 'copy', true)).toMatchObject({ a: '[1, 2]', b: '[1, 2, 3]', surprise: false });
  });
  it('numbers are immutable: b += 1 never changes a', () => {
    expect(aliasing('number', 'assign', true)).toMatchObject({ a: '5', b: '6', surprise: false });
  });
});
