import { count } from './input';
import type { Exercise, LanguageCourse, Trace, TraceFrame } from './types';

const boxCount = count('box', 'boxes');

// These examples model tsc --strict --noEmitOnError before running JavaScript.
// A failed check has no run-time memory, even when the error is on a later line.
function checkFailed(line: number, error: string): TraceFrame[] {
  return [{ line, vars: {}, error, note: 'The type check failed. This course stops before running any line.' }];
}

// The displayed source only accepts whole numbers in the exercise range.
// Reject damaged drafts, including strings that look like source code.
function bounded(exercise: Exercise): Exercise {
  const { min, max, initial } = exercise.input;
  return {
    ...exercise,
    run(value, broken): Trace {
      const valid = Number.isInteger(value) && value >= min && value <= max;
      return exercise.run(valid ? value : initial, broken);
    },
  };
}

const course: LanguageCourse = {
  id: 'typescript',
  version: 'TypeScript 5.9 · strict checks',
  local: 'The browser simulates these examples. To try one locally, use Node.js 22 and the TypeScript 5.9 compiler. In an empty folder, save one example as demo.ts. Run tsc demo.ts --strict --target ES2022 --noEmitOnError. Only after a successful check, run node demo.js. If a check fails, an older demo.js can still be on disk.',
  references: [
    { title: 'TypeScript Handbook · How the type checker works', url: 'https://www.typescriptlang.org/docs/handbook/2/basic-types.html' },
    { title: 'TypeScript Handbook · Everyday types', url: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html' },
    { title: 'TypeScript Handbook · Narrowing', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html' },
    { title: 'TypeScript compiler · Stop output on errors', url: 'https://www.typescriptlang.org/tsconfig/noEmitOnError.html' },
  ],
  steps: [
    bounded({
      title: 'How TypeScript infers a type',
      concept: 'A variable is a name for a value. Its type tells TypeScript what kind of value belongs there. TypeScript can work out the type from the starting value. This is called inference. It helps catch mistakes such as replacing a number with text before the program runs.',
      syntaxHelp: 'In let count = 2, let creates a name you can update. Read the right side of = first. After count = count + 1, console.log(count) displays 3 in the output area. Quotes mark text, so "2" + 1 joins the digits into "21". A semicolon (;) marks the end of an instruction.',
      analogy: 'A service desk has a counter for people in line. When someone joins, the desk adds one to the count. Attaching the digit 1 to the end of the display would give a very different answer.',
      input: { label: 'People already waiting', valueText: count('person', 'people'), min: 0, max: 12, initial: 4 },
      prediction: {
        question: 'Four people are waiting. One more joins. What will console.log display?',
        choices: ['41', '5', '4'],
        feedback: [
          '41 would come from joining the digits as text. Check for quotes around either number on the update line.',
          'The program adds 1 to the previous count of 4. The new count is 5.',
          '4 is the starting count. The line before console.log changes the value that waiting refers to.',
        ],
        correct: 1,
        why: 'Both values are numbers. The plus sign adds them, and the assignment updates waiting before the program prints it.',
      },
      practice: {
        value: 9,
        task: 'Set the slider to 9 people. Step through the update and check that the counter prints 10.',
        why: 'The value changed from a single digit to two digits. Its type is still number.',
      },
      bug: {
        task: 'Someone put quotes around 1. Which line increases the counter by exactly one and keeps it numeric?',
        hint: 'Adding text to a number joins their text forms. The result is a string.',
        fixes: [
          { line: 'waiting = waiting + "1";', feedback: 'The quotes turn 1 into text. With 4 people, the result would be "41", which TypeScript rejects because waiting expects a number.' },
          { line: 'waiting = waiting + 10;', feedback: 'This increases the count by 10 instead of 1. With 4 people waiting, the counter would jump to 14.' },
          { line: 'waiting = waiting + 1;', feedback: 'The unquoted 1 is a number. The update adds exactly one and the result matches the inferred type.' },
        ],
        correct: 2,
      },
      run(value, broken): Trace {
        const lines = [
          `let waiting = ${value};`,
          broken ? 'waiting = waiting + "1";' : 'waiting = waiting + 1;',
          'console.log(waiting);',
        ];
        if (broken) return { lines, frames: checkFailed(2, 'TS2322 · The result would be text. TypeScript expects a number for waiting.') };
        const waiting = value + 1;
        return { lines, frames: [
          { line: 1, vars: { waiting: value }, note: 'let creates a variable that can change. TypeScript inferred number from its starting value.' },
          { line: 2, vars: { waiting }, note: `Read ${value}, add 1 and assign the result, ${waiting}, back to waiting.` },
          { line: 3, vars: { waiting }, note: 'console.log shows the current value in the output area.', output: String(waiting) },
        ] };
      },
      takeaway: 'TypeScript can check a variable even when you never write its type. Quotes change a digit into text.',
    }),
    bounded({
      title: 'Describe a function’s inputs and result',
      concept: 'A function is a named set of instructions you can run again with different inputs. The names it gives those inputs are called parameters. TypeScript lets you specify what kind of value each input and the result should be.',
      syntaxHelp: 'In function half(n: number): number { return n / 2; }, the first colon labels the input and the second labels the result. Braces group the instructions. The / sign divides. Calling half(8) returns 4. Use commas to separate multiple inputs. const names a result you cannot reassign.',
      analogy: 'A cashier takes a payment amount and a refund amount, then tells you how much money the shop kept. All three amounts use the same currency.',
      input: { label: 'Refund from a payment of 50', valueText: count('currency unit'), min: 0, max: 50, initial: 10 },
      prediction: {
        question: 'The shop received 50 and gave back 10. Which amount does afterRefund return?',
        choices: ['40', '60', '10'],
        feedback: [
          'The shop keeps 40 because it pays 10 back out of the original 50.',
          '60 adds the refund to the payment. The minus sign takes money away from the shop’s total.',
          '10 is the amount returned to the customer. Look at the subtraction after return to find what the shop keeps.',
        ],
        correct: 0,
        why: 'The payment goes into paid and the refund goes into refund. The function returns 50 minus 10.',
      },
      practice: {
        value: 50,
        task: 'Set the slider to 50 for a full refund. Follow the value back to the caller and verify that the balance is 0.',
        why: 'A full refund is a useful test case. The result has to be zero when both inputs are equal.',
      },
      bug: {
        task: 'The code passes its type check but adds the refund. Which line returns the amount kept for every allowed refund?',
        hint: 'Start with the payment and take away the amount returned to the customer.',
        fixes: [
          { line: 'return paid + refund;', feedback: 'Adding the refund makes the shop appear to keep more money. A refund of 10 on a payment of 50 would give 60.' },
          { line: 'return paid - refund;', feedback: 'All three lines return a number. Only paid minus refund follows the rule for both partial and full refunds.' },
          { line: 'return refund - paid;', feedback: 'This subtracts the payment from the refund. A full refund still gives 0, but a refund of 10 on a payment of 50 gives −40.' },
        ],
        correct: 1,
      },
      run(value, broken): Trace {
        const lines = [
          'function afterRefund(paid: number, refund: number): number {',
          broken ? '  return paid + refund;' : '  return paid - refund;',
          '}',
          `const balance = afterRefund(50, ${value});`,
          'console.log(balance);',
        ];
        const balance = broken ? 50 + value : 50 - value;
        return { lines, frames: [
          { line: 1, vars: { paid: 50, refund: value }, note: 'Line 4 calls afterRefund, asking it to run. The first amount becomes paid and the second becomes refund.' },
          { line: 2, vars: { paid: 50, refund: value }, note: `The function calculates 50 ${broken ? '+' : '−'} ${value} and returns ${balance}.` },
          { line: 4, vars: { balance }, note: 'The function has finished. Its parameters are out of scope. The caller names the result balance using const, which prevents reassignment.' },
          { line: 5, vars: { balance }, output: String(balance), note: 'Compare this amount with what the shop should keep. The type checker only checked the kind of value.' },
        ] };
      },
      takeaway: 'Type annotations check the inputs and result. Use a known example to check the calculation itself.',
    }),
    bounded({
      title: 'Read an object by its field names',
      concept: 'An object groups related values under names called properties. A type alias gives a name to the expected set of properties and their types. This lets TypeScript catch a missing field before the program uses it.',
      syntaxHelp: 'In type Room, waiting: number describes the field. In { waiting: 2, limit: 3 }, the colons pair names with values. The dot in room.waiting reads 2. The > sign asks “greater than?” So 2 > 3 gives false. A true or false answer is called a boolean.',
      analogy: 'A waiting-room display has two labelled fields. One shows the people waiting, the other shows the room limit. A warning appears only when the first number exceeds the second.',
      input: { label: 'People waiting', valueText: count('person', 'people'), min: 0, max: 10, initial: 6 },
      prediction: {
        question: 'There are 6 people and the limit is 5. What will the program print?',
        choices: ['6', 'false', 'true'],
        feedback: [
          '6 is the value of room.waiting. The program prints busy, the answer to a comparison.',
          'false would mean the room is at or below its limit. Compare 6 people with 5 places.',
          'The room has one more person than it can hold. The comparison gives true.',
        ],
        correct: 2,
        why: 'The greater-than sign asks whether 6 exceeds 5. The answer is true.',
      },
      practice: {
        value: 5,
        task: 'Set the slider to 5 people. Check the two properties and explain why the output is false.',
        why: 'The room is exactly full. A strict greater-than comparison excludes equality.',
      },
      bug: {
        task: 'An edit introduced a property called max. Which line uses the declared properties and warns only when the limit is exceeded?',
        hint: 'Read the two names in the type alias and decide what should happen at exactly 5.',
        fixes: [
          { line: 'const busy = room.waiting > room.limit;', feedback: 'Room declares waiting and limit. The strict greater-than sign keeps the warning off at equality.' },
          { line: 'const busy = room.waiting >= room.limit;', feedback: 'The >= sign includes equality. It would warn at 5 people, when the room is exactly full.' },
          { line: 'const busy = room.waiting > room.max;', feedback: 'Room defines waiting and limit. Reading room.max fails the type check because there is no property named max.' },
        ],
        correct: 0,
      },
      run(value, broken): Trace {
        const lines = [
          'type Room = { waiting: number; limit: number };',
          `const room: Room = { waiting: ${value}, limit: 5 };`,
          broken ? 'const busy = room.waiting > room.max;' : 'const busy = room.waiting > room.limit;',
          'console.log(busy);',
        ];
        if (broken) return { lines, frames: checkFailed(3, 'TS2339 · Room has no property called max. Read the field names on line 1.') };
        const fields = { 'room.waiting': value, 'room.limit': 5 };
        const busy = value > 5;
        return { lines, frames: [
          { line: 1, vars: {}, note: 'Type check only. Room describes two required numbers. This type alias creates no JavaScript value.' },
          { line: 2, vars: fields, note: 'The object named room has both required properties. The display shows each property separately.' },
          { line: 3, vars: { ...fields, busy }, note: `Compare ${value} with 5. The result of ${value} > 5 is ${busy}.` },
          { line: 4, vars: { ...fields, busy }, output: String(busy), note: 'The console displays the boolean answer.' },
        ] };
      },
      takeaway: 'A named object type makes missing or misspelled properties easier to catch before running the code.',
    }),
    bounded({
      title: 'Add up a typed array',
      concept: 'An array is an ordered list of values. The notation number[] describes an array of numbers. A for...of loop visits each value in order. A running total keeps the sum from earlier visits so the next value can be added to it.',
      syntaxHelp: 'In [3, 2], brackets enclose the list and a comma separates its items. In for (const boxes of deliveries), boxes names one item at a time. The lines inside { } repeat. Starting at 0, total = total + boxes gives 3 on the first visit and 5 on the second.',
      analogy: 'A warehouse receives three deliveries. The clerk writes the new stock total after each delivery. The final total includes all three deliveries.',
      input: { label: 'Boxes in the second delivery', valueText: boxCount, min: 0, max: 10, initial: 4 },
      prediction: {
        question: 'Three deliveries bring 2 boxes, then 4 boxes, then 1 box. What is the last number printed?',
        choices: ['1', '7', '6'],
        feedback: [
          '1 is the size of the final delivery. console.log prints total, which includes the earlier deliveries too.',
          'All three deliveries count. The total goes from 0 to 2, then 6, then 7.',
          '6 is the total after the first two deliveries. Check the last item in the brackets for one more visit.',
        ],
        correct: 1,
        why: 'The total starts at 0. It becomes 2, then 6, then 7. The last delivery adds one more box.',
      },
      practice: {
        value: 0,
        task: 'Set the slider to 0 boxes in the second delivery. Check that the console prints 2, then 2 again, then 3.',
        why: 'Zero is a real number in the array. The loop visits it, adds zero and prints the unchanged total.',
      },
      bug: {
        task: 'The display forgets earlier deliveries. Which line keeps every box in the running total?',
        hint: 'The next total needs both the previous total and the current delivery.',
        fixes: [
          { line: 'total = boxes;', feedback: 'This replaces the total with the latest delivery. The last delivery has 1 box, so the final total would always be 1.' },
          { line: 'total = total + 1;', feedback: 'Adding 1 counts deliveries. The first delivery contains 2 boxes, but this line would print 1.' },
          { line: 'total = total + boxes;', feedback: 'Each visit adds that delivery to the previous total. Adding one would count deliveries instead of boxes.' },
        ],
        correct: 2,
      },
      run(value, broken): Trace {
        const list = [2, value, 1];
        const deliveries = '[' + list.join(', ') + ']';
        const lines = [
          `const deliveries: number[] = ${deliveries};`,
          'let total = 0;',
          'for (const boxes of deliveries) {',
          broken ? '  total = boxes;' : '  total = total + boxes;',
          '  console.log(total);',
          '}',
        ];
        let total = 0;
        const frames: TraceFrame[] = [
          { line: 1, vars: { deliveries }, note: 'The list has three numbers. The square brackets in number[] say which kind of list the checker expects.' },
          { line: 2, vars: { deliveries, total }, note: 'Set the total to zero once, before entering the loop.' },
        ];
        const printed: number[] = [];
        for (const boxes of list) {
          const output = printed.join('\n');
          frames.push({ line: 3, vars: { deliveries, total, boxes }, output, note: `Delivery ${printed.length + 1} supplies ${boxCount(boxes)}. Read the total carried forward.` });
          const previous = total;
          total = broken ? boxes : total + boxes;
          frames.push({ line: 4, vars: { deliveries, total, boxes }, output, note: broken
            ? `Replacing the total with ${boxes} discards the previous count of ${previous}.`
            : `The new total is ${previous} + ${boxes} = ${total}.` });
          printed.push(total);
          frames.push({ line: 5, vars: { deliveries, total, boxes }, output: printed.join('\n'), note: 'Print the current total on a new line. Earlier output stays visible.' });
        }
        frames.push({ line: 6, vars: { deliveries, total }, output: printed.join('\n'), note: 'All deliveries have been visited. The loop ends and boxes is no longer available.' });
        return { lines, frames };
      },
      takeaway: 'number[] checks the kind of each item. A running total needs to carry the last sum into the next loop visit.',
    }),
    bounded({
      title: 'Narrow a union to one type',
      concept: 'A value can come in more than one form. A union lists the allowed types. In number | string, the vertical bar means “or”. Checking which one you have lets TypeScript rule out the other possibility. This is called narrowing.',
      syntaxHelp: 'An if runs its block when the check is true. Otherwise its else block runs, if present. The === sign tests for an exact match. For 2 days, typeof days gives "number". For "late" it gives "string", so days.toUpperCase() can produce "LATE".',
      analogy: 'A shipping desk receives either a travel time or a message saying the date is pending. It adds a packing day to a known time and displays the message for an unknown time.',
      input: { label: 'Travel days, with 0 meaning unknown', valueText: days => days === 0 ? '0 (unknown)' : count('travel day')(days), min: 0, max: 7, initial: 3 },
      prediction: {
        question: 'A trip takes 3 days and packing takes one more. What appears in the console?',
        choices: ['4', '31', 'PENDING'],
        feedback: [
          'The number branch adds one packing day to the three travel days, giving 4.',
          '31 would join the digits as text. In the branch with +, typeof has confirmed that days is a number.',
          'The desk uses the text "pending" only when the input is zero. Check the first if with 3 as the input.',
        ],
        correct: 0,
        why: 'The value is a number, so the number branch runs and adds one packing day.',
      },
      practice: {
        value: 0,
        task: 'Set the slider to 0 for an unknown travel time. Find where the value changes to text and check that the output is PENDING.',
        why: 'This shop uses zero as a special code. The program replaces it with text, then uses the text branch to print capital letters.',
      },
      bug: {
        task: 'The check sends numbers to a text operation. Which line sends numbers to addition and leaves text for the other branch?',
        hint: 'The method toUpperCase turns text into capital letters. It belongs on the side where days is a string.',
        fixes: [
          { line: 'if (typeof days === "string") {', feedback: 'The string check sends "pending" to addition, which would produce "pending1". It also sends numbers to toUpperCase, so the type check fails.' },
          { line: 'if (typeof days === "number") {', feedback: 'A number check makes addition safe in the first branch. The only remaining type in the else branch is string.' },
          { line: 'if (days > 0) {', feedback: 'TypeScript still sees days as number | string and rejects the comparison days > 0. Use typeof days === "number" to narrow the type before adding a day.' },
        ],
        correct: 1,
      },
      run(value, broken): Trace {
        const lines = [
          `let days: number | string = ${value};`,
          'if (days === 0) {',
          '  days = "pending";',
          '}',
          broken ? 'if (typeof days === "string") {' : 'if (typeof days === "number") {',
          '  console.log(days + 1);',
          '} else {',
          '  console.log(days.toUpperCase());',
          '}',
        ];
        if (broken) return { lines, frames: checkFailed(8, 'TS2339 · Line 5 sends numbers here. A number has no toUpperCase method. Fix the check on line 5.') };
        const days = value === 0 ? 'pending' : value;
        const frames: TraceFrame[] = [
          { line: 1, vars: { days: value }, note: 'days begins as a number. Its declared type also allows a text message.' },
          { line: 2, vars: { days: value }, note: value === 0 ? 'The value equals zero, the code for an unknown time.' : 'The value is nonzero. Skip the assignment on line 3.' },
        ];
        if (value === 0) frames.push({ line: 3, vars: { days }, note: 'Replace the special code with the text pending.' });
        frames.push({ line: 5, vars: { days }, note: `typeof reports ${typeof days}. The number check is ${typeof days === 'number'}.` });
        if (typeof days === 'number') {
          frames.push({ line: 6, vars: { days }, output: String(days + 1), note: 'Print the travel time plus one packing day. The travel time itself stays unchanged.' });
        } else {
          frames.push({ line: 8, vars: { days }, output: days.toUpperCase(), note: 'The else branch prints an uppercase copy of the message. The original text stays lowercase.' });
        }
        return { lines, frames };
      },
      takeaway: 'Use a type check to choose which operations are safe. The check runs in JavaScript even after TypeScript removes the type annotations.',
    }),
  ],
};

export default course;
