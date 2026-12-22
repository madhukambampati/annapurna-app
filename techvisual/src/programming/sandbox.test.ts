import { describe, expect, it } from 'vitest';
import { examples, execute, syntax } from './sandbox';
import type { LanguageId } from './types';

function last(language: LanguageId, code: string) {
  const trace = execute(language, code);
  expect(trace.frames.length).toBeGreaterThan(0);
  expect(trace.frames.length).toBeLessThanOrEqual(160);
  for (const frame of trace.frames) {
    expect(frame.line).toBeGreaterThanOrEqual(1);
    expect(frame.line).toBeLessThanOrEqual(trace.lines.length);
  }
  return trace.frames.at(-1)!;
}

describe('the programming practice interpreter', () => {
  const outputs = {
    python: 'Order total\n36',
    java: 'Review\nFailed: 1',
    javascript: 'Total with shipping\n53',
    typescript: 'Reorder\n4',
    rust: 'Minutes: 15',
  } satisfies Record<LanguageId, string>;
  for (const lang of Object.keys(outputs) as LanguageId[]) {
    it('executes every line of the ' + lang + ' starter deterministically', () => {
      const code = examples[lang];
      expect(syntax[lang]).toContain('while');
      expect(execute(lang, code)).toEqual(execute(lang, code));
      const frame = last(lang, code);
      expect(frame.error).toBeUndefined();
      expect(frame.output).toEqual(outputs[lang]);
    });
  }

  it('records separate environments per run, updates after each instruction and accumulates output', () => {
    const code = '# Tasks\r\nx = 2\r\nwhile x > 0:\r\n    print(x)\r\n    x = x - 1\r\nprint("done")';
    const { lines, frames } = execute('python', code);
    expect(lines[0]).toBe('# Tasks');
    expect(frames.map(f => f.line)).toEqual([2, 3, 4, 5, 3, 4, 5, 3, 6]);
    expect(frames.map(f => f.vars.x)).toEqual([2, 2, 2, 1, 1, 1, 0, 0, 0]);
    expect(frames[2]?.output).toBe('2');
    expect(frames.at(-1)?.output).toBe('2\n1\ndone');
    expect(last('python', 'print(x)').error).toMatch(/no value/);
  });

  it.each<[LanguageId, string, string]>([
    // A supplementary character counts as one code point, two UTF-16 units or four UTF-8 bytes.
    ['python', 'label = "A𐐀"\nprint(len(label))', '2'],
    ['javascript', 'console.log("A𐐀".length);', '3'],
    ['typescript', 'const label: string = "A𐐀";\nconsole.log(label.length);', '3'],
    ['java', 'System.out.println("A𐐀".length());', '3'],
    ['rust', 'println!("{}", "A𐐀".len());', '5'],
    ['python', 'stock = 3\nprint(4 + stock * (5 - 2))', '13'],
    ['python', 'print(-7 // 3)\nprint(-7 % 3)', '-3\n2'],
    ['python', 'if 1 > 2:\n    print(missing)\nelse:\n    print("hello #team") # comment', 'hello #team'],
    ['python', 'print("విద్య")\nprint("तकनीक")', 'విద్య\nतकनीक'],
    ['python', 'print("a" + "b")\nprint(10 - 2 - 3)', 'ab\n5'],
    ['javascript', `const a = 3; // fixed
let b = "https://site.test/";
if (a * 2 !== 6) {
  b = "wrong";
} else {
  b = b + a;
}
console.log(b);`, 'https://site.test/3'],
    ['javascript', "let i = 1\nwhile (i <= 3) {\n console.log(i)\n i = i + 1\n}", '1\n2\n3'],
    ['typescript', 'let count: number = 9;\nconst unit = 3;\ncount = count / unit;\nconsole.log(count);', '3'],
    ['typescript', "const label: string = 'Open';\nconsole.log(label + ': ' + 2);", 'Open: 2'],
    ['java', 'int i = -7;\nSystem.out.println(i / 3);\nSystem.out.println(i % 3);', '-2\n-1'],
    ['java', 'int x = 9;\nif (x == 9) {\n  System.out.println("yes");\n}', 'yes'],
    ['rust', 'let mut x = 8;\nx = x / 3;\nprintln!("Item {} OK", x);', 'Item 2 OK'],
    ['rust', 'let msg = "Done";\nprintln!("");\nprintln!("{}", msg);', '\nDone'],
  ])('%s computes typed snippets independently of the starters', (lang, code, output) => {
    const frame = last(lang, code);
    expect(frame.error).toBeUndefined();
    expect(frame.output).toBe(output);
  });

  it.each<[LanguageId, string, number]>([
    ['java', 'int a = "3";', 1],
    ['python', 'print(len(3))', 1],
    ['javascript', 'console.log("hi".length());', 1],
    ['java', 'System.out.println("hi".length);', 1],
    ['java', 'int a = 4\nSystem.out.println(a);', 1],
    ['java', 'if (1 == 2) {\n System.out.println(4);', 2],
    ['javascript', 'const a = 4;\na = 5;', 2],
    ['javascript', 'qty = 8;', 1],
    ['javascript', 'let x = 1;\nlet x = 2;', 2],
    ['javascript', 'let x = 4; alert(x);', 1],
    ['typescript', 'let x = 4;\nx = "four";', 2],
    ['typescript', 'let name: string = 1;', 1],
    ['typescript', 'console.log(3 / 0);', 1],
    ['python', 'print("not closed)', 1],
    ['python', 'if 1 == 1:\nprint("no indent")', 2],
    ['python', 'if 1 == 2:\n  print("yes")\n   print(2)', 3],
    ['python', 'if 1 == 2:\n  print(3)\nelse:\n  else:', 4],
    ['python', '  print(9)', 1],
    ['python', 'while 1 > 0:\n   while 1 > 0:\n      print(0)', 2],
    ['python', 'if 1 == 0:\n    bad(unreachable)', 2],
    ['python', 'print(1 + "a")', 1],
    ['python', 'print(1 // 0)', 1],
    ['rust', 'let x = 1;\nx = 2;', 2],
    ['rust', 'println!("{}{} ", 1);', 1],
    ['rust', 'let mut x = 1;\nx = "two";', 2],
  ])('%s rejects a bad line in %s with a helpful location', (lang, code, line) => {
    const frame = last(lang, code);
    expect(frame.error).toContain('Line ' + line + ':');
    expect(frame.note).toBeTruthy();
    expect(frame.line).toBe(line);
  });

  it.each<[LanguageId, string]>([
    ['javascript', 'let delete = 1;'],
    ['typescript', 'const debugger: number = 5;'],
    ['java', 'int final = 1;'],
    ['rust', 'let _ = 1;\nprintln!("{}", _);'],
    ['python', 'del = 1'],
  ])('%s explains unsupported identifiers without exposing storage or reusing other language keywords', (lang, code) => {
    expect(last(lang, code).error).toMatch(/reserved/);
  });

  it('understands fresh Rust bindings, including a change of type or mutability', () => {
    const code = 'let x = 1;\nlet x = x + 1;\nprintln!("{}", x);\nlet mut x = "Ready";\nx = "Go";\nprintln!("{}", x);';
    const trace = execute('rust', code);
    expect(trace.frames[1]?.note).toContain('new binding');
    expect(trace.frames.at(-1)?.output).toBe('2\nGo');
    expect(last('rust', code + '\nlet x = 4;\nx = 3;').error).toMatch(/let mut/);
    expect(last('python', 'final = 3\nprint(final)').output).toBe('3');
  });

  it('counts executed prints including empty and multiline output and entered iterations only', () => {
    const code = 'n = 2\nwhile n > 0:\n    print(n)\n    n = n - 1\nif n == 0:\n    print("")\nprint("a\\nb")';
    const trace = execute('python', code);
    expect(trace).toMatchObject({ printCount: 4, loopIterations: 2 });
    expect(trace.frames.at(-1)?.output).toBe('2\n1\n\na\nb');
    expect(execute('python', 'while 0 > 1:\n    print(1)')).toMatchObject({ printCount: 0, loopIterations: 0 });
    expect(execute('python', 'print("")\nprint(unknown)')).toMatchObject({ printCount: 1, loopIterations: 0 });
  });

  it('has no access to user files, globals, storage, prototypes or a network', () => {
    for (const value of ['window', 'document.cookie', 'globalThis', 'localStorage', 'fetch("https://site.test/")',
      '({}).constructor', '__proto__', 'this', 'new Image()', 'import("fs")', 'process.env', '() => 3']) {
      const failed = last('javascript', 'console.log(' + value + ');');
      expect(failed.error, value).toBeTruthy();
      expect(failed.output).toBe('');
    }
    const literal = '<img src=x onerror=alert(1)>';
    expect(last('javascript', 'console.log("' + literal + '");').output).toBe(literal);
    expect(last('python', '__proto__ = 1').error).toBeTruthy();
  });

  it('halts loops and oversized expressions, numbers, output, variables and source', () => {
    const loop = execute('python', 'while 1 > 0:\n    i = 0');
    expect(loop.frames).toHaveLength(160);
    expect(loop.frames.at(-1)?.error).toContain('Step limit');
    for (const code of [
      '', ' '.repeat(2401), '\n'.repeat(60), 'print(' + '('.repeat(500) + '2' + ')'.repeat(500) + ')',
      'print(1000000 + 1)', 's = "x"\nwhile 1 > 0:\n    s = s + s',
      'while 1 > 0:\n    print("' + 'x'.repeat(100) + '")',
      Array.from({ length: 21 }, (_, i) => 'x' + i + ' = 3').join('\n'),
    ]) {
      const frame = last('python', code);
      expect(frame.error).toBeTruthy();
      expect(frame.output!.length).toBeLessThanOrEqual(2048);
    }
  });
});
