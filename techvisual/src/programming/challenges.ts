import { execute } from './sandbox';
import type { WritingTask as Task } from './progression';
import type { LanguageId } from './types';

const readings = {
  difference: [[10, 14, 12], [7, 0, 4], [1, 20, 1], [0, 2, 5]],
  sum: [[2, 5, 1], [9], [0, 1, 0, 1], [3, 7]],
  shift: [[4, 3], [1, 3, 4], [9], [4, 3, 1, 2]],
} as const;
const total = (hours: readonly number[]) => hours.reduce<number>((a, b) => a + b, 0);
export const challenges = {
  difference: {
    title: 'Compare stock counts',
    brief: 'The three numbers in values show stock at opening, noon and closing. Print the change from opening to closing. A decrease must print a negative number.',
    hint: 'Take the value at position 0 away from the one at position 2. The noon count should have no effect.',
    inputs: [0, 1, 2, 3],
    expected: (i: number) => String(readings.difference[i]![2] - readings.difference[i]![0]),
  },
  sum: {
    title: 'Combine deliveries',
    brief: 'Each number in values is the size of one delivery. Use a loop that visits each entry once. Print just the final total, even when there is only one delivery.',
    hint: 'Make a changing total before the loop, add each delivery inside the loop and print after it ends.',
    inputs: [0, 1, 2, 3],
    expected: (i: number) => String(total(readings.sum[i]!)),
  },
  shift: {
    title: 'Check a shift',
    brief: 'Each number in values is the time in hours spent on one job. Loop over the jobs once. Print "Review" when the total exceeds 8 hours or "OK" otherwise. Include a check for exactly 8 hours in your reasoning.',
    hint: 'Finish adding all the hours before the decision. The 8-hour shift is allowed. Check what happens with several short jobs.',
    inputs: [0, 1, 2, 3],
    expected: (i: number) => total(readings.shift[i]!) > 8 ? 'Review' : 'OK',
  },
  text: {
    title: 'Measure a string',
    brief: 'Print the length of the supplied text, label. Compare how the language counts an accented letter and a musical symbol.',
    hint: 'Use the length operation shown above on label. A musical symbol can look like one character yet take several storage units. Compare its result with the empty text and with café.',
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
  if (task === 'difference' || task === 'sum' || task === 'shift') return 'values = [' + readings[task][units]!.join(', ') + ']';
  return task === 'text' ? 'label = ' + JSON.stringify(labels[units]) : 'units = ' + units;
}

export function seed(language: LanguageId, units: number, task: Task) {
  if (task === 'difference' || task === 'sum' || task === 'shift') {
    const list = readings[task][units]!.join(', ');
    if (language === 'java') return 'int[] values = {' + list + '};';
    const prefix = { python: 'values', javascript: 'const values', typescript: 'const values: number[]', rust: 'let values' };
    return prefix[language] + ' = [' + list + ']' + (language === 'python' ? '' : ';');
  }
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
  if (task === 'difference') return print('values[2] - values[0]');
  if (task === 'sum' || task === 'shift') {
    const [start, loop] = loopForm[language];
    const lines = [start, loop, '    total = total + value' + (python ? '' : ';') + end];
    if (task === 'sum') lines.push(print('total'));
    else lines.push('if ' + block('total > 8'), '    ' + print('"Review"'), python ? 'else:' : '} else {', '    ' + print('"OK"') + end);
    return lines.join('\n');
  }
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
    if ((task === 'sum' || task === 'shift') && !last.error && trace.loopIterations !== readings[task][units]!.length)
      feedback = 'Make one loop pass per entry, even when two entries are equal.';
    if (task === 'countdown' && !last.error) {
      if (!units && trace.printCount) feedback = 'Even a blank print adds a line. Skip printing when the queue is empty.';
      else if (units && !trace.loopIterations) feedback = 'Use a loop such as while so the code works for any queue length.';
      else if (trace.printCount !== units || trace.loopIterations !== units) {
        feedback = 'Use one loop iteration and one print for each unit.';
      }
    }
    const passed = !last.error && !feedback && last.output === expected;
    return { units, trace, expected, actual: last.error || last.output, passed, feedback };
  });
}

const loopForm: Record<LanguageId, [string, string]> = {
  python: ['total = 0', 'for value in values:'],
  javascript: ['let total = 0;', 'for (const value of values) {'],
  typescript: ['let total: number = 0;', 'for (const value of values) {'],
  java: ['int total = 0;', 'for (int value : values) {'],
  rust: ['let mut total = 0;', 'for value in values {'],
};

export function readingTip(language: LanguageId, task: Task) {
  const display = { python: 'print(7)', javascript: 'console.log(7);', typescript: 'console.log(7);',
    java: 'System.out.println(7);', rust: 'println!("{}", 7);' }[language];
  switch (task) {
    case 'rate': return 'The symbol * multiplies two numbers. For example, 2 * 4 gives 8. ' + display + ' displays 7. Replace the number inside with your calculation.';
    case 'text': return { python: 'len("Hi") counts two text positions. A letter and an accent stored separately can count as two.',
      javascript: 'Use "Hi".length to get 2. Some symbols occupy two positions even though you see one symbol.',
      typescript: 'Use "Hi".length to get 2. Some symbols occupy two positions even though you see one symbol.',
      java: 'Use "Hi".length() to get 2. Some symbols occupy two positions even though you see one symbol.',
      rust: 'Use "Hi".len() to count bytes, the units Rust uses to store text. One symbol can take several bytes.' }[language];
    case 'threshold': return 'Use if to choose the first action. Use else for everything left over. Write the words you print inside double quotes. ' +
      (language === 'python' ? 'End each heading with a colon and indent the action underneath.' : 'Write } else { between the two actions.');
    case 'countdown': return 'A while loop checks its condition before every turn. ' + (language === 'python'
      ? 'For example, while stock > 2: repeats the indented lines while more than two items remain.'
      : 'For example, ' + (language === 'rust' ? 'while stock > 2 {' : 'while (stock > 2) {') + ' repeats the lines up to } while more than two items remain.')
      + ' Subtract one inside your loop to move closer to zero.';
    case 'difference': return 'Positions start at zero. In a three-item list, values[1] is the middle entry. Read two positions and subtract.';
    default: return loopForm[language][1] + ' starts a new turn for each entry. On each turn, value stands for the current entry. ' +
      (language === 'python' ? 'Indent only the lines to repeat.' : 'Close the loop with } on its own line.');
  }
}
