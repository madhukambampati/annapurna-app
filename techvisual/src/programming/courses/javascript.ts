import { javascriptProjects } from './javascriptProjects';
import type { Moment, Topic, Track } from './model';

const web = 'https://developer.mozilla.org/en-US/docs/Web/';
const js = web + 'JavaScript/';
const api = js + 'Reference/Global_Objects/';

// Sample values belong to the course. The same literal feeds the listing and
// the model. The last moment records exactly what the snippet prints.
type Exercise<T> = Omit<Topic, 'samples' | 'run'> & {
  cases: [[string, T], [string, T]];
  walk: (value: T, broken: boolean) => Moment[];
};
function lesson<T>({ cases, walk, ...topic }: Exercise<T>): Topic {
  const literal = (i: 0 | 1): [string, string] => [cases[i][0], JSON.stringify(cases[i][1])];
  return {
    ...topic,
    samples: [literal(0), literal(1)],
    run(index, broken) {
      const steps = walk((cases[index] ?? cases[0])[1], broken);
      return { steps, result: steps[steps.length - 1]![1] };
    },
  };
}

const topics: Topic[] = [
  lesson<string>({
    id: 'first-instructions', title: 'Tell a checkout screen what to show', level: 'Beginner',
    concepts: ['Programming', 'Introduction', 'Instructions', 'Source code', 'Output', 'Console'],
    explain: 'A program is a set of instructions a computer follows. Programming means writing those instructions in a language the computer can run. JavaScript is one such language. A shop uses it to tell a customer when an order is ready.',
    guide: [
      'Imagine a cashier reading a message from a card. First decide on the exact words, then ask the cashier to read them aloud. The computer needs both the message and an instruction to show it.',
      'Read const message = "Ready"; as “give Ready the name message”. The semicolon ends the instruction. The console is a place to see messages from a program. In console.log("Ready"), the dot picks the log action. The parentheses hold what you want to show. The quotes mark the beginning and end of the text.',
      'Try console.log("Packed"). The output, meaning what appears in the console, is Packed. The quotation marks belong to the instructions. A real checkout would need another step to put that message on a web page.',
    ],
    task: 'Send the current order message to the console. Check that changing the order changes the output.',
    cases: [['Counter pickup', 'Collect at desk'], ['Delivery', 'On the way']],
    code: 'const message = @input;\nconsole.log(@edit);',
    repair: ['"message"', 'message', 'Quotes print the letters in the word message. Remove them to read the text the first line gave that name.'],
    hint: 'Read the first line as “call this text message”. Which version asks for the text by name?',
    walk(text, bad) {
      return [
        [1, 'message = ' + JSON.stringify(text), 'const gives the text a name. The equals sign gives that name its value. The semicolon ends this instruction. The console is still empty.'],
        [2, bad ? 'message' : text, bad ? 'The quoted word goes straight to the console.' : 'Read the text named message and print it.'],
      ];
    },
    interview: ['How could you check that the program reads the current message?', 'Run it with two different orders. A fixed sentence can look correct once. The output should change with the order.'],
    source: web + 'API/console/log_static',
  }),
  lesson<string>({
    id: 'first-hello', title: 'Run a welcome message on your laptop', level: 'Beginner',
    concepts: ['Get started', 'Install JavaScript', 'Setup', 'Node.js', 'Hello World', 'First program', 'Terminal'],
    explain: 'Running code means asking a program on your device to follow the instructions you wrote. Node.js is a free tool that runs JavaScript files. A short greeting lets you check the setup before you build a checkout.',
    guide: [
      'You can finish the guided exercise here without installing anything. For a real local run, install the LTS (long-term support) edition from nodejs.org. Open Terminal on macOS or Linux, or PowerShell on Windows.',
      'The terminal is a window where you type commands. Type node --version and press Enter. A line starting with v shows that Node is available. If the command is missing, reopen the terminal after installation and check again.',
      'Make an empty folder. In a plain text editor, save console.log("Hello World"); as hello.mjs in that folder. Check the file ends in .mjs, with no extra .txt. Open a terminal in the same folder.',
      'Type node hello.mjs and press Enter. Expect Hello World. Replace World with Team, save and run again. If the old text appears, check which file you saved. In the exercise, + joins two pieces of text.',
    ],
    task: 'Change the audience in the saved greeting. Leave a space between Hello and the audience on each run.',
    cases: [['First run', 'World'], ['Morning shift', 'Team']],
    code: 'const audience = @input;\nconsole.log(@edit + audience);',
    repair: ['"Hello"', '"Hello "', 'Joining text adds nothing between the pieces. Put one space inside the first pair of quotes so the words stay separate.'],
    hint: 'The space belongs to the greeting. Look just before the closing quote.',
    walk(audience, bad) {
      return [
        [1, 'audience = ' + JSON.stringify(audience), 'The file supplies the name for this run.'],
        [2, (bad ? 'Hello' : 'Hello ') + audience, 'Join the greeting and the name, then print the result in the terminal.'],
      ];
    },
    interview: ['How do you know that Node ran your edited file?', 'Save a recognisable change and run node hello.mjs again from its folder. A version check alone only tells you Node is installed.'],
    source: 'https://nodejs.org/en/learn/command-line/run-nodejs-scripts-from-the-command-line',
  }),
  lesson<string>({
    id: 'first-hosts', title: 'Choose where a receipt can appear', level: 'Beginner',
    concepts: ['Browser vs Node.js', 'Runtime', 'Web page', 'document', 'typeof', 'Console'],
    explain: 'A runtime is the environment that runs your code and supplies tools. A web browser gives a page access to its document. A regular Node.js script has a terminal and no page. Both can print a receipt to a console.',
    guide: [
      'Think of the same cashier working at two counters. One has a display for customers. The other only has a printer. The instructions must use equipment that is available.',
      'The name document gives a browser script access to the page. The test typeof document asks what kind of value it has. In a normal page it gives "object". In a plain Node script it gives "undefined", meaning this tool is absent.',
      'Try the expression "Ticket " + "A" in a browser console and in a Node file using console.log. Both can print Ticket A. Use the console for this exercise so the same file works in either place.',
    ],
    task: 'Check which page tool is available, then print the receipt number in either environment.',
    cases: [['First customer', 'R14'], ['Second customer', 'R39']],
    code: 'const receipt = @input;\nconst pageTool = typeof document;\nconsole.log(@edit);',
    repair: ['pageTool', 'receipt', 'pageTool describes the environment. The customer needs the receipt number saved on line one.'],
    hint: 'Which name gets its value directly from the customer’s ticket?',
    walk(receipt, bad) {
      return [
        [1, 'receipt = ' + receipt, 'Use the same ticket in both environments.'],
        [2, 'pageTool = object', 'This trace runs in a browser page. In plain Node the same check gives undefined.'],
        [3, bad ? 'object' : receipt, bad ? 'The browser prints the tool type. Node would print undefined.' : 'Both environments print the same ticket when you ask for the receipt.'],
      ];
    },
    interview: ['Will every JavaScript program that runs on a page also run in Node?', 'Check the tools it uses. Calculations can work in both. Changing a page through document requires a page or a substitute.'],
    source: 'https://nodejs.org/en/learn/getting-started/differences-between-nodejs-and-the-browser',
  }),
  lesson<number>({
    id: 'first-execution', title: 'Follow a cart count from code to output', level: 'Beginner',
    concepts: ['How code executes', 'Source', 'JavaScript engine', 'Compiler', 'Interpreter', 'Runtime', 'Execution order'],
    explain: 'Source code is the text you write. A JavaScript engine is the part of a runtime that reads that text and carries out its instructions. In this short program, the order of the lines decides which cart count the customer sees.',
    guide: [
      'Imagine adding one parcel to a shelf. Read the previous count, calculate the new count, then display it. Displaying the previous number would make the parcel look missing.',
      'First the engine checks how the text is written. A missing closing quote can stop the whole file before it prints anything. Engines may translate code into simpler instructions, interpret those instructions or compile them into machine code. You can run this file without a separate compile command.',
      'Follow const old = 4, then const next = old + 1. The engine calculates 5. No output has appeared yet. Finally console.log(next) uses the runtime’s console to show 5. These steps follow what the code means, independent of how the engine speeds it up.',
    ],
    task: 'A shopper adds one item. Show the updated count and check that the earlier count still has its original value.',
    cases: [['Empty cart', 0], ['Returning shopper', 6]],
    code: 'const old = @input;\nconst next = old + 1;\nconsole.log(@edit);',
    repair: ['old', 'next', 'old still holds the count from before the click. next holds the result of adding one. Print the calculated value.'],
    alternatives: ['old + 1', '1 + old'],
    hint: 'Point the print instruction at the name introduced on the second line.',
    walk(old, bad) {
      return [
        [1, 'old = ' + old, 'Read the starting number. There is no output yet.'],
        [2, 'old = ' + old + ', next = ' + (old + 1), 'Calculate one more. Both names are now available.'],
        [3, String(bad ? old : old + 1), bad ? 'The output shows the earlier count.' : 'The console displays the new count.'],
      ];
    },
    interview: ['Does calculating a new value automatically show it?', 'No. The calculation makes a value available to the program. A separate output instruction chooses which value the customer sees.'],
    source: 'https://v8.dev/blog/launching-ignition-and-turbofan',
  }),
  lesson<string>({
    id: 'first-comments', title: 'Keep a staff note off a parcel label', level: 'Beginner',
    concepts: ['Syntax', 'Comments', 'Single-line comment', 'Quotes', 'Semicolon'],
    explain: 'Syntax means the rules for writing instructions a computer can read. A comment is a note for the next person reading the code. Use one to explain a packing rule while keeping the printed label clear.',
    guide: [
      'In console.log("Desk"); the quotes surround text, the parentheses surround what to print and the semicolon marks the end of the statement. A statement is one instruction such as printing a message.',
      'Two slashes outside a quotation start a comment that runs to the end of that line. For example, console.log("Desk"); // use side door prints Desk. JavaScript ignores the note.',
      'Move the slashes inside the quotes in console.log("Desk // use side door"); and the entire note becomes part of the output. Comments are visible in the source, so never put private information there.',
    ],
    task: 'Print only the parcel destination. Keep the staff reminder in the source as a comment.',
    cases: [['Ground floor', 'Atrium'], ['Upstairs', 'Gallery']],
    code: 'const desk = @input; // destination\nconsole.log(desk); @edit',
    repair: ['console.log("Check seal");', '// Check seal', 'A second console.log prints an extra line. Starting the reminder with // turns it into a note for staff reading the code.'],
    alternatives: ['//Check seal', '/* Check seal */'],
    hint: 'Use the two slashes followed by the words Check seal.',
    walk(desk, bad) {
      return [
        [1, 'desk = ' + desk, 'The word destination after the slashes explains the name.'],
        [2, bad ? desk + '\nCheck seal' : desk, bad ? 'Two print instructions send two lines to the console.' : 'Only the destination prints. The rest of the line is a comment.'],
      ];
    },
    interview: ['Can a comment hide a secret from someone who opens the file?', 'No. It is skipped during execution but anyone who can read the file can still see the note.'],
    source: js + 'Guide/Grammar_and_types',
  }),
  lesson<string>({
    id: 'first-input', title: 'Read a pickup name from the terminal', level: 'Beginner',
    concepts: ['Reading input', 'Printing output', 'Command line arguments', 'process.argv', 'Node.js'],
    explain: 'Input is information a program receives. Output is the result it shows. A pickup desk can reuse the same Node.js file for every customer by passing a different name each time it runs.',
    guide: [
      'Save the displayed code as pickup.mjs. In its folder, type node pickup.mjs "Jo Lee". The extra words in quotes travel together as one input, called an argument. Expect Pickup for Jo Lee.',
      'Node makes a list called process.argv. The brackets select a position, starting at zero. Position 0 holds the Node program, 1 the file path and 2 your first extra argument.',
      'The two question marks in process.argv[2] ?? "Kim" mean use Kim if that argument is missing. Run node pickup.mjs with no name to use the supplied example. The browser trace models this no-argument run.',
      'The + joins two pieces of text here. console.log sends the joined result to the terminal. The same instructions can now print a different ticket without editing the file.',
    ],
    task: 'Run both sample names and print the pickup message. On your computer, try a different two-word name in quotes.',
    cases: [['Morning pickup', 'Sam Lee'], ['Evening pickup', 'Asha']],
    code: 'const sample = @input;\nconst name = process.argv[2] ?? sample;\nconsole.log("Pickup for " + @edit);',
    repair: ['"name"', 'name', 'The quoted letters always give Pickup for name. Read the value selected from the command line or the sample instead.'],
    hint: 'Use the name assigned on line two without quotation marks.',
    walk(name, bad) {
      return [
        [1, 'sample = ' + name, 'Set the fallback text for this run.'],
        [2, 'name = ' + name, 'No argument was supplied in the trace, so select the sample. A local argument at position 2 would take priority.'],
        [3, 'Pickup for ' + (bad ? 'name' : name), bad ? 'The literal word name hides the input.' : 'The ticket contains the selected text.'],
      ];
    },
    interview: ['Why put quotes around a two-word name in the terminal?', 'The shell normally separates arguments at spaces. The quotes keep both words in the same argument so position 2 contains the whole name.'],
    source: 'https://nodejs.org/en/learn/command-line/accept-input-from-the-command-line-in-nodejs',
  }),
  lesson<string>({
    id: 'string-positions', title: 'Read part of a string', level: 'Beginner',
    concepts: ['Strings', 'Zero-based indexing', 'length', 'slice', 'UTF-16'],
    explain: 'A string is a piece of text. You can read a letter or copy a section by giving JavaScript the positions you want.',
    guide: [
      'Start with const code = "MX-8". The first position is 0. This is zero-based indexing. Square brackets select a position, so code[0] gives "M" and code[1] gives "X".',
      'In code.slice(1, 3), start at 1 and stop before 3. The copy is "X-". The original stays "MX-8".',
      'JavaScript counts small units of text called UTF-16 code units. These four symbols use one unit each, so code.length is 4. Some symbols use two or more units.',
    ],
    alternatives: ['1 + 1', 'code.indexOf("-")'],
    task: 'Route a parcel using the two letters at the start of its tracking code. Keep the original code for the receipt.',
    cases: [['Air parcel', 'IN-406'], ['Surface parcel', 'DE-29']],
    code: 'const code = @input;\nconst region = code.slice(0, @edit);\nconsole.log(region);',
    repair: ['1', '2', 'End position 1 leaves only position 0. End position 2 includes positions 0 and 1.'],
    hint: 'Use the position just after the last letter you want.',
    walk(code, bad) {
      const region = code.slice(0, bad ? 1 : 2);
      return [
        [1, 'length = ' + code.length, 'The first two positions contain ' + code[0] + ' and ' + code[1] + '.'],
        [2, 'region = ' + region, bad ? 'The copy stops before the second letter.' : 'The copy stops before the hyphen.'],
        [3, region, 'The scanner prints the extracted region. The whole code is still ' + code + '.'],
      ];
    },
    interview: ['Why can one emoji have length 2?', 'Some Unicode characters need two UTF-16 units. Cutting between them can leave broken text.'],
    source: api + 'String/slice',
  }),
  lesson<string>({
    id: 'string-methods', title: 'Clean a search term without losing the original', level: 'Beginner',
    concepts: ['String immutability', 'trim', 'toLowerCase', 'replaceAll'],
    explain: 'A method is an action available on a value. Text in JavaScript is immutable, which means the letters in one string stay fixed. A text method gives you a new string to use.',
    guide: [
      'Start with "  Two Day Service ". The dot selects a method. The parentheses run it. Calling trim() removes spaces at both ends and leaves "Two Day Service".',
      'Run toLowerCase() on that result to get "two day service". Calling one method after another, as in tag.trim().toLowerCase(), is called chaining.',
      'The first input to replaceAll(" ", "-") is a single space. The second is its replacement. Changing each space gives "two-day-service".',
    ],
    task: 'Turn a tag into a lowercase search key. Trim spaces at the edges and replace every internal space with a dash.',
    cases: [['Support desk', '  Same Day Repair '], ['Dispatch', '  Next Day Pickup  ']],
    code: 'const tag = @input;\nconst clean = tag.trim().toLowerCase();\nconst key = clean.@edit(" ", "-");\nconsole.log(key);',
    repair: ['replace', 'replaceAll', 'With a string pattern, replace handles only the first match. replaceAll also changes the second space.'],
    hint: 'Use the string replacement method whose name covers all occurrences.',
    walk(tag, bad) {
      const clean = tag.trim().toLowerCase();
      const key = bad ? clean.replace(' ', '-') : clean.replaceAll(' ', '-');
      return [
        [1, JSON.stringify(tag), 'The incoming text includes spaces at the edges.'],
        [2, 'clean = ' + clean, 'Trimming and lowercasing leave the original tag available for display.'],
        [3, 'key = ' + key, bad ? 'One space remains.' : 'Both separators are now dashes.'],
        [4, key, 'Use this value to look up the tag.'],
      ];
    },
    interview: ['Does trim remove spaces between words?', 'It removes whitespace only from the ends. Internal spacing needs its own rule.'],
    source: api + 'String/replaceAll',
  }),
  lesson<number>({
    id: 'format-labels', title: 'Format an order number as text', level: 'Beginner',
    concepts: ['String conversion', 'Template literals', 'Interpolation', 'padStart'],
    explain: 'A template is text with spaces to fill in. It lets you display a number as part of a label while keeping the original number for calculations.',
    guide: [
      'Convert the number 27 into text with String(27). The result is "27".',
      'Use "27".padStart(3, "0") to fill the left edge until the text is three places wide. You get "027".',
      'A template literal uses backticks. If digits holds "027", then `BOX-${digits}` reads the name inside the braces and inserts its value. This is interpolation. The label is BOX-027.',
    ],
    task: 'Print a label with ORD- followed by exactly four digits for ticket numbers from 1 through 9999.',
    cases: [['Early order', 4], ['Later order', 81]],
    code: 'const id = @input;\nconst digits = String(id).@edit(4, "0");\nconsole.log(`ORD-${digits}`);',
    repair: ['padEnd', 'padStart', 'Zeros at the end change the apparent order number. padStart adds them on the left.'],
    hint: 'Choose the padding method that fills the start of the text.',
    walk(id, bad) {
      const digits = bad ? String(id).padEnd(4, '0') : String(id).padStart(4, '0');
      return [
        [1, 'id = ' + id, 'The order service supplies a number.'],
        [2, 'digits = "' + digits + '"', 'The padding target is the total width of the text.'],
        [3, 'ORD-' + digits, 'The template inserts the formatted digits into the label.'],
      ];
    },
    interview: ['Will a width of four shorten a five-digit ID?', 'No. Padding only extends short strings. Check maximum length separately.'],
    source: js + 'Reference/Template_literals',
  }),
  lesson<string>({
    id: 'numeric-input', title: 'Parse a measurement before doing arithmetic', level: 'Beginner',
    concepts: ['Number', 'parseInt', 'Coercion', 'Arithmetic precedence', 'NaN'],
    explain: 'A form can give you text even when someone types digits. Convert that text to a number before calculating a price so you keep the fractional part.',
    guide: [
      'Number("2.75") reads the full weight as 2.75. parseInt("2.75") reads the whole-number part at the start and stops at the dot, giving 2.',
      'If JavaScript changes types automatically, that is coercion. In "2" + 4, it turns 4 into text and joins the digits to give "24".',
      'Check bad input too. Number("heavy") gives NaN, short for “Not a Number”, because the text cannot be read as a number.',
      'Precedence means which operation runs first. In 5 + 2.75 * 4, multiply first to get 11, then add 5 for a total of 16.',
    ],
    alternatives: ['+', 'Number.parseFloat', 'parseFloat'],
    task: 'A courier charges 20 plus 8 per kilogram. Keep fractional kilograms for these validated weights.',
    cases: [['Envelope', '1.25'], ['Carton', '3.5']],
    code: 'const field = @input;\nconst weight = @edit(field);\nconst price = 20 + weight * 8;\nconsole.log(price);',
    repair: ['parseInt', 'Number', 'parseInt stops at the decimal point. Number keeps the fractional part when reading these decimal strings.'],
    hint: 'Use the conversion named for the complete numeric type.',
    walk(text, bad) {
      const n = bad ? parseInt(text) : Number(text);
      return [
        [1, JSON.stringify(text), 'The quotes identify text.'],
        [2, 'weight = ' + n, bad ? 'Only whole kilograms survive.' : 'Quarter and half kilograms count.'],
        [3, 'charge = ' + n * 8, 'Multiply the weight by the rate, then add the fixed 20.'],
        [4, String(20 + n * 8), 'The receipt shows the full fee.'],
      ];
    },
    interview: ['How would you reject blank or invalid input?', 'Check trimmed text for emptiness before Number, since blank text converts to zero. Then use Number.isFinite and check the allowed range.'],
    source: api + 'Number',
  }),
  lesson<string>({
    id: 'strict-equality', title: 'Compare values without changing their types', level: 'Beginner',
    concepts: ['Strict equality', 'Loose equality', 'typeof', 'Conditional operator'],
    explain: 'Equality asks if two values match. When a label and a number look alike, strict equality checks that the types match too.',
    guide: [
      'Ask what kind of value you have. The expression typeof "7" gives "string", while typeof 7 gives "number".',
      'One = assigns a value. Two signs compare loosely, so "7" == 7 is true after conversion. Three compare strictly, so "7" === 7 is false.',
      'Read test ? yes : no as a choice. The ? introduces the result for true, the colon starts the result for false. The expression false ? "number" : "text" gives "text".',
    ],
    task: 'This importer reserves the number 1 for an internal flag. Keep text codes as labels, even when they look like 1.',
    cases: [['Short code', '1'], ['Padded code', '01']],
    code: 'const code = @input;\nconst internal = code @edit 1;\nconsole.log(internal ? "flag" : "label " + code);',
    repair: ['==', '===', 'Both text codes convert to the number 1 with loose equality. The third equals sign keeps labels distinct from the flag.'],
    hint: 'Use the equality operator that compares types as well as values.',
    walk(code, bad) {
      const internal = bad && Number(code) === 1;
      return [
        [1, 'typeof code = ' + typeof code, 'Even a single digit inside quotes is text.'],
        [2, 'internal = ' + internal, bad ? 'Conversion makes the text appear equal to the number.' : 'The two types differ.'],
        [3, internal ? 'flag' : 'label ' + code, 'The conditional chooses one label.'],
      ];
    },
    interview: ['Would two separately created empty objects be strictly equal?', 'No. Each has its own identity even if both have the same fields.'],
    source: js + 'Reference/Operators/Strict_equality',
  }),
  lesson<number | null>({
    id: 'missing-counts', title: 'Keep zero distinct from missing data', level: 'Beginner',
    concepts: ['Falsy values', 'null', 'undefined', 'Optional chaining', 'Nullish coalescing'],
    explain: 'A fallback is the value you show when information is missing. An empty room can have zero bookings, so choosing a fallback requires care.',
    guide: [
      'A missing field gives undefined. A service can also send null to say it has no value. Both are called nullish.',
      'Optional chaining uses ?. for a safe lookup. With const room = null, room?.bookings gives undefined. With { bookings: 6 } it reads 6.',
      'Nullish coalescing uses ?? to supply a fallback. The expression undefined ?? "pending" gives "pending". A recorded count such as 6 stays 6.',
      'The || operator falls back for any value that acts like false in a condition. These falsy values include zero and empty text. For example, "" || "pending" gives "pending".',
    ],
    task: 'Show the available seats, using "unknown" only when no count was reported.',
    cases: [['Sold out', 0], ['Awaiting the venue', null]],
    code: 'const venue = { seats: @input };\nconst count = venue?.seats;\nconsole.log(count @edit "unknown");',
    repair: ['||', '??', 'Zero is falsy, so || hides it. The nullish operator keeps zero and uses the fallback for null.'],
    hint: 'Use the operator with two question marks.',
    walk(seats, bad) {
      return [
        [1, 'venue.seats = ' + seats, 'A report can include an explicit null.'],
        [2, 'count = ' + seats, 'The venue exists, so the read reaches its seats field.'],
        [3, String(bad ? seats || 'unknown' : seats ?? 'unknown'), seats === null ? 'Both operators use the default here.' : 'Test the zero case to catch a false missing-data warning.'],
      ];
    },
    interview: ['What if venue itself were null?', 'The optional read would yield undefined and the nullish operator would use the fallback.'],
    source: js + 'Reference/Operators/Nullish_coalescing',
  }),
  lesson<string>({
    id: 'switch-routing', title: 'Choose one route with switch', level: 'Beginner',
    concepts: ['switch', 'case', 'break', 'default', 'Fall-through'],
    explain: 'A switch helps a program choose among several routes. Each route has a case label. JavaScript compares the input with the labels using strict equality.',
    guide: [
      'For const id = "X06", id[0] reads "X". The first character is at position zero. Declaring a name with “let desk;” leaves it undefined until a route assigns it.',
      'The colon in case "X": marks where to start if the value is "X". If only "R" has a case, "X" goes to default. In this example the result is X06 dispatch.',
      'Use break to exit after handling a match. Without it, the next instructions can run too. This is called fall-through.',
    ],
    alternatives: ['break'],
    task: 'Send a returned order for inspection. Direct everything else to dispatch. Keep the order ID in the output.',
    cases: [['Morning batch', 'R41'], ['Evening batch', 'R92']],
    code: 'const id = @input;\nlet desk;\nswitch (id[0]) {\n  case "R": desk = "inspect"; @edit\n  default: desk = "dispatch";\n}\nconsole.log(id + " " + desk);',
    repair: [';', 'break;', 'An empty statement does nothing. Without a break, execution continues into default and replaces the inspection desk.'],
    hint: 'Use the instruction that exits a switch, followed by a semicolon.',
    walk(id, bad) {
      return [
        [1, 'id = ' + id, 'The ID prefix identifies a return.'],
        [3, 'id[0] = R', 'Compare the first character against the case label.'],
        [4, 'desk = inspect', 'The return case selects inspection.'],
        [bad ? 5 : 7, bad ? 'desk = dispatch' : id + ' inspect', bad ? 'The next assignment overwrites the selected desk.' : 'The break skips the default assignment.'],
        ...(bad ? [[7, id + ' dispatch', 'The return is sent to the wrong desk.'] as Moment] : []),
      ];
    },
    interview: ['When would fall-through be useful?', 'Several case labels can intentionally share one action. End the shared action with a break.'],
    source: js + 'Reference/Statements/switch',
  }),
  lesson<number[]>({
    id: 'loop-controls', title: 'Skip one reading or stop the whole loop', level: 'Beginner',
    concepts: ['for…of', 'continue', 'break', 'Remainder'],
    explain: 'A loop visits items one by one. You can skip one unwanted item and keep looking, or stop the search altogether.',
    guide: [
      'Start with [7, 10, 12]. A for…of loop gives the name n to one number on each turn. Start the result list with [] so it is empty.',
      'The % sign gives the remainder after division. The expression 7 % 2 gives 1. The !== sign means “not strictly equal”, so 7 % 2 !== 0 is true for this odd number.',
      'At 7, continue skips the rest of this turn and visits 10 next. A break here would end the whole loop and leave the list empty.',
      'For each even number, mine.push(n) adds it to the end of the list. After 10 and 12 the list is [10,12]. JSON.stringify turns that list into text to print.',
    ],
    task: 'A warehouse splits tasks between two teams. Print all even task numbers, including tasks after the first odd one.',
    cases: [['North aisle', [2, 3, 4]], ['South aisle', [1, 6, 8]]],
    code: 'const tasks = @input;\nconst mine = [];\nfor (const n of tasks) {\n  if (n % 2 !== 0) @edit;\n  mine.push(n);\n}\nconsole.log(JSON.stringify(mine));',
    repair: ['break', 'continue', 'break loses every task after the first odd number. continue skips only that number.'],
    hint: 'Keep the loop alive when a number belongs to the other team.',
    walk(tasks, bad) {
      const mine: number[] = [];
      const frames: Moment[] = [[2, 'mine = []', 'Begin with an empty list.']];
      for (const n of tasks) {
        if (n % 2 !== 0) {
          frames.push([4, 'n = ' + n, bad ? 'This ends the entire loop.' : 'Skip this number and check the next one.']);
          if (bad) break;
        } else {
          mine.push(n);
          frames.push([5, 'mine = ' + JSON.stringify(mine), 'Append the even number to the end of the list.']);
        }
      }
      return [...frames, [7, JSON.stringify(mine), 'Print the assigned tasks as text.']];
    },
    interview: ['Could a while loop get stuck after continue?', 'Yes. If continue skips the only counter update, the condition may stay true. A for…of loop advances its iterator on the next turn.'],
    source: js + 'Guide/Loops_and_iteration',
  }),
  lesson<number>({
    id: 'declarations', title: 'Keep a temporary price inside a sale', level: 'Beginner',
    concepts: ['var vs let vs const', 'Constants', 'Variables', 'Block scope', 'Reassignment'],
    explain: 'The scope of a name is the part of a program where you can use it. A temporary sale price should only apply inside the sale. The words var, let and const decide where a name works and whether you can give it a different value.',
    guide: [
      'Think of a shop with a standard price board and a small sale sign. Taking down the sign should leave the main board unchanged.',
      'The braces { } below mark a block, a group of instructions. Inside a function, var price belongs to that function. Another var price in a block inside it uses the same name. Assigning 7 there can replace an earlier 10.',
      'Writing let price = 7 inside the block gives it a separate local name. You can change that local price later. With const price = 7 you keep the same value for that name. A const object can still have its contents updated.',
      'Inside the block here a clerk reduces the temporary price by one more unit. That reassignment rules out const. Outside the block return sends the regular price back to the caller.',
    ],
    task: 'Give a sale desk its own adjustable price. Print the regular price after the promotion ends.',
    cases: [['Notebook', 12], ['Lamp', 25]],
    code: 'function regular() {\n  var price = @input;\n  {\n    @edit price = 8;\n    price = price - 1;\n  }\n  return price;\n}\nconsole.log(regular());',
    repair: ['var', 'let', 'The second var writes to the function’s original price. let keeps an adjustable price inside the block and leaves the regular price intact.'],
    hint: 'Choose the block-scoped declaration that allows price to change again.',
    walk(price, bad) {
      return [
        [9, 'regular()', 'Call the function to find the price after the sale.'],
        [2, 'regular price = ' + price, 'Set the price for the whole function.'],
        [4, 'price = 8', bad ? 'The block overwrites the regular price.' : 'Create a separate name in the sale block.'],
        [5, 'price = 7', 'Reduce the visible price by one.'],
        [7, 'return ' + (bad ? 7 : price), 'Outside the block, look up the price in the function.'],
        [9, String(bad ? 7 : price), 'Print the returned price.'],
      ];
    },
    interview: ['What would you use for a fixed delivery fee?', 'Use const for a fee you assign once. Choose let if the same name must receive an updated fee. Both keep a new declaration inside its block.'],
    source: js + 'Reference/Statements/let',
  }),
  lesson<string>({
    id: 'truthy-text', title: 'Catch a zero typed into a quantity box', level: 'Beginner',
    concepts: ['Truthy and falsy', 'Boolean conversion', 'Conditions', 'Form input'],
    explain: 'A condition is a question with a yes or no answer. A value is truthy when JavaScript treats it as yes, and falsy when it treats it as no. This can be surprising when an order form sends numbers as text.',
    guide: [
      'Think of two questions about a form. Did someone type anything? Did they order a positive quantity? A typed zero answers yes to the first question and no to the second.',
      'Boolean(value) shows how a condition treats a value. The number 0, empty text "", false, null, undefined and NaN are falsy. Nonempty text like "0" and "false" is truthy. Even an empty list [] is truthy.',
      'For a field containing "3", Number(field) gives 3. The comparison 3 > 0 gives true. The same test gives false for "0". A real order also needs checks for whole numbers and a maximum quantity.',
    ],
    task: 'Decide whether the typed quantity is positive. Print the typed amount and the decision for each zero format.',
    cases: [['Single digit', '0'], ['Padded digit', '00']],
    code: 'const field = @input;\nconst order = @edit;\nconsole.log(field + " ready " + order);',
    repair: ['Boolean(field)', 'Number(field) > 0', 'Both text entries contain characters, so Boolean(field) accepts both. Convert the text to a number and check whether it is positive.'],
    alternatives: ['0 < Number(field)', '+field > 0', 'field > 0'],
    hint: 'Look at the number represented by the characters. Compare it with zero.',
    walk(field, bad) {
      const ok = bad ? Boolean(field) : Number(field) > 0;
      return [
        [1, 'field = ' + JSON.stringify(field), 'A text box supplies characters.'],
        [2, 'order = ' + ok, bad ? 'Nonempty text counts as true.' : 'The numeric value is zero. It cannot be ordered.'],
        [3, field + ' ready ' + ok, 'Print the original entry beside the decision.'],
      ];
    },
    interview: ['Is a positive number also truthy?', 'Yes, but negative numbers are truthy too. Use a comparison when the rule requires a positive value.'],
    source: 'https://developer.mozilla.org/en-US/docs/Glossary/Truthy',
  }),
  lesson<number[]>({
    id: 'array-copies', title: 'Preview a queue without changing it', level: 'Intermediate',
    concepts: ['Array mutation', 'slice', 'splice', 'Shallow copies'],
    explain: 'A preview lets someone inspect a list without losing any entries. To check whether an operation changed the list, look at both the result and the original.',
    guide: [
      'Begin with [15, 21, 30]. Taking slice(0, 2) copies the first two positions into [15, 21]. The original length is still 3.',
      'On a fresh copy, splice(0, 2) removes two entries at position zero. It also gives back [15, 21], but leaves [30]. Changing an existing array like this is called mutation.',
      'The copy from slice is shallow. Only the outer list is new. If a row contains an object, both lists still refer to the same object.',
      'The method join(",") makes a string by inserting a comma between entries. The preview prints as 15,21.',
    ],
    task: 'Preview the first two orders. Print the preview and the original queue length so the team can check no orders were removed.',
    cases: [['Counter orders', [41, 48, 54]], ['Phone orders', [68, 75]]],
    code: 'const queue = @input;\nconst preview = queue.@edit(0, 2);\nconsole.log(preview.join(",") + " / " + queue.length);',
    repair: ['splice', 'slice', 'splice(0, 2) deletes two entries starting at zero. slice(0, 2) copies the entries before index 2.'],
    hint: 'Use the same range-copying method that works on strings.',
    walk(queue, bad) {
      const copy = [...queue];
      const shown = bad ? copy.splice(0, 2) : copy.slice(0, 2);
      return [
        [1, 'queue = ' + JSON.stringify(queue), 'Keep the initial length in mind.'],
        [2, 'queue = ' + JSON.stringify(copy), 'The preview contains ' + shown.join(', ') + '. Inspect the original too.'],
        [3, shown.join(',') + ' / ' + copy.length, 'join makes a text label. The value after the slash counts orders left.'],
      ];
    },
    interview: ['Does a sliced list of orders protect each order from changes?', 'Only the outer array is new. An object inside it is still shared unless you copy that object too.'],
    source: api + 'Array/slice',
  }),
  lesson<number[][]>({
    id: 'matrices', title: 'Find a value in a grid', level: 'Intermediate',
    concepts: ['Nested arrays', 'Rows', 'Columns', 'Bounds'],
    explain: 'A matrix is a table of values. JavaScript can hold it as a list of rows, where each row is itself a list. These lists inside a list are called nested arrays.',
    guide: [
      'Start with grid = [[2, 8], [9, 5]]. Row numbers start at zero. The first pair of brackets in grid[1] selects the second row, [9, 5].',
      'Choose a column inside that row. The expression grid[1][1] gives 5. Column numbering starts at zero too.',
      'The bounds are the valid positions. In the second row they are 0 and 1. Reading grid[1][2] gives undefined because that cell is missing.',
    ],
    alternatives: ['"1"', "'1'"],
    task: 'Rows are shops and columns are days. Print the second shop’s sales on the first day.',
    cases: [['Week one', [[19, 23], [42, 46]]], ['Week two', [[36, 37], [14, 26]]]],
    code: 'const sales = @input;\nconst shop = sales[@edit];\nconsole.log(shop[0]);',
    repair: ['0', '1', 'Index 0 is the first shop. Index 1 selects the second shop before the day is chosen.'],
    hint: 'Convert the shop number to a zero-based row index.',
    walk(sales, bad) {
      const shop = sales[bad ? 0 : 1]!;
      return [
        [1, 'rows = ' + sales.length, 'The outer list counts shops.'],
        [2, 'shop = ' + JSON.stringify(shop), 'This row contains both days for one shop.'],
        [3, String(shop[0]), 'Position 0 inside the selected row is the first day.'],
      ];
    },
    interview: ['Must all rows have the same length?', 'No. Check the chosen row and its length before reading a cell when data can be incomplete.'],
    source: js + 'Guide/Indexed_collections',
  }),
  lesson<number[]>({
    id: 'transform-lists', title: 'Filter, transform and total a list', level: 'Intermediate',
    concepts: ['Arrow functions', 'Callbacks', 'filter', 'map', 'reduce'],
    explain: 'You can turn a list of orders into one total in three small steps. Choose which orders count, work out the points for each one, then add the points.',
    guide: [
      'Read n => n * 2 as “take a number n and give back its double”. This is an arrow function. A function you pass to another operation to run is called a callback.',
      'Choose. With sizes = [4, 11, 13], sizes.filter(n => n >= 10) checks each size and keeps [11, 13].',
      'Convert. Run map(n => n * 2) on those two sizes. Each value doubles, giving [22, 26].',
      'Combine. In reduce((sum, n) => sum + n, 0), the final 0 starts the running total. Add 22 to reach 22, then add 26 to reach 48.',
    ],
    task: 'Orders of at least 10 units earn two points per unit. Calculate the total points across all eligible orders, including orders of exactly 10.',
    cases: [['Retail', [8, 10, 12]], ['Wholesale', [10, 10, 20]]],
    code: 'const sizes = @input;\nconst eligible = sizes.filter(n => n @edit 10);\nconst points = eligible.map(n => n * 2);\nconsole.log(points.reduce((sum, n) => sum + n, 0));',
    repair: ['>', '>=', 'A strict comparison discards each order of exactly 10. The inclusive comparison gives those orders 20 points each.'],
    hint: 'The word “at least” includes equality.',
    walk(values, bad) {
      const ok = values.filter(n => bad ? n > 10 : n >= 10);
      const points = ok.map(n => n * 2);
      return [
        [2, 'eligible = ' + JSON.stringify(ok), 'The comparison is applied separately to each order.'],
        [3, 'points = ' + JSON.stringify(points), 'Each remaining quantity is doubled.'],
        [4, String(points.reduce((s, n) => s + n, 0)), 'Begin with zero, then add each points value.'],
      ];
    },
    interview: ['Why give reduce a starting value?', 'If no orders qualify, an initial zero returns zero. Reducing an empty array without an initial value throws.'],
    source: api + 'Array/reduce',
  }),
  lesson<number[]>({
    id: 'numeric-sort', title: 'Sort delivery times as numbers', level: 'Intermediate',
    concepts: ['sort', 'Comparator', 'Spread syntax', 'Numeric order'],
    explain: 'Sorting puts entries in order. JavaScript normally sorts numbers as text, so a time of 20 minutes can appear before 7 minutes. Supply a rule for comparing numbers to get the fastest time first.',
    guide: [
      'Start with minutes = [20, 7]. The three dots in [...minutes] spread the entries into a new list. Calling sort on that copy keeps the original order safe.',
      'The function that compares a pair is the comparator. In (a, b) => a - b, comparing 20 with 7 gives 13. This positive result puts 20 after 7, giving [7, 20].',
      'A negative result puts the first time before the second. Zero keeps matching times in their original order.',
    ],
    alternatives: ['-(b - a)', 'Number(a) - Number(b)'],
    task: 'Display delivery times in minutes from fastest to slowest. The input already contains numbers.',
    cases: [['Local deliveries', [12, 3, 28]], ['Express deliveries', [9, 2, 15]]],
    code: 'const minutes = @input;\nconst order = [...minutes];\norder.sort((a, b) => @edit);\nconsole.log(order.join(", "));',
    repair: ['b - a', 'a - b', 'Subtracting a from b produces descending order. Subtracting b from a puts the shorter time first.'],
    hint: 'For a = 2 and b = 10, the expression must be negative.',
    walk(minutes, bad) {
      const order = [...minutes].sort((a, b) => bad ? b - a : a - b);
      return [
        [2, 'order = ' + JSON.stringify(minutes), 'Spread the values into a separate array.'],
        [3, 'order = ' + JSON.stringify(order), 'The comparator sets the order. An engine may compare pairs in different sequences.'],
        [4, order.join(', '), 'Print the sorted copy.'],
      ];
    },
    interview: ['Why not just call sort()?', 'The default compares string representations by UTF-16 units, so 12 can appear before 3.'],
    source: api + 'Array/sort',
  }),
  lesson<string>({
    id: 'object-updates', title: 'Update a record with spread and destructuring', level: 'Intermediate',
    concepts: ['Object properties', 'Destructuring', 'Spread', 'Property precedence'],
    explain: 'You can create an updated record while keeping the original available for comparison. Copy its fields first, then replace the ones that changed.',
    guide: [
      'Start with a record called old holding { id: 8, status: "open" }. The three dots in { ...old } copy its ordinary fields into a new object. This is object spread.',
      'The order decides which value wins, called precedence. In { ...old, status: "paused" }, the last status wins. The new record has id 8 and status "paused". The original remains open.',
      'To read a field into its own name, use const { status } = updated. If updated holds that new record, status gets "paused". This is destructuring.',
      'Spread copies fields that belong directly to the object and are marked for listing (enumerable). It skips inherited fields and shares any nested objects.',
    ],
    alternatives: ['...before, "status": incoming', '...before, status: incoming,', 'id: before.id, status: incoming'],
    task: 'Copy a ticket, replacing its status with the incoming decision while preserving the original ticket.',
    cases: [['Resolved', 'closed'], ['Needs help', 'escalated']],
    code: 'const incoming = @input;\nconst before = { id: 4, status: "open" };\nconst after = { @edit };\nconst { status } = after;\nconsole.log(before.status + " to " + status);',
    repair: ['status: incoming, ...before', '...before, status: incoming', 'Spreading the old record last overwrites your decision. Copy the fields first and write the new status last.'],
    hint: 'Use the existing two fragments but reverse their order.',
    walk(incoming, bad) {
      const status = bad ? 'open' : incoming;
      return [
        [2, 'before.status = open', 'The existing record is still open.'],
        [3, 'after.status = ' + status, 'Read the fields from left to right. The final status takes precedence.'],
        [4, 'status = ' + status, 'The matching field is now available as a local variable.'],
        [5, 'open to ' + status, 'The original status is unchanged.'],
      ];
    },
    interview: ['Can a const object still change?', 'Yes. const prevents reassignment of the binding. It does not freeze the object’s properties.'],
    source: js + 'Reference/Operators/Spread_syntax',
  }),
  lesson<string[]>({
    id: 'sets-and-maps', title: 'Count distinct clients for each team', level: 'Intermediate',
    concepts: ['Set', 'Map', 'Unique values', 'size'],
    explain: 'A Set keeps one copy of each distinct value. A Map lets you look up a value by a name called a key. Together they can count clients without counting the same person twice per team.',
    guide: [
      'The word new creates a fresh collection. With const clients = new Set(["m", "n", "n"]), clients.size gives 2. The repeated "n" adds no extra entry.',
      'Check membership with clients.has("m"), which gives true. Use clients.add("s") to add another client. The size is now 3.',
      'After const teams = new Map(), teams.set("sales", clients) pairs the key "sales" with that Set. Now teams.get("sales").size gives 3.',
    ],
    alternatives: ['new Set(calls.values())', 'new Set([...calls])'],
    task: 'Look up the repair team. Count its unique client IDs instead of counting calls.',
    cases: [['Morning log', ['a', 'a', 'b']], ['Afternoon log', ['c', 'd', 'c', 'e']]],
    code: 'const calls = @input;\nconst teams = new Map();\nteams.set("repair", @edit);\nconsole.log(teams.get("repair").size);',
    repair: ['new Set(calls.keys())', 'new Set(calls)', 'Array keys are the positions 0, 1 and so on. Each position is unique even when the client repeats. Put the IDs themselves in the Set.'],
    hint: 'Pass the whole array to the Set constructor. It iterates over the values.',
    walk(calls, bad) {
      const ids = new Set<string | number>(bad ? calls.keys() : calls);
      return [
        [1, 'calls = ' + JSON.stringify(calls), 'The same ID occurs more than once.'],
        [3, 'repair → ' + JSON.stringify([...ids]), 'The map now holds one set under the repair key.'],
        [4, String(ids.size), 'Retrieve the set and read its number of members.'],
      ];
    },
    interview: ['Would two separate objects containing the same ID deduplicate?', 'No. Object identity determines equality here. Extract the ID values before building the Set.'],
    source: js + 'Guide/Keyed_collections',
  }),
  lesson<number>({
    id: 'closures', title: 'Remember a counter between calls', level: 'Intermediate',
    concepts: ['Lexical scope', 'Closures', 'Function factories', 'Increment'],
    explain: 'A function can remember a number between calls. A closure is a function that keeps access to the names around it, even after the code that created it has finished.',
    guide: [
      'In counter(n), a smaller function is written inside a larger one. Where the smaller function is written determines which names it can use, including n. This rule is called lexical scope.',
      'In () => ++n, empty parentheses mean no input is needed. The ++ before n increases it by one and gives back the new value. Starting at 8 gives 9.',
      'The outer function returns a new function, so it acts as a function factory. With const next = counter(8), two calls to next() give 9 then 10. Both calls use the same n.',
      'Making a second counter with counter(8) starts an independent count. Its first call gives 9 again.',
    ],
    alternatives: ['next.call(null)', 'next.apply(null)'],
    task: 'Generate the next two consecutive receipt numbers. Start a single counter and reuse it for the second receipt.',
    cases: [['Register A', 20], ['Register B', 70]],
    code: 'const start = @input;\nfunction counter(n) {\n  return () => ++n;\n}\nconst next = counter(start);\nconst first = next();\nconsole.log(first + "," + @edit);',
    repair: ['counter(start)()', 'next()', 'Calling counter again creates fresh state. Calling next again increments the original state.'],
    hint: 'Repeat the call used for the first receipt.',
    walk(start, bad) {
      const first = start + 1;
      return [
        [5, 'n = ' + start, 'The variable next receives the returned function.'],
        [6, 'first = ' + first, 'The prefix ++ increases n before returning the number.'],
        [7, first + ',' + (bad ? first : first + 1), bad ? 'A fresh counter repeats the receipt number.' : 'The same captured n advances again.'],
      ];
    },
    interview: ['Would this guarantee unique IDs across browser tabs?', 'No. Each tab can create a separate closure. A shared system needs a shared uniqueness strategy.'],
    source: js + 'Guide/Closures',
  }),
  lesson<number>({
    id: 'method-receiver', title: 'Keep the right receiver for a method', level: 'Intermediate',
    concepts: ['this', 'Methods', 'bind', 'Function references'],
    explain: 'A method is a function you call on an object. In an ordinary method, the name this can refer to that object. Choosing the right object matters when several accounts have different balances.',
    guide: [
      'With account.amount equal to 25, calling account.read() lets an ordinary read method use this.amount to get 25. The object receiving the call is the receiver.',
      'The name read without () passes a reference to the function so it can run later. By itself that reference does not remember an account.',
      'Use const later = read.bind(account) to create a function tied to the account. Calling later() reads 25, even without account before the call.',
    ],
    task: 'Bind the balance reader to the current account before passing it along. The estimate is stale.',
    cases: [['Card settlement', 82], ['Bank settlement', 49]],
    code: 'const current = { amount: @input };\nconst estimate = { amount: 10 };\nfunction read() { return this.amount; }\nconst later = read.bind(@edit);\nconsole.log(later());',
    repair: ['estimate', 'current', 'Binding to estimate always reads its old amount. The current object owns the actual balance.'],
    hint: 'Pass the name of the object that received the input.',
    walk(amount, bad) {
      const value = bad ? 10 : amount;
      return [
        [1, 'current.amount = ' + amount, 'The current record has the latest amount.'],
        [4, 'receiver = ' + (bad ? 'estimate' : 'current'), 'Binding prepares the function without calling it.'],
        [3, 'this.amount = ' + value, 'The later call runs read with the chosen receiver.'],
        [5, String(value), 'Print the returned amount.'],
      ];
    },
    interview: ['Can bind change the this of an arrow function?', 'No. An arrow takes this from its surrounding scope. Use an ordinary function when its receiver should vary.'],
    source: api + 'Function/bind',
  }),
  lesson<number>({
    id: 'recursion', title: 'Count crates across the remaining shelves', level: 'Intermediate',
    concepts: ['Recursion', 'Base case', 'Recursive call', 'Return value'],
    explain: 'Recursion means solving a problem by calling the same function on a smaller version of it. A stock clerk can count the crates on one shelf, ask for the count on all remaining shelves, then add the two answers.',
    guide: [
      'Suppose each shelf holds three crates. For two shelves, count three here and ask the same question about one shelf. That question needs the answer for zero shelves.',
      'The base case is the point where you already know the answer. Zero shelves hold zero crates. The line return 0 ends that call immediately.',
      'Now work backwards. The one-shelf call returns 3 + 0. The two-shelf call returns 3 + 3. Each waiting call receives an answer before adding its own three.',
      'Use small nonnegative whole numbers here. Each call needs space while it waits. Very deep recursion can run out of space. A loop or direct multiplication is simpler for identical shelves.',
    ],
    task: 'Count crates for the supplied shelf count. Check the empty store as well as a full row.',
    cases: [['Full row', 3], ['Empty store', 0]],
    code: 'function crates(n) {\n  if (n === 0) return @edit;\n  return 3 + crates(n - 1);\n}\nconsole.log(crates(@input));',
    repair: ['3', '0', 'Returning three when n is zero counts a shelf that does not exist. Every waiting call then receives a count that is already three too high.'],
    hint: 'How many crates are left when no shelves remain?',
    walk(count, bad) {
      const steps: Moment[] = [[5, 'crates(' + count + ')', 'Start the count with all requested shelves.']];
      for (let n = count; n > 0; n--) {
        steps.push([2, 'n = ' + n, 'A shelf remains, so continue.'],
          [3, '3 + crates(' + (n - 1) + ')', 'Wait for the smaller count before adding three.']);
      }
      let total = bad ? 3 : 0;
      steps.push([2, 'crates(0) returns ' + total, 'The base case ends the chain of calls.']);
      for (let n = 1; n <= count; n++) {
        total += 3;
        steps.push([3, 'crates(' + n + ') returns ' + total, 'Add one shelf as this call returns.']);
      }
      steps.push([5, String(total), 'Display the answer returned to the original caller.']);
      return steps;
    },
    interview: ['Why does this function eventually stop?', 'Starting with a nonnegative whole number, each call subtracts one until it reaches zero. Starting with a negative number would move away from zero.'],
    source: js + 'Guide/Functions#recursion',
  }),
  lesson<number>({
    id: 'step-debugging', title: 'Find the first wrong line on a receipt', level: 'Intermediate',
    concepts: ['Debugging', 'Breakpoints', 'Step over', 'Watch variables', 'Line by line'],
    explain: 'Debugging means finding why a program behaves differently from what you expect. A breakpoint pauses the program so you can inspect the current values. Stepping runs one instruction at a time to find the first difference.',
    guide: [
      'Audit a receipt as you would check each line of a bill. With two items costing 5 each, expect a subtotal of 10, then 12 after one delivery charge of 2. Write these checkpoints down first.',
      'For a real pause, open the developer tools on a local test page, enable breakpoints and run the example there. The debugger statement asks the tools to pause. Without an attached debugger it can have no visible effect.',
      'Check the value of count. Use Step over to run the next line without going inside any function it calls. Add subtotal to Watch, the list of expressions to inspect. Read it after its assignment has run.',
      'Compare the values with your checkpoints. If subtotal is 7 and total is 9, the first error is in the quantity calculation. Fix that line and rerun both cases. The controls here replay a guided trace.',
    ],
    task: 'Identify where the receipt first differs from the expected calculation. Correct the subtotal and leave the fee alone.',
    cases: [['Small order', 3], ['Large order', 6]],
    code: 'const count = @input;\ndebugger;\nconst subtotal = @edit;\nconst total = subtotal + 2;\nconsole.log(total);',
    repair: ['count + 5', 'count * 5', 'The price is 5 for each item. Adding 5 once gives the wrong subtotal before the fee is applied. Multiply the price by the count.'],
    alternatives: ['5 * count'],
    hint: 'Compare the subtotal with the cost of five units of money per item.',
    walk(count, bad) {
      const subtotal = bad ? count + 5 : count * 5;
      return [
        [1, 'count = ' + count, 'Check the input first.'],
        [2, 'count = ' + count, 'Pause before the subtotal has a value. Predict it now.'],
        [3, 'subtotal = ' + subtotal, bad ? 'This is the first difference. The price was added once.' : 'The subtotal includes every item.'],
        [4, 'total = ' + (subtotal + 2), 'The delivery line adds exactly two to whatever it received.'],
        [5, String(subtotal + 2), 'Check the printed result against the bill.'],
      ];
    },
    interview: ['Why inspect the first incorrect value?', 'A later line may calculate correctly using a bad input. Fixing the earliest difference also repairs the results that depend on it.'],
    source: js + 'Reference/Statements/debugger',
  }),
  lesson<string>({
    id: 'event-bubbling', title: 'Handle a click from a new order button', level: 'Intermediate',
    concepts: ['Event bubbling', 'Event delegation', 'Click', 'target', 'currentTarget'],
    explain: 'A click sends a message called an event. Bubbling means the event travels from the clicked element up through the elements that contain it. One listener on a list can handle clicks from many buttons, including buttons added later.',
    guide: [
      'Imagine a request moving from a shop counter to the department desk. The desk receives the request but the counter is still its source.',
      'In a browser page, document.createElement makes an element in memory. append puts the button inside a section. Assigning textContent sets its text. Here the section has a heading word before the button.',
      'addEventListener registers a function to run when the click reaches the section. In this example e.target is the button clicked, and e.currentTarget is the section handling the message. For a button labelled "Ship", reading the button gives Ship. Reading the whole section gives Queue Ship.',
      'The click() call triggers a local test. A click bubbles unless something stops it. Other event types may not bubble. With icons inside real buttons, check which button contains the exact element clicked.',
    ],
    task: 'Read the clicked button label from the section’s listener without including the section heading.',
    cases: [['First order', 'Pack'], ['Second order', 'Dispatch']],
    code: 'const list = document.createElement("section");\nlist.textContent = "Queue ";\nlist.addEventListener("click", e => {\n  console.log(e.@edit.textContent);\n});\nconst button = document.createElement("button");\nbutton.textContent = @input;\nlist.append(button);\nbutton.click();',
    repair: ['currentTarget', 'target', 'currentTarget is the section that owns the listener. Its text includes the heading and the button. target gives the clicked button in this example.'],
    hint: 'Choose the event property for the source of the click.',
    walk(label, bad) {
      return [
        [1, 'section', 'Make the parent element.'],
        [2, 'Queue', 'Set the parent’s own text.'],
        [3, 'listener on section', 'Register one handler before creating the button.'],
        [6, 'button', 'Create the child element.'],
        [7, label, 'Set the action label.'],
        [8, 'section contains button', 'The section is now on the event path.'],
        [9, 'button → section', 'Start the click at the button. It bubbles to the section.'],
        [4, (bad ? 'Queue ' : '') + label, 'The listener runs on the section and can inspect the source.'],
      ];
    },
    interview: ['Why might one parent listener help a changing list?', 'New buttons can use the existing listener when their clicks bubble. Check that each event really comes from an allowed control before acting.'],
    source: web + 'API/Event/target',
  }),
  lesson<string>({
    id: 'event-capture', title: 'Record a request before the button handles it', level: 'Intermediate',
    concepts: ['Event capturing', 'Capture phase', 'Event order', 'addEventListener'],
    explain: 'Capturing is the first part of an event’s journey. The browser follows the path from outer elements towards the clicked element. A parent can listen on this inward trip to record a request before a button processes it.',
    guide: [
      'Think of a receptionist noting an arrival before an order reaches the service desk. Arrival only proves that a request came in. A later check must confirm the outcome.',
      'A panel contains a button. In addEventListener the last argument true asks the parent to listen during capture. With false it waits for the click to bubble back after the button.',
      'Each listener adds a word to a list with push. With capture enabled and a button action called "save", the list becomes ["seen", "save"]. join turns the list into one line of text.',
      'Run this in a browser page. The in-memory elements have no payment or shipping connection.',
    ],
    task: 'Record seen before the requested action for either button. Inspect the order when capture is turned off.',
    cases: [['Ticket desk', 'assign'], ['Help desk', 'reply']],
    code: 'const log = [];\nconst panel = document.createElement("div");\nconst button = document.createElement("button");\npanel.append(button);\npanel.addEventListener("click", () => log.push("seen"), @edit);\nbutton.addEventListener("click", () => log.push(@input));\nbutton.click();\nconsole.log(log.join(" then "));',
    repair: ['false', 'true', 'With false the panel waits for bubbling. The button has already run by then. true selects the earlier capture phase on the panel.'],
    alternatives: ['{ capture: true }'],
    hint: 'Enable the capture flag on the panel listener.',
    walk(action, bad) {
      const first = bad ? action : 'seen';
      const result = first + ' then ' + (bad ? 'seen' : action);
      return [
        [1, 'log = []', 'Start with no events recorded.'],
        [4, 'panel contains button', 'Connect the two elements into one event path.'],
        [5, bad ? 'panel listens on return' : 'panel listens on entry', 'Register the outer listener.'],
        [6, 'button ready', 'Register the action at the target.'],
        [7, 'click', 'Send the event along the path.'],
        [bad ? 6 : 5, first, 'Record the first listener that runs.'],
        [bad ? 5 : 6, result, 'Append the second entry.'],
        [8, result, 'Print the observed order.'],
      ];
    },
    interview: ['Does the first entry prove that the action succeeded?', 'No. It records an attempt. A separate outcome or state check after the action is needed to confirm success.'],
    source: web + 'API/EventTarget/addEventListener',
  }),
  lesson<string>({
    id: 'web-storage', title: 'Keep a draft in the right browser tab', level: 'Intermediate',
    concepts: ['Web storage', 'localStorage', 'sessionStorage', 'Tab lifetime', 'Privacy'],
    explain: 'Web storage lets a web page save small pieces of text under names called keys. localStorage usually survives closing the browser. sessionStorage stays with a page session in a tab, including reloads. A temporary draft and a lasting preference need different lifetimes.',
    guide: [
      'Think of a permanent noticeboard for the team and a notepad at one desk. Pages with the same origin, meaning scheme, host and port, normally share localStorage in a browser profile. Each top-level tab has its own sessionStorage for that origin.',
      'A new tab opened from another page can start with a copy of its session data. Changes then stay separate. Closing the tab normally ends that session. Browser settings and restore features can affect both stores.',
      'Use setItem("draft", "Desk A") to save and getItem("draft") to read. A missing key returns null. This example creates a fresh key with a unique ID and removes it after the read. The two stores can have different entries for the very same key.',
      'Run on a local test page served from localhost with storage enabled. Storage can be cleared or blocked. Keep sensitive data out of both stores. TechVisual models this example without writing a draft to your browser.',
    ],
    task: 'Read the tab’s draft from the same place that received it. Check the result before the temporary key is removed.',
    cases: [['Returns desk', 'Box A'], ['Service desk', 'Tray B']],
    code: 'const key = "demo-" + crypto.randomUUID();\nconst draft = @input;\nsessionStorage.setItem(key, draft);\ntry {\n  const saved = @edit.getItem(key);\n  console.log(draft + " / " + saved);\n} finally {\n  sessionStorage.removeItem(key);\n}',
    repair: ['localStorage', 'sessionStorage', 'The write used sessionStorage. The same key in localStorage has no value here, so it returns null. Read from the tab’s own store.'],
    hint: 'Match the storage name used by setItem. The finally block cleans up in either case.',
    walk(draft, bad) {
      const result = draft + ' / ' + (bad ? 'null' : draft);
      return [
        [1, 'new key', 'A unique temporary name keeps this example separate from any existing draft.'],
        [2, draft, 'Use fictional text only.'],
        [3, 'tab draft = ' + draft, 'Set a text value for this tab.'],
        [5, 'saved = ' + (bad ? 'null' : draft), bad ? 'The other store has no entry.' : 'Read from the same store.'],
        [6, result, 'Print the input beside the retrieved value.'],
        [8, result, 'Remove only the temporary key. The printed text remains visible.'],
      ];
    },
    interview: ['Which store suits a theme shared across tabs?', 'Use localStorage for a small preference that should survive later visits. Handle unavailable storage and offer a default.'],
    source: web + 'API/Web_Storage_API/Using_the_Web_Storage_API',
  }),
  lesson<number>({
    id: 'prototype-chain', title: 'Share defaults through a prototype', level: 'Advanced',
    concepts: ['Prototype chain', 'Object.create', 'Own properties', 'Shadowing'],
    explain: 'A prototype is an object that supplies shared defaults. When a setting is missing, JavaScript looks for it on the prototype, then on the next prototype in the chain.',
    guide: [
      'Let defaults hold { seconds: 30 }. Calling Object.create(defaults) makes a new object linked to those settings. A team created this way reads 30 seconds.',
      'Setting team.seconds = 8 gives the team its own property. It hides the inherited setting, which is called shadowing. The team now reads 8.',
      'Assigning undefined leaves the field in place. The instruction delete team.seconds removes the field, so the next lookup can find 30 again.',
    ],
    alternatives: ['delete team["seconds"]', 'Reflect.deleteProperty(team, "seconds")'],
    task: 'A team set its own timeout. Remove that temporary setting so it inherits the default time limit, even after the default changes.',
    cases: [['Short window', 15], ['Long window', 45]],
    code: 'const defaults = { seconds: @input };\nconst team = Object.create(defaults);\nteam.seconds = 5;\n@edit;\nconsole.log(team.seconds);',
    repair: ['team.seconds = undefined', 'delete team.seconds', 'An own property set to undefined still shadows the prototype. Removing the property lets lookup continue to defaults.'],
    hint: 'Use the delete operator on the local property.',
    walk(seconds, bad) {
      return [
        [2, 'inherited seconds = ' + seconds, 'The team object starts with a link to defaults.'],
        [3, 'own seconds = 5', 'Assigning this field creates a local choice.'],
        [4, 'own property = ' + bad, bad ? 'The name still exists here.' : 'The name is absent from the team itself.'],
        [5, bad ? 'undefined' : String(seconds), 'Read the first matching property along the chain.'],
      ];
    },
    interview: ['How can you tell an inherited field from an own field?', 'Object.hasOwn(team, "seconds") checks only the local object. The in operator also considers inherited fields.'],
    source: js + 'Guide/Inheritance_and_the_prototype_chain',
  }),
  lesson<number>({
    id: 'private-fields', title: 'Protect a balance with a class', level: 'Advanced',
    concepts: ['Class', 'Constructor', 'Encapsulation', 'Private fields', 'Instance methods'],
    explain: 'A class is a plan for creating objects that follow the same rules. Each account has its own balance. Keeping that balance private lets the account check a request before spending money.',
    guide: [
      'The expression new Credit(20) creates one object, called an instance. Its constructor sets the starting balance. The name this refers to this account.',
      'The # in this.#left marks a field that only code inside the class can access directly. Callers use an instance method such as account.spend(6). Keeping the rule beside the data is called encapsulation.',
      'The sign && requires both tests to pass. For a request of 6, the tests 6 > 0 and 6 <= 20 both pass. A request of 21 fails the second test.',
      'The operator -= subtracts and saves the result. Spending 6 from 20 leaves 14. With the same numbers, += would add instead and give 26.',
    ],
    alternatives: ['n <= this.#left && n > 0', '0 < n && n <= this.#left', 'n > 0 && this.#left >= n'],
    task: 'A credit account starts with 10 units. Reject negative withdrawals and print the remaining balance.',
    cases: [['Bad reversal', -3], ['Regular purchase', 4]],
    code: 'class Credit {\n  #left;\n  constructor(n) { this.#left = n; }\n  spend(n) {\n    if (@edit) this.#left -= n;\n    return this.#left;\n  }\n}\nconst account = new Credit(10);\nconst amount = @input;\nconsole.log(account.spend(amount));',
    repair: ['n <= this.#left', 'n > 0 && n <= this.#left', 'A negative value passes the upper limit alone. Subtracting a negative increases credit. The lower limit prevents this.'],
    hint: 'Check n is greater than zero first. Use && to require that test and the existing upper limit.',
    walk(amount, bad) {
      const ok = (bad || amount > 0) && amount <= 10;
      const balance = ok ? 10 - amount : 10;
      return [
        [3, '#left = 10', 'The constructor gives this instance its own balance.'],
        [10, 'amount = ' + amount, 'Pass the requested amount to spend.'],
        [5, 'allowed = ' + ok, ok ? 'Subtract the requested amount.' : 'Skip the update and keep the balance.'],
        [6, '#left = ' + balance, 'Return the private value through the method.'],
        [11, String(balance), 'The caller sees the remaining credit.'],
      ];
    },
    interview: ['Is a private field enough to validate arbitrary payment input?', 'No. Privacy restricts direct access. A real payment handler also validates types, currency units, limits and authorisation.'],
    source: js + 'Reference/Classes/Private_elements',
  }),
  lesson<number>({
    id: 'method-overriding', title: 'Override a delivery quote', level: 'Advanced',
    concepts: ['Inheritance', 'extends', 'Method overriding', 'super', 'Polymorphism'],
    explain: 'Inheritance lets a class reuse another class’s behaviour. A delivery service can start with the standard price rule and change just the way it calculates an express quote.',
    guide: [
      'Start with a Standard delivery. Its quote(3) multiplies 3 kilometres by 2 and returns 6.',
      'The words Express extends Standard make Express a child class. Defining its own quote method overrides the inherited one. Inside that method, super.quote(3) calls the parent rule.',
      'Express adds 5 to the parent result, giving 11. The same call route.quote(3) gives 6 or 11 depending on the object. This is polymorphism.',
    ],
    alternatives: ['super["quote"](km)'],
    task: 'The standard charge is 2 per kilometre. Express shipping includes that amount and a fixed fee of 5.',
    cases: [['City', 4], ['Outskirts', 13]],
    code: 'class Standard {\n  quote(km) { return km * 2; }\n}\nclass Express extends Standard {\n  quote(km) { return @edit + 5; }\n}\nconst route = new Express();\nconsole.log(route.quote(@input));',
    repair: ['km', 'super.quote(km)', 'Kilometres are a distance. The parent method turns them into a charge before the fee is added.'],
    hint: 'Call the parent quote method using super and pass km.',
    walk(km, bad) {
      const base = bad ? km : km * 2;
      return [
        [7, 'route = Express', 'An Express object inherits the standard pricing method and has its own override.'],
        [5, 'km = ' + km, 'Lookup finds the Express version first.'],
        ...(bad ? [] : [[2, 'base charge = ' + base, 'super.quote uses the inherited calculation.'] as Moment]),
        [8, String(base + 5), 'The override adds 5 and returns the total.'],
      ];
    },
    interview: ['Does JavaScript choose overloaded methods by argument type?', 'Ordinary JavaScript has no signature-based overload selection. A later same-named public method replaces an earlier one. Use explicit argument checks or distinct method names.'],
    source: js + 'Reference/Classes/extends',
  }),
  lesson<string>({
    id: 'exact-patterns', title: 'Validate a complete reference with a pattern', level: 'Advanced',
    concepts: ['Regular expressions', 'test', 'Anchors', 'Quantifiers'],
    explain: 'A regular expression is a pattern for checking text. It helps you catch a mistyped reference before using it to find a record.',
    guide: [
      'In /[A-Z]{2}/, the slashes surround the pattern. The brackets allow one uppercase English letter. The repeat count {2}, called a quantifier, asks for two letters such as QR.',
      'Add [0-9]{3} for three digits, such as 047. The anchors ^ and $ pin the pattern to the beginning and end of the text.',
      'Calling test("QR047") on the full pattern gives true. Calling test("QR047X") gives false because an extra letter comes after the digits.',
    ],
    task: 'Accept exactly two uppercase English letters followed by three digits. Return the code if valid and "invalid" otherwise.',
    cases: [['Imported note', 'REF AB123'], ['Shipping label', 'XY814']],
    code: 'const value = @input;\nconst pattern = /@edit[A-Z]{2}[0-9]{3}$/;\nconsole.log(pattern.test(value) ? value : "invalid");',
    repair: ['.*', '^', 'A wildcard can consume a leading note and let a suffix pass. An initial anchor forces the letters to begin at the first position.'],
    hint: 'Replace the wildcard and star with the start anchor.',
    walk(value, bad) {
      const valid = (bad ? /.*[A-Z]{2}[0-9]{3}$/ : /^[A-Z]{2}[0-9]{3}$/).test(value);
      return [
        [1, 'value = ' + value, 'The imported text might include words outside the code.'],
        [2, 'start anchored = ' + !bad, 'The end must always follow the third digit.'],
        [3, valid ? value : 'invalid', 'test returns ' + valid + '. Only matching text passes through.'],
      ];
    },
    interview: ['Does this check prove the reference exists?', 'No. It proves only that the text has the required shape. Check a trusted record for existence.'],
    source: js + 'Guide/Regular_expressions',
  }),
  lesson<string>({
    id: 'json-errors', title: 'Recover from an unreadable JSON record', level: 'Advanced',
    concepts: ['JSON.parse', 'try', 'catch', 'SyntaxError', 'Error handling'],
    explain: 'JSON is a way to write records as text. Reading an incomplete record can interrupt your program. This interruption is called an exception, and your code can handle it.',
    guide: [
      'Start with the text {"items":9}. JSON.parse reads it as an object and .items gives the number 9. A missing closing brace would break the JSON rules and cause a SyntaxError.',
      'Put the risky step inside try. If it fails, JavaScript jumps to catch (error), where error holds the reason for the failure.',
      'The check error instanceof SyntaxError asks whether this is that kind of error. The ! sign reverses a yes or no answer. The instruction throw error passes other problems on so they stay visible.',
      'Here the warning for broken JSON is "unreadable". A valid record like {"items":0} still reports the real count 0.',
    ],
    alternatives: ["'unreadable'", '`unreadable`'],
    task: 'Show the item count from a saved record. Print "unreadable" when the text cannot be parsed, so corrupt data never looks like an empty result.',
    cases: [['Incomplete record', '{"items":'], ['Complete record', '{"items":6}']],
    code: 'const raw = @input;\nlet report;\ntry {\n  report = JSON.parse(raw).items;\n} catch (error) {\n  if (!(error instanceof SyntaxError)) throw error;\n  report = @edit;\n}\nconsole.log(report);',
    repair: ['0', '"unreadable"', 'Zero means a valid empty result. The explicit text keeps the parse failure distinguishable.'],
    hint: 'Use the quoted warning text from the requirement.',
    walk(raw, bad) {
      const frames: Moment[] = [[1, 'raw = ' + raw, 'The record arrives as text.']];
      let report: number | string;
      try {
        report = (JSON.parse(raw) as { items: number }).items;
        frames.push([4, 'items = ' + report, 'Read the property and skip the catch block.']);
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        report = bad ? 0 : 'unreadable';
        frames.push([4, 'SyntaxError', 'The record ends before the value. Control jumps to catch.'],
          [7, 'report = ' + report, 'This is a parse error, so select the fallback.']);
      }
      return [...frames, [9, String(report), 'The caller gets the selected report.']];
    },
    interview: ['Is valid JSON enough to trust the item count?', 'No. A valid document could have missing fields or negative counts. Verify the shape and require a nonnegative integer.'],
    source: js + 'Reference/Statements/try...catch',
  }),
  lesson<number>({
    id: 'promise-chains', title: 'Pass a result through a promise chain', level: 'Advanced',
    concepts: ['Promise', 'Fulfilment', 'then', 'Return values', 'Rejection'],
    explain: 'A promise lets a program describe work whose result may arrive later. Success is called fulfilment. Failure is called rejection. You can arrange several steps so each uses the result of the one before it.',
    guide: [
      'Start with Promise.resolve(4). This example already has a successful result of 4. In an application the order might still be loading.',
      'Calling .then(...) sets up a function to run when the result is ready, after the current code finishes. In units => { ... }, units receives 4.',
      'The calculation units * 3 gives 12. Use return to pass that value on. The next .then receives 12 and can print it.',
      'With a block of instructions inside braces, leaving out return gives undefined to the next step. The keyword void explicitly discards a value. A rejection instead skips success steps until an error handler such as .catch(...) handles it.',
    ],
    task: 'A completed order lookup supplies a number of units. Forward the price at 3 per unit to the receipt.',
    cases: [['Mini order', 2], ['Bulk order', 15]],
    code: 'const order = Promise.resolve(@input);\norder.then(units => {\n  @edit units * 3;\n}).then(total => console.log(String(total)));',
    repair: ['void', 'return', 'void evaluates the multiplication but discards its value. return passes the product to the next handler.'],
    hint: 'Use the keyword that hands a result back from a function.',
    walk(units, bad) {
      const total = bad ? undefined : units * 3;
      return [
        [1, 'fulfilled value = ' + units, 'The sample starts with an already fulfilled promise.'],
        [3, 'product = ' + units * 3, 'The first handler runs after the current synchronous work.'],
        [4, String(total), 'The next handler receives the first handler’s return value.'],
      ];
    },
    interview: ['What if the first handler throws?', 'Its returned promise rejects. The next success handler is skipped and a later catch can handle the rejection.'],
    source: js + 'Guide/Using_promises',
  }),
  lesson<string>({
    id: 'event-loop', title: 'Predict the order of queued work', level: 'Advanced',
    concepts: ['Event loop', 'Call stack', 'Microtasks', 'Timers'],
    explain: 'The event loop coordinates when a browser runs waiting jobs. A timer can ask for a job to run later, even while other instructions are running.',
    guide: [
      'Suppose a script schedules a timer to record "send" with setTimeout(..., 0). Zero means no extra delay was requested. The timer still has to wait.',
      'Calling queueMicrotask(...) schedules a small job, called a microtask, to record "check". The script then records "save" immediately.',
      'The call stack tracks the functions still running or waiting for a call to return. After the script finishes and the stack empties, the browser runs the waiting microtasks before the next timer task.',
      'The recorded order is save, check, send. To read the example below, events.push adds one entry and join combines the entries into text.',
    ],
    task: 'Record the click first, refresh the count after the current script and then print the timer report. The model shows order, not elapsed time.',
    cases: [['Stock action', 'reserve'], ['Support action', 'reply']],
    code: 'const events = [];\nsetTimeout(() => console.log(events.join(" / ")), 0);\n@edit(() => events.push("refresh"));\nevents.push(@input);',
    repair: ['setTimeout', 'queueMicrotask', 'A second zero-delay timer queues the refresh behind the first timer here. A microtask runs before that timer can print.'],
    hint: 'Use the built-in function that queues a microtask.',
    walk(action, bad) {
      const parts = bad ? [action] : [action, 'refresh'];
      return [
        [2, 'timer = report', 'Schedule an output callback. It cannot run yet.'],
        [3, (bad ? 'timer' : 'microtask') + ' = refresh', 'The choice of queue determines the ordering.'],
        [4, 'events = ' + action, 'The synchronous push happens before either callback.'],
        ...(bad ? [] : [[3, 'events = ' + parts.join(', '), 'Process the microtask before the next timer.'] as Moment]),
        [2, parts.join(' / '), 'The report reflects only entries already pushed when the first timer runs.'],
      ];
    },
    interview: ['Why can a timer be late?', 'The current script and pending microtasks may still be running. A delay is not an exact start time.'],
    source: web + 'API/HTML_DOM_API/Microtask_guide',
  }),
  lesson<number>({
    id: 'execution-context', title: 'Count every jar on a packing slip', level: 'Advanced',
    concepts: ['Execution context', 'Function calls', 'Parameters', 'Local variables', 'Nested calls'],
    explain: 'Each time a function runs, JavaScript keeps track of its inputs, its local names and where it is in the instructions. This record is called an execution context. It lets a packing team count a whole batch while a helper works with just the jars going into boxes.',
    guide: [
      'Picture two slips, each with a space marked count. The supervisor writes 13 on one. One jar goes on display, so the packer writes 12 on the other. Both slips stay correct.',
      'In function manifest(count), count is the name for the input, called a parameter. Calling manifest(13) starts a new context with count equal to 13. The braces hold its instructions. The line const packed = count - 1 saves 12 in this call.',
      'Calling boxes(packed) starts another context. Inside function boxes(count), the name count now means 12. The instruction return count / 4 divides by four and sends 3 back to the waiting call.',
      'Back in manifest, count still means 13. With cartons equal to 3, the expression count + " jars, " + cartons + " boxes" joins the values with text to give 13 jars, 3 boxes.',
    ],
    task: 'Keep one jar on display and pack the rest four to a box. Print the total jars made, including the display jar, and the number of full boxes.',
    cases: [['Morning batch', 9], ['Evening batch', 21]],
    code: 'function boxes(count) {\n  return count / 4;\n}\nfunction manifest(count) {\n  const packed = count - 1;\n  const cartons = boxes(packed);\n  return @edit + " jars, " + cartons + " boxes";\n}\nconsole.log(manifest(@input));',
    repair: ['packed', 'count', 'The value packed leaves out the display jar. After boxes returns, the count in manifest still holds the whole batch. Use that number on the slip.'],
    hint: 'Which name received the full batch when manifest began? The helper has its own name for its input.',
    walk(count, bad) {
      const packed = count - 1;
      const cartons = packed / 4;
      const slip = (bad ? packed : count) + ' jars, ' + cartons + ' boxes';
      return [
        [9, 'manifest(' + count + ')', 'The print instruction needs a slip, so it calls manifest with the full batch.'],
        [5, 'count = ' + count + ', packed = ' + packed, 'Set one jar aside. Both numbers belong to this call of manifest.'],
        [6, 'boxes(' + packed + ')', 'Pass the smaller number to boxes. The manifest call waits here.'],
        [2, 'boxes count = ' + packed + ', manifest count = ' + count, 'Divide the helper’s own count by four and return ' + cartons + '.'],
        [6, 'count = ' + count + ', cartons = ' + cartons, 'Resume manifest and save the returned number of boxes.'],
        [7, slip, bad ? 'The slip uses only the packed jars and misses the display jar.' : 'The original count is still ' + count + ' when manifest resumes. Only the box calculation excluded the display jar.'],
        [9, slip, 'The console prints the slip returned by manifest.'],
      ];
    },
    interview: ['If two batches run through manifest, can the second call see the first call’s packed value by name?', 'Each call gets a fresh local name for packed. It calculates the value from its own count. To compare batches, keep the results outside the function.'],
    source: js + 'Reference/Execution_model#stack_and_execution_contexts',
  }),
  lesson<string>({
    id: 'call-stack', title: 'Trace the approval history of a contract', level: 'Advanced',
    concepts: ['Call stack', 'Stack frames', 'Last in, first out', 'Return order', 'Synchronous calls'],
    explain: 'When one function asks another for an answer, the first waits. JavaScript keeps a stack of these unfinished calls. Each entry, called a frame, records where to continue. Following the stack explains why a contract gets checked before the approval and filing steps finish.',
    guide: [
      'Imagine a stack of job slips. To file a contract you need approval. To approve it you need a check. Put each new request on top and finish the top slip first.',
      'Start with file("P2"). The parentheses call the function with the contract code. In const approved = approve(id), file waits for approve to finish. When approve calls check(id), the three frames from bottom to top are file, approve, check.',
      'Inside check, return id + " checked" joins the code and the word with a space. The check frame leaves the stack and approve receives "P2 checked". Appending " approved" gives "P2 checked approved".',
      'The approve frame leaves next. The waiting file call receives that whole history and appends " filed". The result is P2 checked approved filed. This order is called last in, first out.',
    ],
    task: 'Print the contract code followed by checked, approved and filed in the order the three calls finish. Keep the history returned by each call.',
    cases: [['Lease', 'L8'], ['Supply agreement', 'S3']],
    code: 'function check(id) {\n  return id + " checked";\n}\nfunction approve(id) {\n  const checked = check(id);\n  return checked + " approved";\n}\nfunction file(id) {\n  const approved = approve(id);\n  return @edit + " filed";\n}\nconsole.log(file(@input));',
    repair: ['id', 'approved', 'The original id contains only the contract code. Use the value returned by approve so the check and approval survive the last return.'],
    hint: 'Look at the name file fills in when the frame above it finishes. That value contains both earlier steps.',
    walk(id, bad) {
      const checked = id + ' checked';
      const approved = checked + ' approved';
      const filed = (bad ? id : approved) + ' filed';
      return [
        [12, 'file(' + id + ')', 'Start the filing request. Follow just the three contract functions, with the newest frame on the right.'],
        [9, 'file → approve', 'The file frame waits for the result of approve.'],
        [5, 'file → approve → check', 'The approval needs a check. Both earlier calls are waiting.'],
        [2, 'return ' + checked, 'The top frame, check, finishes first and sends back the checked contract.'],
        [5, 'file → approve', 'The check frame has gone. Save its result in checked and continue inside approve.'],
        [6, 'return ' + approved, 'The approval adds its own word and returns the longer history.'],
        [9, 'file holds ' + approved, 'Only file remains among these three calls. It saves the history in approved.'],
        [10, 'return ' + filed, bad ? 'The last call starts again with the bare code, losing the two completed steps.' : 'The check finished first and approval finished second. The file call adds its word to their combined result and returns last.'],
        [12, filed, 'The console receives the final history from file.'],
      ];
    },
    interview: ['A debugger pauses inside check. Which contract function resumes next, and why?', 'The frame directly below check belongs to approve. It receives the checked contract when check returns. The file call has to wait until approve also returns.'],
    source: js + 'Reference/Execution_model#agent_execution_model',
  }),
  lesson<string>({
    id: 'heap-gc', title: 'Release a closed document preview', level: 'Advanced',
    concepts: ['Memory heap', 'Garbage collection', 'Object references', 'Reachability', 'null'],
    explain: 'A program can keep a document in memory long after its window closes. The area used to store objects is called the heap. JavaScript can reclaim space for an object once the program has no way to reach it. This automatic cleanup is called garbage collection.',
    guide: [
      'Think of two bookmarks pointing to the same file. Removing one bookmark leaves the other route open. A reference is a way to reach an object, like one of those bookmarks.',
      'In let preview = { id: "M5" }, the braces create a record and let gives it a name you can change. Writing const panel = { draft: preview } puts a reference to that same record in the draft field. The dot in panel.draft reads the field.',
      'Assigning preview = null clears the first reference. The word null means there is no object there. Reading panel.draft.id still gives "M5" because the panel has its own reference.',
      'Now set panel.draft = null. With no other paths, the record can be collected. The test panel.draft === null checks that the link is gone. In test ? "closed" : "open", a true test selects "closed". This tells us nothing about when memory will be reclaimed.',
    ],
    task: 'Close the preview by clearing both references to its record. Keep the document code as text and report whether the panel link is closed or open.',
    cases: [['Invoice', 'I42'], ['Delivery note', 'D19']],
    code: 'const code = @input;\nlet preview = { id: code };\nconst panel = { draft: preview };\npreview = null;\n@edit = null;\nconst state = panel.draft === null ? "closed" : "open";\nconsole.log(code + " " + state);',
    repair: ['preview', 'panel.draft', 'Clearing preview twice leaves the panel pointing to the record. Clear the draft field as well so the last path to the object disappears in this example.'],
    alternatives: ['panel["draft"]'],
    hint: 'Follow the second path from the panel to its draft field. Clear the field that holds the reference.',
    walk(code, bad) {
      const state = bad ? 'open' : 'closed';
      return [
        [1, 'code = ' + code, 'Keep the short text separately for the closing message.'],
        [2, 'preview → record ' + code, 'Create a record on the heap and keep a reference in preview.'],
        [3, 'preview and panel.draft → record ' + code, 'The panel gets a second path to the same record. There is still just one preview object.'],
        [4, 'preview = null, panel.draft.id = ' + code, 'The first link disappears. The panel still reaches the record.'],
        [5, bad ? 'panel.draft → record ' + code : 'preview = null, panel.draft = null', bad ? 'Clearing the empty name again leaves the panel link intact.' : 'Clearing the field removes the last path in this program. The record is now eligible for collection.'],
        [6, 'state = ' + state, bad ? 'The panel still points to the record, so the null check fails.' : 'The draft field now holds null, so the link is closed. Collection can happen later.'],
        [7, code + ' ' + state, 'The separate code text remains available for the message.'],
      ];
    },
    interview: ['The panel link is closed, but a list of recent documents still holds the record. Can it be collected?', 'A list that the program can still use provides another path to the record. The record remains reachable through that list. Even after the final path disappears, the engine chooses when to reclaim memory.'],
    source: js + 'Guide/Memory_management#mark-and-sweep_algorithm',
  }),
  lesson<string>({
    id: 'lexical-environment', title: 'Route returns without changing the main desk', level: 'Advanced',
    concepts: ['Lexical environment', 'Name lookup', 'Scope chain', 'Block scope', 'Shadowing'],
    explain: 'A branch can use a special desk for returns while keeping its usual desk for everything else. JavaScript uses the way code is nested to decide which names an instruction can read. A lexical environment keeps track of local names and links to the surrounding environment.',
    guide: [
      'Imagine a notice inside a room and a general notice in the hall. Check the room first. If it names a desk, use that desk. If it says nothing about the branch, look in the hall for the branch name.',
      'Start with const branch = "West" and const desk = "Main". Braces around a group of instructions form a block. A name declared with const inside the block belongs to that block. This area of visibility is called its scope.',
      'Inside the block, const desk = "Returns" hides the outer desk. This is shadowing. In branch + " " + desk, lookup finds desk locally and follows the link outward for branch. Joining the words gives "West Returns".',
      'Use let slip outside the block to make a name you can fill in later. Assign slip inside the block. After the closing brace, slip still holds "West Returns" and desk once again means "Main".',
    ],
    task: 'Print the branch and its temporary Returns desk on the slip. After the slash, show the regular Main desk still in use outside the block.',
    cases: [['City branch', 'Central'], ['Coastal branch', 'Harbour']],
    code: 'const branch = @input;\nconst desk = "Main";\nlet slip;\n{\n  const @edit = "Returns";\n  slip = branch + " " + desk;\n}\nconsole.log(slip + " / " + desk);',
    repair: ['counter', 'desk', 'The inner name counter leaves lookup for desk free to reach Main. Give the temporary desk the same name as the outer one so lookup stops inside the block.'],
    hint: 'Read the last name on the slip line. Declare that same name inside the braces to hide the usual desk there.',
    walk(branch, bad) {
      const slip = branch + ' ' + (bad ? 'Main' : 'Returns');
      return [
        [1, 'branch = ' + branch, 'The branch name belongs to the surrounding code.'],
        [2, 'outer desk = Main', 'Save the regular desk outside the temporary block.'],
        [3, 'slip = undefined', 'Reserve a place for the completed slip that the print line can still read.'],
        [5, 'inner ' + (bad ? 'counter' : 'desk') + ' = Returns', bad ? 'The new name is counter. No local name hides desk.' : 'The block has its own desk. The outer desk still holds Main.'],
        [6, 'slip = ' + slip, bad ? 'Both branch and desk come from outside because the local name counter matches neither.' : 'Lookup reads branch from outside and stops at the inner desk for Returns. It saves the joined text in the outer slip.'],
        [8, slip + ' / Main', 'Outside the braces the desk name refers to Main again. The saved slip keeps the text chosen inside.'],
      ];
    },
    interview: ['Why can the returns block fill in the outer slip without changing the outer desk?', 'Lookup handles each name separately. The block declares its own desk, so that name stops there. It has no local slip, so the assignment reaches the surrounding slip.'],
    source: js + 'Guide/Closures#scoping_with_let_and_const',
  }),
  lesson<number>({
    id: 'hoisting-tdz', title: 'Calculate a repair fee in the right order', level: 'Advanced',
    concepts: ['Hoisting', 'Function declarations', 'Temporal dead zone', 'TDZ', 'Initialisation', 'ReferenceError'],
    explain: 'A workshop can use its pricing rule before the bill is ready. In JavaScript, a function declared later in the file can already be available when a calculation starts. Reading a total before its first value is set can stop the calculation.',
    guide: [
      'Think of a printed invoice form. The price rule is already on the form. The total has a labelled box, but the box cannot supply a value until you fill it in.',
      'JavaScript prepares some names before it runs the instructions in their scope. This behaviour is called hoisting. A declaration such as function charge(time) { return time * 12; } makes the function available throughout its scope. Calling charge(3) earlier in that scope gives 36.',
      'For let and const, the time from entering the scope until the name is first set by its declaration is the temporal dead zone, or TDZ. Reading total during that time raises a ReferenceError. Even a later line like const total = labour + 5 cannot rescue the earlier read.',
      'The braces after try contain the calculation. If it fails, catch (error) receives the problem and error.name gives its kind. For 3 hours, pass the hours to charge first. Then add 5 to 36 for a total of 41. The catch block is skipped.',
    ],
    task: 'Charge 12 per hour plus a fixed callout fee of 5. Print the hours and fee. If the calculation fails, keep the hours and report the error name.',
    cases: [['Screen repair', 2], ['Engine service', 6]],
    code: 'const hours = @input;\nlet note;\ntry {\n  const labour = charge(@edit);\n  const total = labour + 5;\n  note = "fee " + total;\n} catch (error) {\n  note = error.name;\n}\nfunction charge(time) { return time * 12; }\nconsole.log(hours + " hours, " + note);',
    repair: ['total', 'hours', 'JavaScript tries to read total before calling charge. That name is still in its temporal dead zone. Pass the hours already available on line one and calculate total afterwards.'],
    hint: 'The function is ready. Which input already has a number before the try block begins?',
    walk(hours, bad) {
      const steps: Moment[] = [
        [1, 'hours = ' + hours + ', charge available', 'The function declaration is already available. Save the hours supplied by the technician.'],
        [3, 'labour and total uninitialised', 'Enter the block. Both local names exist, but neither can be read yet.'],
      ];
      if (bad) {
        steps.push(
          [4, 'ReferenceError', 'Reading total fails while preparing the argument. The charge function never starts.'],
          [8, 'note = ReferenceError', 'The early read skips the calculation. The catch block saves the error name.'],
          [11, hours + ' hours, ReferenceError', 'The hours came from outside the block, so they can still be printed with the error.'],
        );
      } else {
        const labour = hours * 12;
        const total = labour + 5;
        steps.push(
          [4, 'charge(' + hours + ')', 'The hours are ready. Call the function declared further down the file.'],
          [10, 'return ' + labour, 'Multiply the hours by 12 and send back the labour cost.'],
          [4, 'labour = ' + labour, 'Save the returned amount. It is now safe to read labour.'],
          [5, 'total = ' + total, 'Add the fixed callout fee. This sets the first value of total and ends its temporal dead zone.'],
          [6, 'note = fee ' + total, 'Using the available hours lets charge return ' + labour + '. Adding 5 gives ' + total + ', which is ready to use in the note.'],
          [11, hours + ' hours, fee ' + total, 'No error occurred, so the console prints the hours and the completed fee.'],
        );
      }
      return steps;
    },
    interview: ['A colleague suggests moving only the charge declaration above the bill. Would that fix the early read?', 'The function is already available through hoisting. JavaScript must read its argument before entering the function. Use the recorded hours and calculate the total after charge returns.'],
    source: js + 'Reference/Statements/let#temporal_dead_zone_tdz',
  }),
  lesson<string>({
    id: 'currying', title: 'Reuse a warehouse prefix on two shelf labels', level: 'Advanced',
    concepts: ['Currying', 'Arrow functions', 'Returning functions', 'Partial application'],
    explain: 'When several labels share the same warehouse code, enter it once and supply each shelf number later. Currying turns a function that takes several inputs together into a sequence of functions that each take one input.',
    guide: [
      'Think of a label printer. Load the warehouse prefix once. Each time you enter a shelf number, the printer combines that number with the prefix already in place.',
      'A two-input call could look like label("NW", 3). Its curried form is label("NW")(3). The first pair of parentheses asks for a function set up for NW. The second pair calls that function with 3.',
      'Read prefix => shelf => prefix + "-" + shelf from the right. The inner arrow makes a function that takes a shelf number and joins it to the prefix with a dash. The outer arrow takes a prefix and returns that function.',
      'With const print = label("NW"), the value saved in print is a function. Supplying just the prefix now is called partial application. The calls print(3) and print(7) produce NW-3 and NW-7.',
    ],
    task: 'Set up one printer for the current warehouse. Use it to label shelves 4 and 5 with the warehouse code first and a dash before each number.',
    cases: [['Airport warehouse', 'AP'], ['Riverside warehouse', 'RV']],
    code: 'const site = @input;\nconst label = prefix => shelf => prefix + "-" + shelf;\nconst print = label(site);\nconst first = print(4);\nconst second = @edit;\nconsole.log(first + ", " + second);',
    repair: ['label(5)(site)', 'print(5)', 'The first call to label sets the prefix. Passing 5 there puts the number first. The saved print function already knows the warehouse, so give it just the second shelf number.'],
    hint: 'Follow the pattern on the first shelf line. The function returned on line three needs only the shelf number.',
    walk(site, bad) {
      const first = site + '-4';
      const second = bad ? '5-' + site : site + '-5';
      return [
        [1, 'site = ' + site, 'Read the code shared by both labels.'],
        [2, 'label expects a prefix', 'Define the two stages. The first returns a function and the second returns text.'],
        [3, 'print remembers ' + site, 'Call the outer function once. No shelf number has been supplied yet.'],
        [4, 'first = ' + first, 'Call the saved function with shelf 4. It places the stored prefix before the number.'],
        [5, 'second = ' + second, bad ? 'A new first call sets the prefix to 5. Supplying the site second puts it on the wrong end.' : 'The same function keeps ' + site + ' as the prefix. Only the shelf number changes from 4 to 5.'],
        [6, first + ', ' + second, 'Join the two finished labels in shelf order.'],
      ];
    },
    interview: ['Why save label(site) instead of label(site)(4) before printing more shelves?', 'The first expression gives you a function waiting for a shelf number. You can call it repeatedly with different numbers. The second expression has already used both inputs and gives you one finished string.'],
    source: js + 'Guide/Closures#closure',
  }),
  lesson<string[]>({
    id: 'iterators', title: 'Call the next two visitors at reception', level: 'Advanced',
    concepts: ['Iterators', 'Iterable', 'Array.values', 'next', 'value', 'done'],
    explain: 'A receptionist needs to know whose turn comes next and when the list ends. An iterator is an object that remembers a position and gives you one result each time you ask. You can pause between requests without losing your place.',
    guide: [
      'Think of a visitor list with a bookmark. A list you can read one entry at a time is iterable. In JavaScript an array such as ["Jo", "Kay"] is iterable. Calling names.values() gives you an iterator, like placing a fresh bookmark at the start.',
      'Save the iterator with const line = names.values(). Each call to line.next() gives a small record. Read its .value field for the name and its .done field to check whether the request reached the end.',
      'The first call gives Jo with done equal to false. The second gives Kay with done still false because that request delivered a name. A third call gives undefined for value and true for done.',
      'A fresh names.values() would start again at Jo. Reuse line for all three requests. The original array still contains both names. In the report, + joins the names and turns the final true or false into text.',
    ],
    task: 'Call both visitors in arrival order, then check the same iterator once more. Print both names and the done flag from that final check.',
    cases: [['Opening shift', ['Mia', 'Dev']], ['Closing shift', ['Anu', 'Leo']]],
    code: 'const names = @input;\nconst line = names.values();\nconst first = line.next();\nconst second = @edit;\nconst end = line.next();\nconsole.log(first.value + ", " + second.value + ", done=" + end.done);',
    repair: ['names.values().next()', 'line.next()', 'A new iterator starts at the first visitor. The original iterator still has the second visitor waiting, so its final check gives false. Ask that same iterator for every name.'],
    hint: 'Use the bookmark already moved by the first call. Ask it to advance once more.',
    walk(names, bad) {
      const line = names.values();
      const first = line.next();
      const second = bad ? names.values().next() : line.next();
      const end = line.next();
      return [
        [1, 'names = ' + JSON.stringify(names), 'Read the two names in arrival order.'],
        [2, 'line at the start', 'Create one iterator. It has yet to give out a name.'],
        [3, 'first.value = ' + first.value + ', done = ' + first.done, 'The first request delivers a visitor. The next request on line will reach the second name.'],
        [4, 'second.value = ' + second.value + ', done = ' + second.done, bad ? 'A fresh iterator repeats the first name and leaves line in place.' : 'The same iterator delivers the second name. This request still found a visitor.'],
        [5, 'end.value = ' + end.value + ', done = ' + end.done, bad ? 'The original line has advanced only once. This check takes the second name, so done is false.' : 'Both names came from one iterator. The third request finds no more names, so done is true.'],
        [6, first.value + ', ' + second.value + ', done=' + end.done, 'Print the two saved names and the flag from the final request.'],
      ];
    },
    interview: ['After the final check, can another receptionist read the original list from the start?', 'The iterator kept the position. The array still holds the names. Calling names.values() again creates a separate iterator at the beginning.'],
    source: js + 'Guide/Iterators_and_generators#iterators',
  }),
  lesson<number>({
    id: 'generators', title: 'Issue two consecutive collection tickets', level: 'Advanced',
    concepts: ['Generators', 'function*', 'yield', 'Pause and resume', 'return', 'for…of'],
    explain: 'A ticket dispenser produces a number only when someone asks for one. A generator is a function that can pause after handing over a value, remember its place and continue on the next request. This lets a desk issue tickets one at a time.',
    guide: [
      'The star in function* tickets(start) marks a generator function. Calling tickets(30) prepares a dispenser with a starting number of 30. Its instructions wait for the first request.',
      'The loop for (const n of tickets(30)) asks for one result at a time. On the first request, yield start hands over 30 and pauses. The loop puts 30 in n. Starting with an empty list [], printed.push(n) adds that number to the list.',
      'On the next request the dispenser resumes after the pause. The instruction yield start + 1 supplies 31. The following request reaches the end, so the loop stops. Calling printed.join(", ") makes the text 30, 31.',
      'A return instruction ends the generator. A direct next() call can see the returned value together with done set to true. A for…of loop stops on that signal and leaves the final return value out of the list.',
    ],
    task: 'Supply the starting ticket and the next consecutive number to the loop. Print both ticket numbers separated by a comma and a space.',
    cases: [['Front counter', 41], ['Side counter', 86]],
    code: 'function* tickets(start) {\n  yield start;\n  @edit start + 1;\n}\nconst printed = [];\nfor (const n of tickets(@input)) {\n  printed.push(n);\n}\nconsole.log(printed.join(", "));',
    repair: ['return', 'yield', 'Returning the second number marks the generator as finished. The loop skips a result with done set to true. Yield the second number so the loop receives it before the generator finishes.'],
    hint: 'Use the same keyword that hands the first ticket to the loop and pauses the dispenser.',
    walk(start, bad) {
      const next = start + 1;
      const printed = [start];
      const steps: Moment[] = [
        [5, 'printed = []', 'The list starts empty. Declaring the generator has issued no tickets.'],
        [6, 'tickets(' + start + ')', 'Create the generator. The loop makes the first request.'],
        [2, 'value = ' + start + ', done = false', 'Hand out the starting ticket and pause here.'],
        [7, 'printed = [' + start + ']', 'The loop adds the first ticket to the list.'],
        [6, 'next request', 'Ask the same dispenser to resume after the first yield.'],
        [3, 'value = ' + next + ', done = ' + bad, bad ? 'The return carries a number but also marks the generator as finished.' : 'The second yield supplies the next number and pauses again.'],
      ];
      if (!bad) {
        printed.push(next);
        steps.push(
          [7, 'printed = [' + printed.join(', ') + ']', 'The loop receives the second ticket and adds it to the list.'],
          [6, 'next request', 'The loop checks for another ticket.'],
          [4, 'value = undefined, done = true', 'After two yields, the generator resumes at the end of the function. Both numbers have already reached the loop.'],
        );
      } else {
        steps.push([6, 'done = true, printed = [' + start + ']', 'The loop sees the finish signal and skips the returned number. Only the first ticket reached the list.']);
      }
      return [...steps, [9, printed.join(', '), 'Join the numbers the loop collected and print the ticket list.']];
    },
    interview: ['A desk creates a dispenser but never requests a number. Has the first ticket been issued?', 'Calling the generator function prepares an iterator. The body waits until the first request, such as a call to next(). Only then does the first yield issue a ticket.'],
    source: js + 'Reference/Statements/function*#return_statement_in_a_generator',
  }),
  lesson<number[]>({
    id: 'debounce', title: 'Save a support note after typing pauses', level: 'Advanced',
    concepts: ['Debouncing', 'Trailing edge', 'setTimeout', 'clearTimeout', 'Virtual clock'],
    explain: 'Debouncing groups a burst of events into one action. A support desk can save a draft after the agent pauses. Every new keystroke during the wait restarts the countdown.',
    guide: [
      'Imagine a lift with a door that stays open for three seconds after the last person enters. Each arrival restarts the wait. Acting at the end of a burst is called trailing-edge debouncing.',
      'A real editor can call clearTimeout(timer) to cancel the pending save and timer = setTimeout(save, 300) to schedule another. The browser may run save later if it is busy.',
      'Here a virtual clock reads recorded edit times in milliseconds (ms). No time actually passes. Start with due = null for no pending save. For each edit, time + 300 gives the new deadline. Replacing a future deadline cancels it.',
      'For edits at 10, 90 and 500 ms, move the deadline from 310 to 390. At 500, time >= due tells us the save at 390 already ran. This model runs a due save first in a tie. After the last edit, advance to 800. The list of save times prints as 390, 800.',
    ],
    task: 'Replay the edits in order. Print the save times in milliseconds after 300 ms of quiet, including the final save. This simulation records times only.',
    cases: [['Short reply', [0, 80, 180]], ['Case summary', [20, 120, 530, 570]]],
    code: 'const edits = @input;\nconst saves = [];\nlet due = null;\nfor (const time of edits) {\n  if (due !== null && time >= due) saves.push(due);\n  due = @edit;\n}\nif (due !== null) saves.push(due);\nconsole.log(saves.join(", "));',
    repair: ['time', 'time + 300', 'Using the edit time makes the save due immediately. Add the quiet period to the latest edit time so a quick follow-up edit can replace the deadline.'],
    alternatives: ['300 + time'],
    hint: 'Start at the time of this edit. How far ahead should the new deadline be?',
    walk(edits, bad) {
      let due: number | null = null;
      const saves: number[] = [];
      const steps: Moment[] = [[3, 'due = null', 'The draft has no pending save yet.']];
      for (const time of edits) {
        const elapsed = due !== null && time >= due;
        if (due !== null && elapsed) saves.push(due);
        steps.push([5, 'edit at ' + time + ' ms', due === null ? 'This is the first edit.' : elapsed ? 'Record the save due at ' + due + ' ms before handling this edit.' : 'The save due at ' + due + ' ms is still waiting. Cancel it by replacing the deadline.']);
        due = bad ? time : time + 300;
        steps.push([6, 'due = ' + due + ' ms', bad ? 'This edit is due for a save with no waiting time.' : 'Allow 300 ms of quiet starting from this edit.']);
      }
      if (due !== null) {
        saves.push(due);
        steps.push([8, 'last save at ' + due + ' ms', 'No more edits arrive. Record the remaining save at its deadline.']);
      }
      steps.push([9, saves.join(', '), 'Join the recorded save times in order.']);
      return steps;
    },
    interview: ['What happens if the agent keeps typing with gaps under 300 ms?', 'Every edit postpones the save. If losing a long draft would be costly, add a maximum wait or a separate Save button.'],
    source: 'https://developer.mozilla.org/en-US/docs/Glossary/Debounce',
  }),
  lesson<number[]>({
    id: 'throttle', title: 'Limit how often a delivery map updates', level: 'Advanced',
    concepts: ['Throttling', 'Leading edge', 'Elapsed time', 'performance.now', 'Virtual clock'],
    explain: 'Throttling limits how often an action can run while events keep arriving. A dispatcher can see a van move across a map without asking the browser to redraw it for every position report.',
    guide: [
      'Imagine a traffic camera that takes a picture of the first van, then needs a moment to reset. Other vans pass unrecorded during that time. Acting immediately and ignoring events during the wait is called leading-edge throttling.',
      'Use a virtual clock to read report times in milliseconds (ms). Set next = 0 so the first report can update the map. When time >= next, updates.push(time) records a redraw and next = time + 300 sets the earliest allowed time for another.',
      'For reports at 10, 90, 310 and 350 ms, draw at 10 and set next to 310. Skip 90. Draw exactly at 310 and move next to 610. Skip 350. The output is 10, 310. This version drops skipped reports.',
      'In a live event handler, read performance.now() on each report and keep next between calls. After 300 ms the map can update again, but a redraw needs a fresh report. There is no timer to trigger a final redraw.',
    ],
    task: 'Print the map update times in milliseconds. Use the first report immediately, then accept a report when at least 300 ms have passed since the last redraw.',
    cases: [['City route', [0, 120, 300, 480]], ['Depot route', [25, 325, 400, 740]]],
    code: 'const reports = @input;\nconst updates = [];\nlet next = 0;\nfor (const time of reports) {\n  if (time @edit next) {\n    updates.push(time);\n    next = time + 300;\n  }\n}\nconsole.log(updates.join(", "));',
    repair: ['>', '>=', 'A strict greater-than test loses a report exactly at the allowed time, even the first one at zero. Include equality to accept a report as soon as the wait ends.'],
    hint: 'A report at exactly the time stored in next qualifies. Choose the comparison that includes that boundary.',
    walk(reports, bad) {
      let next = 0;
      const updates: number[] = [];
      const steps: Moment[] = [[3, 'next = 0 ms', 'The map can accept its first position at time zero.']];
      for (const time of reports) {
        const draw = bad ? time > next : time >= next;
        steps.push([5, time + (bad ? ' > ' : ' >= ') + next + ' → ' + draw, draw ? 'This report passes the time check.' : time === next ? 'The strict test drops a report right on the boundary.' : 'Skip this early report. The next allowed time stays the same.']);
        if (draw) {
          updates.push(time);
          next = time + 300;
          steps.push([7, 'redraw at ' + time + ' ms, next = ' + next, 'Record the update and count 300 ms from this redraw.']);
        }
      }
      steps.push([10, updates.join(', '), 'Print the times of the accepted reports. Skipped reports never trigger a later redraw.']);
      return steps;
    },
    interview: ['Why use a throttle here instead of waiting for a pause?', 'Reports may arrive continuously. A throttle still allows regular updates. A trailing debounce could leave the map unchanged until the reports stop.'],
    source: 'https://developer.mozilla.org/en-US/docs/Glossary/Throttle',
  }),
  lesson<string>({
    id: 'module-imports', title: 'Import the right function from a module', level: 'Professional',
    concepts: ['ES modules', 'Named exports', 'Import aliases', 'Node.js paths'],
    explain: 'A module is a separate piece of code, often a file. It can share selected functions with other files. This lets a program reuse a tool that someone has already written.',
    guide: [
      'JavaScript’s standard module system is often called ES modules. A named export is something a module shares by name. An import makes it available in your file.',
      'Node.js comes with a module called "node:path" for working with file locations. Its basename function extracts the file name. Its extname function extracts the ending, such as ".txt".',
      'In import { basename as label } from "node:path", label is a local nickname, or alias. Calling label("logs/desk.txt") gives "desk.txt".',
    ],
    task: 'Print the filename including its extension from each path. For local practice save this as label.mjs and run node label.mjs with Node.js 22 or later.',
    cases: [['Inventory', 'exports/inventory.csv'], ['Invoice', 'billing/invoice.pdf']],
    code: 'import { @edit as label } from "node:path";\nconst path = @input;\nconsole.log(label(path));',
    repair: ['extname', 'basename', 'extname extracts the suffix including the dot. basename keeps the final path component, including its extension.'],
    hint: 'Choose the Node path export named for the base name of a file.',
    walk(path, bad) {
      return [
        [1, 'label → ' + (bad ? 'extname' : 'basename'), 'The module loader binds the chosen export to the name label.'],
        [2, 'path = ' + path, 'The path is plain text. Neither function opens a file.'],
        [3, path.slice(path.lastIndexOf(bad ? '.' : '/') + (bad ? 0 : 1)), 'The selected function returns the part the user will see.'],
      ];
    },
    interview: ['Does import rename the function inside its source module?', 'No. The alias belongs to the importing module. Other callers can choose different local names.'],
    source: 'https://nodejs.org/api/path.html#pathbasenamepath-suffix',
  }),
  lesson<number>({
    id: 'fetch-response', title: 'Handle HTTP errors with async and await', level: 'Professional',
    concepts: ['async', 'await', 'Fetch API', 'Response.ok', 'JSON'],
    explain: 'When you request an order count, the server may send back a number or an error. Getting a reply tells you the server answered. Check whether it could do what you asked.',
    guide: [
      'HTTP is the set of rules for exchanging web messages. A status code reports what happened. A status of 404 means the item was not found. A status of 200 means the request succeeded.',
      'The browser’s fetch function starts a request and gives back a promise. Here mockFetch creates a sample Response on your device. No request leaves it.',
      'An async function returns a promise. Inside it, await lets that function pause until a result or error arrives. Other code can keep running.',
      'The ok property is true for statuses 200 through 299. For 404, !response.ok reverses false to true. The warning branch runs and returns "HTTP 404".',
      'For a successful reply, await response.json() reads the data from JSON text. If the reply contains {"count":12}, body.count gives 12. The final .then prints the result.',
    ],
    alternatives: ['response.ok === false', 'response.ok == false', 'response.status < 200 || response.status >= 300', '!(response.ok)'],
    task: 'Print a successful order count or an HTTP warning. mockFetch uses a local Response in modern browsers or Node.js 22. No network request occurs.',
    cases: [['Unavailable service', 503], ['Healthy service', 200]],
    code: 'const statusCode = @input;\nconst mockFetch = async () => new Response(\'{"count":7}\', { status: statusCode });\nasync function load() {\n  const response = await mockFetch();\n  if (@edit) return "HTTP " + response.status;\n  const body = await response.json();\n  return body.count;\n}\nload().then(value => console.log(value));',
    repair: ['response.status === 0', '!response.ok', 'A 503 is a real response with a nonzero status. The ok flag is true for 200 through 299. Negate it to detect other statuses.'],
    hint: 'Use ! to reverse the meaning of the response’s ok flag.',
    walk(status, bad) {
      const fail = bad ? status === 0 : status < 200 || status > 299;
      return [
        [1, 'statusCode = ' + status, 'The sample supplies a status without contacting a server.'],
        [4, 'response.status = ' + status, 'The awaited mock responds successfully at the transport level.'],
        [5, 'return warning = ' + fail, 'An early return prevents reading an error response as a successful count.'],
        ...(fail ? [] : [[6, 'body.count = 7', 'Read the local JSON text and convert it to an object.'] as Moment]),
        [9, fail ? 'HTTP ' + status : '7', 'The final handler prints the resolved return value.'],
      ];
    },
    interview: ['What else could go wrong with a real request?', 'The network could fail, decoding could throw or a field could be missing. Handle rejected promises and validate the decoded data before displaying it.'],
    source: web + 'API/Fetch_API/Using_Fetch',
  }),
  lesson<number>({
    id: 'dom-events', title: 'Update a control when the user clicks', level: 'Professional',
    concepts: ['Document Object Model', 'Event listeners', 'Callbacks', 'textContent'],
    explain: 'An event tells your program that something happened, such as someone pressing a button. An event listener connects that action to the code you want to run.',
    guide: [
      'The browser represents a page as linked objects called the Document Object Model (DOM). document.createElement("button") makes a button in memory. It stays off the page until you add it.',
      'With saved equal to 3, set the button’s textContent to String(saved). Its label now reads "3".',
      'The first input to addEventListener is the event name. The second is a callback, a function that runs when that event arrives. Here () => { ... } defines that function.',
      'Calling button.click() simulates a click. In the matching listener, ++saved increases 3 to 4 before String converts it. Reading textContent now gives "4".',
    ],
    alternatives: ["'click'", '`click`'],
    task: 'In a browser console, create a detached button and simulate one click. The label must display one more saved item. No change is made to the visible page.',
    cases: [['New workspace', 0], ['Returning user', 5]],
    code: 'let saved = @input;\nconst button = document.createElement("button");\nbutton.textContent = String(saved);\nbutton.addEventListener(@edit, () => {\n  button.textContent = String(++saved);\n});\nbutton.click();\nconsole.log(button.textContent);',
    repair: ['"change"', '"click"', 'The click method sends a click event. A change listener expects a different event and leaves the count unchanged.'],
    hint: 'The method on line 7 triggers an event with the same name. Write that name as a quoted string.',
    walk(saved, bad) {
      return [
        [3, 'label = ' + saved, 'The initial count is converted to button text.'],
        [4, 'listening for ' + (bad ? 'change' : 'click'), 'Register the function without running it.'],
        [7, 'event = click', 'The browser dispatches the click synchronously.'],
        ...(bad ? [] : [[5, 'saved = ' + (saved + 1), 'The listener increments the count and updates the text.'] as Moment]),
        [8, String(saved + (bad ? 0 : 1)), 'Read the label after dispatch finishes.'],
      ];
    },
    interview: ['Why pass a function instead of calling it immediately?', 'The browser needs a callback to run on each event. Calling it during registration performs the work too early.'],
    source: web + 'API/EventTarget/addEventListener',
  }),
  lesson<string>({
    id: 'form-values', title: 'Read a named field from a form', level: 'Professional',
    concepts: ['HTML forms', 'FormData', 'Field names', 'Input validation'],
    explain: 'A form groups fields that someone fills in. Each field can have a name for collecting its value and an id for finding it on the page. Those two labels can differ.',
    guide: [
      'Imagine an HTML form with a box named "team" and id "teamBox". Its value is "  Repairs  ". The method form.append(box) puts the box in the form.',
      'The expression new FormData(form) gathers the values under their field names. Calling fields.get("team") gives "  Repairs  ". Asking for a missing name gives null.',
      'Validate the entry before using it. The expression raw?.trim() removes spaces from both ends when there is text. It gives undefined if raw is null.',
      'The || operator supplies "required" for undefined or an empty string. Our trimmed value has letters, so the result is "Repairs".',
    ],
    alternatives: ["'team'", '`team`', 'box.name'],
    task: 'In a browser console, collect a team name from a detached form. Trim the value and print "required" only when missing or blank. Nothing is submitted.',
    cases: [['Logistics', '  Dispatch  '], ['Support', 'Returns ']],
    code: 'const form = document.createElement("form");\nconst box = document.createElement("input");\nbox.name = "team";\nbox.id = "teamBox";\nbox.value = @input;\nform.append(box);\nconst fields = new FormData(form);\nconst raw = fields.get(@edit);\nconsole.log(raw?.trim() || "required");',
    repair: ['"teamBox"', '"team"', 'FormData indexes a control by name. Looking up its id returns null here, which incorrectly triggers the required warning.'],
    hint: 'Look up the field by its name on line 3. Pass either the name as text or the property holding that text.',
    walk(raw, bad) {
      return [
        [5, 'value = ' + JSON.stringify(raw), 'The text field contains the supplied spaces.'],
        [7, 'key = team', 'Capture the named input when FormData is constructed.'],
        [8, 'raw = ' + (bad ? 'null' : JSON.stringify(raw)), 'A missing key returns null.'],
        [9, bad ? 'required' : raw.trim(), 'Trim a present string and fall back for a missing or empty result.'],
      ];
    },
    interview: ['How would you handle several checkboxes with the same name?', 'Use getAll to retrieve every submitted value. get returns only the first match.'],
    source: web + 'API/FormData/FormData',
  }),
  lesson<string>({
    id: 'safe-text', title: 'Display user text without interpreting markup', level: 'Professional',
    concepts: ['DOM safety', 'textContent', 'HTML parsing', 'Untrusted input'],
    explain: 'Web pages use special labels such as <b> to describe how to display things. Sometimes you need to show the labels themselves. A text display should preserve what someone typed.',
    guide: [
      'HTML is the language for describing page structure. Parsing means reading the labels as instructions. In "<i>draft</i>", the opening and closing tags surround the word draft.',
      'Setting innerHTML on a paragraph asks the browser to parse those tags. Reading back its textContent would give only "draft".',
      'Setting textContent on the paragraph keeps all the characters. Reading it back gives "<i>draft</i>". This protects ordinary page text in the DOM from markup hidden in untrusted input, such as a visitor’s comment.',
    ],
    task: 'In a browser console, display these harmless documentation samples exactly as entered, including the angle brackets. Use only the fixed samples.',
    cases: [['Formatting example', '<b>sale</b>'], ['Code example', '<code>total</code>']],
    code: 'const sample = @input;\nconst line = document.createElement("p");\nline.@edit = sample;\nconsole.log(line.textContent);',
    repair: ['innerHTML', 'textContent', 'The HTML parser makes a nested element from the tags. Writing textContent preserves the literal characters and avoids interpreting user markup.'],
    hint: 'Use the same property for writing as for reading on the final line.',
    walk(sample, bad) {
      // Only model the two fixed, harmless examples above. Never parse HTML.
      const text = bad ? sample.slice(sample.indexOf('>') + 1, sample.lastIndexOf('<')) : sample;
      return [
        [1, 'sample = ' + sample, 'The sample contains brackets that resemble tags.'],
        [3, 'child = ' + (bad ? 'element' : 'text node'), bad ? 'The browser treats tags as structure.' : 'Every character belongs to the displayed text.'],
        [4, text, 'Read back the plain text a user would see.'],
      ];
    },
    interview: ['Does textContent make a string safe for every purpose?', 'No. This is a text display rule for ordinary content elements. Validate destinations separately before putting a value into a link.'],
    source: web + 'API/Node/textContent',
  }),
  lesson<number>({
    id: 'boundary-tests', title: 'Catch a boundary defect with a test', level: 'Professional',
    concepts: ['Automated tests', 'Assertions', 'Boundary values', 'Regression tests'],
    explain: 'An automated test asks the computer to check a result against a rule you already know. A boundary is the exact point where that rule changes. Test there to catch small mistakes.',
    guide: [
      'Suppose a pass requires at least 60 points. Before writing code, record the expected answers for 59, 60 and 61 as false, true and true.',
      'Try score => score > 60. It gets 59 and 61 right, but returns false at 60. The check actual === expected is false at the boundary, so print FAIL. A check like this is called an assertion.',
      'Change the comparison to >= and run all three again. They now pass. Keeping a test to catch the same mistake in future is called regression testing.',
    ],
    task: 'Orders worth 50 or more qualify for delivery. Keep the expected value fixed and repair the rule until both checks pass.',
    cases: [['At threshold', 50], ['Just above threshold', 51]],
    code: 'const amount = @input;\nconst qualifies = n => n @edit 50;\nconst expected = true;\nconst actual = qualifies(amount);\nconsole.log(amount + (actual === expected ? " PASS" : " FAIL"));',
    repair: ['>', '>=', 'The strict comparison passes for 51 but fails for 50. Including equality fixes the threshold without changing what the test expects.'],
    hint: 'Choose the comparison for greater than or equal to.',
    walk(amount, bad) {
      const actual = bad ? amount > 50 : amount >= 50;
      return [
        [1, 'amount = ' + amount, 'The fixture supplies one exact amount.'],
        [3, 'expected = true', 'Both published inputs qualify according to the requirement.'],
        [4, 'actual = ' + actual, 'Run the implementation rather than duplicating it inside the expectation.'],
        [5, amount + (actual ? ' PASS' : ' FAIL'), 'Strict equality compares the two Boolean values.'],
      ];
    },
    interview: ['Would a function that always returns true pass this pair?', 'Yes. Add 49 with expected false, then keep all three cases as a regression test.'],
    source: 'https://nodejs.org/api/assert.html#assertstrictequalactual-expected-message',
  }),
  lesson<number[]>({
    id: 'web-worker', title: 'Total a stock shipment in a Web Worker', level: 'Professional',
    concepts: ['Web Workers', 'Main thread', 'Blob', 'postMessage', 'onmessage', 'Worker cleanup'],
    explain: 'A Web Worker runs JavaScript on a separate thread, a sequence of work that can progress alongside the page. It can total a large shipment while the main thread keeps the stock screen responsive.',
    guide: [
      'Imagine a clerk sending a copy of a packing slip to a colleague. The clerk can keep serving customers until the colleague sends back the totals. A worker cannot change the page directly.',
      'The backticks hold fixed worker code. new Blob([script], ...) stores it in memory. URL.createObjectURL(file) gives it a temporary address and new Worker(url) starts the worker. Keep incoming data separate from this code.',
      'On the page, worker.postMessage([2, 5]) sends a copy of the quantities. In the worker, self.onmessage receives an event. Read event.data to get [2, 5]. The expression rows.reduce((sum, n) => sum + n, 0) adds each quantity to a total starting at zero.',
      'The worker calls self.postMessage({ total, lines: rows.length }) to send back two facts. On the page, worker.onmessage receives the reply. Its event.data.total is 7 units and event.data.lines is 2 rows. Stop the worker and release its temporary address after the reply.',
      'The guided trace simulates the exchange. For a real run, use the console of a blank page served from localhost in a modern browser that permits blob: workers. The worker needs no network access. Reload the page between runs.',
    ],
    task: 'Send the shipment quantities to a worker. Print the total number of individual units from its reply, then check the other shipment.',
    cases: [['Morning delivery', [4, 7, 2]], ['Evening delivery', [8, 3]]],
    code: 'const quantities = @input;\nconst script = `\n  self.onmessage = event => {\n    const rows = event.data;\n    const total = rows.reduce((sum, n) => sum + n, 0);\n    self.postMessage({ total, lines: rows.length });\n  };\n`;\nconst file = new Blob([script], { type: "text/javascript" });\nconst url = URL.createObjectURL(file);\nconst worker = new Worker(url);\nworker.onmessage = event => {\n  worker.terminate();\n  URL.revokeObjectURL(url);\n  console.log(event.data.@edit);\n};\nworker.postMessage(quantities);',
    repair: ['lines', 'total', 'The worker sends both values. Reading lines counts rows on the packing slip. Read total to include every unit in every row.'],
    hint: 'Find the name of the sum on line 5. Read that field of the reply.',
    walk(quantities, bad) {
      const total = quantities.reduce((sum, n) => sum + n, 0);
      return [
        [1, 'quantities = ' + JSON.stringify(quantities), 'Each number counts the units on one line of the packing slip.'],
        [11, 'worker started', 'The browser starts the fixed script at the temporary address. The page can continue.'],
        [12, 'page listening', 'Register the function that will receive the reply.'],
        [17, 'sent ' + quantities.length + ' rows', 'Send a copy of the list to the worker. The sum will arrive in a separate message.'],
        [4, 'rows = ' + JSON.stringify(quantities), 'The worker reads the list from the incoming message.'],
        [5, quantities.join(' + ') + ' = ' + total, 'The worker adds the individual quantities, starting from zero.'],
        [6, 'total = ' + total + ', lines = ' + quantities.length, 'Send the sum and the row count back to the page together.'],
        [14, 'reply received', 'The page has the answer. Stop the worker and release the temporary address.'],
        [15, String(bad ? quantities.length : total), bad ? 'The page prints the number of rows.' : 'The page prints the sum of all units in the shipment.'],
      ];
    },
    interview: ['Would a worker make every stock calculation faster?', 'Starting a worker and copying data take time. These small lists teach the exchange. For a large job, measure how long the page is busy and consider reusing a worker.'],
    source: web + 'API/Web_Workers_API/Using_web_workers',
  }),
];

export default {
  topics,
  projects: javascriptProjects,
  project: {
    title: 'Build a dispatch queue with a repeatable test suite',
    brief: 'Two support teams share a dispatch queue. Complete the summarise function so it returns the IDs of orders worth at least 50 in arrival order. Count only the first valid order for each ID, even if its amount is below 50. Work with the fictional records in the download.',
    preparation: [
      'Find the function named summarise in dispatch.mjs. The first check passes for an empty list. The second stops with an AssertionError because the starter still returns an empty list. Compare actual and expected to see the missing IDs.',
      'Inside the loop, check that typeof row.id === "string" before calling text methods. Use continue to skip a bad row. Clean a valid text field with trim().toUpperCase() so "  mx301 " becomes "MX301".',
      'Check the cleaned ID with /^[A-Z]{2}[0-9]{3}$/.test(id). It needs exactly two uppercase English letters followed by three digits. For the amount, Number.isInteger(row.amount) rejects "60" and 2.5. Also skip amounts below zero.',
      'The Set called seen remembers valid IDs. Skip a row when seen.has(id) is true. Otherwise use seen.add(id) before checking the fee. If MX301 arrives with 20 and later with 60, it stays out because the first valid row counts.',
      'Only when the amount is at least 50, append the cleaned ID with free.push(id). Save and rerun the file. Each assert.deepEqual compares two lists including their order. Add the checks below before the final success message.',
    ],
    filename: 'dispatch.mjs',
    starter: [
      'import assert from "node:assert/strict";',
      '',
      'export function summarise(orders) {',
      '  const seen = new Set();',
      '  const free = [];',
      '  for (const row of orders) {',
      '    // Validate row.id and row.amount, skipping invalid rows.',
      '    // Track each first valid ID in seen before checking the threshold.',
      '    // Append qualifying IDs to free.',
      '  }',
      '  return free;',
      '}',
      '',
      'const orders = [',
      '  { id: " in410 ", amount: 50 },',
      '  { id: "IN410", amount: 90 },',
      '  { id: "DE300", amount: 49 },',
      '  { id: "GB200", amount: 80 }',
      '];',
      'assert.deepEqual(summarise([]), []);',
      'assert.deepEqual(summarise(orders), ["IN410", "GB200"]);',
      'console.log("Dispatch checks passed");',
    ].join('\n'),
    checks: [
      'Run the starter before and after your change. An empty list must return []. The four supplied rows must produce ["IN410","GB200"] and print “Dispatch checks passed”.',
      'Add independent rows for 49, 50 and 51 using AA101, AA102 and AA103. Assert that only AA102 and AA103 appear.',
      'Pass AB010 with 25, then ab010 with 90. The first valid row owns the ID, so the result must be empty.',
      'Pass XY900 with "75" as text, then XY900 with 75 as a number. Only the numeric row qualifies. Also reject a negative amount and a label like "REF XY900".',
      'Show that running twice returns equal arrays and leaves the original rows unchanged. Explain how the Set differs from counting positions.',
    ],
    stretch: 'Create a browser version with a form and submit listener. Display accepted IDs as plain text. Add tests for an unreadable JSON import, duplicate IDs and a simulated HTTP failure. Never send order records to a server.',
  },
} satisfies Track;
