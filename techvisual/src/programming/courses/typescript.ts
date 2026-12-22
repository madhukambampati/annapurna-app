import { typescriptProjects } from './typescriptProjects';
import type { Moment, Run, Topic, Track } from './model';

// Each trace is a bounded model of two authored inputs, never learner-supplied JavaScript.
// Use the same values to render source and calculate snapshots. Type errors stop before emit.
const handbook = 'https://www.typescriptlang.org/docs/handbook/2/';
const mdn = 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/';
const show = (value: unknown) => JSON.stringify(value);
function example<T>(inputs: [T, T], details: Omit<Topic, 'samples' | 'run'>,
  trace: (input: T, broken: boolean) => Run): Topic {
  return {
    ...details,
    samples: [['Case A', show(inputs[0])], ['Case B', show(inputs[1])]],
    run: (index, broken) => trace(inputs[index === 1 ? 1 : 0], broken),
  };
}

function output(value: string | number | boolean, ...steps: Moment[]): Run {
  return { steps, result: String(value) };
}

const topics: Topic[] = [
  example(['North Hall', 'Studio 4'], {
    id: 'first-instructions', level: 'Beginner', title: 'Show visitors where to check in',
    concepts: ['Introduction', 'Programming', 'Instructions', 'Source code', 'Variables', 'Console', 'Output'],
    explain: 'A program is a set of instructions a computer can follow. Programming means writing those instructions. TypeScript is a language for writing them. At a reception desk, two instructions can remember a meeting place and show it to staff.',
    guide: [
      'Imagine a card with a box labelled room. Someone writes Atrium in the box. To direct a visitor, read what is inside the box.',
      'The instructions you write are called source code. A variable is a name for a value. The word const gives a value a name you cannot reassign. The equals sign connects the name on the left to the value on the right.',
      'Quotation marks surround text. A semicolon ends an instruction here. Read const room = "Atrium"; as “give the text Atrium the name room”. Nothing has appeared on screen yet.',
      'The console is where you can see messages from the program. In console.log, the dot selects the action log, meaning print. Put what to print inside parentheses. Running console.log(room); displays Atrium. That visible result is called output.',
      'A comma separates two things to print. In this example console.log("room", room); displays room Atrium. The quoted word prints exactly as written. The unquoted name supplies the place.',
    ],
    task: 'Print just the meeting place on the reception console. Change the sample and check that the place changes too.',
    code: `const room = @input;
console.log(@edit);`,
    repair: ['"room", room', 'room', 'The first item prints the word room on every run. Keep only the unquoted name to read the current meeting place.'],
    hint: 'Which item inside the parentheses looks up the value from line one?',
    interview: ['Why does the console stay empty if you keep only the first line?', 'The first instruction gives the place a name. It never asks the computer to display anything. The second instruction reads the value and prints it.'],
    source: 'https://developer.mozilla.org/en-US/docs/Web/API/console/log_static',
  }, (room, bad) => output(bad ? 'room ' + room : room,
    [1, 'room = ' + show(room), 'Remember the meeting place under the name room. The console is still empty.'],
    [2, bad ? 'room ' + room : room, bad ? 'Print the quoted word, a space and the meeting place.' : 'Look up room and print the place without its quotation marks.'])),

  example(['World', 'Team'], {
    id: 'first-hello', level: 'Beginner', title: 'Test a new laptop with a welcome message',
    concepts: ['Get started', 'Install TypeScript', 'Setup', 'Hello World', 'First program', 'Terminal', 'Node.js', 'npm', 'tsc'],
    explain: 'Running a program means asking the computer to carry out your instructions. The TypeScript compiler checks your file and translates it into a language called JavaScript. Node.js runs that JavaScript. A greeting lets you test both tools.',
    guide: [
      'The guided exercise works here without installing anything. To try it on your computer, install Node.js 22 from nodejs.org with npm, its tool for installing software packages. Open a terminal, a window for typing commands. Use PowerShell on Windows or Terminal on macOS or Linux.',
      'Type node --version and press Enter. Look for v22 at the start. Check npm --version too. If a command is missing, reopen the terminal after installation and try again.',
      'Make an empty folder and open a terminal in it. Run npm init -y to create a project with default settings. Then run npm install --save-dev typescript@5.9 to install the compiler in this project. The @ selects its version. Run npx tsc --version to check that the local compiler reports 5.9.',
      'A plus sign between two pieces of text joins them exactly. For example, "Hi " + "Lee" gives Hi Lee. The space belongs inside the quotes. In a plain text editor, save const guest = "World"; and then console.log("Hello " + guest); on separate lines in hello.ts. Check that the filename has no extra .txt ending.',
      'In the same folder, run npx tsc hello.ts --strict --target ES2022 --module commonjs --noEmitOnError. These options turn on strict checks, choose a JavaScript version and file format, and prevent a new file being written if checks fail.',
      'For later exercises in this folder, use npx tsc wherever you see tsc by itself. In examples marked // file: save the named files separately and follow that exercise’s specific compile command.',
      'Only after a successful check, type node hello.js and press Enter. Expect Hello World. Change World to Lee in hello.ts, save it, compile again and run the new hello.js. Expect Hello Lee.',
    ],
    task: 'Print Hello and the supplied audience with one space between them. Test the setup greeting and the staff greeting.',
    code: `const guest = @input;
console.log(@edit + guest);`,
    repair: ['"Hello"', '"Hello "', 'Joining text supplies no extra space. Put one space after Hello and before the closing quote.'],
    hint: 'Compare "Hi" + "Lee" with "Hi " + "Lee". Which piece should include the space?',
    interview: ['The greeting still shows the old name after a failed check. What happened?', 'An earlier hello.js can remain in the folder. Fix the error in hello.ts and save the file. Run the compiler successfully before asking Node to run hello.js again.'],
    source: 'https://www.typescriptlang.org/download/',
  }, (guest, bad) => output((bad ? 'Hello' : 'Hello ') + guest,
    [1, 'guest = ' + show(guest), 'After compilation, Node runs the first instruction and gives the audience a name.'],
    [2, (bad ? 'Hello' : 'Hello ') + guest, bad ? 'The last letter of Hello touches the next word.' : 'Join the two pieces, keeping the space, then print the greeting.'])),

  example([4, 12], {
    id: 'first-comparison', level: 'Beginner', title: 'Check the badge count before printing',
    concepts: ['JavaScript vs TypeScript', 'Static type checking', 'Type annotations', 'number', 'string', 'Addition'],
    explain: 'A type describes a kind of value. For example, a count is a number and a name is text, called a string. TypeScript adds a check to JavaScript that can catch a mix of these kinds before you run the program.',
    guide: [
      'A visitor desk needs one spare badge. In JavaScript, const guests = 3; gives guests the number 3. With two numbers, + means addition. So guests + 1 gives 4. With text on one side, + joins text. Now guests + "1" gives "31".',
      'In TypeScript a colon after a name introduces its expected type. This label is called a type annotation. In const guests: number = 3; the checker accepts 3. Replacing 3 with "3" would cause an error because the quotes mark text.',
      'Checking the code before it runs is called static type checking. The line const total = guests + "1"; is legal because a text result is allowed here. Writing const total: number = guests + "1"; would let the checker flag the mistake.',
      'The exercise leaves the result type open. Look at the extra badges carefully. The same addition or text join takes place when Node runs the JavaScript.',
    ],
    task: 'The desk now needs two spare badges for every group. Add two to the guest count and print the total.',
    code: `const guests: number = @input;
const badges = guests + @edit;
console.log(badges);`,
    repair: ['"2"', '2', 'The quoted digit makes the result a string. Remove the quotes so the two numbers add together.'],
    hint: 'A spare badge count is a number. Check how a number looks on the first line.',
    interview: ['How could you catch this mistake before ordering badges?', 'Give badges the expected type number. The checker will flag a text result. Also try a small order by hand, because adding the wrong number of spares still gives a number.'],
    source: handbook + 'everyday-types.html#type-annotations-on-variables',
  }, (guests, bad) => {
    const badges = bad ? guests + '2' : guests + 2;
    return output(badges,
      [1, 'guests = ' + guests, 'The starting count fits the number annotation.'],
      [2, 'badges = ' + show(badges), bad ? 'The last digit is text. The join produces a string, which the checker allows for badges.' : 'Both values are numbers. Add two spares to the guest count.'],
      [3, String(badges), 'The console prints the result. Look back at line two to see whether the digits came from a string or a number.']);
  }),

  example([7, 16], {
    id: 'first-execution', level: 'Beginner', title: 'Trace the number of seats still available',
    concepts: ['How code executes', 'Source code', 'Compiler', 'tsc', 'Type erasure', 'JavaScript engine', 'Runtime', 'Execution order', 'Output'],
    explain: 'A runtime is the environment that carries out a program and supplies tools such as the console. Node.js is a runtime. Its JavaScript engine, V8, runs the instructions produced by the TypeScript compiler. Follow a booking from the source file to the seat count on screen.',
    guide: [
      'Imagine a room with ten seats and three bookings. The minus sign means subtract. Work out 10 - 3 to find the seven seats still available.',
      'Start with const booked: number = 3; in a .ts source file. The compiler, tsc, checks that 3 is a number. It writes const booked = 3; in the .js file. Removing the type label is called type erasure. Node runs the booking instructions after compilation.',
      'When you run the .js file with Node, the engine gives booked the value 3. Next, const free = 10 - booked; gives free the value 7. Both numbers are now available.',
      'Only console.log(free); sends 7 to the console. The guided steps point to the matching lines in the TypeScript source so you can follow the calculation.',
    ],
    task: 'A training room has 20 seats. Print the seats left after the bookings. Trace which number reaches the console.',
    code: `const booked: number = @input;
const free = 20 - booked;
console.log(@edit);`,
    repair: ['booked', 'free', 'Printing booked repeats the number taken. Choose the result of subtracting bookings from capacity.'],
    alternatives: ['20 - booked'],
    hint: 'Which name on the left of an equals sign receives the subtraction result?',
    interview: ['Why is there no seat count in the terminal after a successful compile?', 'The compiler prepares a JavaScript file. Node must run that file for the calculation to happen. The print instruction then sends the chosen count to the terminal.'],
    source: handbook + 'basic-types.html#erased-types',
  }, (booked, bad) => output(bad ? booked : 20 - booked,
    [1, 'const booked = ' + booked + ';', 'Before the run, tsc checks the number and writes this JavaScript line without the annotation.'],
    [1, 'booked = ' + booked, 'Node starts the JavaScript. Its engine stores the booking count.'],
    [2, 'free = 20 - ' + booked + ' = ' + (20 - booked), 'Subtract the seats taken. The original count remains available.'],
    [3, String(bad ? booked : 20 - booked), bad ? 'The console shows the seats already taken.' : 'The console shows the remaining capacity.'])),

  example([18, 25], {
    id: 'first-comments', level: 'Beginner', title: 'Pause an expired ticket discount',
    concepts: ['Syntax', 'Statements', 'Comments', 'Single-line comment', 'Block comment', 'Semicolon'],
    explain: 'Syntax means the rules for writing code. A statement is a complete instruction. A comment is a note in the source that the computer skips when running the program. Comments can explain a price rule or temporarily set aside part of a calculation.',
    guide: [
      'In const fee = 12; the semicolon marks the end of a statement. Two slashes outside quotes start a comment that lasts to the end of the line. For example, const fee = 12; // weekend rate still gives fee the value 12.',
      'A block comment begins with /* and ends with */. The computer skips what lies between the two markers. Code after the closing marker still runs.',
      'Compare const due = fee - 3; with const due = fee /* - 3 */; for a fee of 12. The first gives 9. The second gives 12 because the subtraction is inside the comment. Keep the semicolon outside the comment.',
    ],
    task: 'A five-unit discount has ended. Keep the subtraction visible as a block comment for review and print the full ticket price.',
    code: `const price = @input; // standard ticket
const due = price @edit;
console.log(due);`,
    repair: ['- 5', '/* - 5 */', 'The subtraction still reduces every ticket. Put both the minus sign and the 5 inside a block comment to pause the discount.'],
    hint: 'Surround the old calculation with the same opening and closing markers as the three-unit example.',
    interview: ['Why would putting quotes around a staff note change what a program prints?', 'Quotes mark text that a program can use. Even slash marks inside the quotes are ordinary text. Put the note outside quotes and use comment markers to keep it out of the calculation.'],
    source: mdn + 'Lexical_grammar#comments',
  }, (price, bad) => output(bad ? price - 5 : price,
    [1, 'price = ' + price, 'Read the ticket price. The two slashes introduce a note about this price.'],
    [2, 'due = ' + (bad ? price - 5 : price), bad ? 'The active subtraction takes five off the price.' : 'Skip the entire block comment. The amount due equals the standard price.'],
    [3, String(bad ? price - 5 : price), 'Print the amount due for this ticket.'])),

  example(['Desk 2', 'East Wing'], {
    id: 'first-input', level: 'Beginner', title: 'Read a meeting point from the terminal',
    concepts: ['Reading input', 'Printing output', 'Command line arguments', 'Node.js', 'process.argv', 'declare', 'Fallback values'],
    explain: 'Input is information a program receives. Output is what it sends back. A receptionist can supply a different meeting point each time a program starts. A sample location keeps the program useful when no one supplies a place.',
    guide: [
      'An extra value you type after a filename is called an argument. In node meet.js "Main Door" the quotes keep the two words together as one argument. Node supplies a list of text values called process.argv. The dot selects the list named argv from the information Node calls process.',
      'Square brackets pick a position in the list. Counting starts at zero. Position 0 holds the location of Node, position 1 holds the script path and position 2 holds the first extra argument. Here process.argv[2] gives "Main Door".',
      'A missing position gives a value called undefined. Two question marks choose a fallback when the left side is undefined or null, another way to mark an absent value. With no extra argument, process.argv[2] ?? "Lobby" gives "Lobby".',
      'The first line, export {};, marks the file as a module so its names stay local. The word declare describes something Node already provides. Braces group its details. In { argv: string[] } the colon gives the type and the empty brackets after string mean a list of text values. This lets the compiler check our example without installing extra packages.',
      'Save the example as meet.ts in the setup folder. Run npx tsc meet.ts --strict --target ES2022 --module commonjs --noEmitOnError. After success, run node meet.js "Main Door" and expect Meet at Main Door. Run node meet.js alone to try the sample, as the guided trace does.',
    ],
    task: 'Print Meet at followed by one location. Use the argument when present and the sample when absent. Compare both samples with a local two-word argument.',
    code: `export {};
declare const process: { argv: string[] };
const sample = @input;
const place = process.argv[2] ?? @edit;
console.log("Meet at " + place);`,
    repair: ['"Meet at " + sample', 'sample', 'The last line already adds the invitation. The fallback only needs the location, or a run without an argument prints Meet at twice.'],
    hint: 'The two sides of ?? should each supply just a place. Which name holds the sample location?',
    interview: ['Why try a run with no argument even when the named meeting point works?', 'A supplied argument takes priority, so it skips the fallback. A second run without the argument exercises that path. Both outputs should contain the invitation exactly once.'],
    source: 'https://nodejs.org/en/learn/command-line/accept-input-from-the-command-line-in-nodejs',
  }, (sample, bad) => {
    const place = bad ? 'Meet at ' + sample : sample;
    return output('Meet at ' + place,
      [1, 'Module scope', 'The compiler treats the names in this file as local to the module.'],
      [2, 'argv: string[]', 'This line describes the list for the checker. Node supplies the actual list at run time.'],
      [3, 'sample = ' + show(sample), 'Keep this location ready in case the command supplies no argument.'],
      [4, 'place = ' + show(place), bad ? 'Position 2 is missing. The fallback adds the invitation to the location too early.' : 'Position 2 is missing. Use the sample location.'],
      [5, 'Meet at ' + place, bad ? 'Adding the invitation again repeats the words Meet at.' : 'Join the invitation and the selected location and print one line.']);
  }),

  example(['  qa-076 ', ' hr-403  '], {
    id: 'strings', level: 'Beginner', title: 'Clean up a text identifier',
    concepts: ['string', 'Whitespace', 'trim', 'Case conversion', 'Immutability'],
    explain: 'A string is text. To compare two badge codes reliably, you can remove extra spaces and put the letters into the same case.',
    guide: [
      'Look between the quotes in "  ab  ". Even the spaces count. Spaces and tabs are examples of whitespace.',
      'Calling trim() on that text removes whitespace from both ends, leaving "ab". Calling toUpperCase() on the result gives "AB". This is case conversion.',
      'Each call returns new text. The original still has its spaces and lowercase letters. That property of strings is called immutability.',
    ],
    alternatives: ['toUpperCase().trim()', 'trimStart().trimEnd().toUpperCase()', 'trimEnd().trimStart().toUpperCase()'],
    task: 'A scanner sends extra spaces around each badge ID. Print the uppercase ID inside brackets with no space against either bracket.',
    code: `const raw: string = @input;
const clean = raw.@edit;
console.log("[" + clean + "]");`,
    repair: ['toUpperCase()', 'trim().toUpperCase()', 'Changing case leaves spaces intact. First trim both ends, then uppercase the returned string.'],
    hint: 'Chain the two methods in the order you need them. Keep the parentheses on each call.',
    interview: ['Why keep an identifier as text?', 'A numeric conversion can lose leading zeros. Text keeps the original spelling and can include letters.'],
    source: mdn + 'Global_Objects/String/trim',
  }, (raw, bad) => {
    const clean = (bad ? raw : raw.trim()).toUpperCase();
    return output('[' + clean + ']',
      [1, 'raw = ' + show(raw), 'Spaces between the quotes belong to the badge.'],
      [2, 'clean = ' + show(clean), bad ? 'The spaces survive case conversion.' : 'Only leading and trailing spaces are removed. The original badge stays intact.'],
      [3, '[' + clean + ']', 'Joining brackets to the result makes extra spaces visible.']);
  }),

  example(['ORD-8405', 'INV-9203'], {
    id: 'slicing', level: 'Beginner', title: 'Extract the numeric part of a label',
    concepts: ['String positions', 'slice', 'length', 'Zero-based indexing'],
    explain: 'You can copy just the part of a label you need. Each position has a number called an index. Counting from 0 is called zero-based indexing.',
    guide: [
      'In "BOX-0042", B is at position 0 and the dash is at position 3.',
      'The first number in slice(1, 3) marks where to start. The second marks where to stop, leaving that position out. The result is "OX".',
      'Here length is 8, one past the last index. Using that end keeps the final digit. JavaScript counts text in units called UTF-16 code units. Each of these letters and digits uses one. Some symbols use two.',
    ],
    alternatives: ['-4', 'label.length - 4', 'label.indexOf("-") + 1', 'label.indexOf(\'-\') + 1'],
    task: 'Labels use three letters, a dash and four digits. Display only the four digits on the picking screen.',
    code: `const label = @input;
const digits = label.slice(@edit, label.length);
console.log(digits);`,
    repair: ['3', '4', 'The dash is at index 3. A slice starting there includes the separator. The first digit is one position later.'],
    hint: 'Count the letters and separator you need to skip.',
    interview: ['How would you handle prefixes of varying length?', 'Find the dash with indexOf, reject a missing dash, then slice from the next position. Check the expected digit format separately.'],
    source: mdn + 'Global_Objects/String/slice',
  }, (label, bad) => {
    const start = bad ? 3 : 4;
    const digits = label.slice(start);
    return output(digits, [1, 'length = ' + label.length, 'The first position is 0 and the last is 7.'],
      [2, 'start = ' + start + ' · digits = ' + digits, 'The first included character is ' + label[start] + '. The end position itself stays out.'],
      [3, digits, 'The printer receives text, so a leading zero would survive.']);
  }),

  example(['40', '125'], {
    id: 'conversion', level: 'Beginner', title: 'Add a fee to a form value',
    concepts: ['Number conversion', 'Addition', 'Concatenation', 'Operator precedence'],
    explain: 'Digits in a form field can arrive as text. Convert them to a number before adding fees, or the program may join the digits together.',
    guide: [
      'With a string, "20" + 3 gives "203". Joining text is called concatenation.',
      'Number("20") reads the digits as the number 20. With two numbers, 20 + 3 gives 23.',
      'In Number("20") + 3 the call happens first. The rules for which operation happens first are called operator precedence.',
      'Number("bad") gives NaN, short for “not a number”. A real payment form still needs a separate check for valid digits.',
    ],
    alternatives: ['+text', 'Number.parseInt(text, 10)', 'parseInt(text, 10)'],
    task: 'A checked form supplies a whole amount in cents. Print the amount plus a five-cent fee.',
    code: `const text = @input;
const total = @edit + 5;
console.log(total);`,
    repair: ['text', 'Number(text)', 'A string on the left turns the plus into a join. Convert the digits before the addition.'],
    hint: 'Call the built-in Number function on the text variable.',
    interview: ['Is Number enough to validate a payment?', 'No. Empty text converts to zero and invalid digits can yield NaN. Validate the format, permitted range and integer precision before accepting cents.'],
    source: mdn + 'Operators/Addition',
  }, (text, bad) => {
    const total = bad ? text + 5 : Number(text) + 5;
    return output(total, [1, 'text = ' + show(text), 'The quotes identify a string.'],
      [2, 'total = ' + show(total), bad ? 'The number 5 becomes text and joins the digits.' : 'Conversion completes before addition. Both operands are numbers.'],
      [3, typeof total + ' · ' + total, 'The console can make text and numbers look similar. Inspect the type when diagnosing unexpected totals.']);
  }),

  example([5, 8], {
    id: 'conditions', level: 'Beginner', title: 'Check both ends of an allowed range',
    concepts: ['Boolean expressions', 'Comparisons', 'Logical AND', 'Short-circuit evaluation'],
    explain: 'A range has two ends. To decide whether a booking fits, check that it reaches the minimum and stays within the maximum.',
    guide: [
      'Each comparison gives a boolean answer, true or false. Read >= as “at least” and <= as “at most”.',
      'The sign && means logical AND. For a limit of 2 to 4 guests, 3 >= 2 && 3 <= 4 is true because both checks pass.',
      'With 1 guest, 1 >= 2 is false. The program already knows the answer and skips the second test. This shortcut is called short-circuit evaluation.',
    ],
    task: 'Only requests for 1 through 5 seats qualify. Print whether the request qualifies, including both endpoints.',
    code: `const seats = @input;
const allowed = seats >= 1 && seats @edit 5;
console.log(allowed);`,
    repair: ['>', '<=', 'Greater than selects oversized bookings and rejects the upper boundary. Less than or equal includes five.'],
    hint: 'Which two-character comparison means at most?',
    interview: ['What three boundary cases would you add?', 'Try zero, one and six. They check rejection below the minimum, acceptance at it and rejection just above five.'],
    source: mdn + 'Operators/Logical_AND',
  }, (n, bad) => output(n >= 1 && (bad ? n > 5 : n <= 5),
    [1, 'seats = ' + n, 'Read the group size.'],
    [2, 'minimum met = ' + (n >= 1), 'The left side is true, so the right side also matters.'],
    [2, 'upper test = ' + (bad ? n > 5 : n <= 5), 'Only a true result here lets both checks pass.'])),

  example([[4, 10, 3], [8, 6, 2]], {
    id: 'array-transform', level: 'Beginner', title: 'Filter and transform a typed array',
    concepts: ['number[]', 'Arrow functions', 'filter', 'map', 'join'],
    explain: 'Sometimes you need to keep just a few items from a list, then do the same calculation for each one. TypeScript uses number[] for a list of numbers.',
    guide: [
      'Take [1, 9, 2]. An arrow function like n => n < 4 takes one item as n and returns whether it is below 4.',
      'filter uses that function to decide what to keep. The new list is [1, 2]. A function passed into another operation like this is called a callback.',
      'map uses n => n * 2 to double each remaining value. The * sign means multiply. The new list is [2, 4].',
      'join(",") places a comma between the results to produce the text "2,4".',
    ],
    task: 'Restock only locations with fewer than five units. Print twice each qualifying count in the original order.',
    code: `const stock: number[] = @input;
const low = stock.filter(n => n @edit 5);
const plan = low.map(n => n * 2);
console.log(plan.join(","));`,
    repair: ['>', '<', 'The greater-than test keeps well-stocked locations. Switch direction to select values below five.'],
    hint: 'Keep an item when its count is smaller than five.',
    interview: ['Does filter edit the original array?', 'It creates another array. If entries are objects, both arrays can still refer to the same objects.'],
    source: mdn + 'Global_Objects/Array/filter',
  }, (stock, bad) => {
    const low = stock.filter(n => bad ? n > 5 : n < 5);
    const plan = low.map(n => n * 2);
    return output(plan.join(','), [1, 'stock = ' + show(stock), 'Each item is a number.'],
      [2, 'low = ' + show(low), 'Test each count and keep matches in order.'],
      [3, 'plan = ' + show(plan), 'Multiply every retained number by two without changing stock.'],
      [4, plan.join(','), 'Join the results as printable text.']);
  }),

  example([[11, 7], [20, 13]], {
    id: 'tuples', level: 'Beginner', title: 'Read a fixed pair by position',
    concepts: ['Labelled tuples', 'readonly', 'Destructuring', 'Subtraction'],
    explain: 'A pair is useful when two numbers always arrive in a known order. A tuple tells TypeScript how many positions to expect and what belongs in each.',
    guide: [
      'In [9, 3], let the first position mean ordered and the second mean shipped. The labels in the tuple type document that agreement.',
      'The line const [ordered, shipped] = pair gives each position a name. This is called destructuring.',
      'Subtract shipped from ordered. The 9 items ordered and 3 shipped leave 6 waiting. The readonly label tells TypeScript to reject attempts to overwrite a position through pair.',
    ],
    alternatives: ['pair[0] - pair[1]', 'ordered + (-shipped)', 'ordered + -shipped'],
    task: 'The warehouse sends ordered units first and shipped units second. Print the number still waiting.',
    code: `const pair: readonly [ordered: number, shipped: number] = @input;
const [ordered, shipped] = pair;
console.log(@edit);`,
    repair: ['shipped - ordered', 'ordered - shipped', 'Subtracting the order from the dispatch gives negative outstanding stock. Both values are numbers, so this passes the type checker.'],
    hint: 'Start with the number ordered and subtract units already shipped.',
    interview: ['Can tuple labels prevent two numbers being swapped?', 'No. Both positions accept a number. An object with named properties can make call sites clearer.'],
    source: handbook + 'objects.html#tuple-types',
  }, (pair, bad) => {
    const [ordered = 0, shipped = 0] = pair;
    const left = bad ? shipped - ordered : ordered - shipped;
    return output(left, [1, 'pair = ' + show(pair), 'The order of positions is part of the contract.'],
      [2, 'ordered = ' + ordered + ' · shipped = ' + shipped, 'Assign the first entry to ordered and the second to shipped.'],
      [3, 'waiting = ' + left, 'Check the sign against the business rule. The sample cannot ship more than ordered.']);
  }),

  example([[[4, 6], [8, 2]], [[1, 7], [5, 3]]], {
    id: 'matrices', level: 'Beginner', title: 'Look up a cell in a grid',
    concepts: ['Nested arrays', 'Row and column', 'Optional chaining', 'Fallback values'],
    explain: 'A grid is a list of rows. Each row is itself a list of values. These are called nested arrays. Choose the row first and the column second.',
    guide: [
      'In [[3, 1], [0, 9]], the second row is at index 1. Read grid[1] to get [0, 9].',
      'The first column is at index 0. Reading row?.[0] gives 0. The ?. part, called optional chaining, skips the lookup if the row is missing.',
      'A missing row gives undefined. The ?? operator uses a fallback for undefined or null, two ways to mark an absent value. It keeps a real count of 0. The alternative || would replace 0 because it counts as false in a condition.',
    ],
    alternatives: ['grid.length - 1'],
    task: 'The first row records morning stock and the second records evening stock. Print the evening count for the first shelf.',
    code: `const grid: number[][] = @input;
const evening = grid[@edit];
console.log(evening?.[0] ?? "missing");`,
    repair: ['0', '1', 'Index zero points to the morning row. Use the second row and keep the first shelf index unchanged.'],
    hint: 'Count rows from zero.',
    interview: ['Why use ?? instead of || for stock?', 'Zero is valid stock. The OR operator also replaces zero because it is falsy. Nullish coalescing preserves zero.'],
    source: 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html#optional-chaining',
  }, (grid, bad) => {
    const row = grid[bad ? 0 : 1];
    const count = row?.[0] ?? 'missing';
    return output(count, [1, 'grid = ' + show(grid), 'The outer array contains two rows.'],
      [2, 'evening = ' + show(row), bad ? 'This selects the first row.' : 'The second row contains the evening snapshot.'],
      [3, 'shelf 0 = ' + count, 'Read the first cell in the selected row.']);
  }),


  example([4, 7], {
    id: 'constants', level: 'Beginner', title: 'Keep the ticket price fixed at checkout',
    concepts: ['Constants', 'const vs let', 'Reassignment', 'Value and reference'],
    explain: 'A constant is a name you give a value once. Use const when the same name should keep pointing to that value. Use let if the value assigned to a name needs to change, such as the number of tickets in a basket.',
    guide: [
      'A price board lists one ticket at 6. A customer starts with two tickets and adds one more. The quantity changes to three while the price stays at 6.',
      'In const price: number = 6, the colon introduces the expected type. Trying price = 8 later would be a type error. With let count = 2, the instruction count = count + 1 is allowed.',
      'The star means multiplication. For the three tickets, count * price is 18. Keeping price separate lets you change the quantity without losing the original rate.',
    ],
    task: 'Add one more ticket to a group booking and print the total at the fixed rate of 6.',
    code: `const price: number = 6;
let count = @input;
count = count + 1;
console.log(count * @edit);`,
    repair: ['count', 'price', 'Multiplying count by itself uses the group size as the price. Use the fixed rate saved on the first line.'],
    hint: 'Which name is assigned just once and holds the cost of one ticket?',
    interview: ['Does const freeze a whole order?', 'It prevents assigning a different value to the name. If that name points to an object, its writable fields can still change.'],
    source: 'https://www.typescriptlang.org/docs/handbook/variable-declarations.html#const-declarations',
  }, (n, bad) => {
    const total = (n + 1) * (bad ? n + 1 : 6);
    return output(total,
      [1, 'price = 6', 'Read the fixed rate from the board.'],
      [2, 'count = ' + n, 'Start with the original group size.'],
      [3, 'count = ' + (n + 1), 'Update only the quantity.'],
      [4, String(total), bad ? 'The quantity has been used twice.' : 'Charge the same price for each ticket.']);
  }),
  example([2, 5], {
    id: 'operator-precedence', level: 'Beginner', title: 'Charge for packing each delivery box',
    concepts: ['Operator precedence', 'Grouping', 'Parentheses', 'Arithmetic'],
    explain: 'Operator precedence is the order in which a calculation groups its operations. A shop can get a different bill from the very same numbers if materials are counted once for the whole order instead of once per box.',
    guide: [
      'Each box costs 4 for materials and 2 for packing. For three boxes, the bill should include three lots of 6.',
      'With 4 + 2 * 3, multiplication groups first. The answer is 4 + 6, or 10. Only the packing charge was multiplied.',
      'Parentheses tell the program which part belongs together. In (4 + 2) * 3 the price of one packed box is 6, giving 18 in total.',
    ],
    task: 'Apply both charges to every box in the shipment. Check the bill with a different quantity.',
    code: `const boxes = @input;
const material = 4;
const packing = 2;
const bill = @edit * boxes;
console.log(bill);`,
    repair: ['material + packing', '(material + packing)', 'The star binds more tightly than plus. Without grouping, only packing is multiplied. Group the two costs to repeat both.'],
    alternatives: ['(packing + material)'],
    hint: 'Put the two costs of one box inside the same pair of parentheses.',
    interview: ['Why would a one-box test miss this mistake?', 'Multiplying by one leaves the amount unchanged. Two or more boxes expose the missing material charge.'],
    source: mdn + 'Operators/Operator_precedence',
  }, (boxes, bad) => {
    const bill = bad ? 4 + 2 * boxes : (4 + 2) * boxes;
    return output(bill, [1, 'boxes = ' + boxes, 'Read the shipment size.'], [2, 'material = 4', 'Each box needs material.'],
      [3, 'packing = 2', 'Each box also needs packing.'],
      [4, 'bill = ' + bill, bad ? 'Multiply packing alone, then add material once.' : 'Add the two costs before multiplying.'],
      [5, String(bill), 'Print the total.']);
  }),
  example(['A7', 'B9'], {
    id: 'enums', level: 'Beginner', title: 'Label a parcel after collection',
    concepts: ['Enums', 'String enum', 'Named choices'],
    explain: 'An enum groups a fixed set of choices under one name. A shipping desk can give each parcel one of the recognised states instead of asking staff to remember how every label is spelled.',
    guide: [
      'Think of a tray of stamps. A clerk chooses a labelled stamp and it prints the wording assigned to it.',
      'In enum Stage { Held = "At desk", Sent = "On route" }, Stage is the set. Stage.Sent uses the dot to select the second stamp. Its text is On route.',
      'A parcel leaves the desk when the courier collects it. For parcel X1 the printed line should be X1 On route. A valid stamp can still describe the wrong event.',
    ],
    task: 'A courier has collected each parcel. Print the parcel code and its new state using the matching enum member.',
    code: `enum Stage { Held = "At desk", Sent = "On route" }
const parcel = @input;
const stage: Stage = Stage.@edit;
console.log(parcel + " " + stage);`,
    repair: ['Held', 'Sent', 'Held means the parcel is still at the desk. Select Sent now that it has left with the courier.'],
    hint: 'Find the member whose text says On route.',
    interview: ['Can type checking confirm that the courier really arrived?', 'No. Both states are allowed by the type. You still need evidence of collection and a test for the transition.'],
    source: 'https://www.typescriptlang.org/docs/handbook/enums.html#string-enums',
  }, (parcel, bad) => {
    const stage = bad ? 'At desk' : 'On route';
    return output(parcel + ' ' + stage, [1, 'Held, Sent', 'Define the two named states.'],
      [2, parcel, 'Read the parcel code.'], [3, stage, 'Look up the text for the chosen member.'],
      [4, parcel + ' ' + stage, 'Join the code, a space and the shipping state.']);
  }),
  example(['4', '12'], {
    id: 'any-vs-unknown', level: 'Beginner', title: 'Check a quantity from a supplier',
    concepts: ['any vs unknown', 'Type safety', 'Runtime checks', 'Narrowing'],
    explain: 'An incoming value can have a type you do not know yet. unknown asks you to check before using it. any lets you skip many checks, so an unexpected value can quietly change the answer.',
    guide: [
      'Picture a sealed delivery. You can put it on the receiving desk before you know what is inside. You need to open it before counting the items.',
      'With const raw: any = "3", raw + 1 is allowed but gives the text "31". With unknown the checker asks for evidence before allowing that calculation.',
      'The test typeof raw === "string" asks whether the value is text. The part after ? runs for yes, and the part after : runs for no. Number(raw) converts the supplier’s digit string. Then 3 + 1 gives 4.',
      'These examples use valid positive digit strings. A real intake must reject blank text, non-numbers and quantities outside the allowed range too.',
    ],
    task: 'The supplied text represents a quantity. Count one extra sample unit and print the new quantity.',
    code: `const raw: unknown = @input;
const count = @edit;
console.log(count + 1);`,
    repair: ['raw as any', 'typeof raw === "string" ? Number(raw) : 0', 'The words as any silence checking without converting the text. The plus sign joins the digit 1 to it. Check the type and convert the digits before adding.'],
    alternatives: ['typeof raw === "string" ? +raw : 0'],
    hint: 'Use typeof raw === "string" to choose Number(raw) for text and 0 otherwise.',
    interview: ['Is declaring a value unknown enough to protect an application?', 'It makes you supply evidence to the checker. Your actual runtime tests still need to verify the shape and business rules.'],
    source: handbook + 'functions.html#unknown',
  }, (raw, bad) => {
    const answer = bad ? raw + 1 : Number(raw) + 1;
    return output(answer, [1, show(raw), 'The supplier sent text.'],
      [2, bad ? show(raw) : String(Number(raw)), bad ? 'The type check was bypassed. The value is still text.' : 'Recognise text and convert it to a number.'],
      [3, String(answer), bad ? 'Join text to the digit 1.' : 'Add one unit numerically.']);
  }),
  example(['R8', 'F2'], {
    id: 'void', level: 'Beginner', title: 'Record a desk visit without a return value',
    concepts: ['void', 'Return values', 'Side effects'],
    explain: 'Some functions do work without giving the caller a useful answer. A return type of void says the caller should not expect a result. The work itself, such as updating a log, is called a side effect.',
    guide: [
      'A receptionist writes an arrival into a register. You look at the register later to see the entry. You do not need a receipt from the receptionist.',
      'In function recordVisit(code: string): void, the first colon says the input is text. The colon after the parentheses describes the result. The body updates the register and reaches its end.',
      'Calling recordVisit("C7") changes the entry to C7. Since this function reaches the end without returning a value, its JavaScript result is undefined. Inspect the entry to see what happened.',
    ],
    task: 'Record the visit and include the updated register entry after the visitor code.',
    code: `let entry = "empty";
function recordVisit(code: string): void {
  entry = code;
}
const visitor = @input;
const receipt = recordVisit(visitor);
console.log(visitor + " logged " + String(@edit));`,
    repair: ['receipt', 'entry', 'receipt is undefined because this function only writes the register. Read entry to check the change it made.'],
    hint: 'Which name gets updated inside the function?',
    interview: ['How would you test a function like this?', 'Check an observable effect. Start with an empty register, call the function, then compare the recorded value with the visitor code.'],
    source: handbook + 'functions.html#void',
  }, (visitor, bad) => {
    const printed = visitor + ' logged ' + (bad ? 'undefined' : visitor);
    return output(printed, [1, 'entry = empty', 'Prepare a register.'], [5, visitor, 'Identify the visitor.'],
      [6, 'recordVisit(' + show(visitor) + ')', 'Call the function.'], [3, 'entry = ' + visitor, 'Update the register.'],
      [6, 'receipt = undefined', 'The call finishes without returning a value.'], [7, printed, 'Display the selected value beside the visitor.']);
  }),
  example(['E1', 'D6'], {
    id: 'optional-parameters', level: 'Beginner', title: 'Print a badge with an optional desk number',
    concepts: ['Optional parameters', 'Omitted arguments', 'Default values'],
    explain: 'An optional parameter is an input you can leave out when you call a function. A badge printer can print a visitor code before a desk is assigned and include the desk once it is known.',
    guide: [
      'A blank space on a form means the visitor can check in without choosing a desk. In desk?: number the question mark marks that input as optional.',
      'If a call leaves the argument out, the function reads undefined. The expression desk ?? "pending" supplies a label when the desk is missing. A recorded zero still means desk 0.',
      'Try both calls. badge("A") gives A-pending. badge("A", 2) gives A-2. The second argument supplies the missing number.',
    ],
    task: 'Print an arrival badge followed by a second badge for desk 0. Preserve the assigned zero.',
    code: `function badge(id: string, desk?: number) {
  return id + "-" + (desk @edit "pending");
}
const guest = @input;
console.log(badge(guest) + " / " + badge(guest, 0));`,
    repair: ['||', '??', 'The || fallback also replaces zero because it acts like false. The ?? fallback preserves zero and only replaces null or undefined.'],
    hint: 'Use the two question marks that test for a missing value.',
    interview: ['What if you remove the question mark in the parameter list?', 'The first call then lacks a required second argument. Keeping it optional accurately describes the two valid calls.'],
    source: handbook + 'functions.html#optional-parameters',
  }, (guest, bad) => {
    const out = guest + '-pending / ' + guest + '-' + (bad ? 'pending' : '0');
    return output(out, [4, guest, 'Read the visitor code.'], [5, 'desk omitted', 'Call with one argument.'],
      [2, guest + '-pending', 'An omitted argument gives undefined.'], [5, 'desk = 0', 'Now supply a real desk number.'],
      [2, guest + '-' + (bad ? 'pending' : '0'), 'Check whether the chosen fallback preserves zero.'],
      [5, out, 'Print the two badges side by side.']);
  }),
  example<{ id: string; owner?: string | null }>([{ id: 'R5', owner: null }, { id: 'P2' }], {
    id: 'null-undefined', level: 'Beginner', title: 'Separate a cleared owner from an omitted field',
    concepts: ['null and undefined', 'Missing properties', 'Strict equality'],
    explain: 'JavaScript has two values commonly used for missing data. In this ticket system null means someone cleared the owner. Reading an omitted owner gives undefined, which here means the update left that field alone.',
    guide: [
      'On a change form, ticking “clear owner” and leaving the owner section empty are two different instructions. The team must agree on what each instruction means.',
      'owner?: string | null allows the field to be absent, contain text or hold null. The vertical bar means either type. With strict checks enabled, reading the field may also give undefined.',
      'The comparison owner === null is true only for null. The expression test ? "clear" : "keep" chooses clear if the test passes. These sample updates cover just the two missing-data cases.',
    ],
    task: 'Print clear only for the explicit removal. Keep the previous owner when the field was omitted.',
    code: `const change: { id: string; owner?: string | null } = @input;
const action = change.owner === @edit ? "clear" : "keep";
console.log(change.id + " " + action);`,
    repair: ['undefined', 'null', 'The comparison to undefined clears an untouched field. Test explicitly for null to recognise the removal instruction.'],
    hint: 'Choose the value the team assigned to an explicit removal.',
    interview: ['Does null always mean clear?', 'No. The application contract decides. If a text owner is also allowed, add a third branch to replace the previous owner.'],
    source: handbook + 'everyday-types.html#null-and-undefined',
  }, (change, bad) => {
    const action = change.owner === (bad ? undefined : null) ? 'clear' : 'keep';
    const result = change.id + ' ' + action;
    return output(result, [1, show(change), 'Read the update and look for the owner field.'],
      [2, action, 'Distinguish an explicit null from the value of an absent field.'],
      [3, result, 'Print the ticket and the decision.']);
  }),
  example([{ id: 'A17', owner: 'Mira' }, { id: 'B38', owner: 'Luis' }], {
    id: 'interfaces', level: 'Intermediate', title: 'Define an object contract',
    concepts: ['interface', 'Structural typing', 'Optional properties', 'readonly'],
    explain: 'An interface is a checklist for a record. It tells TypeScript which named fields a program needs, what values fit and which fields may be missing.',
    guide: [
      'For a ticket, id: string requires a text ID. Marking id as readonly stops checked code from assigning a new ID through this interface.',
      'The ? in owner?: string lets a ticket arrive without an owner. In { id: "T5" }, reading owner gives undefined. The ?? operator then supplies "unassigned".',
      'Add owner: "Ana" and the label becomes "Ana". TypeScript checks the available fields and their types. This is called structural typing.',
    ],
    task: 'Show the ticket owner when known and the word unassigned otherwise. Keep the internal identifier off the contact label.',
    code: `interface Ticket { readonly id: string; owner?: string }
const ticket: Ticket = @input;
const contact = ticket.@edit ?? "unassigned";
console.log(contact);`,
    repair: ['id', 'owner', 'The ID always exists and would hide the fallback. Read the optional owner field instead.'],
    hint: 'Use the field with a question mark in its declaration.',
    interview: ['Does readonly freeze a ticket at runtime?', 'No. It restricts assignments through the typed reference. JavaScript still has an ordinary object.'],
    source: handbook + 'objects.html#property-modifiers',
  }, (ticket, bad) => output(bad ? ticket.id : ticket.owner,
    [1, 'Ticket · id required, owner optional', 'This declaration guides the compiler and creates no ticket itself.'],
    [2, 'ticket = ' + show(ticket), 'Both fields have string values here.'],
    [3, 'contact = ' + (bad ? ticket.id : ticket.owner), 'The selected property is present, so the fallback is skipped.'])),

  example(['open', 'closed'], {
    id: 'literal-unions', level: 'Intermediate', title: 'Restrict choices to exact labels',
    concepts: ['Literal types', 'Union types', 'Strict equality', 'Conditional operator'],
    explain: 'When only a few status labels are allowed, you can list their exact spellings. This helps catch a typo before it changes how the program behaves.',
    guide: [
      'A literal type such as "on" allows that exact value. A union such as "on" | "off" allows either one.',
      'The strict equality test === checks for a match without converting the values. If power is "off", power === "on" is false.',
      'The conditional operator gives two choices. In power === "on" ? "running" : "stopped", a true check picks the first and a false check picks the second. The result here is "stopped".',
    ],
    task: 'Agents can edit open cases. A closed case must show the lock message.',
    code: `type Status = "open" | "closed";
function modeFor(statusValue: Status) {
  return statusValue @edit "open" ? "edit" : "locked";
}
console.log(modeFor(@input));`,
    repair: ['!==', '===', 'Inequality routes closed cases to the editing screen. Check for an exact match before choosing the first answer.'],
    hint: 'Use the three-character strict equality operator.',
    interview: ['Would adding a new status automatically create a new screen?', 'No. The type controls allowed values. The program still needs explicit handling for any new behaviour.'],
    source: handbook + 'everyday-types.html#literal-types',
  }, (status, bad) => {
    const canEdit = bad ? status !== 'open' : status === 'open';
    return output(canEdit ? 'edit' : 'locked', [1, 'Status = "open" | "closed"', 'The compiler accepts exactly these labels.'],
      [5, 'statusValue = ' + show(status), 'One actual label is stored.'],
      [3, 'condition = ' + canEdit, 'A true comparison selects edit. The alternative selects locked.']);
  }),

  example<string | number>(['  priority ', 42], {
    id: 'unknown', level: 'Intermediate', title: 'Check an unknown value before using it',
    concepts: ['unknown', 'typeof', 'Narrowing', 'Runtime validation'],
    explain: 'An unfamiliar value needs a check before you use it. The type unknown lets a program receive any value while keeping unsafe operations out of the code.',
    guide: [
      'The typeof operator reports a value’s kind while the program runs. For "  new  " it reports "string". For 9 it reports "number". This is a runtime check.',
      'A check like typeof value === "string" is called a type guard. Inside the matching branch TypeScript treats value as text. This is narrowing.',
      'Now trim() can turn "  new  " into "new". The number 9 goes to the other branch, where the program can print "invalid" safely.',
    ],
    alternatives: ['\'string\''],
    task: 'Clean a text tag. Show invalid for a number. Both cases must compile with strict checks.',
    code: `const incoming: unknown = @input;
if (typeof incoming === @edit) {
  console.log(incoming.trim());
} else {
  console.log("invalid");
}`,
    repair: ['"number"', '"string"', 'The number guard makes incoming a number inside the branch. Numbers do not have trim, so compilation stops before either input runs.'],
    hint: 'Use the quoted result of typeof for text.',
    interview: ['Why avoid writing incoming as string with a type assertion?', 'An assertion changes what the compiler believes. It never converts or validates the value at runtime.'],
    source: handbook + 'narrowing.html#typeof-type-guards',
  }, (incoming, bad) => {
    if (bad) return output('Type error: trim on number',
      [2, 'type inside if = number', 'The compiler follows the guard before running the program.'],
      [3, 'trim unavailable', 'The branch fails checking even for a sample that would have skipped it.']);
    const isText = typeof incoming === 'string';
    return output(isText ? incoming.trim() : 'invalid',
      [1, 'incoming = ' + show(incoming), 'The declaration provides no guarantee about the input.'],
      [2, 'typeof = ' + typeof incoming, 'Only a string may enter the trim branch.'],
      [isText ? 3 : 5, isText ? incoming.trim() : 'invalid', isText ? 'Remove surrounding spaces.' : 'Reject the value without calling a text method.']);
  }),

  example(['Parcel', 'Voucher'], {
    id: 'classes', level: 'Intermediate', title: 'Protect the state of each instance',
    concepts: ['Class', 'Constructor', 'Private field', 'Methods', 'Encapsulation'],
    explain: 'A class is a plan for making objects that each remember their own data. Every object made from the plan is a separate instance.',
    guide: [
      'new Label("Crate") makes one label. Its setup function, the constructor, saves "Crate" in kind because the input has the private keyword.',
      'The field #scans starts at 0 on each label. The # makes it private to the class even when the program runs.',
      'A method is a function on an object. Inside scan(), this means the label being scanned. Adding 1 with += changes only that label’s counter.',
      'After two scans, read() joins the pieces into "Crate-2". Letting methods control access to a private counter is called encapsulation.',
    ],
    alternatives: ['1.0'],
    task: 'Create a display label for a new consignment. The ticket counter must advance once per scan and start at zero on each instance.',
    code: `class Label {
  #scans = 0;
  constructor(private kind: string) {}
  scan() { this.#scans += @edit; }
  read() { return this.kind + "-" + this.#scans; }
}
const label = new Label(@input);
label.scan();
console.log(label.read());`,
    repair: ['2', '1', 'The scan method adds two units per call. Each physical scan should increase only this object’s counter by one.'],
    hint: 'What number does a single scan contribute?',
    interview: ['How is #scans different from private kind?', 'The # field has runtime privacy in JavaScript. TypeScript private is enforced by the compiler. The constructor parameter property also creates and assigns kind.'],
    source: handbook + 'classes.html#member-visibility',
  }, (kind, bad) => {
    const scans = bad ? 2 : 1;
    return output(kind + '-' + scans, [7, 'kind = ' + kind + ' · #scans = 0', 'new creates a fresh counter and assigns the constructor argument.'],
      [8, 'label.scan()', 'Call the method on this instance.'],
      [4, '#scans = ' + scans, 'Add the configured increment to the private count.'],
      [5, kind + '-' + scans, 'The read method builds a public label without exposing a writable count.']);
  }),

  example([10, 24], {
    id: 'overriding', level: 'Intermediate', title: 'Override inherited behaviour',
    concepts: ['Inheritance', 'extends', 'override', 'Polymorphism', 'super'],
    explain: 'You can give a special kind of delivery its own price rule while still using the standard calculation. Reusing a parent class this way is called inheritance.',
    guide: [
      'Express extends Rate means Express starts with the behaviour of Rate. The override keyword tells TypeScript to check that the parent has a matching method.',
      'Calling super.fee(8) inside Express runs the parent’s calculation and returns 8. An extra charge of 3 brings that to 11.',
      'The same call rate.fee(8) gives 8 for an ordinary Rate and 11 for an Express object. A common call working differently for different objects is called polymorphism.',
    ],
    task: 'Express delivery costs the base fee plus three. Keep the general rate type and use its original calculation inside the express method.',
    code: `class Rate {
  fee(base: number) { return base; }
}
class Express extends Rate {
  override fee(base: number) {
    return super.fee(base) @edit 3;
  }
}
const rate: Rate = new Express();
console.log(rate.fee(@input));`,
    repair: ['-', '+', 'Subtraction treats a surcharge as a discount. Add it to the result of the parent method.'],
    hint: 'Choose the arithmetic operator that increases a price.',
    interview: ['What does the override keyword protect against?', 'It asks TypeScript to verify a matching base member exists. A renamed parent method can otherwise leave an unintended separate method.'],
    source: handbook + 'classes.html#overriding-methods',
  }, (base, bad) => output(base + (bad ? -3 : 3),
    [9, 'rate → Express', 'The reference has type Rate but points at an Express instance.'],
    [10, 'base = ' + base, 'Calling fee selects Express.fee.'],
    [2, 'parent result = ' + base, 'super.fee invokes the base implementation.'],
    [6, 'fee = ' + (base + (bad ? -3 : 3)), 'The subclass adjusts the base fee before the caller prints it.'])),

  example<number | string>([4, ' ab12 '], {
    id: 'overloads', level: 'Intermediate', title: 'Describe two call patterns with overloads',
    concepts: ['Overload signatures', 'Implementation signature', 'Return types', 'Type guards'],
    explain: 'One function can accept several kinds of input and promise a particular result type for each. This is called overloading.',
    guide: [
      'A signature describes a function’s inputs and result. The first two lines are overload signatures. One promises number in and number out. The other promises text in and text out.',
      'The third line is the implementation signature. Both calls use the same set of instructions below it.',
      'The typeof check is a type guard. It chooses which operation is safe. For 7, multiplying by 2 gives 14. For " xy ", trim() gives "xy".',
      'JSON.stringify converts each result to text for display. The text result has visible quotes, while the number appears without them.',
    ],
    alternatives: [
      'typeof key === \'number\' ? key * 2 : key.trim()',
      'typeof key === "string" ? key.trim() : key * 2',
      'typeof key === \'string\' ? key.trim() : key * 2',
      'typeof key === "number" ? key + key : key.trim()',
      'typeof key === "number" ? 2 * key : key.trim()',
    ],
    task: 'Clean an imported record key. Double a number or trim text. Return the same kind of value the caller supplied.',
    code: `function normalise(key: number): number;
function normalise(key: string): string;
function normalise(key: number | string) {
  return @edit;
}
console.log(JSON.stringify(normalise(@input)));`,
    repair: ['key', 'typeof key === "number" ? key * 2 : key.trim()', 'The original value satisfies the return types but skips both transformations. The runtime branch must implement the desired behaviour.'],
    hint: 'Use typeof key, a strict equality check and a conditional expression. Put the numeric branch first.',
    interview: ['How does overloading differ from overriding?', 'Overloads describe several ways to call the same implementation. An override supplies a different implementation in a subclass.'],
    source: handbook + 'functions.html#function-overloads',
  }, (key, bad) => {
    const result = bad ? key : typeof key === 'number' ? key * 2 : key.trim();
    return output(show(result), [typeof key === 'number' ? 1 : 2, 'return type = ' + typeof key, 'The compiler selects the matching signature.'],
      [6, 'key = ' + show(key), 'The call passes one argument to the shared implementation.'],
      [4, 'return ' + show(result), bad ? 'The original input passes straight through.' : 'Use the actual value type to select a transformation.']);
  }),

  example([['T81', 'T45'], [18, 49]], {
    id: 'generics', level: 'Intermediate', title: 'Reuse an algorithm without losing its type',
    concepts: ['Generic function', 'Type parameter', 'Type inference', 'Tuple positions'],
    explain: 'A generic function can reuse the same instructions for different types. Here you always want the latest item, whether the pair contains two labels or two numbers.',
    guide: [
      'In latest<T>, T stands for a type. It is called a type parameter. The pair [T, T] has two positions and the final : T promises a result of that type.',
      'With [5, 11], TypeScript works out that T is number. This is type inference. Position 0 holds 5 and position 1 holds 11.',
      'For ["A", "B"], T becomes string. Selecting the same second position returns "B" without converting it.',
    ],
    task: 'A pair contains the previous entry followed by the latest entry. Return the latest one without converting it.',
    code: `function latest<T>(pair: [T, T]): T {
  return pair[@edit];
}
console.log(latest(@input));`,
    repair: ['0', '1', 'Both positions have type T. Choosing zero compiles but returns the earlier value. Select the second position.'],
    hint: 'The second element follows position zero.',
    interview: ['Why use a tuple here rather than T[]?', 'The fixed pair guarantees the expected positions exist in checked code. An arbitrary array may be empty.'],
    source: handbook + 'generics.html',
  }, (pair, bad) => {
    const value = pair[bad ? 0 : 1]!;
    return output(value, [1, 'T inferred as ' + typeof value, 'TypeScript checks both positions against the same inferred element type.'],
      [4, 'pair = ' + show(pair), 'Pass the two entries to the same runtime function.'],
      [2, 'returned ' + show(value), 'The index decides which entry reaches the caller.']);
  }),


  example([2, 4], {
    id: 'recursion', level: 'Intermediate', title: 'Count seats in a stepped display area',
    concepts: ['Recursion', 'Base case', 'Recursive call', 'Call stack', 'Return type'],
    explain: 'Recursion means a function calls itself to solve a smaller version of the same problem. Imagine a display with one seat in the first row, two in the second and so on. Count the last row, then ask for the total in the rows before it.',
    guide: [
      'A base case gives an answer without another call. For zero rows we have zero seats. Read if (rows === 0) return 0; as “if there are no rows, send back zero and stop this call”.',
      'A recursive call asks the same function for a smaller answer. With three rows, seats(3) needs 3 + seats(2). Next, seats(2) needs 2 + seats(1). Finally, seats(1) needs 1 + seats(0).',
      'The call stack keeps track of unfinished calls. The last call returns first. Starting at zero, the totals come back as 1, then 3, then 6. The : number after the closing parenthesis tells TypeScript what each call returns.',
      'Use small, nonnegative whole row counts here. A negative count would keep moving away from zero. Even a valid but very deep chain of calls can exhaust the stack.',
    ],
    task: 'Row number n has exactly n seats. Print the total for all rows, with no seat counted for an empty display.',
    code: `function seats(rows: number): number {
  if (rows === 0) return @edit;
  return rows + seats(rows - 1);
}
console.log(seats(@input));`,
    repair: ['1', '0', 'Returning one for an empty display adds a spare seat to every total. Start at zero so only actual rows contribute.'],
    hint: 'Check the answer for seats(0) before adding any rows.',
    interview: ['Why would subtracting two rows per call be unsafe here?', 'It would skip every other row. Starting from an odd count, it would also skip zero and keep going below it. Each step must account for the right seats and eventually reach the stopping condition.'],
    source: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions#recursion',
  }, (rows, bad) => {
    const steps: Moment[] = [[5, 'seats(' + rows + ')', 'The console must wait for the function to return a total.']];
    function count(n: number): number {
      if (n === 0) {
        const base = bad ? 1 : 0;
        steps.push([2, 'seats(0) returns ' + base, bad ? 'The stopping case counts one seat in an empty display.' : 'No rows remain. Return zero without another call.']);
        return base;
      }
      steps.push([3, 'seats(' + n + ') = ' + n + ' + seats(' + (n - 1) + ')', 'The row count is above zero. Keep this row on the stack while counting the earlier rows.']);
      const earlier = count(n - 1);
      steps.push([3, 'seats(' + n + ') = ' + n + ' + ' + earlier + ' = ' + (n + earlier), 'Resume the waiting call and add this row to the returned total.']);
      return n + earlier;
    }
    const total = count(rows);
    return output(total, ...steps, [5, String(total), 'The first call has returned. Print the complete seat count.']);
  }),

  example([3, 6], {
    id: 'step-debugging', level: 'Intermediate', title: 'Find where a print bill goes wrong',
    concepts: ['Debugging', 'Breakpoint', 'debugger', 'Step over', 'Inspect variables', 'Node.js debugger'],
    explain: 'Debugging means finding the cause of unexpected behaviour. A debugger lets you pause a running program and inspect its values. On a print bill, checking the amount before and after a setup fee helps you locate the first incorrect calculation.',
    guide: [
      'Start with a bill you can check by hand. Two prints at four units each cost eight. With a setup fee of three, the customer owes eleven. In code, * multiplies and + adds.',
      'A breakpoint is a place where execution pauses for inspection. The statement debugger; asks an attached debugger to pause there. An ordinary run without a debugger continues through it. The guided steps simulate the inspection.',
      'To try it locally, save the program as bill.ts. Run npx tsc bill.ts --strict --target ES2022 --module commonjs --noEmitOnError. After a successful build, start the Node debugger with node inspect bill.js. At the initial pause, use cont to continue to the debugger statement.',
      'Use exec subtotal to inspect the amount. The command next steps over one line. Repeat until paused on the console.log line, then use exec total. The highlighted line is about to run. Use cont to finish.',
      'If the subtotal is eight but the bill is five, the mistake happened after multiplication. Look for a fee being taken away.',
    ],
    task: 'Check the subtotal for four units per print. Add the setup fee of three once per bill and show the final amount.',
    code: `const prints = @input;
const subtotal = prints * 4;
debugger;
const total = subtotal @edit 3;
console.log(total);`,
    repair: ['-', '+', 'The subtotal already covers every print. Subtracting three gives a discount. Add the setup fee once to the entire subtotal.'],
    hint: 'At the pause, compare the subtotal with the expected total. Which sign makes the next value larger?',
    interview: ['Why wait until the console line to inspect total?', 'A debugger pauses before the highlighted instruction runs. At the calculation line, total has yet to receive its value. Stepping over that line lets you inspect the result before it prints.'],
    source: 'https://nodejs.org/api/debugger.html',
  }, (prints, bad) => {
    const subtotal = prints * 4;
    const total = subtotal + (bad ? -3 : 3);
    return output(total,
      [1, 'prints = ' + prints, 'Read the number of prints on the order.'],
      [2, 'subtotal = ' + prints + ' × 4 = ' + subtotal, 'Calculate the cost of the prints before the fee.'],
      [3, 'subtotal = ' + subtotal, 'An attached debugger can inspect this value here. The fee calculation is still ahead.'],
      [4, 'total = ' + subtotal + (bad ? ' - 3' : ' + 3') + ' = ' + total, bad ? 'Stepping over this line reveals a discount.' : 'Stepping over this line reveals the single setup fee.'],
      [5, String(total), 'Continue to print the final bill.']);
  }),

  example([{ ref: 'R17', hall: 'Oak' }, { ref: 'J82', hall: 'Elm' }], {
    id: 'intersection-types', level: 'Intermediate', title: 'Put a booking and its hall on one pass',
    concepts: ['Intersection types', 'Type aliases', 'Object properties', 'Union vs intersection'],
    explain: 'An intersection type requires one value to meet several sets of requirements at once. A booking team needs a reference on every pass. A venue team needs a hall name. An intersection lets the pass printer rely on both fields.',
    guide: [
      'A type alias gives a name to a description. For example, type Ticket = { ref: string }; describes records with a text reference. A second alias, type Venue = { hall: string };, requires a hall name.',
      'Between types, the ampersand means both requirements apply. The record { ref: "K4", hall: "Pine" } fits Ticket & Venue. With a union, Ticket | Venue, a record with just one of the fields could also qualify.',
      'Creating a type leaves the actual data unchanged. Supply both fields in the record. Reading pass.ref + " / " + pass.hall then gives K4 / Pine. The slash between quotes is part of the printed text.',
    ],
    task: 'Print the booking reference, a spaced slash and the hall name. Keep both requirements on the same pass.',
    code: `type Ticket = { ref: string };
type Venue = { hall: string };
type Pass = Ticket & Venue;
const pass: Pass = @input;
console.log(pass.ref + " / " + pass.@edit);`,
    repair: ['ref', 'hall', 'Both fields contain text, so the checker allows either. Repeating the reference leaves visitors without a destination. Read the property required by Venue.'],
    hint: 'The first part already shows the reference. Find the field name introduced by the second type.',
    interview: ['Would Ticket & Venue combine two separate records for the printer?', 'An intersection describes the fields one value must supply. It creates no record at runtime. You still need to build a pass from the correct booking and venue data.'],
    source: handbook + 'objects.html#intersection-types',
  }, (pass, bad) => output(pass.ref + ' / ' + (bad ? pass.ref : pass.hall),
    [1, 'Ticket requires ref', 'The booking reference must be text.'],
    [2, 'Venue requires hall', 'The destination must also be text.'],
    [3, 'Pass = Ticket & Venue', 'The checker now requires both fields on each pass.'],
    [4, 'pass = ' + show(pass), 'This record supplies both required values.'],
    [5, pass.ref + ' / ' + (bad ? pass.ref : pass.hall), bad ? 'Both lookups read the booking reference.' : 'Read the reference first and the hall second.'])),

  example<string | number>(['east', 47], {
    id: 'type-assertions', level: 'Intermediate', title: 'Check imported labels before printing',
    concepts: ['Type assertions', 'as', 'unknown', 'Type guard', 'Runtime validation', 'Type erasure'],
    explain: 'A type assertion tells the checker to treat a value as a particular type. It performs no validation or conversion when the program runs. With labels from another system, check the actual value before using text operations.',
    guide: [
      'Start with an unknown value, meaning the program has no guarantee about its kind. In const value: unknown = 12; the stored value is a number. Writing value as string asks the checker to treat it as text. The compiler removes the assertion, so typeof still reports "number" at runtime.',
      'A type guard examines the value while the program runs. The test typeof value === "string" succeeds for "west". Inside that branch, value.toUpperCase() safely gives "WEST".',
      'With 12 the check fails, so the function returns "invalid" without calling a text method. This rule accepts any string. A real stock system might also need a list of permitted labels.',
    ],
    task: 'Use the supplied check to print uppercase text or the word invalid for a number. Compare the value that reaches the console in both cases.',
    code: `function labelFor(value: unknown): string {
  if (typeof value === "string") return value.toUpperCase();
  return "invalid";
}
const incoming: unknown = @input;
const label = @edit;
console.log(label);`,
    repair: ['incoming as string', 'labelFor(incoming)', 'The assertion disappears when TypeScript writes JavaScript. Call the function so the running program checks the value and applies the label rule.'],
    hint: 'Call the function declared on line one with the unmodified incoming value inside parentheses.',
    interview: ['Why might an asserted number still reach the printer as a number?', 'An assertion changes what the checker assumes about a value. The generated JavaScript still receives the original number. Test its type before accepting it or calling a text method.'],
    source: handbook + 'everyday-types.html#type-assertions',
  }, (incoming, bad) => {
    const steps: Moment[] = [[5, 'incoming = ' + show(incoming), 'Keep the imported value as received. The annotation leaves its kind open.']];
    if (bad) return output(incoming, ...steps,
      [6, 'label = ' + show(incoming), 'The compiler removes as string. No call to labelFor occurs.'],
      [7, String(incoming), 'The console receives the original value without a check or case change.']);
    const isText = typeof incoming === 'string';
    const label = isText ? incoming.toUpperCase() : 'invalid';
    steps.push([6, 'labelFor(' + show(incoming) + ')', 'Call the checking function with the imported value.'],
      [2, 'typeof value = ' + typeof incoming, isText ? 'The guard succeeds. Return uppercase text.' : 'The guard fails. Skip the text method.']);
    if (!isText) steps.push([3, 'return "invalid"', 'A number reaches the fallback return.']);
    return output(label, ...steps,
      [6, 'label = ' + show(label), 'Store the text returned by the function.'],
      [7, label, 'Print the checked label.']);
  }),

  example([2, 4], {
    id: 'abstract-classes', level: 'Intermediate', title: 'Reuse a packing label across pallet sizes',
    concepts: ['Abstract classes', 'Abstract methods', 'Inheritance', 'extends', 'override', 'Polymorphism'],
    explain: 'An abstract class is a shared plan with some details left for a more specific class to supply. A warehouse can share one label format across packing plans while each plan decides how many cartons fit on its pallets.',
    guide: [
      'A method is an action on an object. The declaration abstract cartons(pallets: number): number; says a packing plan must take a pallet count and return a carton count. The semicolon ends the declaration without a calculation.',
      'A concrete class is complete enough to create an object with new. The word extends gives it the shared methods of its parent. The override keyword tells the checker that its cartons method should match the parent declaration.',
      'Inside the shared label method, this refers to the actual packing plan. Suppose a small plan carries four cartons on each pallet. Calling this.cartons(3) runs that plan’s calculation, 3 * 4. The shared method then joins 12 with " cartons" to make the label.',
      'TypeScript rejects new PackingPlan() because the base class is abstract. A completed plan such as BulkPlan can supply the missing calculation and reuse the label.',
    ],
    task: 'A bulk pallet carries six cartons. Print the number of cartons on all full pallets followed by the word cartons, using the shared format.',
    code: `abstract class PackingPlan {
  abstract cartons(pallets: number): number;
  label(pallets: number) {
    return this.cartons(pallets) + " cartons";
  }
}
class BulkPlan extends PackingPlan {
  override cartons(pallets: number) { return pallets @edit 6; }
}
const plan: PackingPlan = new BulkPlan();
console.log(plan.label(@input));`,
    repair: ['+', '*', 'Adding six to a pallet count mixes two different units. Each pallet holds six cartons, so multiply the number of pallets by six.'],
    hint: 'Which arithmetic sign repeats a group of six for each pallet?',
    interview: ['Where would you put a new rule for pallets that carry eight cartons?', 'Create another concrete class extending PackingPlan. Give its cartons method the eight-per-pallet calculation. Both plans can still use the same label method.'],
    source: handbook + 'classes.html#abstract-classes-and-members',
  }, (pallets, bad) => {
    const cartons = bad ? pallets + 6 : pallets * 6;
    const label = cartons + ' cartons';
    return output(label,
      [2, 'cartons must return a number', 'The checker requires each concrete packing plan to supply this method.'],
      [10, 'plan = new BulkPlan()', 'Create the completed bulk plan and refer to it through the shared type.'],
      [11, 'pallets = ' + pallets, 'Call the inherited label method with the pallet count.'],
      [4, 'this.cartons(' + pallets + ')', 'The current object is a BulkPlan. Use its calculation.'],
      [8, 'cartons = ' + cartons, bad ? 'Adding six counts the pallet number as extra cartons.' : 'Multiply the number of full pallets by six.'],
      [4, 'return ' + show(label), 'The shared method attaches the unit and returns the label.'],
      [11, label, 'Print the complete packing label.']);
  }),

  example([[8], [23, 0]], {
    id: 'tsconfig', level: 'Intermediate', title: 'Set up project checks for delivery charges',
    concepts: ['tsconfig.json', 'Compiler options', 'tsc -p', 'strict', 'noUncheckedIndexedAccess', 'noEmitOnError', 'Nullish coalescing'],
    explain: 'A TypeScript project can keep its source file list and compiler settings in tsconfig.json. That lets everyone check the same code with the same rules. A useful extra check asks what should happen when a row has a price but no delivery charge.',
    guide: [
      'The first number in a row is the price. The second is the fee. With no second number, reading row[1] gives undefined. A missing fee costs four. An explicit zero means free delivery.',
      'Two question marks choose a fallback for null or undefined. For [12], row[1] ?? 4 gives 4 and the total is 16. For [12, 0] the fee stays zero and the total is 12. The operator || also replaces zero, which would charge too much.',
      'To try the project locally, save the example as delivery.ts. Create a second file called tsconfig.json beside it. JSON uses braces for groups, colons to pair settings with values and brackets for a list. Save this line in the settings file only.',
      '{"compilerOptions":{"strict":true,"noUncheckedIndexedAccess":true,"noEmitOnError":true,"target":"ES2022","module":"commonjs"},"files":["delivery.ts"]}',
      'The files list selects the source. The target and module settings choose the JavaScript version and file format. Alongside strict checks, noUncheckedIndexedAccess includes undefined when reading a position that could be absent. With noEmitOnError, errors prevent a fresh JavaScript file.',
      'In TypeScript 5.9, run npx tsc -p . to use the project in the current folder. The dot means this folder. Supplying an explicit file as in npx tsc delivery.ts ignores tsconfig.json. Use one approach per command. After a successful project build, run node delivery.js.',
    ],
    task: 'Use a default delivery fee of four only when the fee is missing. Print the total for the order with a missing fee and for the one with free delivery.',
    code: `const row: number[] = @input;
const price = row[0] ?? 0;
const fee = @edit;
console.log(price + fee);`,
    repair: ['row[0] ?? 4', 'row[1] ?? 4', 'Reading position zero bills the price twice. Position one holds the fee. The fallback supplies four when that position is absent and keeps zero when delivery is free.'],
    alternatives: ['(row[1] ?? 4)', 'row.at(1) ?? 4'],
    hint: 'Start counting positions at zero. Which position could be missing from a one-number row?',
    interview: ['Why might a teammate see fewer warnings when checking the same file?', 'Check the compiler version and command first. In TypeScript 5.9 an explicit source filename bypasses the project settings. Run npx tsc -p . from the project folder and compare the results.'],
    source: 'https://www.typescriptlang.org/docs/handbook/tsconfig-json.html',
  }, (row, bad) => {
    const price = row[0] ?? 0;
    const fee = row[bad ? 0 : 1] ?? 4;
    return output(price + fee,
      [1, 'row = ' + show(row), 'The array type permits different lengths. The project settings ask the checker to account for missing positions.'],
      [2, 'price = ' + price, 'Position zero holds the price, so its fallback is skipped.'],
      [3, 'fee = ' + fee, bad ? 'Position zero repeats the price as a delivery fee.' : row[1] === undefined ? 'There is no second entry. Use the standard charge of four.' : 'The second position exists. Zero is a valid fee.'],
      [4, String(price + fee), 'Add the selected fee to the price and print the bill.']);
  }),

  example<{ kind: 'ready'; file: string } | { kind: 'failed'; reason: string }>(
    [{ kind: 'ready', file: 'daily.csv' }, { kind: 'failed', reason: 'timeout' }], {
      id: 'exhaustive', level: 'Advanced', title: 'Handle every possible report state',
      concepts: ['Discriminated unions', 'switch', 'Exhaustiveness', 'never'],
      explain: 'A report can succeed or fail. If the program has a plan for each result, TypeScript can warn you when a new possibility needs attention.',
      guide: [
        'Each result has a tag called kind. A ready report includes a file. A failed report includes a reason. A set of alternatives with a distinguishing tag is called a discriminated union.',
        'switch reads the tag and jumps to the matching case. For { kind: "failed", reason: "no space" }, the function returns "no space".',
        'Once every case returns, no value should reach default. That complete coverage is called exhaustiveness. The type never means no possible value.',
        'Add a new kind such as "queued" without a matching case and the assignment to never fails. You know where to add the missing behaviour.',
      ],
      alternatives: ['\'failed\''],
      task: 'Print the filename on success or the reason on failure. Keep the compiler check that catches newly introduced states.',
      code: `type ReportState = {kind: "ready"; file: string}
  | {kind: "failed"; reason: string};
function describeReport(report: ReportState) {
  switch (report.kind) {
    case "ready": return report.file;
    case @edit: return report.reason;
    default: { const missing: never = report; return missing; }
  }
}
console.log(describeReport(@input));`,
      repair: ['"error"', '"failed"', 'The label error is absent from the declared union. TypeScript rejects the impossible case and still sees a possible failed report in default.'],
      hint: 'Copy the second variant’s exact kind, including its quotation marks.',
      interview: ['What would happen if the API added a queued variant to ReportState?', 'The default branch would receive a queued value. Its assignment to never would fail until you handled the new case. External data still needs runtime checks.'],
      source: handbook + 'narrowing.html#exhaustiveness-checking',
    }, (report, bad) => {
      if (bad) return output('Type error: unmatched report state',
        [6, '"error" outside ReportState', 'The second label cannot match either declared member.'],
        [7, 'remaining kind = "failed"', 'A possible value cannot be assigned to never. No JavaScript runs.']);
      const ready = report.kind === 'ready';
      const detail = ready ? report.file : report.reason;
      return output(detail, [10, 'report = ' + show(report), 'Send one complete state into the function.'],
        [4, 'kind = ' + report.kind, 'The switch distinguishes the two shapes.'],
        [ready ? 5 : 6, 'result = ' + detail, 'Only the selected branch can read this field. The default branch stays unreachable.']);
    }),

  example([{ stock: 18, sold: 5 }, { stock: 30, sold: 7 }], {
    id: 'keyof', level: 'Advanced', title: 'Limit lookups to real object keys',
    concepts: ['keyof', 'Generic constraints', 'Indexed access types'],
    explain: 'A field name can be an input to a function. TypeScript can check that the requested name really belongs to the record before the lookup runs.',
    guide: [
      'For a row like { stock: 9, sold: 2 }, keyof gives the allowed names "stock" and "sold".',
      'In K extends keyof T, T describes the row. K must be one of its keys. This rule is called a generic constraint.',
      'The notation T[K] tells the checker the type of the selected field. It is called an indexed access type. At runtime, row["stock"] retrieves the number 9.',
    ],
    alternatives: ['\'stock\''],
    task: 'A stock counter needs the available units. Keep the reusable reader and ask for the right field.',
    code: `function readField<T, K extends keyof T>(row: T, key: K): T[K] {
  return row[key];
}
const row = @input;
console.log(readField(row, @edit));`,
    repair: ['"sold"', '"stock"', 'Both keys exist, so both compile. Sold units answer a different question from current inventory.'],
    hint: 'Name the property that records available inventory as a quoted string.',
    interview: ['What if the caller supplies "stocks"?', 'For this row the key must be stock or sold. The compiler flags a misspelling before execution.'],
    source: handbook + 'generics.html#using-type-parameters-in-generic-constraints',
  }, (row, bad) => {
    const key = bad ? 'sold' : 'stock';
    return output(row[key], [4, 'row = ' + show(row), 'TypeScript learns the two available names from this object.'],
      [5, 'key = ' + key, 'The key belongs to the permitted set.'],
      [2, 'row[key] = ' + row[key], 'The brackets use the value of key to read a number.']);
  }),

  example([{ code: 'QA', priority: 4 }, { code: 'HR', priority: 8 }], {
    id: 'utility-types', level: 'Advanced', title: 'Apply a partial update safely',
    concepts: ['Partial', 'Pick', 'Object spread', 'Optional fields'],
    explain: 'An update often changes just one field. TypeScript can use an existing record type to describe which edits you accept.',
    guide: [
      'Pick<Ticket, "priority"> selects only the priority field for the update type. Partial makes that field optional, so an empty update also fits.',
      'An update object is often called a patch. Start with { code: "IT", priority: 2 } and a patch of { priority: 6 }.',
      'The three dots in ...original copy the record’s fields into a new object. This is object spread. Copy the patch next. Its priority wins because it comes last. The new label is "IT-6".',
    ],
    alternatives: ['...original, ...patch,'],
    task: 'Each ticket receives an urgent priority of 10. Merge the patch without losing the ticket code or changing the original.',
    code: `type Ticket = { code: string; priority: number };
type Patch = Partial<Pick<Ticket, "priority">>;
const original: Ticket = @input;
const patch: Patch = { priority: 10 };
const updated = { @edit };
console.log(updated.code + "-" + updated.priority);`,
    repair: ['...patch, ...original', '...original, ...patch', 'A later property replaces an earlier one. Spreading the original last undoes the update.'],
    hint: 'Use both spreads. Copy original first and apply patch last.',
    interview: ['Does Pick remove unwanted properties at runtime?', 'No. It changes the declared shape only. Build an explicit allowlisted object before sending fields outside a system.'],
    source: 'https://www.typescriptlang.org/docs/handbook/utility-types.html#partialtype',
  }, (item, bad) => {
    const priority = bad ? item.priority : 10;
    return output(item.code + '-' + priority, [3, 'original = ' + show(item), 'The existing object remains available.'],
      [4, 'patch.priority = 10', 'The patch contains only the intended change.'],
      [5, 'updated.priority = ' + priority, bad ? 'The last copy restores the previous value.' : 'The patch replaces the priority in the new object.'],
      [6, item.code + '-' + priority, 'Format the preserved code together with the final priority.']);
  }),

  example(['draft', 'paid'], {
    id: 'mapped-types', level: 'Advanced', title: 'Require a label for every status',
    concepts: ['Mapped types', 'Key unions', 'Record', 'Lookup tables'],
    explain: 'A lookup table pairs a short code with a readable label. TypeScript can check that every allowed code has a label before you display the table.',
    guide: [
      'List the keys as "open" | "done". This is a key union. It means a key may be either of those two labels.',
      'A mapped type like { [K in Stage]: string } requires a piece of text for every key in Stage. Record<Stage, string> is a shorter way to express that requirement.',
      'For the example table { open: "Active", done: "Complete" }, a key of "done" looks up "Complete". Leaving out done would fail the type check.',
    ],
    task: 'Display the human-readable label that belongs to the current invoice stage. Missing stage names must be caught during type checking.',
    code: `type Stage = "draft" | "paid";
type Labels = { [K in Stage]: string };
const labels: Labels = { draft: "In progress", paid: "Settled" };
function labelFor(stage: Stage) {
  return labels[@edit];
}
console.log(labelFor(@input));`,
    repair: ['stage === "paid" ? "draft" : "paid"', 'stage', 'The conditional deliberately swaps the two valid keys. The incoming stage is already a safe lookup key.'],
    hint: 'Use the existing variable directly, with no quotes.',
    interview: ['Why use this instead of a general string index?', 'A fixed key set makes missing properties a compiler error. A general string index alone does not require a particular property to exist.'],
    source: handbook + 'mapped-types.html',
  }, (stage, bad) => {
    const key = bad ? (stage === 'paid' ? 'draft' : 'paid') : stage;
    const value = key === 'paid' ? 'Settled' : 'In progress';
    return output(value, [3, 'keys = draft, paid', 'Both required properties are present.'],
      [7, 'stage = ' + stage, 'Read the current invoice stage.'],
      [5, 'key = ' + key + ' · label = ' + value, 'The lookup uses the selected key exactly as given.']);
  }),

  example([['night', 'day'], ['west', 'east']], {
    id: 'conditional-types', level: 'Advanced', title: 'Infer the element type from a list',
    concepts: ['Conditional types', 'infer', 'Type queries', 'Array elements'],
    explain: 'You can work out the type of one item from the type of a list, even before picking an item. This keeps your code in step when the list type changes.',
    guide: [
      'In a type, typeof routes asks the checker for the type of routes. This is a type query. For ["north", "south", "central"] the answer is string[].',
      'T extends Array<infer U> ? U : never is a conditional type. It asks if T is an array. If yes, infer names the item type U. Here U is string. Otherwise the result is never.',
      'When the code runs, at(-1) counts back one place from the end and gives "central". An empty list gives undefined, so ?? supplies "none".',
    ],
    task: 'Select the last route in the manifest. Give the selected variable the item type derived from the manifest, and allow a missing value for empty lists.',
    code: `type Item<T> = T extends Array<infer U> ? U : never;
const routes = @input;
const route: Item<typeof routes> | undefined = routes.at(@edit);
console.log(route ?? "none");`,
    repair: ['0', '-1', 'Array.at counts a negative index back from the end. Zero always picks the first route. The element type cannot choose the right index for you.'],
    hint: 'Count one step backwards from the end using a negative index.',
    interview: ['What does Item<number[]> evaluate to?', 'The array matches Array<infer U> with U equal to number. Item<number[]> is number, while Item<boolean> is never.'],
    source: handbook + 'conditional-types.html#inferring-within-conditional-types',
  }, (routes, bad) => {
    const route = routes.at(bad ? 0 : -1) ?? 'none';
    return output(route, [1, 'Item<string[]> = string', 'The compiler infers the element type from how Item is used below.'],
      [2, 'routes = ' + show(routes), 'The runtime now has an ordinary array.'],
      [3, 'route = ' + route, bad ? 'The first element was selected.' : 'Negative one means the last available element.'],
      [4, route, 'The route exists, so the fallback is unnecessary.']);
  }),

  example(['created', 'closed'], {
    id: 'template-types', level: 'Advanced', title: 'Build predictable event names',
    concepts: ['Template literal types', 'Interpolation', 'Literal unions', 'Type checking'],
    explain: 'A shared naming rule helps two programs agree on the spelling of a message. You can describe the rule in a type and use the same pattern to make the actual text.',
    guide: [
      'Suppose Action allows "sent" | "read". This list of exact choices is a literal union.',
      'Backticks mark a template. The type `mail.${Action}` allows just "mail.sent" and "mail.read". TypeScript checks those spellings before running any code.',
      'Putting a value into ${...} is called interpolation. If action holds "sent", the running program builds "mail.sent" from `mail.${action}`.',
    ],
    task: 'Publish an event name that begins with ticket. and ends with the supplied action.',
    code: 'type Action = "created" | "closed";\ntype EventKey = `ticket.${Action}`;\nconst action: Action = @input;\nconst eventKey: EventKey = `@edit.${action}`;\nconsole.log(eventKey);',
    repair: ['tickets', 'ticket', 'The declared pattern accepts the singular prefix. Using the plural changes the entire key and fails the type check.'],
    hint: 'Match the characters before the first dot in EventKey.',
    interview: ['Will this validate arbitrary event names received from a network?', 'No. The type disappears before execution. Check the received value against permitted names before treating it as an EventKey.'],
    source: handbook + 'template-literal-types.html',
  }, (action, bad) => {
    if (bad) return output('Type error: invalid event prefix',
      [2, 'ticket.created | ticket.closed', 'Substituting each action produces two accepted strings.'],
      [4, 'tickets.' + action, 'The candidate text matches neither option. Compilation stops.']);
    return output('ticket.' + action, [2, 'ticket.created | ticket.closed', 'The compiler checks the event key against both possibilities.'],
      [3, 'action = ' + action, 'Read the action from this event.'],
      [4, 'eventKey = ticket.' + action, 'Interpolation combines the fixed text and the action.']);
  }),


  example([{ host: 'Omar', guest: 'Nila' }, { host: 'Rosa', guest: 'Ken' }], {
    id: 'structural-typing', level: 'Advanced', title: 'Put the visitor’s name on a day pass',
    concepts: ['Structural typing', 'Type compatibility', 'Interface names', 'Required properties', 'Excess property checks'],
    explain: 'Two kinds of record can work in the same place if each has the fields that place needs. TypeScript calls this structural typing. It lets one badge printer handle several record types, but you still have to choose whose badge to print.',
    guide: [
      'A printer expects a Badge with one field, name: string. Imagine a Staff record with name: "Kim" and extension: 12. A Visitor record has name: "Jo" and company: "Oak".',
      'To check whether the Staff variable fits Badge, TypeScript looks for a field called name and checks that its value is text. It does the same for Visitor. Both pass even though all three interfaces have different names.',
      'Assign the Visitor variable to a Badge variable and read its name. The printer gets Jo. The company field still exists on the original object. Through the Badge variable the checker only knows about name.',
      'A record with only fullName would fail because name is missing. A new object written directly in a Badge assignment also gets an extra check for unexpected fields. This can catch spelling mistakes. Here we pass existing variables.',
    ],
    task: 'Reception has a staff host and a visiting guest. Select the complete visitor record for the day pass and print its name.',
    code: `interface Badge { name: string }
interface Staff { name: string; extension: number }
interface Visitor { name: string; company: string }
const booking = @input;
const host: Staff = { name: booking.host, extension: 12 };
const guest: Visitor = { name: booking.guest, company: "Oak" };
const pass: Badge = @edit;
console.log(pass.name);`,
    repair: ['host', 'guest', 'The host has a text name, so the assignment passes the check. That prints the staff member’s name. Choose the Visitor variable to give the guest the pass.'],
    hint: 'Find the variable whose type includes a company. Can it supply every field in Badge?',
    interview: ['Would renaming Staff to Employee prevent the mix-up?', 'No. It would still have a text name. To restrict the printer to visitors, require a field such as role with the literal value "visitor" and give staff a different role.'],
    source: 'https://www.typescriptlang.org/docs/handbook/type-compatibility.html#starting-out',
  }, (booking, bad) => {
    const name = bad ? booking.host : booking.guest;
    return output(name,
      [1, 'Badge requires name: string', 'The checker needs one text field for the pass.'],
      [7, 'Staff and Visitor both fit Badge', 'Each source type includes name with the required type. The other fields can differ.'],
      [4, 'booking = ' + show(booking), 'The program reads the two names for this visit.'],
      [5, 'host.name = ' + show(booking.host), 'Use the host name in the staff record.'],
      [6, 'guest.name = ' + show(booking.guest), 'Use the guest name in the visitor record.'],
      [7, 'pass = ' + (bad ? 'host' : 'guest'), bad ? 'The pass now refers to the staff record for ' + name + '.' : 'The pass now refers to the visitor record for ' + name + '.'],
      [8, name, 'The printer reads the name from that record. The other person in this booking gets no pass.']);
  }),

  example([[3, 24], [7, 61]], {
    id: 'declaration-files', level: 'Advanced', title: 'Read the accepted count from a scanner',
    concepts: ['Declaration files', '.d.ts', 'Type-only imports', 'Labelled tuples', 'Module resolution'],
    explain: 'A declaration file describes the types that other code can use. Its name ends in .d.ts. A scanner supplier can use one to tell you what each position in a reading means. Your program still needs the actual readings.',
    guide: [
      'Suppose a scanner reports [2, 15]. Its documentation says two items failed inspection and fifteen passed. The type [rejected: number, accepted: number] records that order. The labels help readers. Positions still count from zero.',
      'In scanner.d.ts, export makes the type Reading available by name. The word readonly prevents checked code from overwriting a count through this tuple. The declaration supplies no measurements.',
      'In main.ts, import type asks the compiler for Reading. Finding the file behind "./scanner" is called module resolution. The compiler finds scanner.d.ts, checks the pair and removes the type-only import when it writes JavaScript.',
      'Reading position 1 in the example gives 15. Both positions contain numbers, so the compiler cannot tell which one you meant. If you try assigning [2, "15"] instead, the second value fails the number check.',
      'To try it locally, save each block under the filename after // file: in the same folder. Run npx tsc main.ts scanner.d.ts --strict --target ES2022 --module commonjs --noEmitOnError. After success run node main.js. There is no scanner.js to run.',
    ],
    task: 'Use the scanner supplier’s declaration to locate the items that passed inspection. Print only the accepted count for the dispatch team.',
    code: `// file: scanner.d.ts
export type Reading = readonly [rejected: number, accepted: number];
// file: main.ts
import type { Reading } from "./scanner";
const scan: Reading = @input;
const passed = scan[@edit];
console.log(passed);`,
    repair: ['0', '1', 'Position 0 reports rejections. The declaration puts the accepted count second, so its index is 1. The labels describe the order without changing it.'],
    hint: 'Read the two labels in scanner.d.ts from left to right. Count positions starting at zero.',
    interview: ['Why can main.js run without a scanner.js file?', 'The import requests only a type. The compiler removes that import, and main.js already contains the sample reading. Calling a real scanner function would require its implementation at runtime.'],
    source: 'https://www.typescriptlang.org/docs/handbook/2/type-declarations.html#dts-files',
  }, ([rejected = 0, accepted = 0], bad) => {
    const passed = bad ? rejected : accepted;
    return output(passed,
      [2, '0 → rejected · 1 → accepted', 'The exported tuple declares two number positions in a fixed order.'],
      [4, 'Reading from scanner.d.ts', 'The checker can use the declaration. The type-only import disappears from main.js.'],
      [5, 'scan = ' + show([rejected, accepted]), 'The running program gets its two counts from the sample.'],
      [6, 'passed = scan[' + (bad ? 0 : 1) + ']', bad ? 'Position zero holds ' + rejected + ' rejected items.' : 'Position one holds ' + accepted + ' accepted items.'],
      [7, String(passed), 'Print the selected count. The other number stays in the reading.']);
  }),

  example([{ id: 'P17', origin: 'Leeds', destination: 'York' }, { id: 'P42', origin: 'Bath', destination: 'Bristol' }], {
    id: 'module-augmentation', level: 'Advanced', title: 'Add a destination to a courier label',
    concepts: ['Module augmentation', 'Declaration merging', 'Named exports', 'Type-only imports', 'Runtime data'],
    explain: 'Module augmentation lets you add type information to an existing module from a separate file. A courier can describe an extra field on a shared parcel record while leaving the supplier’s file alone. The actual parcel data must include that field.',
    guide: [
      'A module is a file that can share names with other files. In parcel.ts the word export shares an interface called Parcel. Suppose a parcel has id "P8" and origin "Hull". A local routing service also supplies destination "Derby".',
      'In main.ts, import type brings in the name Parcel and makes this file a module. The block declare module "./parcel" points back to the same module. The path must resolve to the file with the original export.',
      'Inside the block, declaring interface Parcel again adds destination to the original interface. This is declaration merging. The checker now expects id, origin and destination wherever this Parcel type is used in the program.',
      'The block produces no JavaScript. The routing service must supply "Derby" for the label P8 to Derby. Try removing destination from the sample locally. The checker flags the missing field.',
      'Save each block under the filename after // file: in one folder. Run npx tsc main.ts parcel.ts --strict --target ES2022 --module commonjs --noEmitOnError. After success run node main.js.',
    ],
    task: 'Keep the supplier’s parcel.ts unchanged. Use the field added by the routing service to print the parcel ID, the word to and the delivery city.',
    code: `// file: parcel.ts
export interface Parcel { id: string; origin: string }
// file: main.ts
import type { Parcel } from "./parcel";
declare module "./parcel" {
  interface Parcel { destination: string }
}
const item: Parcel = @input;
const label = item.id + " to " + item.@edit;
console.log(label);`,
    repair: ['origin', 'destination', 'The original interface describes where the parcel started. Both cities are text. Read the field introduced by the augmentation to show where it should arrive.'],
    hint: 'Which field appears only in the second Parcel declaration?',
    interview: ['What if the routing service sometimes omits the city?', 'Model destination as optional and handle a missing city before printing. Check incoming data at runtime too. Merging declarations cannot insert a value into a parcel.'],
    source: 'https://www.typescriptlang.org/docs/handbook/declaration-merging.html#module-augmentation',
  }, (item, bad) => {
    const city = bad ? item.origin : item.destination;
    const label = item.id + ' to ' + city;
    return output(label,
      [2, 'Parcel → id, origin', 'The supplier exports the two original fields.'],
      [5, './parcel → parcel.ts', 'The compiler finds the same module named in the import.'],
      [6, 'Parcel → id, origin, destination', 'The two declarations contribute fields to one interface.'],
      [8, 'item = ' + show(item), 'The sample supplies all three values. This object exists when the JavaScript runs.'],
      [9, 'label = ' + show(label), bad ? 'Reading origin sends ' + item.id + ' back to its starting city, ' + city + '.' : 'The added destination field gives the delivery city, ' + city + '.'],
      [10, label, 'Print the parcel ID followed by the selected city.']);
  }),

  example([39, 21], {
    id: 'strict-null', level: 'Professional', title: 'Make a missing lookup visible',
    concepts: ['tsconfig.json', 'strictNullChecks', 'Array.find', 'Undefined values'],
    explain: 'A search may return nothing. Handle that outcome before reading any details from the result, so a missing parcel cannot stop your program.',
    guide: [
      'find checks items in order. Looking for ID 2 in [{ id: 1, city: "Agra" }] returns undefined because there is no match.',
      'With strictNullChecks, TypeScript asks you to handle that possibility. Enable strict in tsconfig.json, the compiler settings file, or use --strict on the command line.',
      'In match?.city.toUpperCase(), the ?. skips the rest of the chain when match is missing. The result stays undefined. Then ?? "missing" supplies the visible answer "missing".',
      'A ! after match would tell the checker to assume a result exists. It cannot supply one when the code runs.',
    ],
    task: 'Search for a package by ID. Print the uppercase destination when found and missing otherwise. Resolve the strict compiler warning without suppressing it.',
    code: `const parcels = [{ id: 21, city: "Pune" }];
const wanted = @input;
const match = parcels.find(p => p.id === wanted);
const city = match@edit.city.toUpperCase();
console.log(city ?? "missing");`,
    repair: ['!', '?', 'The exclamation mark promises a result without checking. The question mark forms an optional chain that stops before reading city on an absent match.'],
    hint: 'Replace the non-null assertion with the first character of the optional chaining operator.',
    interview: ['Why can a non-null assertion lead to a production failure?', 'The compiler removes it. At runtime, a missing value is still undefined and direct property access throws.'],
    source: 'https://www.typescriptlang.org/tsconfig/strictNullChecks.html',
  }, (wanted, bad) => {
    const found = wanted === 21;
    const result = found ? 'PUNE' : bad ? 'TypeError: missing match' : 'missing';
    return output(result, [2, 'wanted = ' + wanted, 'The search key is a number.'],
      [3, found ? 'match.city = Pune' : 'match = undefined', 'find returns the first match or undefined.'],
      [4, found ? 'city = PUNE' : bad ? 'TypeError' : 'city = undefined', found ? 'A city exists, so conversion is safe.' : bad ? 'The compiler erased ! and the read fails.' : 'Optional chaining skips the entire property chain.'],
      ...(!found && bad ? [] : [[5, result, 'Nullish coalescing provides a message only when the city is absent.'] as Moment]));
  }),

  example([12, 48], {
    id: 'modules', level: 'Professional', title: 'Export a reusable conversion',
    concepts: ['ES modules', 'Named exports', 'import', 'File scope'],
    explain: 'A module is a file that can share selected parts of its code with other files. That lets several reports use one conversion rule.',
    guide: [
      'In an ES module, names usually stay inside their file. This is called file scope. Writing export before a function shares it by name.',
      'Another module can use import { toMinutes } from "./time.js" to get that named export from the compiled file.',
      'For a 2-hour session, toMinutes(2) multiplies 2 by 60 and returns 120 minutes. The example calls the function in the same file, so it needs no import.',
    ],
    alternatives: ['60.0'],
    task: 'Create a time.ts helper that converts hours to minutes for a weekly report. Keep the exported name stable for existing callers.',
    code: `export function toMinutes(hours: number) {
  return hours * @edit;
}
const windowHours = @input;
console.log(toMinutes(windowHours));`,
    repair: ['3600', '60', 'There are 3600 seconds per hour, but this module promises minutes. Changing the factor restores the caller’s expected unit.'],
    hint: 'Supply the number of minutes in one hour.',
    interview: ['Should the console check stay in a shared module?', 'Move it into a separate test file before publishing. Top-level code runs on module evaluation and can surprise importers.'],
    source: handbook + 'modules.html',
  }, (hours, bad) => {
    const minutes = hours * (bad ? 3600 : 60);
    return output(minutes, [1, 'export toMinutes', 'The function is available by name. Its body has not run yet.'],
      [4, 'windowHours = ' + hours, 'The report provides the duration in hours.'],
      [5, 'hours = ' + hours, 'The call passes the value into the function.'],
      [2, 'return ' + minutes, 'The caller prints the returned number. Check the conversion factor against the required unit.']);
  }),

  example([16, 29], {
    id: 'promises', level: 'Professional', title: 'Wait for a typed result',
    concepts: ['Promise<number>', 'async', 'await', 'Microtasks'],
    explain: 'A promise represents work that can finish later. While a booking check waits for the number of available places, the rest of the program can keep working.',
    guide: [
      'An async function always returns a promise. Promise<number> says that success brings a number. Failure is also possible.',
      'Promise.resolve(9) gives an already successful promise. Even here, await pauses this function. It schedules the next part as a small job called a microtask, after the code currently running finishes.',
      'When this function resumes, 9 places are available. Reserving 2 leaves 7. The return value completes the promise from the function.',
      'The .then(...) call registers a function to receive that number. The name left holds 7, so the console displays 7.',
    ],
    task: 'After receiving the current count, reserve two places and print the remaining capacity. No network request is needed.',
    code: `async function capacity(): Promise<number> {
  const available = await Promise.resolve(@input);
  return available @edit 2;
}
capacity().then(left => console.log(left));`,
    repair: ['+', '-', 'Adding two inflates capacity on each reservation. Subtract the reserved places from the resolved count.'],
    hint: 'Choose the operation that reduces the number of places.',
    interview: ['Does awaiting an already fulfilled promise resume synchronously?', 'No. The continuation is scheduled as a microtask. Synchronous work in the current turn finishes first.'],
    source: mdn + 'Statements/async_function',
  }, (n, bad) => {
    const left = bad ? n + 2 : n - 2;
    return output(left, [5, 'capacity() called', 'Enter the async function and start the lookup.'],
      [2, 'available ← Promise', 'Pause at await. The caller receives a promise and registers a callback.'],
      [3, 'available = ' + n + ' · return ' + left, 'On resumption, arithmetic runs on the resolved number.'],
      [5, 'left = ' + left, 'The registered callback receives the fulfilment value and prints it.']);
  }),

  example(['Busy', 'Offline'], {
    id: 'errors', level: 'Professional', title: 'Report a rejected operation',
    concepts: ['Promise rejection', 'try and catch', 'unknown errors', 'instanceof'],
    explain: 'When promised work fails, the program needs a way to explain what happened. A rejected promise is the failure signal.',
    guide: [
      'new Error("No signal") creates an object describing the failure. Promise.reject uses it as the reason the work failed.',
      'Put the await inside try. A rejection sends the program to catch, where reason holds the failure. TypeScript treats it as unknown because even plain text could be thrown.',
      'The instanceof Error check confirms the value is an Error object. Its name is "Error". Its message is "No signal". The message explains this failure.',
      'void syncDraft() starts the function and discards the returned promise. The catch block handles this failure. The word void alone cannot handle errors.',
    ],
    task: 'This local retry exercise creates a failure with a safe display message. Print the specific reason, or use the generic fallback for a non-Error value.',
    code: `async function syncDraft() {
  try {
    await Promise.reject(new Error(@input));
  } catch (reason) {
    console.log(reason instanceof Error ? reason.@edit : "Sync failed");
  }
}
void syncDraft();`,
    repair: ['name', 'message', 'The name tells you the error category. The message holds the supplied reason. Either is a string, so checking alone cannot catch this mix-up.'],
    hint: 'Choose the field that contains the text passed to new Error.',
    interview: ['Should a public interface show an arbitrary error message?', 'No. Convert unexpected errors to safe messages. Avoid exposing private input, file paths or stack traces.'],
    source: 'https://www.typescriptlang.org/tsconfig/useUnknownInCatchVariables.html',
  }, (message, bad) => output(bad ? 'Error' : message,
    [8, 'syncDraft() called', 'Start the operation. This example handles the expected rejection inside the function.'],
    [3, 'rejected · ' + message, 'The awaited promise rejects with a local Error object.'],
    [4, 'reason = Error', 'The rejection enters catch. The compiler initially treats reason as unknown.'],
    [5, 'name = Error · message = ' + message, 'The instance check succeeds. Choose the property that tells the user what happened.'])),

  example([{ qty: 0 }, { qty: 3 }], {
    id: 'runtime-validation', level: 'Professional', title: 'Validate an incoming order',
    concepts: ['Type predicates', 'Object guards', 'Integer validation', 'API boundaries'],
    explain: 'An order arriving from another program may have missing or incorrect values. Check the actual data before trusting it, even when your own code has types.',
    guide: [
      'An API is a way for programs to exchange information. At this boundary, start with unknown. The promise v is Order is called a type predicate. A true result tells TypeScript to treat v as an order.',
      'An object guard checks a value before reading its fields. Reject it if it is the wrong kind, is null or lacks qty. The sign || means “or”. The ! reverses a check like "qty" in v.',
      'For { qty: 1.5 }, the field is a number but Number.isSafeInteger rejects the fraction. It also rejects integers outside the range JavaScript can count reliably one by one.',
      'With { qty: 4 }, every check passes. The program prints "pack 4". A text value like "4" fails the type check and prints "reject".',
    ],
    task: 'An order must have a positive safe integer quantity. Reject zero and accept a positive quantity. Treat the sample as an already decoded local payload.',
    code: `type Order = { qty: number };
function isOrder(v: unknown): v is Order {
  if (typeof v !== "object" || v === null || !("qty" in v)) return false;
  const n = v.qty;
  return typeof n === "number" && Number.isSafeInteger(n) && n @edit 0;
}
const payload: unknown = @input;
console.log(isOrder(payload) ? "pack " + payload.qty : "reject");`,
    repair: ['<=', '>', 'The old comparison accepts only non-positive quantities after the integer check. Require a value strictly above zero.'],
    hint: 'Use the comparison that means greater than, excluding equality.',
    interview: ['Does the compiler prove the predicate checks every rule?', 'No. Test malformed payloads, missing fields, zero, fractions and valid quantities. A faulty predicate can cause unsafe narrowing.'],
    source: handbook + 'narrowing.html#using-type-predicates',
  }, ({ qty }, bad) => {
    const accepted = bad ? qty <= 0 : qty > 0;
    return output(accepted ? 'pack ' + qty : 'reject',
      [7, 'payload = ' + show({ qty }), 'This value has not earned the Order type.'],
      [3, 'object · qty present', 'Both samples have a quantity property, so neither returns early.'],
      [5, 'n = ' + qty + ' · allowed = ' + accepted, 'Both values are safe integers. The last comparison decides whether the quantity is valid.'],
      [8, accepted ? 'pack ' + qty : 'reject', 'The predicate controls which branch can read payload.qty.']);
  }),

  example([50, 63], {
    id: 'testing', level: 'Professional', title: 'Test the exact boundary of a policy',
    concepts: ['Unit tests', 'Expected versus actual', 'Boundary cases', 'Regression testing'],
    explain: 'A unit test checks one small behaviour against a result you know in advance. Pay close attention to the exact point where a rule changes.',
    guide: [
      'Suppose pickup is free for 3 or more items. The expected answers for 2, 3 and 4 items are false, true and true. These are boundary cases.',
      'If the program uses count > 3, its actual answer for 3 is false. Comparing the actual answer with the expected true reveals the bug.',
      'Keep the test after fixing the rule. Running it again when the code changes can catch a returning bug. This is called regression testing.',
    ],
    task: 'Orders of at least 50 ship free. Make the local policy agree with both fixed expectations. Print the outcome together with the tested value.',
    code: `function freeShipping(total: number) {
  return total @edit 50;
}
const total = @input;
const expected = true;
const actual = freeShipping(total);
console.log((actual === expected ? "pass " : "fail ") + total);`,
    repair: ['<', '>=', 'The original condition awards free shipping below the threshold. Use an inclusive lower bound so an order of exactly 50 qualifies.'],
    hint: 'Combine greater than with equality.',
    interview: ['Would passing these two cases prove the policy correct?', 'No. A function that always returns true passes both. Add 49 with expected false and keep it as a regression test.'],
    source: 'https://nodejs.org/api/test.html',
  }, (total, bad) => {
    const actual = bad ? total < 50 : total >= 50;
    const result = (actual ? 'pass ' : 'fail ') + total;
    return output(result, [4, 'total = ' + total, 'Choose an order at or above the boundary.'],
      [5, 'expected = true', 'Set the expected answer from the policy before calling the function.'],
      [2, 'actual = ' + actual, 'The function evaluates the selected comparison.'],
      [7, result, 'Strict equality compares actual and expected without converting either value.']);
  }),
  example(['SO-19', 'SO-87'], {
    id: 'decorators', level: 'Professional', title: 'Include the action in a dispatch log',
    concepts: ['Standard decorators', 'Method decorators', 'ClassMethodDecoratorContext', 'Replacement methods', 'this', 'Function.call'],
    explain: 'A method decorator is a function that can change how a class method works when the class is defined. It can wrap the original method so each call adds the same detail to a log, such as the name of the action.',
    guide: [
      'Imagine a method called pack that returns the order code "SO-3". A dispatch log needs the line pack SO-3. Keeping the action name in the method definition means a rename can update the log too.',
      'Place @label just above a method to apply the decorator named label. When the class is defined, it receives the original method and an object called the context. For pack, context.kind is "method" and context.name is "pack". String turns the name into printable text.',
      'The type () => string describes a method that takes no arguments and returns text. ClassMethodDecoratorContext describes the information TypeScript supplies to a standard method decorator. The function returned by label replaces the method.',
      'On each call, this is the object receiving the call. The annotation this: Dispatch tells the checker which object to expect. It adds no argument. Calling original.call(this) runs the original method with that same object so it can read the order code.',
      'Use TypeScript 5.9 with the setup lesson’s strict ES2022 settings. Leave experimentalDecorators off. That option selects the older decorator rules, which pass different arguments.',
    ],
    task: 'For each shipment print the method name, a space and the order code. Keep the original method responsible for reading the code. Let the decorator supply the action.',
    code: `function label(original: () => string, context: ClassMethodDecoratorContext) {
  return function (this: Dispatch) {
    const action = String(context.@edit);
    return action + " " + original.call(this);
  };
}
class Dispatch {
  order = @input;
  @label
  ship() { return this.order; }
}
console.log(new Dispatch().ship());`,
    repair: ['kind', 'name', 'kind classifies every decorated method as "method". The log needs to distinguish ship from other actions. Read name to get the actual method name.'],
    hint: 'In the example with pack, which context property holds the action "pack"?',
    interview: ['Why would calling original() directly break this method?', 'Calling the detached function gives it no dispatch object. In strict mode this would be undefined and reading this.order would throw. original.call(this) keeps the object that received the call.'],
    source: 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#decorators',
  }, (order, bad) => {
    const action = bad ? 'method' : 'ship';
    const entry = action + ' ' + order;
    return output(entry,
      [9, '@label → ship', 'While defining Dispatch, apply label to the ship method. No order has been created yet.'],
      [2, 'replacement method ready', 'The decorator returns a function that keeps access to the original method and its context.'],
      [12, 'new Dispatch()', 'Start creating the object that will receive the ship call.'],
      [8, 'this.order = ' + show(order), 'Set the order field on the new object.'],
      [3, 'action = ' + show(action), bad ? 'The replacement reads the general category of the decorated member.' : 'The replacement reads the name of the decorated method.'],
      [4, 'original.call(this)', 'Pass the same dispatch object to the original method.'],
      [10, 'this.order → ' + order, 'The original method reads the order code from that object and returns it to the replacement.'],
      [4, 'return ' + show(entry), bad ? 'The wrapper prefixes ' + order + ' with the category method. The action is missing.' : 'The wrapper puts the action ship before ' + order + ' with one space.'],
      [12, entry, 'The console receives the text returned by the replacement method.']);
  }),

  example([{ id: 'Q51', note: 'Call at noon' }, { id: 'Q73', note: 'Ask supervisor' }], {
    id: 'type-erasure', level: 'Professional', title: 'Keep staff notes out of a public ticket',
    concepts: ['Type erasure', 'Type assertions', 'Runtime objects', 'Explicit field selection', 'JSON.stringify'],
    explain: 'Type erasure means the compiler removes type information such as annotations and assertions from the JavaScript it writes. A narrower type can limit the fields you see in an editor while every original field is still present in the running program.',
    guide: [
      'Suppose a support ticket is { id: "Q8", note: "Call later" }. A public display needs only its ID. The type PublicTicket describes an object with a text id.',
      'Writing ticket as PublicTicket is a type assertion. It asks the checker to view the ticket as a public one. When the compiler removes the assertion, the assignment still uses the same object. Its note is still there.',
      'JSON.stringify turns these ordinary objects into text for sending or storing. It reads their own enumerable fields, the ones included in normal object listings. For the original ticket the result is {"id":"Q8","note":"Call later"}.',
      'Build a fresh object with { id: ticket.id } to choose the field explicitly. The JavaScript keeps this instruction. The result is {"id":"Q8"}. Confirm that the note is absent from the actual text sent to the display.',
    ],
    task: 'Create a new public ticket from the incoming record. Print its JSON text with only the id field and leave the staff record intact.',
    code: `type PublicTicket = { id: string };
const ticket = @input;
const visible: PublicTicket = @edit;
console.log(JSON.stringify(visible));`,
    repair: ['ticket as PublicTicket', '{ id: ticket.id }', 'The assertion disappears when TypeScript writes JavaScript. The original object still carries the note, so JSON.stringify includes it. Create a new object containing only the approved field.'],
    alternatives: ['{ id: ticket.id, }'],
    hint: 'Use object braces. Give the new object one property named id and read its value from ticket.',
    interview: ['Would Pick<Ticket, "id"> alone remove the note from the output?', 'No. Pick describes a type. Select the allowed fields in the code that builds the response, then test the exact JSON produced from a record with extra fields.'],
    source: handbook + 'basic-types.html#erased-types',
  }, (ticket, bad) => {
    const visible = bad ? ticket : { id: ticket.id };
    const result = show(visible);
    return output(result,
      [1, 'PublicTicket requires id: string', 'The type describes what checked code can read through visible.'],
      [3, bad ? 'const visible = ticket;' : 'const visible = { id: ticket.id };', 'The compiler removes the type information. Look at the operation left in the JavaScript.'],
      [2, 'ticket = ' + show(ticket), 'When Node runs the program the staff record contains both fields.'],
      [3, bad ? 'visible and ticket share one object' : 'visible = ' + result, bad ? 'The assignment still points to the ticket with its note.' : 'Only the ID, ' + ticket.id + ', goes into the new object. The staff record keeps its note.'],
      [4, result, bad ? 'JSON.stringify finds both fields and includes the staff note in the public text.' : 'JSON.stringify finds only the id field on the new object.']);
  }),

  example([4, 9], {
    id: 'compiler-internals', level: 'Professional', title: 'Trace an extra label through the compiler',
    concepts: ['Compiler internals', 'Scanner', 'Tokens', 'Parser', 'Abstract syntax tree (AST)', 'Binder', 'Type checker', 'Emitter', 'Operator precedence'],
    explain: 'A compiler reads source text, works out how the instructions fit together, checks the types and writes JavaScript. Following those steps can explain why a formula passes every type check and still orders too many labels.',
    guide: [
      'A packing desk needs two labels per crate plus one spare for the whole load. For three crates the calculation is 3 * 2 + 1, giving seven labels. The formula (3 + 1) * 2 produces eight because it counts a whole extra crate.',
      'As the compiler reads crates * 2 + 1, a scanner separates the text into pieces called tokens. Here they are a name, a multiplication sign, a number, a plus sign and another number.',
      'The parser arranges the pieces into an abstract syntax tree, or AST. Think of the outer operation as a parent with inputs below it. Addition has the product crates * 2 on the left and 1 on the right because multiplication has higher precedence. The trace uses add and multiply as labels for these operations.',
      'The binder records the declaration of crates as a symbol, an entry for a name in its scope. The type checker uses that entry to resolve the later use of crates and checks the arithmetic. Both formulas produce a number, so either can pass.',
      'The emitter writes the JavaScript with the type labels removed. Run the compiler from the setup lesson and open the .js file to see which expression survived. Node performs the calculation when it runs that file. These steps show the stages relevant to this formula.',
    ],
    task: 'Write the expression for two labels per crate plus one spare per load. Trace the grouping through compilation and print the number to order.',
    code: `const crates: number = @input;
const labels: number = @edit;
console.log(labels);`,
    repair: ['(crates + 1) * 2', 'crates * 2 + 1', 'The parentheses add a crate before multiplication, giving two spares. Double the crate count first and add a single label. The type checker accepts both formulas because both return numbers.'],
    alternatives: ['(crates * 2) + 1', '2 * crates + 1', '(2 * crates) + 1', '1 + crates * 2', '1 + (crates * 2)', '1 + 2 * crates', '1 + (2 * crates)'],
    hint: 'Use multiplication for the two labels on each crate. Which operation should sit at the top of the tree to add one spare at the end?',
    interview: ['Which compiler stage catches a misspelt crates in the expression?', 'The parser can read a valid name even if it is spelt incorrectly. The checker looks it up using the symbols recorded by the binder and reports an unknown name if no declaration matches. A wrong formula still needs a test.'],
    source: 'https://github.com/microsoft/TypeScript-Compiler-Notes',
  }, (crates, bad) => {
    const formula = bad ? '(crates + 1) * 2' : 'crates * 2 + 1';
    const labels = bad ? (crates + 1) * 2 : crates * 2 + 1;
    return output(labels,
      [2, bad ? 'Tokens → ( · crates · + · 1 · ) · * · 2' : 'Tokens → crates · * · 2 · + · 1', 'The scanner supplies the pieces of the expression as the parser requests them.'],
      [2, bad ? 'AST → multiply(add(crates, 1), 2)' : 'AST → add(multiply(crates, 2), 1)', bad ? 'The parser groups the parenthesised addition under the multiplication.' : 'The parser groups the multiplication under the final addition.'],
      [1, 'Symbol → crates', 'The binder records where the name crates is declared.'],
      [2, 'crates: number · labels: number', 'The checker resolves crates and confirms a numeric result. It has no rule for spare labels.'],
      [2, 'const labels = ' + formula + ';', 'The emitter writes the calculation to JavaScript without the number annotation.'],
      [1, 'crates = ' + crates, 'Node starts the emitted program and stores the crate count.'],
      [2, 'labels = ' + labels, bad ? 'Count ' + (crates + 1) + ' crates and double that number. This includes two spare labels.' : 'Double ' + crates + ' to get ' + crates * 2 + ' labels, then add one spare.'],
      [3, String(labels), 'The console prints the number of labels in the order.']);
  }),

];

export default {
  topics,
  projects: typescriptProjects,
  project: {
    title: 'Warehouse intake checker',
    brief: 'A warehouse receives several deliveries of the same item. Print one total per item and a count of rejected entries. Work with sample data and leave the original rows unchanged.',
    preparation: [
      'Run the starter once before editing it. The temporary return false rejects every row, so the sample shows an empty list and 3 rejections. Work on validate first.',
      'Treat each row as unknown. Check for an object, rule out null, then use "code" in row and "qty" in row before reading those fields. The return type row is Shipment tells TypeScript it can trust a row when your checks pass.',
      'Accept a text code only if trim() leaves at least one character. Accept qty only when it is a number, Number.isInteger confirms a whole number and it lies between 1 and 1000 inclusive.',
      'In the loop, !validate(row) means the check failed. rejected++ adds one to the rejection count and continue skips to the next row. For a valid row, make a new uppercase key with row.code.trim().toUpperCase().',
      'Map<string, number> pairs each text key with one total. Read totals.get(key) ?? 0 to start a new item at zero. Use totals.set(key, newTotal) to save the sum. A delivery of 4 under " ab " and 5 under "AB" should leave one total of 9.',
      'The brackets in [...report.totals] collect the map entries into a list of pairs for display. Keep the type unknown[] on sample so even an empty list has a type. Try each test below and check both the totals and the rejection count.',
    ],
    filename: 'intake.ts',
    starter: `type Shipment = { code: string; qty: number };
type Summary = { totals: Map<string, number>; rejected: number };

function validate(row: unknown): row is Shipment {
  // Check the object and both fields before accepting a row.
  return false;
}

function summarise(rows: readonly unknown[]): Summary {
  const totals = new Map<string, number>();
  let rejected = 0;
  for (const row of rows) {
    if (!validate(row)) {
      rejected++;
      continue;
    }
    // Normalise row.code and add row.qty to its previous total.
  }
  return { totals, rejected };
}

const sample: unknown[] = [{ code: " qa ", qty: 3 }, { code: "QA", qty: 2 }, null];
const report = summarise(sample);
console.log([...report.totals], report.rejected);`,
    checks: [
      'Run the supplied sample. Expect a single QA total of 5 and one rejection.',
      'Submit an empty list. Expect an empty map and zero rejections.',
      'Try a blank code, a missing code, a quantity of "3" and a fractional quantity. Expect four rejections and no totals.',
      'Use code A with quantities 0, 1, 1000 and 1001. Expect A to total 1001 with two rejections.',
      'Run twice on the same sample. The original first code still has spaces and the two reports match.',
    ],
    stretch: 'Add a discriminated union for each rejection reason, test every branch and export the checker as a named function. Include the test cases and a short explanation of the input guard in your README.',
  },
} satisfies Track;
