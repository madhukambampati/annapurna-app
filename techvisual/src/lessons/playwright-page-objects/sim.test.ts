import { describe, expect, it } from 'vitest';
import { maintenance, match, survives } from './sim';

describe('locators', () => {
  it('a CSS path breaks when the markup is restyled', () => {
    expect(match('css', 'restyle')).toBe('broken');
  });
  it('a text locator matching two buttons is ambiguous (strict mode)', () => {
    expect(match('text', 'duplicate')).toBe('ambiguous');
  });
  it('a test id survives every change in the model', () => {
    expect(survives('testId')).toBe(4);
    expect(survives('css')).toBe(3);
  });
});

describe('page objects', () => {
  it('a renamed field is one edit with page objects', () => {
    expect(maintenance({ pageObjects: true, tests: 30, sleeps: false })).toMatchObject({ edits: 1, key: 'easy' });
  });
  it('without page objects every test must change', () => {
    expect(maintenance({ pageObjects: false, tests: 30, sleeps: false })).toMatchObject({ edits: 30, key: 'scattered' });
  });
  it('fixed sleeps add time to every test', () => {
    expect(maintenance({ pageObjects: true, tests: 20, sleeps: true })).toMatchObject({ extraSeconds: 180, key: 'slow' });
  });
});
