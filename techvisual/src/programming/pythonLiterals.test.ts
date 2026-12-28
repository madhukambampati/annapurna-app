import { describe, expect, it } from 'vitest';
import examples from './pythonExamples.test.json';
import { execute, examples as starters } from './sandbox';

const last = (code: string) => execute('python', code).frames.at(-1)!;

describe('Python values and control flow', () => {
  // Each fixture is a complete, terminating program paired with its Python 3
  // stdout, excluding the final newline. No native runtime in the application.
  it.each(examples)('matches Python 3 for %s', (code, expected) => {
    const frame = last(code!);
    expect(frame.error).toBeUndefined();
    expect(frame.output).toBe(expected);
  });

  it.each(['True', 'False', 'None'])('reserves %s as a value even in skipped assignments', literal => {
    for (const code of [literal + ' = 5', 'if False:\n    ' + literal + ' = 5', 'def f(' + literal + '):\n    return 1']) {
      expect(last(code).error).toContain(literal + ' is a Python value');
    }
    expect(last('x = ' + literal + '\nprint(x)').vars.x).toBe(literal);
    const lower = literal.toLowerCase();
    for (const code of ['x = ' + lower + '\nprint(x)', 'print(' + lower + ')', 'if ' + lower + ':\n    pass']) {
      expect(last(code).error).toContain('Python writes ' + literal + ' with a capital ' + literal[0]);
    }
  });

  it.each(['pass', 'x = 1', 'print("a")'])('stops an endless while True with %s', body => {
    const trace = execute('python', 'while True:\n    ' + body);
    expect(trace.frames).toHaveLength(160);
    expect(trace.frames.at(-1)?.error).toMatch(/Step limit.*break/);
  });

  it('bounds a loop with a nested if even when the guard never exits', () => {
    const trace = execute('python', 'while 1 > 0:\n   if 1 > 0:\n      print(0)');
    expect(trace.frames).toHaveLength(160);
    expect(trace.frames.at(-1)?.error).toContain('Step limit');
    expect(trace.printCount).toBeGreaterThan(0);
  });

  it('reports the line of the selected branch and skips later tests after a match', () => {
    const code = 'if False:\n    print(1)\nelif True:\n    print(2)\nelif missing:\n    print(3)';
    expect(execute('python', code).frames.map(f => f.line)).toEqual([1, 3, 4]);
    expect(last('if False:\n    pass\nelif true:\n    pass').error).toMatch(/Line 3:.*capital T/);
    expect(last('if False:\n    pass\nelif Input("Yes?"):\n    pass').error).toMatch(/Line 3:.*lowercase input/);
    expect(last('while True:\n    break\nprint("ok")').line).toBe(3);
  });

  it.each(['break', 'if False:\n    break', 'elif True:\n    pass', 'if True:\n    pass\nelse:\n    pass\nelif False:\n    pass',
    'print(True and )', 'x = True\nif x = False:\n    pass', 'while True:\n    break\n    import os',
    'print(False and __proto__)', 'print(False or unknown)', 'print(None + 1)', 'print("5" + 2)', 'print(int("bad"))',
  ])('still checks syntax, limits and invalid values for %s', code => {
    expect(last(code).error).toBeTruthy();
  });
});

describe('printing several values', () => {
  it.each([
    ['print("Total" total)', 'Put a comma between the values'],
    ['print("Total", total', 'Missing closing parenthesis'],
    ['print("Total", missing)', '“missing” has no value yet'],
    ['Total = 5\nprint("Total", total)', 'capital T'],
    ['print(total = 5)', 'Assign total on the line above'],
  ])('explains the actual mistake in %s', (code, message) => {
    expect(last(code).error).toContain(message);
  });

  it.each(['print("a", end="")', 'print("a", "b", sep="-")', 'print("a" "b")', 'print("a", 1 if True else 2)', 'name = "a"\nprint(name, name.upper())'],
  )('calls valid Python unsupported instead of wrong: %s', code => {
    expect(last(code).error).toMatch(/practice editor does not (support|join)/);
  });

  it('counts one printed line and describes an empty one', () => {
    const trace = execute('python', 'print("a", 1)\nprint()');
    expect(trace.printCount).toBe(2);
    expect(trace.frames.map(f => f.note)).toEqual(['Print "a 1" on a new line.', 'Print a blank line.']);
    for (const lang of ['javascript', 'typescript'] as const) {
      const web = execute(lang, 'console.log("a", 1);\nconsole.log();');
      expect(web.printCount).toBe(2);
      expect(web.frames.map(f => f.output)).toEqual(['a 1', 'a 1\n']);
    }
  });
});

describe('Python name diagnostics', () => {
  it.each(['totl', 'ttoal', 'totall', 'tetal'])('suggests one nearby assigned name such as %s', name => {
    for (const line of ['print(total)', 'print(total + 1)', 'value = total', 'if total:\n    pass', 'total += 1']) {
      const message = last(name + ' = 5\n' + line).error;
      expect(message).toContain('total has no value');
      expect(message).toContain('Did you mean ' + name + '?');
      expect(message).not.toContain('quotes');
    }
  });

  it.each(['print(total)\ntotl = 5', 'if False:\n    totl = 5\nprint(total)', 'def price(totl):\n    return totl\nprint(price(5))\nprint(total)',
    'tall = 3\nprint(total)', 'a = 1\nprint(b)', 'totl = 1\ntotaly = 2\nprint(total)'])('does not guess a future, skipped, distant or ambiguous name in %s', code => {
    expect(last(code).error).not.toContain('Did you mean');
    expect(last(code).error).toContain('quotes');
  });

  it('prefers exact names, then case differences, then typos, then the quoted word hint', () => {
    expect(last('totl = 2\ntotal = 5\nprint(total)').output).toBe('5');
    expect(last('Total = 5\ntotl = 3\nprint(total)').error).toContain('capital T');
    expect(last('print(Namaste)').error).toContain('print("Namaste")');
    expect(last('def price(totl):\n    return total\nprint(price(5))').error).toContain('Did you mean totl?');
  });
});

for (const [lang, output, code] of [
  ['java', 'Failed: 1', 'int totl = 5;\nSystem.out.println(total);'],
  ['javascript', '53', 'let totl = 5;\nconsole.log(total);'],
  ['typescript', 'Reorder\n4', 'let totl: number = 5;\nconsole.log(total);'],
  ['rust', 'Minutes: 15', 'let totl = 5;\nprintln!("{total}");'],
] as const) {
  it(lang + ' retains its output, missing-name and reserved-literal rules', () => {
    const run = (program: string) => execute(lang, program).frames.at(-1)!;
    expect(run(starters[lang]).output).toContain(output);
    const unknown = run(code).error;
    expect(unknown).toContain(lang === 'rust' ? 'Give total a value' : 'quotes');
    expect(unknown).not.toMatch(/Did you mean|Python/);
    expect(run(code.replace('totl', 'true')).error).toContain('reserved');
    expect(run(code.replace('totl', 'total')).output).toBe('5');
    expect(run(code.replaceAll('totl', 'True').replaceAll('total', 'True')).output).toBe('5');
  });
}
