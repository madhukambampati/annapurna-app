import { count } from './input';
import type { Exercise, LanguageCourse, TraceFrame } from './types';

// Small, complete Main.java files. These traces describe just the displayed
// instructions. Learner input can only vary an integer within the exercise.
const openMain = ['public class Main {', '    public static void main(String[] args) {'];
const closeMain = ['    }', '}'];

function enter(): TraceFrame {
  return { line: 2, vars: {}, note: 'Java starts in main. This example takes no extra words from the command line.' };
}

function exercise(step: Exercise): Exercise {
  return {
    ...step,
    run(value, broken) {
      if (!Number.isInteger(value) || value < step.input.min || value > step.input.max) {
        throw new RangeError('Choose a whole number in the exercise range.');
      }
      return step.run(value, broken);
    },
  };
}

const tickets = exercise({
  title: 'Count open support tickets',
  concept: 'A variable gives a value a name. In Java, int tells the computer to expect a whole number. The = sign assigns a value to the variable. Start inside main and watch how the number changes. System.out.println shows the result.',
  syntaxHelp: 'A class groups code under a name, here Main. A method is a named set of instructions. Java starts this example in the main method. The word public allows access, static means Java can call main without making an object first, and void means it sends no value back. String[] args holds any text supplied when starting the program. Braces group the instructions.',
  analogy: 'A support ticket is a request for help. When another arrives, read the current count on the team board, add one and write back the result.',
  input: { label: 'Open tickets before one more arrives', valueText: count('open ticket'), min: 0, max: 9, initial: 2 },
  prediction: {
    question: 'Two tickets are open. One more arrives. What will the program print?',
    choices: ['1', '2', '3'],
    correct: 2,
    why: 'The right side reads the old count of 2. Adding 1 gives 3, which replaces the old count.',
  },
  practice: {
    value: 6,
    task: 'Set the slider to 6 open tickets. Find the line where the count changes to 7, then check when 7 appears in the output.',
    why: 'The assignment updates the count. The next instruction prints that updated value.',
  },
  bug: {
    task: 'The counter forgets the existing tickets. Keep them and count one new request.',
    hint: 'Look for the old value of open on the right of the equals sign.',
    fixes: [
      { line: 'open = open - 1;', feedback: 'Subtracting 1 makes the count drop from 2 to 1 even though a new ticket arrived.' },
      { line: 'open = open + 1;', feedback: 'Assigning 1 alone replaces the whole count. Adding 1 to open includes the earlier tickets.' },
      { line: 'open = open + 2;', feedback: 'Adding 2 counts the new ticket twice. With 2 open, the count would jump to 4 instead of 3.' },
    ],
    correct: 1,
  },
  run(value, broken) {
    const open = broken ? 1 : value + 1;
    return {
      lines: [
        ...openMain,
        '        int open = ' + value + ';',
        broken ? '        open = 1;' : '        open = open + 1;',
        '        System.out.println(open);',
        ...closeMain,
      ],
      frames: [
        enter(),
        { line: 3, vars: { open: value }, note: 'Create the whole-number variable open and give it the starting count.' },
        { line: 4, vars: { open }, note: broken ? 'This writes 1 regardless of the old count.' : 'Add 1 to ' + value + ' and put the result back in open.' },
        { line: 5, vars: { open }, output: String(open), note: 'Print the count. Printing leaves open unchanged.' },
      ],
    };
  },
  takeaway: 'An assignment calculates the right side first, then updates the name on the left.',
});

const review = exercise({
  title: 'Decide when a build is ready for review',
  concept: 'A condition is a question with a true or false answer. Java runs the instructions inside the if braces when the answer is true and the else braces when it is false. The comparison >= means greater than or equal to.',
  analogy: 'A build is a version of an application prepared for testing. Your team requires at least four passing checks before someone reviews this build. A review is a separate decision from releasing it.',
  input: { label: 'Checks passed out of five', valueText: count('passing check'), min: 0, max: 5, initial: 4 },
  prediction: {
    question: 'Exactly four checks pass. Which message appears?',
    choices: ['Review', 'Hold', 'Both messages'],
    correct: 0,
    why: 'Four meets the minimum of four. Only the if branch runs.',
  },
  practice: {
    value: 3,
    task: 'Set the slider to 3 passing checks. Follow the false result into else and check that only Hold appears.',
    why: 'Three is below four, so the program skips the Review instruction.',
  },
  bug: {
    task: 'The build gets held at exactly four passes. Restore the rule that four or more qualify.',
    hint: 'Test the counts just below, at and above the minimum. The > sign excludes equality, == tests for equality alone and <= means at most.',
    fixes: [
      { line: 'if (passed == required) {', feedback: '== accepts exactly 4 passes. A build that passes all 5 checks would still print Hold.' },
      { line: 'if (passed <= required) {', feedback: '<= accepts 4 or fewer passes. It sends a build with only 3 passes to review and holds one with 5.' },
      { line: 'if (passed >= required) {', feedback: 'Equality alone rejects five passes. The >= comparison includes four and every larger count.' },
    ],
    correct: 2,
  },
  run(passed, broken) {
    const required = 4;
    const ready = broken ? passed > required : passed >= required;
    const comparison = broken ? ' > ' : ' >= ';
    return {
      lines: [
        ...openMain,
        '        int required = 4;',
        '        int passed = ' + passed + ';',
        '        if (passed' + comparison + 'required) {',
        '            System.out.println("Review");',
        '        } else {',
        '            System.out.println("Hold");',
        '        }',
        ...closeMain,
      ],
      frames: [
        enter(),
        { line: 3, vars: { required }, note: 'The team requires at least four passing checks.' },
        { line: 4, vars: { required, passed }, note: 'Read the actual number of checks that passed.' },
        { line: 5, vars: { required, passed }, note: passed + comparison + required + ' is ' + ready + '. Follow the ' + (ready ? 'if' : 'else') + ' branch.' },
        { line: ready ? 6 : 8, vars: { required, passed }, output: ready ? 'Review' : 'Hold', note: 'Only the chosen message is printed. The other branch is skipped.' },
      ],
    };
  },
  takeaway: 'When a rule says “at least”, test the exact boundary as well as the values on either side.',
});

const cases = exercise({
  title: 'Print a line for every test case',
  concept: 'A loop repeats a group of instructions. A while loop checks its condition before each turn. The symbol <= means less than or equal to. When the condition becomes false, the loop stops. Adding a number to text with + joins them into one message.',
  analogy: 'A test case is one behaviour to check. Imagine calling out the numbers on a checklist, starting at 1 and moving to the next number until you pass the end.',
  input: { label: 'Test cases in the checklist', valueText: count('test case'), min: 1, max: 5, initial: 3 },
  prediction: {
    question: 'With three cases, which numbers appear in the printed lines?',
    choices: ['Case 0\nCase 1\nCase 2', 'Case 1\nCase 2\nCase 3', 'Case 1\nCase 2'],
    correct: 1,
    why: 'The first number is 1. The loop still runs when the number equals 3, then stops at 4.',
  },
  practice: {
    value: 5,
    task: 'Set the slider to 5 test cases. Check that the final printed line is Case 5 while the counter ends at 6.',
    why: 'After printing Case 5, Java adds one and checks the condition again. The number 6 fails that check.',
  },
  bug: {
    task: 'The log skips even-numbered cases. Make the counter visit every number exactly once.',
    hint: 'Compare the counter immediately before and after the update. A jump of two skips a case. The * sign means multiplication.',
    fixes: [
      { line: 'number = number + 1;', feedback: 'Adding one moves to the next case. Doubling skips numbers and jumping past total ends the loop early.' },
      { line: 'number = number * 2;', feedback: 'Multiplying by 2 moves the counter from 1 to 2 to 4, skipping Case 3.' },
      { line: 'number = total + 1;', feedback: 'total + 1 jumps past the last case on the first update. The loop ends after printing only Case 1.' },
    ],
    correct: 0,
  },
  run(total, broken) {
    const step = broken ? 2 : 1;
    const frames: TraceFrame[] = [
      enter(),
      { line: 3, vars: { total }, note: 'Record the length of the checklist.' },
      { line: 4, vars: { total, number: 1 }, note: 'Start at the first case.' },
    ];
    const log: string[] = [];
    let number = 1;
    while (number <= total) {
      frames.push({
        line: 5, vars: { total, number }, output: log.join('\n'),
        note: number + ' is within the checklist. Enter the loop.',
      });
      log.push('Case ' + number);
      frames.push({
        line: 6, vars: { total, number }, output: log.join('\n'),
        note: 'Join the text Case with the current number and print a new line.',
      });
      number += step;
      frames.push({
        line: 7, vars: { total, number }, output: log.join('\n'),
        note: broken ? 'The counter jumps by two. The next consecutive number is skipped.' : 'Increase the number by one before testing the condition again.',
      });
    }
    frames.push({
      line: 5, vars: { total, number }, output: log.join('\n'),
      note: number + ' exceeds ' + total + '. Leave the loop without printing another line.',
    });
    return {
      lines: [
        ...openMain,
        '        int total = ' + total + ';',
        '        int number = 1;',
        '        while (number <= total) {',
        '            System.out.println("Case " + number);',
        '            number = number + ' + step + ';',
        '        }',
        ...closeMain,
      ],
      frames,
    };
  },
  takeaway: 'Trace the starting number, the condition and the update. Include the final check that stops the loop.',
});

const batches = exercise({
  title: 'Calculate test batches with a method',
  concept: 'A method groups instructions under a name so you can reuse them. A parameter is a local name for an input. The return instruction sends a result back to the caller. Here int before batchesFor means the result is a whole number. Math.ceilDiv divides and rounds up, so a partly filled group counts.',
  analogy: 'A test machine can check three cases at a time. Each group is a batch. Seven cases need two full batches and a third for the remaining case.',
  input: { label: 'Test cases to schedule', valueText: count('test case'), min: 1, max: 12, initial: 7 },
  prediction: {
    question: 'How many batches will batchesFor return for seven cases?',
    choices: ['2', '1', '3'],
    correct: 2,
    why: 'Two batches cover six cases. The seventh needs another batch.',
  },
  practice: {
    value: 6,
    task: 'Set the slider to 6 test cases. Watch the method receive 6 and send back 2. Check that no empty batch is added.',
    why: 'An exact division already gives a whole number, so rounding up leaves it unchanged.',
  },
  bug: {
    task: 'Seven tests are scheduled into just two batches. Fix the calculation for both full and partial batches.',
    hint: 'For positive whole numbers, Java’s / operator drops the fractional part. A remainder needs one more batch.',
    fixes: [
      { line: 'return count / 3 + 1;', feedback: 'Adding 1 every time creates an empty batch when the cases divide evenly. Six cases would get 3 batches but need only 2.' },
      { line: 'return Math.ceilDiv(count, 3);', feedback: 'Math.ceilDiv includes a partial batch when needed. Always adding one would schedule an extra batch for six tests.' },
      { line: 'return count * 3;', feedback: 'Multiplying by 3 counts three batches per case. Seven cases would get 21 batches but need only 3.' },
    ],
    correct: 1,
  },
  run(tests, broken) {
    const batches = broken ? Math.floor(tests / 3) : Math.ceil(tests / 3);
    return {
      lines: [
        ...openMain,
        '        int tests = ' + tests + ';',
        '        int batches = batchesFor(tests);',
        '        System.out.println(batches);',
        '    }',
        '',
        '    static int batchesFor(int count) {',
        broken ? '        return count / 3;' : '        return Math.ceilDiv(count, 3);',
        ...closeMain,
      ],
      frames: [
        enter(),
        { line: 3, vars: { tests }, note: 'The main method records how many tests need a place.' },
        { line: 8, vars: { tests, count: tests }, note: 'Line 4 calls batchesFor. Its parameter count receives a copy of the value in tests. The main method waits.' },
        { line: 9, vars: { tests, count: tests }, note: (broken ? 'Whole-number division drops any remainder.' : 'Count every group of three and any partial group.') + ' Return ' + batches + ' to line 4.' },
        { line: 4, vars: { tests, batches }, note: 'Store the returned number in batches. The local parameter count is gone.' },
        { line: 5, vars: { tests, batches }, output: String(batches), note: 'Print the number of batches calculated by the method.' },
      ],
    };
  },
  takeaway: 'The method receives a copy of the integer and returns an answer. Test an exact group and a partly filled group.',
});

const runs = exercise({
  title: 'Keep two test runs separate',
  concept: 'A class describes the information and actions an object can have. Each use of new TestRun() creates a separate object. A field is a variable on the object. Here each failed field starts at zero. A dot lets you read a field or call a method on a particular object.',
  analogy: 'The checkout and search teams each have their own test report. Both reports have a box for failures. A new search failure belongs in the search report.',
  input: { label: 'Checkout failures already recorded', valueText: count('checkout failure'), min: 0, max: 5, initial: 3 },
  prediction: {
    question: 'Checkout starts with three failures and search starts with zero. One search check fails. What will the two reports show?',
    choices: ['Checkout 3\nSearch 1', 'Checkout 4\nSearch 0', 'Checkout 4\nSearch 4'],
    correct: 0,
    why: 'Calling search.recordFailure() changes only the failed field of the search object.',
  },
  practice: {
    value: 0,
    task: 'Set the slider to 0 checkout failures. Watch the search failure be recorded and check for Checkout 0 followed by Search 1.',
    why: 'Both counts start at zero. Separate objects let one count change independently.',
  },
  bug: {
    task: 'A search failure was added to the checkout report. Choose the call that records it on the right object.',
    hint: 'Read the name immediately before the dot in the method call.',
    fixes: [
      { line: 'search.failed = checkout.failed;', feedback: 'This copies the checkout count into search. With 3 checkout failures, search would report 3 failures for one failed check.' },
      { line: 'checkout.failed = 1;', feedback: 'This sets the checkout count to 1 and leaves search at 0. The search failure still goes unrecorded.' },
      { line: 'search.recordFailure();', feedback: 'The object before the dot receives the call. The method adds one to its own failed field.' },
    ],
    correct: 2,
  },
  run(value, broken) {
    const target = broken ? 'checkout' : 'search';
    const vars = (checkout: number, search: number) => ({ 'checkout.failed': checkout, 'search.failed': search });
    const after = broken ? vars(value + 1, 0) : vars(value, 1);
    const first = 'Checkout ' + after['checkout.failed'];
    return {
      lines: [
        ...openMain,
        '        TestRun checkout = new TestRun();',
        '        TestRun search = new TestRun();',
        '        checkout.failed = ' + value + ';',
        '        ' + target + '.recordFailure();',
        '        System.out.println("Checkout " + checkout.failed);',
        '        System.out.println("Search " + search.failed);',
        ...closeMain,
        '',
        'class TestRun {',
        '    int failed;',
        '',
        '    void recordFailure() {',
        '        failed = failed + 1;',
        '    }',
        '}',
      ],
      frames: [
        enter(),
        { line: 3, vars: { 'checkout.failed': 0 }, note: 'Create the checkout report using the TestRun class defined below main. Java gives its integer field the default value zero.' },
        { line: 4, vars: vars(0, 0), note: 'Create a second report. It has its own failed field.' },
        { line: 5, vars: vars(value, 0), note: 'Set the checkout count. Search still has zero failures.' },
        { line: 15, vars: vars(value, 0), note: 'Line 6 starts the recordFailure method on the ' + target + ' object.' },
        { line: 16, vars: after, note: 'Inside the method, failed belongs to ' + target + '. Increase that count by one.' },
        { line: 6, vars: after, note: 'The method finishes and gives control back to main. The updated count stays on the object.' },
        { line: 7, vars: after, output: first, note: 'Print the checkout result first.' },
        { line: 8, vars: after, output: first + '\nSearch ' + after['search.failed'], note: 'Print the search result on a second line. Compare the two reports.' },
      ],
    };
  },
  takeaway: 'An instance field belongs to one object. The name before the dot determines which object receives the call.',
});

const course: LanguageCourse = {
  id: 'java',
  version: 'Java 21',
  local: 'The browser simulates these examples. To run one locally, install the Java Development Kit (JDK) 21, save the complete example in Main.java, open a terminal in its folder and run java Main.java. Use one example at a time.',
  references: [
    { title: 'Java · Getting started', url: 'https://dev.java/learn/getting-started/' },
    { title: 'Java · Language basics', url: 'https://dev.java/learn/language-basics/' },
    { title: 'Java · Classes and objects', url: 'https://dev.java/learn/classes-objects/' },
    { title: 'Java 21 · Math.ceilDiv', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#ceilDiv(int,int)' },
  ],
  steps: [tickets, review, cases, batches, runs],
};

export default course;
