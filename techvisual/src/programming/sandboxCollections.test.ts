import { describe, expect, it } from 'vitest';
import { execute } from './sandbox';
import { editableModules } from './progression';
import type { LanguageId } from './types';
import python from './python';
import java from './java';
import rust from './rust';
import javascript from './javascript';
import typescript from './typescript';

function last(lang: LanguageId, text: string) {
  const { frames, lines } = execute(lang, text);
  expect(frames.length).toBeLessThanOrEqual(160);
  for (const frame of frames) {
    expect(frame.line).toBeGreaterThanOrEqual(1);
    expect(frame.line).toBeLessThanOrEqual(lines.length);
    expect(frame.output!.length).toBeLessThanOrEqual(2048);
  }
  return frames.at(-1)!;
}

describe('beginner programming in the practice interpreter', () => {
  it('replays every editable foundation example with every slider value', () => {
    for (const course of [python, javascript, typescript, java, rust]) {
      for (const index of editableModules[course.id]) {
        const step = course.steps[index - 1]!;
        for (let input = step.input.min; input <= step.input.max; input++) {
          const worked = step.run(input, false);
          const result = last(course.id, worked.lines.join('\n'));
          expect(result.error, course.id + ' module ' + index).toBeUndefined();
          expect(result.output).toBe(worked.frames.at(-1)!.output);
        }
      }
    }
  });

  it.each<[LanguageId, string, string]>([
    ['python', 'ids = []\nids.append(5)\nprint(ids[0])', '5'],
    ['javascript', 'const ids = [];\nids.push(5);\nconsole.log(ids[0]);', '5'],
    ['typescript', 'const ids: number[] = [];\nids.push(5);\nconsole.log(ids[0]);', '5'],
    ['java', 'int price(int count, int fee) {\n return count * fee;\n}\nSystem.out.println(price(3, 4));', '12'],
    ['python', 'fees = [3, 5]\nfees[0] += 1\namount = 0\nfor fee in fees:\n    amount += fee\nprint(amount)', '9'],
    ['python', 'fees = {"day": 5}\nfees["night"] = 8\nfees["night"] -= 1\nprint(fees["night"])\nprint(len(fees))', '7\n2'],
    ['python', 'for i in range(3):\n    print(i)\nfor j in range(4, 0, -2):\n    print(j)', '0\n1\n2\n4\n2'],
    ['python', 'for i in range(2, 2):\n    print(i)\nprint(42)', '42'],
    ['python', 'name = "A𐐀"\nprint(name[-1])\nprint([2, 3][-2])', '𐐀\n2'],
    ['javascript', 'const fees = [3, 5];\nlet amount = 0;\nfor (const fee of fees) {\n amount += fee;\n}\nconsole.log(amount);', '8'],
    ['typescript', 'const ids: string[] = ["a", "b"];\nids[1] = "x";\nconsole.log(ids[1]);\nconsole.log(ids.length);', 'x\n2'],
    ['java', 'int[] values = {3, 5};\nint sum = 0;\nfor (int x : values) {\n sum += x;\n}\nSystem.out.println(sum);', '8'],
    ['java', 'String[] ids = {"a", "bb"};\nSystem.out.println(ids.length);\nSystem.out.println(ids[1].length());', '2\n2'],
    ['rust', 'let a = [3, 5];\nlet mut b = a;\nb[1] += 1;\nprintln!("{}", a[1]);\nprintln!("{}", b[1]);', '5\n6'],
    ['rust', 'let mut sum = 0;\nlet nums = [2, 5];\nfor x in nums {\n sum += x;\n}\nprintln!("{}", sum);', '7'],
    ['rust', 'let n = 3;\nfor x in 1..=n {\n println!("{}", x);\n}\nfor i in 1..2 {\n println!("{}", i);\n}', '1\n2\n3\n1'],
    ['rust', 'fn price(x: i32) -> i32 {\n return x * 5;\n}\nprintln!("{}", price(3));', '15'],
    ['python', 'def total(a, b):\n    return a + b\nprint(total(2, total(1, 4)))', '7'],
  ])('%s runs a handwritten program: %s', (lang, code, output) => {
    const result = last(lang, code);
    expect(result.error).toBeUndefined();
    expect(result.output).toBe(output);
  });

  it('records separate snapshots for aliased collections and local helper values', () => {
    const code = 'def double(n):\n    rate = 2\n    return n * rate\nrate = 3\na = [1, 2]\nb = a\nb[1] = double(5)\nprint(rate)';
    const { frames } = execute('python', code);
    expect(frames.find(f => f.line === 6)?.vars).toMatchObject({ a: '[1,2]', b: '[1,2]' });
    expect(frames.find(f => f.line === 3)?.vars).toEqual({ rate: 2, n: 5 });
    expect(frames.at(-1)).toMatchObject({ vars: { rate: 3, a: '[1,10]', b: '[1,10]' }, output: '3' });
  });

  it('retains array item types for empty collections, aliases and reassignment', () => {
    const ids = 'const ids: number[] = [];\n';
    const alias = ids + 'const alias = ids;\n';
    expect(last('typescript', alias + 'alias.push(9);\nconsole.log(ids[0]);').output).toBe('9');
    expect(last('typescript', alias + 'alias.push("oops");').error).toMatch(/Line 3/);
    expect(last('typescript', ids + 'const words: string[] = ids;\nwords.push("oops");').error).toMatch(/Line 2/);
    expect(last('typescript', ids + 'let words: string[] = [];\nwords = ids;').error).toMatch(/Line 3/);
    expect(last('typescript', alias + 'const names: string[] = alias;').error).toMatch(/Line 3/);
    expect(last('typescript', 'const ids = [];').error).toMatch(/explicit type/);
    expect(last('java', 'int[] ids = {};\nString[] names = ids;').error).toMatch(/Line 2/);
    expect(last('java', 'int[] ids = {};\nfor (String id : ids) {\n System.out.println(id);\n}').error).toMatch(/Line 2/);
    expect(last('java', 'int[] ids = {};\nint[] more = ids;\nSystem.out.println(more.length);').output).toBe('0');
  });

  it('keeps Rust operators intact while allowing spaces around them', () => {
    for (const op of ['. .', '.. =', '. . =']) {
      expect(last('rust', 'for n in 1 ' + op + ' 3 {\n println!("{n}");\n}').error).toMatch(/Line 1/);
    }
    expect(last('rust', 'fn double(n: i32) - > i32 {\n return n * 2;\n}').error).toMatch(/Line 1/);
    expect(last('rust', 'for n in 1 ..= 3 {\n println!("{n}");\n}').output).toBe('1\n2\n3');
    expect(last('rust', 'let ids = [4, 7];\nfor n in 0..ids.len() {\n println!("{}", ids[n]);\n}').output).toBe('4\n7');
  });

  it('runs the Help examples for appending and removing items in the editor', () => {
    const orders = last('python', 'orders = ["A", "B"]\norders.append("R1")\nprint(orders)');
    expect(orders.output).toBe("['A', 'B', 'R1']");
    const trace = execute('python', 'cart = ["tea", "milk", "tea"]\ncopy = cart\ncart.remove("tea")\nprint(copy)');
    expect(trace.frames.at(-1)?.output).toBe("['milk', 'tea']");
    expect(trace.frames[0]!.vars.cart).toBe('["tea","milk","tea"]');
    expect(trace.frames.some(frame => frame.note.includes('position 0'))).toBe(true);
    expect(last('python', 'cart = [2, "2", 2]\ncart.remove(2)\nprint(cart)').output).toBe("['2', 2]");
    expect(last('python', 'a = ["hi"]\na.remove("hi")\nprint(a)').output).toBe('[]');
  });

  it('reports missing values and restricts removal to Python lists', () => {
    const missing = last('python', 'cart = ["coffee"]\ncart.remove("tea")');
    expect(missing.error).toContain('ValueError');
    expect(missing.vars.cart).toBe('["coffee"]');
    expect(last('python', 'cart = "tea"\ncart.remove("tea")').error).toMatch(/list/);
    expect(last('javascript', 'let cart = [1];\ncart.remove(1);').error).toBeTruthy();
  });

  it('keeps dictionary entries as data and cannot leak state into another run', () => {
    const code = 'd = {"__proto__": 2, "constructor": 1}\nd["__proto__"] += 2\nprint(d["__proto__"])';
    expect(last('python', code).output).toBe('4');
    expect(last('python', 'print(d["constructor"])').error).toMatch(/no value/);
    expect(last('python', 'print({}["constructor"])').error).toMatch(/No entry/);
  });

  it.each<[LanguageId, string]>([
    ['python', 'for x in range(1, 3, 0):\n    print(x)'],
    ['python', 'for x in range(-1000000, 1000000):\n    print(x)'],
    ['python', 'for x in range(0):\n    print(input())'],
    ['python', 'for x in range(140):\n    print(x)'],
    ['python', 'def recursive(x):\n    return recursive(x)\nprint(recursive(1))'],
    ['python', 'def f(x):\n    return x\n    return 2'],
    ['python', 'def f(x):\n    x = 1'],
    ['python', 'def f(x):\n    return x\nprint(f(2, 3))'],
    ['python', 'def f(x):\n    return s\ns = 20\nprint(f(5))'],
    ['python', 'def f(x):\n    return x\nwhile 1 > 0:\n    print(f(f(1)))'],
    ['python', 'x = {"a": 1}\nx["a"] = x'],
    ['python', 'ids = []\nids.append(ids)'],
    ['python', 'ids = [1]\nfor x in ids:\n    ids.append(x)'],
    ['javascript', 'const ids = [];\nids.push(document.cookie);'],
    ['typescript', 'const ids: number[] = [];\nids.push("oops");'],
    ['rust', 'fn main() {\n println!("{}", 1);\n}\nignored'],
    ['rust', 'println!("{constructor}");'],
    ['java', 'public class Main {\n System.out.println(1);\n}'],
    ['python', 'x = []\nx[0] = 1'],
    ['python', 'x = [1, 2]\nprint(x[-3])'],
    ['python', 'x = [' + '1,'.repeat(32) + '1]'],
    ['python', 'x = [1]\nx[0] = "' + 'a'.repeat(256) + '"'],
    ['python', 'x = 1\nx += 1000000'],
    ['javascript', 'console.log([1]["constructor"]);'],
    ['javascript', 'console.log([1].__proto__);'],
    ['javascript', 'const arr = [1];\nfor (const n of arr) {\n n = 2;\n}'],
    ['javascript', 'const arr = [1];\nconsole.log(arr[1]);'],
    ['typescript', 'const a: number[] = ["bad"];'],
    ['typescript', 'const a: number[] = [1];\na[0] = "bad";'],
    ['java', 'int[] a = {1, 2};\nSystem.out.println(a.length());'],
    ['java', 'int[] a = {1, 2};\na[0] = "bad";'],
    ['rust', 'let a = [1, 2];\na[1] = 5;'],
    ['rust', 'let mut a = [1, 2];\na = [3];'],
    ['rust', 'let mut a = [1, 2];\na = ["a", "b"];'],
  ])('bounds and isolates %s: %s', (lang, code) => {
    expect(last(lang, code).error).toBeTruthy();
  });
});
