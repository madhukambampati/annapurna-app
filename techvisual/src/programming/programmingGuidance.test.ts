import { expect, it } from 'vitest';
import { LANGUAGE_COURSES } from './catalogue';
import { tracks } from './courses/all';
import { listing, predict, predictionContrast } from './courses/engine';
import { execute, firstLine } from './sandbox';

for (const { id, name } of LANGUAGE_COURSES) {
  it(name + ' can explain every wrong workshop prediction using the actual code or input', () => {
    for (const topic of tracks[id].topics) {
      const choices = predict(topic, 0).options;
      for (const choice of choices.slice(1)) {
        const contrast = predictionContrast(topic, choice)!;
        expect(contrast, topic.id).toBeDefined();
        expect(contrast.shown, topic.id).toBe(listing(topic, 0, false)[contrast.line - 1]!.trim());
        expect(contrast.shown, topic.id).not.toBe(contrast.other);
        expect(contrast.shown, topic.id).not.toBe('');
        if (contrast.otherInput === undefined) {
          expect(topic.run(0, true).result).toBe(choice);
          expect(contrast.reason).toBe(topic.repair[2]);
        } else {
          const sample = topic.samples.findIndex(([, literal]) => literal === contrast.otherInput);
          expect(sample).toBeGreaterThan(0);
          expect(topic.run(sample, false).result).toBe(choice);
        }
      }
    }
  });

  it(name + ' explains unquoted words and incomplete print calls without silently fixing them', () => {
    const greeting = firstLine[id].replace('Hello', 'Namaste');
    const word = execute(id, greeting.replace('"Namaste"', 'Namaste'));
    expect(word.printCount).toBe(0);
    expect(word.frames.at(-1)?.error).toContain('quotes');
    expect(word.frames.at(-1)?.error).toContain(greeting);
    const incomplete = execute(id, greeting.replace(')', ''));
    expect(incomplete.printCount).toBe(0);
    expect(incomplete.frames.at(-1)?.error).toContain('closing parenthesis');
    expect(incomplete.frames.at(-1)?.error).toContain(greeting);
    expect(execute(id, greeting).frames.at(-1)?.output).toBe('Namaste');
  });
}

it('distinguishes the text of a greeting from a variable already assigned a value', () => {
  const trace = execute('python', 'Namaste = "Hello"\nprint(Namaste)');
  expect(trace.frames.at(-1)?.output).toBe('Hello');
  expect(trace.frames.at(-1)?.error).toBeUndefined();
});

it.each([
  ['Total', 'total', 'capital T', 'lowercase t'],
  ['total', 'Total', 'lowercase t', 'capital T'],
  ['itemCount', 'itemcount', 'capital C', 'lowercase c'],
])('Python shows how to print the existing name %s when the case differs', (defined, typed, expected, actual) => {
  const trace = execute('python', `${defined} = 5\nprint(${typed})`);
  const last = trace.frames.at(-1)!;
  expect(last.line).toBe(2);
  expect(last.error).toContain('NameError');
  expect(last.error).toContain('Python is case-sensitive');
  expect(last.error).toContain(`${defined} with a ${expected}`);
  expect(last.error).toContain(`${typed} uses a ${actual}`);
  expect(last.error).toContain(`print(${defined})`);
  expect(last.error).not.toMatch(/quotes|["']/);
  expect(trace.printCount).toBe(0);
  expect(execute('python', `${defined} = 5\nprint(${defined})`).frames.at(-1)?.output).toBe('5');
});

it('matches only names in the current Python scope and avoids guessing between two matches', () => {
  const error = (code: string) => execute('python', code).frames.at(-1)?.error;
  expect(error('Total = 5\nprint(total + 1)')).toContain('capital T');
  expect(error('for Total in [5]:\n    print(total)')).toContain('print(Total)');
  expect(error('if 1 == 2:\n    Total = 5\nprint(total)')).toContain('quotes');
  expect(error('print(total)\nTotal = 5')).toContain('quotes');
  const ambiguous = error('Total = 5\nTOTAL = 6\nprint(total)');
  expect(ambiguous).toContain('Total');
  expect(ambiguous).toContain('TOTAL');
  expect(ambiguous).not.toMatch(/quotes|print\(/);
});

it.each(['prnt', 'pirnt', 'pritn', 'prin', 'priint', 'PRNT'])('Python suggests print for a misspelled %s call', word => {
  const trace = execute('python', `if 1 == 1:\n    ${word} ("Hi") # greeting`);
  const last = trace.frames.at(-1)!;
  expect(last.line).toBe(2);
  expect(last.error).toContain('Did you mean print?');
  expect(last.error).toContain('print("Hi")');
  expect(last.error).not.toContain('Expected “=”');
  expect(trace.printCount).toBe(0);
});

it('keeps the argument in the corrected print call', () => {
  for (const argument of ['"Hello"', '5', 'total']) {
    const trace = execute('python', `total = 5\nprnt(${argument})`);
    expect(trace.frames.at(-1)?.error).toContain(`print(${argument})`);
  }
});

it('does not suggest print for unrelated functions or other languages', () => {
  for (const word of ['paint', 'point', 'sprint', 'pprint', 'report']) {
    expect(execute('python', `${word}("Hi")`).frames.at(-1)?.error).not.toContain('Did you mean print');
  }
  expect(execute('javascript', 'prnt("Hi");').frames.at(-1)?.error).not.toContain('Did you mean print');
  const js = execute('javascript', 'let Total = 5;\nconsole.log(total);').frames.at(-1)?.error;
  expect(js).toContain('JavaScript is case-sensitive');
  expect(js).toContain('console.log(Total);');
  expect(js).not.toMatch(/Python|quotes/);
});

it.each([
  ['Print("Hi")', 'print', 1],
  ['PRINT ("Hi")', 'print', 1],
  ['Input("Your name")', 'input', 1],
  ['name = InPut("Your name")', 'input', 1],
  ['print(INPUT())', 'input', 1],
  ['If count > 0:\n    print(count)', 'if', 1],
  ['For n in range(2):\n    print(n)', 'for', 1],
  ['While count > 0:\n    count -= 1', 'while', 1],
  ['Def twice(n):\n    return n * 2', 'def', 1],
  ['if 1 == 1:\n    Print("Hi")', 'print', 2],
  ['def twice(n):\n    return n * 2\nprint(twice(Input()))', 'input', 3],
] as const)('Python identifies capitalization before assignment errors in %s', (code, lower, line) => {
  const trace = execute('python', code);
  const last = trace.frames.at(-1)!;
  expect(last.line).toBe(line);
  expect(last.error).toContain('Python is case-sensitive');
  expect(last.error).toContain('lowercase ' + lower);
  expect(last.error).not.toContain('Expected “=”');
  expect(trace.printCount).toBe(0);
});

it.each([
  ['print("Print(Input())") # While For Def', 'Print(Input())'],
  ['print("prnt()") # prnt("Hi")', 'prnt()'],
  ['prnt = 3\nprint(prnt)', '3'],
  ['def prnt(x):\n    return x + 1\nprint(prnt(2))', '3'],
  ['Total = 5\ntotal = 6\nprint(total)\nprint(Total)', '6\n5'],
  ['Print = "Hi"\nprint(Print)', 'Hi'],
  ['If = 4\nIf += 1\nprint(If)', '5'],
  ['For = [2]\nFor.append(3)\nprint(For[1])', '3'],
  ['InputCount = 2\nprint(InputCount)', '2'],
  ['def Print(x):\n    return x + 1\nprint(Print(2))', '3'],
  ['def Input(x):\n    return x + 1\nn = Input(2)\nprint(n)', '3'],
  ['def input(x):\n    return x * 2\nprint(input(3))', '6'],
])('Python preserves strings, names and defined helpers in %s', (code, output) => {
  const last = execute('python', code).frames.at(-1)!;
  expect(last.error).toBeUndefined();
  expect(last.output).toBe(output);
});

it('explains the local input limit even after correcting the spelling', () => {
  const error = execute('python', 'name = input("Name")').frames.at(-1)?.error;
  expect(error).toContain('no input prompt');
  expect(error).toContain('name = "Sam"');
  expect(error).not.toContain('case-sensitive');
  expect(execute('javascript', 'let Print = 1;\nconsole.log(Print);').frames.at(-1)?.output).toBe('1');
});
