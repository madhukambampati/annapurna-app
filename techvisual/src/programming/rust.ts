import { count } from './input';
import type { Exercise, LanguageCourse, Trace, TraceFrame } from './types';

const waiting = { label: 'Requests already waiting', valueText: count('request'), min: 0, max: 12, initial: 3 };
const queue = { label: 'Requests in the queue', valueText: count('request'), min: 0, max: 10, initial: 5 };
const batches = { label: 'Batches of two requests', valueText: count('batch', 'batches'), min: 1, max: 5, initial: 3 };
const assigned = { label: 'Requests assigned', valueText: count('assigned request'), min: 2, max: 15, initial: 8 };
const ticket = { label: 'Ticket number', valueText: (value: number) => 'Ticket ' + value, min: 1, max: 99, initial: 42 };

// The displayed number is a Rust integer literal. Never accept source text or
// allow an unbounded loop, even if a caller bypasses the input control.
function selected(value: number, { min, max, initial }: Exercise['input']) {
  return Number.isInteger(value) && value >= min && value <= max ? value : initial;
}

function start(): TraceFrame {
  return { line: 1, vars: {}, note: 'fn defines a function, a named set of instructions. Rust starts at main and runs the instructions inside its braces.' };
}

function countRequests(input: number, broken: boolean): Trace {
  const value = selected(input, waiting);
  const lines = [
    'fn main() {',
    `    let waiting = ${value};`,
    broken ? '    let open = waiting;' : '    let mut open = waiting;',
    '    open += 1;',
    '    println!("Open: {open}");',
    '}',
  ];
  if (broken) return { lines, frames: [
    { line: 3, vars: {}, note: 'Before running, Rust checks the source. The name open was declared without mut.' },
    { line: 4, vars: {}, note: 'Adding one would write a second value to open. Nothing runs until this is fixed.',
      error: 'E0384 · Cannot assign twice to immutable variable open. Check line 3.' },
  ] };
  const updated = { waiting: value, open: value + 1 };
  return { lines, frames: [
    start(),
    { line: 2, vars: { waiting: value }, note: `let gives the number ${value} a name, waiting. The equals sign gives it its starting value.` },
    { line: 3, vars: { waiting: value, open: value }, note: 'This whole number is copied into open. Only open has mut, so we can change its count later.' },
    { line: 4, vars: updated, note: `One request arrives. The += operator adds one to open, giving ${value + 1}. The original waiting count stays ${value}.` },
    { line: 5, vars: updated, output: `Open: ${value + 1}`, note: 'println! writes a line of text. It replaces {open} with the current count.' },
  ] };
}

function routeQueue(input: number, broken: boolean): Trace {
  const value = selected(input, queue);
  const call = broken ? value > 5 : value >= 5;
  const action = call ? 'Call backup' : 'Keep monitoring';
  const total = { waiting: value };
  return {
    lines: [
      'fn main() {',
      `    let waiting = ${value};`,
      broken ? '    let action = if waiting > 5 {' : '    let action = if waiting >= 5 {',
      '        "Call backup"',
      '    } else {',
      '        "Keep monitoring"',
      '    };',
      '    println!("{action}");',
      '}',
    ],
    frames: [
      start(),
      { line: 2, vars: total, note: 'Count the requests waiting for help.' },
      { line: 3, vars: total, note: `Is ${value} ${broken ? 'more than' : 'at least'} 5? The answer is ${call}. Only the matching block runs.` },
      { line: call ? 4 : 6, vars: total, note: `The ${call ? 'first' : 'else'} block supplies the text “${action}”. There is no semicolon after this text, so it becomes the block’s value.` },
      { line: 7, vars: { ...total, action }, note: 'The semicolon ends the whole let statement. The name action now refers to the chosen text.' },
      { line: 8, vars: { ...total, action }, output: action, note: 'The screen shows one instruction for the team.' },
    ],
  };
}

function closeBatches(input: number, broken: boolean): Trace {
  const value = selected(input, batches);
  const lines = [
    'fn main() {',
    `    let batches = ${value};`,
    '    let mut closed = 0;',
    broken ? '    for batch in 1..batches {' : '    for batch in 1..=batches {',
    '        closed += 2;',
    '        println!("Batch {batch}: {closed}");',
    '    }',
    '    println!("Total: {closed}");',
    '}',
  ];
  const frames: TraceFrame[] = [
    start(),
    { line: 2, vars: { batches: value }, note: 'Each batch contains two requests. This number tells us how many batches to process.' },
    { line: 3, vars: { batches: value, closed: 0 }, note: 'Set closed to zero once, before the loop. Each trip will build on the last total.' },
  ];
  const printed: string[] = [];
  let closed = 0;
  const last = broken ? value - 1 : value;
  for (let batch = 1; batch <= last; batch++) {
    frames.push({ line: 4, vars: { batches: value, closed, batch }, output: printed.join('\n'),
      note: `The range supplies ${batch} as the next batch number. The count is still ${closed}.` });
    closed += 2;
    const vars = { batches: value, closed, batch };
    frames.push({ line: 5, vars, output: printed.join('\n'), note: `Two more requests are closed. The running count rises from ${closed - 2} to ${closed}.` });
    printed.push(`Batch ${batch}: ${closed}`);
    frames.push({ line: 6, vars, output: printed.join('\n'), note: 'Append a line to the screen, then ask the range for another batch.' });
  }
  const totals = { batches: value, closed };
  frames.push({ line: 4, vars: totals, output: printed.join('\n'),
    note: broken ? `The range stops before ${value}. That leaves the last batch unprocessed.`
      : `All ${value} batches have been processed. The loop ends and the temporary name batch goes away.` });
  printed.push(`Total: ${closed}`);
  frames.push({ line: 8, vars: totals, output: printed.join('\n'), note: 'The final print is outside the loop. It runs exactly once.' });
  return { lines, frames };
}

function findRemaining(input: number, broken: boolean): Trace {
  const value = selected(input, assigned);
  const left = broken ? value + 2 : value - 2;
  const args = { total: value, assigned: value, closed: 2 };
  return {
    lines: [
      'fn main() {',
      `    let total = ${value};`,
      '    let left = remaining(total, 2);',
      '    println!("{left} left");',
      '}',
      '',
      'fn remaining(assigned: i32, closed: i32) -> i32 {',
      broken ? '    assigned + closed' : '    assigned - closed',
      '}',
    ],
    frames: [
      start(),
      { line: 2, vars: { total: value }, note: 'The team starts with this many requests.' },
      { line: 3, vars: { total: value }, note: 'Calling remaining pauses main. It needs the result before it can give left a value.' },
      { line: 7, vars: args, note: `The function receives copies of ${value} and 2 under its own names, assigned and closed. The name total belongs to the paused main function.` },
      { line: 8, vars: args, note: `${value} ${broken ? '+' : '−'} 2 gives ${left}. No semicolon follows this expression, so Rust returns the number to the caller.` },
      { line: 3, vars: { total: value, left }, note: 'Back in main, left gets the returned number. The helper’s two input names are gone.' },
      { line: 4, vars: { total: value, left }, output: `${left} left`, note: 'Print the remaining work. Compare it with the number originally assigned.' },
    ],
  };
}

function previewTicket(input: number, broken: boolean): Trace {
  const value = selected(input, ticket);
  const lines = [
    'fn main() {',
    `    let id = ${value};`,
    '    let title = format!("Ticket {id}");',
    '    let saved = title;',
    broken ? '    let preview = saved;' : '    let preview = &saved;',
    '    println!("Preview: {preview}");',
    '    println!("Saved: {saved}");',
    '}',
  ];
  if (broken) return { lines, frames: [
    { line: 5, vars: {}, note: 'Rust checks the program before starting. This line would move the String from saved to preview.' },
    { line: 7, vars: {}, error: 'E0382 · Borrow of moved value saved. Check line 5.',
      note: 'The final print needs saved, but ownership would already have moved away. Compilation stops, so even the first print produces no output.' },
  ] };
  const id = value;
  const saved = `Ticket ${id}`;
  const first = `Preview: ${saved}`;
  return { lines, frames: [
    start(),
    { line: 2, vars: { id }, note: 'The ticket number is a whole number. Rust can copy it when needed.' },
    { line: 3, vars: { id, title: saved }, note: 'format! builds a String in memory and puts the number into the text. Nothing has been printed. The owner is title.' },
    { line: 4, vars: { id, saved }, note: 'Ownership moves to saved. Rust no longer lets us use title for this text. The text itself has not been duplicated.' },
    { line: 5, vars: { id, saved, preview: '&saved' }, note: 'The & sign creates a shared reference, a way to read the original String. The preview borrows it and saved remains the owner.' },
    { line: 6, vars: { id, saved, preview: '&saved' }, output: first, note: 'The first print reads the text through the reference. This is the last use of the borrow.' },
    { line: 7, vars: { id, saved }, output: first + '\nSaved: ' + saved, note: 'The second print can still read the owner. The display hides the reference after its last use.' },
    { line: 8, vars: {}, output: first + '\nSaved: ' + saved, note: 'At the closing brace saved goes out of scope. Rust releases the String’s storage. The printed lines remain on screen.' },
  ] };
}

const course = {
  id: 'rust',
  version: 'Rust 2024 edition · Rust 1.85 or later',
  local: 'Optional local run with an installed Rust compiler. Copy one working example into main.rs and run rustc --edition=2024 main.rs in that folder. Then run ./main on Linux or macOS, or .\\main.exe in Windows PowerShell. The browser traces only the examples shown here.',
  references: [
    { title: 'The Rust Book · Hello, World!', url: 'https://doc.rust-lang.org/book/ch01-02-hello-world.html' },
    { title: 'Variables and mutability', url: 'https://doc.rust-lang.org/book/ch03-01-variables-and-mutability.html' },
    { title: 'Conditions, loops and ranges', url: 'https://doc.rust-lang.org/book/ch03-05-control-flow.html' },
    { title: 'Functions and return values', url: 'https://doc.rust-lang.org/book/ch03-03-how-functions-work.html' },
    { title: 'What is ownership?', url: 'https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html' },
    { title: 'References and borrowing', url: 'https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html' },
  ],
  steps: [
    {
      title: 'Name a count and change it',
      concept: 'Rust is a language for writing instructions that a computer follows. A variable is a name for a value. Rust starts the program in a function called main. Inside it, let creates a variable. Add mut to allow changes to that variable. Rust checks these rules before it runs the program.',
      analogy: 'A support desk keeps the morning’s request count on a report and copies it to a whiteboard. As requests arrive, only the whiteboard changes.',
      input: waiting,
      prediction: {
        question: 'Three requests are waiting. One more arrives. Which line appears on screen?',
        choices: ['Open: 3', 'Open: 4', 'Open: 7'], correct: 1,
        why: 'The program copies 3 into open, adds 1 and prints open. It never adds the original count a second time.',
      },
      practice: {
        value: 0, task: 'Set the slider to 0 waiting requests. Run the program and check that waiting stays 0 while the screen shows Open: 1.',
        why: 'The first arrival changes open. The original number was copied, so waiting still shows the starting count.',
      },
      bug: {
        task: 'Rust’s compiler checks the code before running it. Repair line 3 so open can grow while waiting stays unchanged.',
        hint: 'The name that receives the update on line 4 must allow changes.',
        fixes: [
          { line: 'let open = waiting;', feedback: 'Without mut, open cannot change after it gets its first value. Rust rejects the update on line 4.' },
          { line: 'let mut waiting = waiting;', feedback: 'This creates another variable named waiting. Line 4 tries to update open, but no variable has that name.' },
          { line: 'let mut open = waiting;', feedback: 'mut belongs on open. Reusing the name waiting would leave no variable called open for line 4.' },
        ], correct: 2,
      },
      run: countRequests,
      takeaway: 'Use let to name a value. Add mut only to a variable that needs to change.',
    },
    {
      title: 'Choose when to call for backup',
      concept: 'A condition is a question with a true or false answer. The word if selects the first block when the answer is true. Otherwise else selects the other block. In Rust the selected block can supply a value.',
      analogy: 'A team lead calls a second agent as soon as the queue reaches five requests. The fifth request matters just as much as the sixth.',
      input: queue,
      prediction: {
        question: 'The symbol >= means “at least”. With exactly five requests, which instruction appears?',
        choices: ['Call backup', 'Keep monitoring', 'Both instructions'], correct: 0,
        why: 'Five meets the threshold. Only the first block supplies the text for action.',
      },
      practice: {
        value: 4, task: 'Set the slider to 4 requests in the queue and check that the screen says Keep monitoring. Watch which line supplies the text.',
        why: 'Four is one below the threshold, so the comparison is false and the else block provides the result.',
      },
      bug: {
        task: 'Repair line 3 so backup is called for five or more requests, including exactly five.',
        hint: 'The greater-than sign by itself leaves out equality.',
        fixes: [
          { line: 'let action = if waiting >= 5 {', feedback: 'The >= comparison includes five and every higher count. Equality alone would miss six or more.' },
          { line: 'let action = if waiting == 5 {', feedback: 'The == check matches exactly 5 and misses counts above 5. With 6 requests, the team would still see “Keep monitoring”.' },
          { line: 'let action = if waiting > 5 {', feedback: 'The > check calls for backup only from 6 requests onward. With exactly 5, the team would still see “Keep monitoring”.' },
        ], correct: 0,
      },
      run: routeQueue,
      takeaway: 'Test a rule just below, exactly at and just above its boundary.',
    },
    {
      title: 'Process a batch at a time',
      concept: 'A loop repeats instructions. A for loop gives a temporary name to each item in turn. The range 1..=3 supplies the whole numbers 1, 2 and 3. A running count keeps the work done so far.',
      analogy: 'At the end of a shift, the desk processes numbered batches. Each batch closes two requests. The team records the new total after each batch.',
      input: batches,
      prediction: {
        question: 'With three batches of two requests, what is the last printed line?',
        choices: ['Total: 3', 'Total: 4', 'Total: 6'], correct: 2,
        why: 'The range includes batch 3. Adding two on each trip gives 2, then 4, then 6.',
      },
      practice: {
        value: 1, task: 'Set the slider to 1 batch. Check that you see Batch 1: 2 followed by Total: 2.',
        why: 'The loop runs once. The final print sits outside the loop and reports the same total.',
      },
      bug: {
        task: 'Repair line 4 so batches start at 1 and include the final batch exactly once.',
        hint: 'The two dots alone leave out the right endpoint.',
        fixes: [
          { line: 'for batch in 0..=batches {', feedback: 'Starting at 0 adds an extra trip through the loop for batch 0. With 3 batches, the loop counts 8 requests instead of 6.' },
          { line: 'for batch in 1..=batches {', feedback: 'The inclusive range visits 1 through batches. Starting at zero would add an extra trip.' },
          { line: 'for batch in 1..batches {', feedback: 'The range 1..3 visits only batches 1 and 2. Skipping batch 3 leaves the total at 4 requests instead of 6.' },
        ], correct: 1,
      },
      run: closeBatches,
      takeaway: 'Choose both ends of a range carefully. The equals sign includes the last value.',
    },
    {
      title: 'Calculate the work left with a function',
      concept: 'A function is a named set of instructions that can take inputs and return a result. In Rust, fn introduces a function. The label i32 means a whole number that can be positive, negative or zero and fits in 32 bits of storage. The arrow points to the kind of value returned.',
      analogy: 'A team lead asks a colleague how much work remains. The colleague needs two numbers, assigned and closed. The lead waits for the answer before updating the board.',
      input: assigned,
      prediction: {
        question: 'The team receives eight requests and closes two. What does main print after remaining returns?',
        choices: ['6 left', '8 left', '10 left'], correct: 0,
        why: 'The helper subtracts two from eight and returns six. main prints the result.',
      },
      practice: {
        value: 2, task: 'Set the slider to 2 assigned requests. Follow the call from line 3 to line 7 and back. Check for 0 left.',
        why: 'Closing both requests leaves no work. The original total in main still holds 2.',
      },
      bug: {
        task: 'Repair line 8 so the function returns the work left after closed requests are removed.',
        hint: 'Put the starting count first. The last expression must supply a number to the caller.',
        fixes: [
          { line: 'closed - assigned', feedback: 'This reverses the subtraction. With 8 assigned and 2 closed, it calculates 2 − 8 and reports −6 requests left.' },
          { line: 'assigned - closed;', feedback: 'The subtraction would give 6, but the semicolon discards that result. Rust rejects the function because it must return a number.' },
          { line: 'assigned - closed', feedback: 'Subtract closed from assigned. A final semicolon would discard the number, leaving the function without its promised i32 result.' },
        ], correct: 2,
      },
      run: findRemaining,
      takeaway: 'A function can return its final expression to the line that called it.',
    },
    {
      title: 'Share a ticket without copying its text',
      concept: 'Ownership is Rust’s rule for who is responsible for a value. A String holds text in memory. Assigning that String to a new name moves ownership. Borrowing lets another part of the program read the text through a reference while the owner keeps it.',
      analogy: 'A desk hands a case file to an agent. The agent now holds the file and lets a colleague read it without giving it away or making a second copy.',
      input: ticket,
      prediction: {
        question: 'The preview borrows the text for ticket 42. Which lines can the program print?',
        choices: ['Only Preview: Ticket 42', 'Preview: Ticket 42 and Saved: Ticket 42', 'Only Saved: Ticket 42'], correct: 1,
        why: 'The preview reads the original text through a shared reference. The saved name can still supply it for the second print.',
      },
      practice: {
        value: 17, task: 'Set the slider to 17 for the ticket number. Follow title as it moves to saved. Check that both lines contain Ticket 17.',
        why: 'The reference lets preview read the same text. When main ends, the owner releases the text and the output remains visible.',
      },
      bug: {
        task: 'Repair line 5. Let the preview read the text while saved keeps ownership. Do not create another String.',
        hint: 'The & sign makes a shared reference. A clone would allocate a separate copy.',
        fixes: [
          { line: 'let preview = &saved;', feedback: 'Borrowing with &saved keeps one owner and allows both prints. Direct assignment moves the String. Cloning would copy it.' },
          { line: 'let preview = saved.clone();', feedback: 'Both lines would print, but clone() creates a second String. The task asks you to read the original text without copying it.' },
          { line: 'let preview = saved;', feedback: 'This moves ownership from saved to preview. Rust rejects the second print because saved no longer owns the text.' },
        ], correct: 0,
      },
      run: previewTicket,
      takeaway: 'A simple i32 assignment copies the number. A String assignment moves ownership. A shared reference lets someone else read the value.',
    },
  ],
} satisfies LanguageCourse;

export default course;
