import { execute } from './sandbox';
import { codingTasks } from './progression';
import type { LanguageId } from './types';

type Task = typeof codingTasks[number];
export const challenges = {
  text: {
    title: 'Measure a string',
    brief: 'Print the length of the supplied text, label. Compare how the language counts an accented letter and a musical symbol.',
    hint: 'Use the length operation in Supported syntax. Python counts Unicode code points. Java, JavaScript and TypeScript count UTF-16 units. Rust str.len() counts UTF-8 bytes.',
    inputs: [0, 1, 2, 3],
    expected: (index: number, language: LanguageId) => String({
      python: [4, 0, 4, 1], java: [4, 0, 4, 2], javascript: [4, 0, 4, 2], typescript: [4, 0, 4, 2], rust: [4, 0, 5, 4],
    }[language][index]),
  },
  rate: {
    title: 'Pack an order',
    brief: 'Each parcel needs three labels. Print the total label count for the supplied number of parcels, units.',
    hint: 'Multiply units by three. Printing the same fixed total will fail on another order.',
    inputs: [4, 1, 0, 17],
    expected: (units: number) => String(units * 3),
  },
  threshold: {
    title: 'Route a restock alert',
    brief: 'Print "Reorder" below five units in stock. At five or more print "Ready". Print only the word.',
    hint: 'Test units < 5. Five belongs in the second branch. Capitalisation matters.',
    inputs: [3, 5, 6, 0],
    expected: (units: number) => units < 5 ? 'Reorder' : 'Ready',
  },
  countdown: {
    title: 'Drain a queue',
    brief: 'Print one remaining count per loop iteration, one value per line. Start at units, stop after 1 and print nothing for an empty queue.',
    hint: 'Check units > 0 before each iteration. Print units first, then subtract one so the loop stops.',
    inputs: [3, 1, 0, 7],
    expected: (units: number) => Array.from({ length: units }, (_, i) => units - i).join('\n'),
  },
};

const labels = ['AB-9', '', 'café', '𝄞'] as const;
export function caseLabel(task: Task, units: number) {
  return task === 'text' ? 'label = ' + JSON.stringify(labels[units]) : 'units = ' + units;
}

export function seed(language: LanguageId, units: number, task: Task) {
  if (task === 'text') {
    const literal = JSON.stringify(labels[units]);
    return { python: 'label = ', java: 'String label = ', javascript: 'const label = ', typescript: 'const label: string = ', rust: 'let label = ' }[language]
      + literal + (language === 'python' ? '' : ';');
  }
  return { python: 'units = ', java: 'int units = ', javascript: 'let units = ', typescript: 'let units: number = ', rust: 'let mut units = ' }[language]
    + units + (language === 'python' ? '' : ';');
}

export function sampleAnswer(language: LanguageId, task: Task) {
  const python = language === 'python';
  const rust = language === 'rust';
  const print = (expr: string) => python ? 'print(' + expr + ')' : rust
    ? 'println!("{}", ' + expr + ');'
    : (language === 'java' ? 'System.out.println(' : 'console.log(') + expr + ');';
  const block = (test: string) => python ? test + ':' : rust ? test + ' {' : '(' + test + ') {';
  const end = python ? '' : '\n}';
  if (task === 'text') return print({ python: 'len(label)', java: 'label.length()', javascript: 'label.length', typescript: 'label.length', rust: 'label.len()' }[language]);
  if (task === 'rate') return print('units * 3');
  if (task === 'threshold') return [
    'if ' + block('units < 5'), '    ' + print('"Reorder"'), python ? 'else:' : '} else {', '    ' + print('"Ready"') + end,
  ].join('\n');
  return ['while ' + block('units > 0'), '    ' + print('units'), '    units = units - 1' + (python ? '' : ';') + end].join('\n');
}

export function verifyProgram(language: LanguageId, task: Task, body: string) {
  const definition = challenges[task];
  return definition.inputs.map(units => {
    const trace = execute(language, seed(language, units, task) + '\n' + body);
    const last = trace.frames.at(-1)!;
    const expected = definition.expected(units, language);
    let feedback = '';
    if (task === 'countdown' && !last.error) {
      if (!units && trace.printCount) feedback = 'Even a blank print adds a line. Skip printing when the queue is empty.';
      else if (units && !trace.loopIterations) feedback = 'Use a while loop so the code works for any queue length.';
      else if (trace.printCount !== units || trace.loopIterations !== units) {
        feedback = 'Use one loop iteration and one print for each unit.';
      }
    }
    const passed = !last.error && !feedback && last.output === expected;
    return { units, trace, expected, actual: last.error || last.output, passed, feedback };
  });
}
