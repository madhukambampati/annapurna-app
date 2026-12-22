import { describe, expect, it } from 'vitest';
import examples from './pythonFormat.test.json';
import { execute } from './sandbox';

const last = (code: string) => execute('python', code).frames.at(-1)!;

describe('f-strings in the practice editor', () => {
  // Expected values are the stdout of each program in CPython.
  it.each(examples)('matches Python 3 for %s', (code, expected) => {
    const frame = last(code!);
    expect(frame.error).toBeUndefined();
    expect(frame.output).toBe(expected);
  });

  it.each([
    ['x = 5\nprint(f"{x!r}")', '!r'], ['x = 5\nprint(f"{x=}")', '= shortcut'], ['x = 5\nprint(f"{x:{x}}")', 'braces'],
    ['x = 5\nprint(f"{x:x}")', ':x'], ['x = 5\nprint(f"{x if x else 1}")', 'if'], ['x = "a"\nprint(f"{x.upper()}")', '.'],
    ['x = 5\nprint(f"{x:06,}")', ':06,'],
  ])('calls valid Python unsupported instead of wrong: %s', (code, part) => {
    const { error } = last(code);
    expect(error).toContain('practice editor does not support');
    expect(error).toContain(part);
    expect(error).not.toMatch(/SyntaxError|ValueError|TypeError/);
  });

  it.each([
    ['print(f"Hi {name}")', '“name” has no value yet'], ['Total = 5\nprint(f"{total}")', 'Use Total here'],
    ['totl = 5\nprint(f"{total}")', 'Did you mean totl?'], ['print(f"{true}")', 'Try True instead'],
    ['x = 5\nprint(f"{x")', 'Close the f-string braces'], ['x = 5\nprint(f"x}")', 'no matching {'],
    ['print(f"{}")', 'Put a variable name'], ['n = "5"\nprint(f"{n:03d}")', 'convert it with int()'],
    ['x = [1]\nprint(f"{x:>5}")', 'TypeError'], ['x = 5\nprint(f"{x:999}")', 'width'],
  ])('explains the actual mistake in %s', (code, message) => {
    expect(last(code).error).toContain(message);
  });

  it('leaves a normal string alone and stays Python only', () => {
    expect(last('name = "R"\nprint("Hi {name}")').output).toBe('Hi {name}');
    expect(execute('javascript', 'console.log(f"a");').frames.at(-1)!.error).toBeTruthy();
  });
});
