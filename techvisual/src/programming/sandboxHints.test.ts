import { describe, expect, it } from 'vitest';
import { execute, firstLine } from './sandbox';
import type { LanguageId } from './types';

const last = (id: LanguageId, code: string) => execute(id, code).frames.at(-1)!;

describe('first programs in the four brace-based languages', () => {
  const courses = [
    ['java', 'Java', 'int Total = 5;', 'System.out.println(total);', 'system.out.println', 'System.out.prntln'],
    ['javascript', 'JavaScript', 'let Total = 5;', 'console.log(total);', 'Console.log', 'consol.log'],
    ['typescript', 'TypeScript', 'let Total: number = 5;', 'console.log(total);', 'console.LOG', 'console.lgo'],
    ['rust', 'Rust', 'let Total = 5;', 'println!("{total}");', 'Println!', 'prinltn!'],
  ] as const;
  for (const [id, language, declaration, print, mixed, typo] of courses) {
    it(language + ' explains a case mismatch with a copyable correction', () => {
      const correction = print.replace('total', 'Total');
      const frame = last(id, declaration + '\n' + print);
      expect(frame.line).toBe(2);
      expect(frame.error).toContain(language + ' is case-sensitive');
      expect(frame.error).toContain('Total with a capital T');
      expect(frame.error).toContain('total uses a lowercase t');
      expect(frame.error).toContain(correction);
      expect(frame.error).not.toMatch(/quotes|Python/);
      expect(frame.output).toBe('');
      expect(last(id, declaration + '\n' + correction).output).toBe('5');
      expect(last(id, declaration + '\ntotal += 3;').error).toContain('Use Total here');
    });

    it(language + ' respects exact matches and does not guess between names', () => {
      const code = [declaration, declaration.replace('Total', 'TOTAL').replace('5', '6'), print].join('\n');
      const frame = last(id, code);
      expect(frame.line).toBe(3);
      expect(frame.error).toContain('Total, TOTAL');
      expect(frame.error).not.toMatch(/quotes|Try /);
      expect(last(id, code.replace('TOTAL', 'total')).output).toBe('6');
      expect(last(id, print).error).not.toContain('capital T');
    });

    it(language + ' distinguishes typo, casing and punctuation and never silently runs a correction', () => {
      const good = firstLine[id].replace('Hello', 'Hi');
      const mixedCase = last(id, mixed + '("Hi"); // test');
      expect(mixedCase.error).toContain(language + ' is case-sensitive');
      expect(mixedCase.error).toContain(good);
      const misspelled = last(id, typo + '("Hi");');
      expect(misspelled.error).toContain('Did you mean');
      expect(misspelled.error).toContain(good);
      expect(misspelled.output).toBe('');
      expect(last(id, good).output).toBe('Hi');
      expect(last(id, good.replace('"Hi"', '"Hi')).error).toContain('matching quotes');
      expect(last(id, good.replace('(', '')).error).toContain('opening parenthesis');
      expect(last(id, good.replace(')', '')).error).toContain('closing parenthesis');
      const end = last(id, good.slice(0, -1));
      if (id === 'java' || id === 'rust') expect(end.error).toContain('semicolon');
      else expect(end.output).toBe('Hi');
      expect(last(id, good.replace('Hi', mixed + '()') + ' // ' + typo + '()').output).toBe(mixed + '()');
    });
  }

  it.each<[LanguageId, string, string]>([
    ['java', 'Scanner reader = new Scanner("Tea");', 'String name = "Sam";'],
    ['javascript', 'const name = process.argv[2];', 'no Node.js command line'],
    ['typescript', 'const id: string = process.argv[1];', 'no Node.js command line'],
    ['rust', 'let supplied = std::env::args().nth(1);', 'no command line'],
    ['java', 'string label = "Hi";', 'Write String'],
    ['java', 'Int n = 2;', 'Write int'],
    ['java', 'If (1 == 1) {', 'Write if'],
    ['java', 'for (int n : stock)', 'Start the block'],
    ['java', 'System.out.print("Hi");', 'System.out.println("Hi");'],
    ['java', 'System.out.printnl("Hi");', 'System.out.println("Hi");'],
    ['javascript', 'CONST name = "Tea";', 'Write const'],
    ['javascript', 'Let n = 2;', 'Write let'],
    ['javascript', 'functoin twice(n) {', 'Did you mean function'],
    ['javascript', 'if (n = 2) {', 'with ==='],
    ['javascript', 'print("Hello");', 'console.log("Hello");'],
    ['typescript', 'While (qty > 0) {', 'Write while'],
    ['typescript', 'For (const n of nums) {', 'Write for'],
    ['typescript', 'let n: Number = 5;', 'lowercase number'],
    ['typescript', 'const msg: String = "Hi";', 'lowercase string'],
    ['typescript', 'function twice(n: number): number {\nReturn n * 2;\n}', 'Write return'],
    ['rust', 'println("Hi");', 'println!("Hi");'],
    ['rust', 'print!("Hi");', 'println!("Hi");'],
    ['rust', 'Fn twice(n: i32) -> i32 {', 'Write fn'],
    ['rust', 'let Mut total = 5;', 'Write mut'],
    ['rust', 'let Total = 5;\nprintln!("{}", total);', 'Use Total here'],
    ['rust', 'if x = 5 {', 'with =='],
  ])('gives %s a specific hint for %s', (id, code, hint) => {
    const result = last(id, code);
    expect(result.error).toContain(hint);
    expect(result.error).not.toContain('Expected “=”');
    expect(result.output).toBe('');
  });

  it.each<[LanguageId, string]>([
    ['java', 'String Scanner = "5";\nSystem.out.println(Scanner);'],
    ['java', 'int[] Int = {1};\nInt[0] = 5;\nSystem.out.println(Int[0]);'],
    ['javascript', 'let For = [];\nFor.push(5);\nconsole.log(For[0]);'],
    ['typescript', 'let If = 4;\nIf += 1;\nconsole.log(If);'],
    ['rust', 'let Mut = 5;\nprintln!("{Mut}");'],
    ['rust', 'let println = 5;\nprintln!("{}", println);'],
  ])('keeps valid %s names that resemble keywords', (id, code) => {
    expect(last(id, code).output).toBe('5');
  });

  it('does not confuse unsupported APIs or unrelated calls with spelling mistakes', () => {
    for (const script of ['console.warn("Tea");', 'alert("Tea");', 'printer("Tea");']) {
      expect(last('javascript', script).error).not.toMatch(/Did you mean|case-sensitive/);
    }
  });
});
