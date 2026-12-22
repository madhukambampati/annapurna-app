import { rustProjects } from './rustProjects';
import type { Moment, Run, Topic, Track } from './model';

const book = 'https://doc.rust-lang.org/book/';
const std = 'https://doc.rust-lang.org/std/';

// Keep trace indices next to the statements they describe. Account for the outer
// main function here so each example can also be copied to a fresh Rust file.
function program({ code, run, ...topic }: Topic): Topic {
  return {
    ...topic,
    code: ['fn main() {', ...code.split('\n').map(line => '    ' + line), '}'].join('\n'),
    run(index, broken) {
      const { result, steps } = run(index, broken);
      return { result, steps: steps.map(([line, state, why]) => [line + 1, state, why]) };
    },
  };
}

function trace(result: string | number | boolean, ...steps: Moment[]): Run {
  return { result: String(result), steps };
}

const topics: Topic[] = [
  program({
    id: 'first-instructions', title: 'Show a driver the loading bay', level: 'Beginner',
    concepts: ['Introduction', 'Programming', 'Instructions', 'Source code', 'fn main', 'Variables', 'let', 'println!', 'Output'],
    explain: 'Programming means writing instructions a computer can follow. A set of instructions is a program. Rust is one language for writing them. At a loading dock, a short program can remember a bay code and show it to a driver.',
    guide: [
      'The words and symbols you write are called source code. A function is a named group of instructions. In fn main(), fn introduces the function, main names the starting point and the empty parentheses mean it takes no values directly. The braces { and } enclose its instructions.',
      'Suppose a driver needs bay D3. Read let bay = "D3"; as “give the text D3 the name bay”. A name for a value is called a variable. The equals sign connects it to its value. Double quotes mark text and the semicolon ends this instruction. Nothing has appeared on screen yet.',
      'The result a program sends out is called output. Rust uses println! to print a line of text. The exclamation mark is part of this instruction. In println!("{bay}"); the braces inside the quotes tell Rust to insert the value of bay. The driver sees D3. Any text outside those braces but inside the quotes prints as written.',
    ],
    alternatives: ['"{}", bay', '"{0}", bay'],
    task: 'The sign already has a heading that says Loading bay. Print just the bay code below it. Try both assignments.',
    code: `let bay = @input;
println!(@edit);`,
    samples: [['Morning delivery', '"C4"'], ['Afternoon delivery', '"B12"']],
    repair: ['"bay {bay}"', '"{bay}"', 'The word bay outside the braces prints on every sign. Keep the name inside the braces so the sign displays only the assigned code.'],
    hint: 'Which part between the quotes asks Rust to look up the current value?',
    run(i, bad) {
      const bay = i ? 'B12' : 'C4';
      const sign = bad ? 'bay ' + bay : bay;
      return trace(sign,
        [0, 'Enter main', 'Start with the instructions inside the outer braces.'],
        [1, 'bay = "' + bay + '"', 'Remember the assigned code under the name bay. The sign is still blank.'],
        [2, sign, bad ? 'Print the fixed word bay and a space before the assigned code.' : 'Insert ' + bay + ' in place of {bay} and print one line. The quotes stay in the source.']);
    },
    interview: ['What changes if you replace D3 with F6 in the worked example?', 'The name bay stays the same. It now holds F6, so the same print instruction displays F6. You can change the value without rewriting the instruction that uses it.'],
    source: book + 'ch01-02-hello-world.html',
  }),
  program({
    id: 'first-hello', title: 'Test a new workstation with Hello World', level: 'Beginner',
    concepts: ['Get started', 'Install Rust', 'Setup', 'rustup', 'Terminal', 'Hello World', 'First program', 'rustc', 'Executable'],
    explain: 'A compiler translates the code you write into a program your computer can run. Rust’s compiler is called rustc. A short greeting lets you check that a new workstation can build a program and display its output.',
    guide: [
      'You can use this guided example without installing anything. To try it locally, visit rustup.rs and follow the instructions for your system. The rustup tool installs and updates Rust. Install any build tools the installer requests. Reopen a terminal, a window for typing commands, such as PowerShell on Windows or Terminal on macOS.',
      'Type rustc --version and press Enter. Use Rust 1.85 or newer for the 2024 edition, the set of language rules used here. With rustup you can run rustup update stable to update the stable release. In an empty folder, save the whole example including fn main() as plain text in hello.rs. Keep the .rs ending.',
      'Open a terminal in that folder and run rustc --edition 2024 hello.rs. After a successful build, run ./hello on macOS or Linux, or .\\hello.exe in Windows PowerShell. This starts the executable, the file rustc created. Expect Hello World for the first sample. Change World to Lee, save, compile and run again. Expect Hello Lee.',
    ],
    alternatives: ['"Hello {}", audience', '"Hello {0}", audience'],
    task: 'Print Hello followed by one space and the supplied audience. Check the standard Hello World greeting and then welcome the team.',
    code: `let audience = @input;
println!(@edit);`,
    samples: [['Setup check', '"World"'], ['Staff check', '"Team"']],
    repair: ['"Hello{audience}"', '"Hello {audience}"', 'Rust inserts the audience exactly where the braces start. Include a space after Hello inside the quotes to separate the words.'],
    hint: 'Look at the gap between Hello and Lee in the guide. Where does the space belong in the quoted text?',
    run(i, bad) {
      const audience = i ? 'Team' : 'World';
      const greeting = (bad ? 'Hello' : 'Hello ') + audience;
      return trace(greeting,
        [0, 'Start the executable', 'After a successful build, starting the new program brings you to main.'],
        [1, 'audience = "' + audience + '"', 'Use ' + audience + ' as the audience for this run.'],
        [2, greeting, bad ? 'The first letter of ' + audience + ' touches the last letter of Hello.' : 'Print Hello, the space inside the quotes and the audience on one line.']);
    },
    interview: ['Why might a greeting still say World after you save a new name?', 'Saving changes hello.rs. An existing executable keeps the instructions from its last successful build. Compile the saved file again, check for errors and start the new executable.'],
    source: book + 'ch01-01-installation.html',
  }),
  program({
    id: 'first-tools', title: 'Confirm a dispatch batch has started', level: 'Beginner',
    concepts: ['Cargo vs rustc', 'Cargo project', 'cargo new', 'Cargo.toml', 'src/main.rs', 'cargo check', 'cargo build', 'cargo run'],
    explain: 'Rustc is the compiler. Cargo is a tool that organises a Rust project and calls rustc for you. It can check your code, build an executable or start the program. A dispatch team needs to know which step actually produces a batch message.',
    guide: [
      'For one file you can call rustc directly. For a project, check cargo --version in a terminal, then run cargo new dispatch in a folder where dispatch does not exist. Type cd dispatch to enter the new folder. Cargo.toml holds project settings. The program starts in src/main.rs.',
      'Replace the contents of src/main.rs with this whole example. Save the file. Run cargo check to look for errors without creating a new executable. Run cargo build to create the executable. Neither command starts your dispatch program.',
      'Run cargo run to build the program if needed and start it. Cargo can print its own progress messages. Look for the line from println!. For a batch called R8, "{batch} {status}" inserts R8 and the status with one space between them, giving R8 started.',
    ],
    task: 'Make the program print the batch code followed by the word started. Pick a message that confirms the dispatch program itself has begun running.',
    code: `let batch = @input;
let status = @edit;
println!("{batch} {status}");`,
    samples: [['Early run', '"M5"'], ['Late run', '"P9"']],
    repair: ['"compiled"', '"started"', 'The word compiled describes a build. A build can finish hours before anyone runs the program. Print started when the program reaches its own message.'],
    hint: 'Which quoted word in the example R8 started describes a running program?',
    run(i, bad) {
      const batch = i ? 'P9' : 'M5';
      const status = bad ? 'compiled' : 'started';
      return trace(batch + ' ' + status,
        [0, 'cargo run → main', 'Cargo starts the executable. Only the program’s own output appears in this trace.'],
        [1, 'batch = "' + batch + '"', 'Read the batch code for this dispatch run.'],
        [2, 'status = "' + status + '"', bad ? 'This word describes the earlier build step.' : 'This word records that the program has started.'],
        [3, batch + ' ' + status, 'Insert the batch code and the selected status into the two sets of braces.']);
    },
    interview: ['When is cargo check enough?', 'Use it for quick feedback while editing. To see the actual message, use cargo run. Cargo builds the executable when needed and then runs it.'],
    source: book + 'ch01-03-hello-cargo.html',
  }),
  program({
    id: 'first-execution', title: 'Trace a label order from code to screen', level: 'Beginner',
    concepts: ['How code executes', 'Source code', 'Compiler', 'Executable', 'Machine code', 'Runtime', 'Execution order', 'Output'],
    explain: 'Runtime is the time when a program is running. Before then, Rust translates your source code into instructions the computer’s processor can carry out. Following a label order from the source file to the screen shows when the result becomes visible.',
    guide: [
      'Suppose each kit needs two labels. For four kits, 4 * 2 gives 8 labels. The star means multiplication. A plus sign means addition, so 4 + 2 gives only 6.',
      'Save the instructions in labels.rs. The command rustc --edition 2024 labels.rs checks the source and builds an executable containing processor instructions called machine code. A successful build alone displays no label count.',
      'Start the executable with ./labels on macOS or Linux, or .\\labels.exe in Windows PowerShell. Your operating system loads the program. Read main from top to bottom. First give kits a value, then work out labels, then print it. These steps follow the source even if the compiler simplifies a calculation in advance.',
    ],
    task: 'Each kit needs two labels. Calculate and print the total number of labels to order. Trace how the kit count reaches the print instruction.',
    code: `let kits = @input;
let labels = kits @edit 2;
println!("{labels}");`,
    samples: [['Small order', '3'], ['Large order', '7']],
    repair: ['+', '*', 'Adding two gives the whole order two extra labels. Multiplying by two allocates a pair to every kit. Both expressions build successfully.'],
    hint: 'Which arithmetic sign gives eight labels for four kits?',
    run(i, bad) {
      const kits = i ? 7 : 3;
      const labels = bad ? kits + 2 : kits * 2;
      return trace(labels,
        [0, 'labels.rs → executable', 'The compiler checks the file and builds a program containing main. No order has appeared on screen.'],
        [0, 'Start main', 'The operating system starts the executable. Follow the instructions inside main.'],
        [1, 'kits = ' + kits, 'Use the number of kits in this order.'],
        [2, 'labels = ' + kits + (bad ? ' + 2' : ' * 2') + ' = ' + labels, bad ? 'Add two just once to the number of kits.' : 'Count two labels for each of the ' + kits + ' kits.'],
        [3, String(labels), 'The print instruction sends the resulting label count to the terminal.']);
    },
    interview: ['How can a program compile successfully and order the wrong number of labels?', 'Both addition and multiplication work on these numbers. The compiler can check the operation, but it has no information about the packing rule. Try a known order and compare the output with a hand calculation.'],
    source: book + 'ch01-02-hello-world.html#compiling-and-running-are-separate-steps',
  }),
  program({
    id: 'first-comments', title: 'Pause extra lunches for visiting staff', level: 'Beginner',
    concepts: ['Syntax', 'Statements', 'Comments', 'Single-line comments', 'Block comments', 'Semicolons'],
    explain: 'Syntax means the rules for writing code. A statement is an instruction. A comment is a note that Rust skips when it builds the program. You can use a comment to explain an order or temporarily set aside part of its calculation.',
    guide: [
      'In let staff = 8; // confirmed today the semicolon ends the statement. Two slashes start a comment that continues to the end of the line. Rust still gives staff the value 8.',
      'A block comment begins with /* and ends with */. Rust skips the text between those markers and resumes after the closing marker. Keep the semicolon outside the block so the statement still has its ending.',
      'If one visitor joins eight staff, let lunches = staff + 1; gives 9. If the visit is cancelled, let lunches = staff /* + 1 */; gives 8. The old addition remains visible to the person reading the code.',
    ],
    task: 'Two visiting staff have cancelled. Leave the old addition visible inside a block comment and print one lunch per confirmed staff member.',
    code: `let staff = @input; // confirmed today
let lunches = staff @edit;
println!("{lunches}");`,
    samples: [['First shift', '11'], ['Second shift', '18']],
    repair: ['+ 2', '/* + 2 */', 'The active addition still orders two visitor lunches. Enclose the plus sign and the 2 together in a block comment. The semicolon after the closing marker ends the statement.'],
    hint: 'Use both comment markers from the one-visitor example. What needs to go between them?',
    run(i, bad) {
      const staff = i ? 18 : 11;
      const lunches = bad ? staff + 2 : staff;
      return trace(lunches,
        [1, 'staff = ' + staff, 'The words after the two slashes explain what the count means. They do not change it.'],
        [2, 'lunches = ' + lunches, bad ? 'The addition is active. Include two visitors who cancelled.' : 'Skip the entire addition and keep the confirmed staff count.'],
        [3, String(lunches), 'Print the order for this shift.']);
    },
    interview: ['Why would // before the addition hide too much here?', 'It would also hide the semicolon at the end of the line. A block comment can end just before the semicolon so the statement remains complete.'],
    source: 'https://doc.rust-lang.org/reference/comments.html',
  }),
  program({
    id: 'first-input', title: 'Route a call to the requested team', level: 'Beginner',
    concepts: ['Reading input', 'Printing output', 'Command line arguments', 'std::env::args', 'nth(1)', 'String', 'Option', 'unwrap_or', 'Fallback values'],
    explain: 'Input is information a program receives. A command line argument is a value you supply when starting a program in a terminal. A call handler can type the team name for each call. If the handler leaves it out, the program uses a backup value called a fallback.',
    guide: [
      'Save the example in src/main.rs in your Cargo project. Run cargo run -- "Sales Desk". The two dashes tell Cargo to pass what follows to your program. The quotes keep Sales Desk together as one argument. Expect Route to Sales Desk. Run cargo run with no extra words to try the sample team, as the guided steps do.',
      'Rust provides common tools in its standard library, called std. Each :: selects the next part of a name. std::env::args() lets you read the arguments in order. Count from zero. Position 0 usually holds the program path. The dot in .nth(1) asks for position 1, the first extra argument.',
      'Rust uses a type called Option for a value that may be missing. Some means a value was found. None means it was absent. String::from makes a text value of the same kind as a supplied argument. Calling unwrap_or uses the supplied text when present and the fallback otherwise. The operation to_uppercase changes letters to capitals.',
    ],
    alternatives: ['sample.clone()', 'sample.to_string()', 'String::from(sample)'],
    task: 'Print Route to followed by the supplied team or, when no team is supplied, the sample team. Preserve the spelling and capital letters in either case.',
    code: `let sample = String::from(@input);
let supplied = std::env::args().nth(1);
let team = supplied.unwrap_or(@edit);
println!("Route to {team}");`,
    samples: [['Day shift', '"Client Care"'], ['Night shift', '"Night Support"']],
    repair: ['sample.to_uppercase()', 'sample', 'The uppercase operation changes the backup name. A supplied team takes priority, so the error only shows up when the argument is missing. Use the original sample text.'],
    hint: 'Which name already holds the fallback with exactly the right capital letters?',
    run(i, bad) {
      const sample = i ? 'Night Support' : 'Client Care';
      const team = bad ? sample.toUpperCase() : sample;
      return trace('Route to ' + team,
        [1, 'sample = "' + sample + '"', 'Keep the backup team ready as a String.'],
        [2, 'supplied = None', 'This guided run has no extra argument. Position 1 is missing.'],
        [3, 'team = "' + team + '"', bad ? 'The fallback turns every letter of ' + sample + ' into a capital.' : 'Use ' + sample + ' exactly as written because the handler gave no team.'],
        [4, 'Route to ' + team, 'Insert the selected team after the fixed words Route to and a space.']);
    },
    interview: ['Why try both a team with spaces and a run with no team?', 'The quoted team checks that the program receives one complete name at position 1. A run with no team checks the fallback. A supplied team can hide a mistake in the fallback text.'],
    source: book + 'ch12-01-accepting-command-line-arguments.html',
  }),
  program({
    id: 'numeric-types', title: 'Calculate a fractional average', level: 'Beginner',
    concepts: ['u32', 'f64', 'Division', 'Numeric conversion'],
    explain: 'An average may include part of a minute even when you start with whole minutes. The type of a number tells Rust whether it can keep that fractional part.',
    guide: [
      'The colon in minutes: u32 means the count must be a whole number, zero or greater. The / sign divides. With two whole numbers, 5 / 2 gives 2.',
      'An f64 can represent a fraction, sometimes approximately. Writing 5 as f64 converts the whole number before you divide.',
      'Two calls took 5 minutes in total. The average from 5 as f64 / 2.0 is 2.5 minutes. Converting after the division would lose the half minute.',
    ],
    alternatives: ['f64::from(minutes) / 2.0', '(minutes as f64) / 2.0', 'minutes as f64 * 0.5'],
    task: 'Report the average minutes per call for two calls. Keep a half minute when the total is odd.',
    code: `let minutes: u32 = @input;
let average = @edit;
println!("{average}");`,
    samples: [['Morning', '7'], ['Evening', '13']],
    repair: ['(minutes / 2) as f64', 'minutes as f64 / 2.0', 'Converting the total first makes division use floating-point arithmetic. Converting the rounded-down whole number cannot recover the missing half.'],
    hint: 'Change the number type before dividing. The word as performs a cast.',
    run(i, bad) {
      const minutes = i ? 13 : 7;
      const avg = bad ? Math.trunc(minutes / 2) : minutes / 2;
      return trace(avg, [1, 'minutes = ' + minutes, 'The total arrives as a whole number.'],
        [2, 'average = ' + avg, bad ? 'Integer division loses the half minute.' : 'Both operands are floating-point values during division.'],
        [3, String(avg), 'Print the average duration.']);
    },
    interview: ['When would integer division be useful here?', 'Use it for a count of complete two-minute blocks. The remainder operator % gives the minutes left over.'],
    source: book + 'ch03-02-data-types.html',
  }),
  program({
    id: 'boolean-operators', title: 'Combine two rules for dispatch', level: 'Beginner',
    concepts: ['bool', 'Comparison', 'Logical AND and OR', 'Short-circuiting'],
    explain: 'A rule can ask two questions about one item. Each comparison gives a yes or no answer, called a Boolean or bool. Rust writes those answers as true and false.',
    guide: [
      'Read >= as “at least” and <= as “at most”. For 8 kg, both 8 >= 1 and 8 <= 20 are true.',
      'Logical AND (&&) needs both answers to be true. Logical OR (||) needs at least one. A 25 kg parcel meets the minimum but fails the maximum, so AND rejects it and OR accepts it.',
      'Rust skips the second question if the first settles the result. For example, false && anything is already false. This shortcut is called short-circuiting.',
    ],
    task: 'Accept parcel weights from 1 to 20 kg inclusive. Reject an empty parcel.',
    code: `let kg = @input;
let allowed = kg >= 1 @edit kg <= 20;
println!("{allowed}");`,
    samples: [['Empty parcel', '0'], ['Upper boundary', '20'], ['Heavy parcel', '21']],
    repair: ['||', '&&', 'Using OR accepts every integer here. Even a weight outside one boundary always satisfies the other. AND enforces both boundaries.'],
    hint: 'Choose the logical operator that requires two successful comparisons.',
    run(i, bad) {
      const kg = [0, 20, 21][i]!;
      const lower = kg >= 1;
      const skip = bad ? lower : !lower;
      const allowed = bad ? lower || kg <= 20 : lower && kg <= 20;
      return trace(allowed, [1, 'kg = ' + kg, 'Read the measured weight.'],
        [2, 'kg >= 1 → ' + lower, 'Check the minimum first.'],
        [2, 'allowed = ' + allowed, skip ? 'The first result settles this expression.' : 'Compare the weight with the 20 kg limit too.'],
        [3, String(allowed), 'The Boolean drives the dispatch decision.']);
    },
    interview: ['What is a concise alternative for an inclusive range?', 'Use (1..=20).contains(&kg). The equals sign includes the upper endpoint.'],
    source: 'https://doc.rust-lang.org/reference/expressions/operator-expr.html#lazy-boolean-operators',
  }),
  program({
    id: 'string-methods', title: 'Clean a pasted tracking code', level: 'Beginner',
    concepts: ['String', '&str', 'trim', 'ASCII case conversion', 'format!'],
    explain: 'A string holds text in order. A pasted code can have unwanted spaces or lowercase letters. You can make a clean label and still keep the original text for checking.',
    guide: [
      'A String owns its text. A string slice (&str) lets you read part of it. The dot in raw.trim() asks the text for a view with spaces removed from both ends.',
      'Starting with " zx-2 ", trim() gives "zx-2". The next operation, to_ascii_uppercase(), turns the basic English letters a–z into A–Z and creates a new String, "ZX-2". This limited alphabet is part of ASCII.',
      'format! builds the label. The braces insert the code between the two printed square brackets, giving [ZX-2].',
    ],
    alternatives: ['trim_start().trim_end()', 'trim_end().trim_start()'],
    task: 'Build a label in square brackets. Remove stray spaces at both ends of the ASCII tracking code and use uppercase letters.',
    code: `let raw = @input;
let code = raw.@edit.to_ascii_uppercase();
let label = format!("[{code}]");
println!("{label}");`,
    samples: [['Counter scan', '"  ax-7  "'], ['Locker scan', '" ab-15 "']],
    repair: ['trim_start()', 'trim()', 'trim_start removes whitespace on the left only. trim also removes the spaces just before the closing bracket.'],
    hint: 'Use the method for trimming both ends of a string slice.',
    run(i, bad) {
      const raw = i ? ' ab-15 ' : '  ax-7  ';
      const code = (bad ? raw.trimStart() : raw.trim()).toUpperCase();
      const label = '[' + code + ']';
      return trace(label, [1, JSON.stringify(raw), 'The quotation marks help show where the whitespace starts and ends.'],
        [2, JSON.stringify(code), 'Borrow a trimmed view and copy its ASCII letters in uppercase.'],
        [3, label, 'format! builds the printable label with delimiters.']);
    },
    interview: ['Why choose ASCII conversion for this field?', 'The identifier format allows only ASCII letters, digits and a hyphen. International names require a separate policy for Unicode case conversion.'],
    source: std + 'primitive.str.html#method.trim',
  }),
  program({
    id: 'string-append', title: 'Build an owned incident identifier', level: 'Beginner',
    concepts: ['String::from', 'push_str', 'insert_str', 'Mutability'],
    explain: 'An identifier can include both letters and digits. Keep its parts as text when every digit matters. You can add one part at a time to a String that you own and can change.',
    guide: [
      'String::from("INC-") creates a new String holding the prefix. The :: selects a function belonging to String. The word mut allows changes, a property called mutability.',
      'The number "003" is quoted text. Converting it to the number 3 would drop the first two zeros.',
      'With "INC-" in id, id.push_str("003") adds text at the end to give INC-003. The alternative id.insert_str(0, "003") inserts it at position zero, giving 003INC-.',
    ],
    alternatives: ['insert_str(id.len(), number)', 'push_str(&number)'],
    task: 'Keep the INC- prefix and append the case number exactly as entered, including leading zeros.',
    code: `let mut id = String::from("INC-");
let number = @input;
id.@edit;
println!("{id}");`,
    samples: [['Migrated case', '"007"'], ['Current case', '"218"']],
    repair: ['insert_str(0, number)', 'push_str(number)', 'Inserting at zero pushes the prefix behind the number. Appending leaves the prefix at the start and preserves the original digits.'],
    hint: 'Call push_str with the name of the borrowed number as its argument.',
    run(i, bad) {
      const digits = i ? '218' : '007';
      const id = bad ? digits + 'INC-' : 'INC-' + digits;
      return trace(id, [1, 'id = INC-', 'Reserve the prefix in an owned text buffer.'],
        [2, 'number = ' + digits, 'The quotes in the code keep leading zeros as text.'],
        [3, 'id = ' + id, 'Rust copies the borrowed digits into the buffer at the chosen location.'],
        [4, id, 'Print the final identifier.']);
    },
    interview: ['Why use push_str instead of push here?', 'push accepts one char. push_str accepts a string slice that can contain several characters.'],
    source: std + 'string/struct.String.html#method.push_str',
  }),
  program({
    id: 'utf8-length', title: 'Measure a message in UTF-8 bytes', level: 'Beginner',
    concepts: ['UTF-8', 'len', 'chars', 'Unicode scalar values'],
    explain: 'Two texts that look equally long can use different amounts of storage. A byte is a unit of data. Rust stores text using UTF-8, a rule for turning letters and other symbols into bytes.',
    guide: [
      'Unicode gives text elements numbers called scalar values. UTF-8 stores each in one to four bytes. Several elements can combine into a single visible symbol.',
      'For "Aé", the A takes one byte and the precomposed é takes two. The call .len() adds up to 3 bytes.',
      'On that same text, .chars().count() counts two scalar values. Choose which measure to use by checking what the service charges for.',
    ],
    alternatives: ['as_bytes().len()', 'bytes().count()'],
    task: 'A message gateway bills by payload bytes. Calculate the byte length of the label.',
    code: `let label = @input;
let size = label.@edit;
println!("{size}");`,
    samples: [['Currency', '"€8"'], ['City', '"Málaga"'], ['ASCII code', '"ID7"']],
    repair: ['chars().count()', 'len()', 'chars counts Unicode scalar values. len reports the UTF-8 bytes and accounts for every byte of a multi-byte value.'],
    hint: 'Use the built-in length of the slice itself.',
    run(i, bad) {
      const label = ['€8', 'Málaga', 'ID7'][i]!;
      const widths = Array.from(label, c => new TextEncoder().encode(c).length);
      const size = bad ? widths.length : widths.reduce((a, b) => a + b, 0);
      return trace(size, [1, label, 'The literal supplies a UTF-8 string slice.'],
        [2, 'Bytes per scalar = ' + widths.join(', '), 'Compare the width of each encoded value.'],
        [3, String(size), bad ? 'Count the scalar values regardless of their width.' : 'Read the stored byte length. Rust does not need to scan the text for len().']);
    },
    interview: ['Can an application count user-perceived characters using chars alone?', 'No. A letter and a combining accent can appear as one symbol. Use grapheme segmentation for that requirement.'],
    source: book + 'ch08-02-strings.html',
  }),
  program({
    id: 'slices', title: 'Borrow a route prefix', level: 'Beginner',
    concepts: ['String slices', 'Byte boundaries', 'Exclusive ranges', 'Inclusive ranges'],
    explain: 'A string slice is a view of part of a text. You can borrow the start of a route code to identify the depot while leaving the full code available.',
    guide: [
      'The & sign borrows a view and [ ] marks the section. Count stored bytes from zero. In "BLR-8", B, L and R each use one byte, at positions 0, 1 and 2.',
      'In &route[0..3], the end 3 is excluded, giving BLR. The inclusive range 0..=3 includes byte 3 too, giving BLR-.',
      'Cut only at byte boundaries between complete UTF-8 characters. A letter such as é spans two bytes. Slicing through its middle causes a runtime error.',
    ],
    alternatives: ['..3', '0..=2', '..=2'],
    task: 'Extract exactly the three-letter depot code. Leave the dash in the original route.',
    code: `let route = @input;
let depot = &route[@edit];
println!("{depot}");`,
    samples: [['Inbound', '"HYD-72"'], ['Outbound', '"DEL-91"']],
    repair: ['0..=3', '0..3', 'The inclusive end also selects byte 3, which holds the dash. The exclusive end stops just before it.'],
    hint: 'Start at position zero and exclude position three.',
    run(i, bad) {
      const route = i ? 'DEL-91' : 'HYD-72';
      const depot = route.slice(0, bad ? 4 : 3);
      return trace(depot, [1, route, 'Count the first letter as byte zero.'],
        [2, bad ? '0, 1, 2, 3' : '0, 1, 2', 'The upper bound decides whether the dash is included.'],
        [3, depot, 'The borrowed view points into the original text.']);
    },
    interview: ['What if the prefix length varies?', 'Use split_once on the dash and handle a missing separator. For arbitrary byte offsets, get returns None on an invalid range instead of panicking.'],
    source: book + 'ch04-03-slices.html',
  }),
  program({
    id: 'arrays', title: 'Read a fixed sequence of readings', level: 'Beginner',
    concepts: ['Arrays', 'Indexing', 'Length', 'Bounds'],
    explain: 'An array keeps a fixed number of values of the same kind in order. You can read a value directly by its position, called an index.',
    guide: [
      'The type [i32; 3] describes three whole numbers that may be negative. The semicolon separates the kind of value from the length.',
      'In [6, 1, -5], the first reading has index 0 and the middle one has index 1. The latest reading, readings[2], gives -5.',
      'The bounds are the valid positions, 0 through length minus one. Trying to read index 3 would go past the end.',
    ],
    alternatives: ['readings.len() - 1', '3 - 1'],
    task: 'Choose the latest of three temperature readings, including temperatures below zero.',
    code: `let readings: [i32; 3] = @input;
let latest = readings[@edit];
println!("{latest}");`,
    samples: [['Warehouse', '[3, 4, 9]'], ['Cold room', '[1, 0, -2]']],
    repair: ['1', '2', 'Index 1 returns the middle reading. Index 2 is the final position in this three-element array.'],
    hint: 'Subtract one from the length to get the final index.',
    run(i, bad) {
      const values = i ? [1, 0, -2] : [3, 4, 9];
      const index = bad ? 1 : 2;
      const value = values[index]!;
      return trace(value, [1, values.join(' | '), 'Read three slots from oldest to newest.'],
        [2, 'index = ' + index, 'Copy the signed integer at this position.'],
        [3, String(value), 'Print the reading with its sign intact.']);
    },
    interview: ['How should you handle a position supplied at runtime?', 'Use readings.get(index) and handle the absent case. Direct indexing panics if a runtime index is outside the array.'],
    source: std + 'primitive.array.html',
  }),
  program({
    id: 'grid-coordinates', title: 'Find a seat using a row and column', level: 'Beginner',
    concepts: ['Nested arrays', 'Tuples', 'Destructuring', 'Row and column order'],
    explain: 'A grid needs two positions to locate a value. Store each row as an array and group the rows into another array. Rust calls these nested arrays.',
    guide: [
      'A tuple groups values in order, like (1, 1). Writing let (row, col) gives each part its own name. This is called destructuring. The type usize holds a whole number suitable for an array position.',
      'Count rows and columns from zero. In [[12, 15], [21, 24]], row 1 selects [21, 24].',
      'Column 1 in that row selects 24. Read prices[row][col] one pair of brackets at a time.',
    ],
    task: 'A seat locator supplies a zero-based (row, column) pair. Read the matching price from the grid.',
    code: `let prices = [[12, 15], [21, 24]];
let (row, col): (usize, usize) = @input;
let price = prices@edit;
println!("{price}");`,
    samples: [['Front row', '(0, 1)'], ['Back row', '(1, 0)']],
    repair: ['[col][row]', '[row][col]', 'Swapping coordinates picks the other side of the diagonal. The first bracket selects the row array.'],
    hint: 'Index the outer array with row and the inner one with col.',
    run(i, bad) {
      const grid = [[12, 15], [21, 24]];
      const row = i, col = 1 - i;
      const selected = grid[bad ? col : row]!;
      const price = selected[bad ? row : col]!;
      return trace(price, [2, 'row = ' + row + ', col = ' + col, 'usize is the unsigned integer type used to index these arrays.'],
        [3, selected.join(' | '), 'The first bracket selects these two seat prices.'],
        [4, String(price), 'The second bracket identifies one price in that row.']);
    },
    interview: ['Why can a swapped-index bug pass a test?', 'A coordinate such as (1, 1) is unchanged by a swap. Test off-diagonal coordinates with distinct prices.'],
    source: book + 'ch03-02-data-types.html#compound-types',
  }),
  program({
    id: 'loop-control', title: 'Skip an invalid scan and continue', level: 'Beginner',
    concepts: ['for', 'continue', 'break', 'Accumulator'],
    explain: 'When a batch contains a missing reading, you may want to skip just that entry or stop the entire batch. Rust gives you separate instructions for these decisions.',
    guide: [
      'The for loop reads one quantity at a time. The variable total is an accumulator, a running count. For [6, 0, 2], the first total += qty raises total from 0 to 6.',
      'The test qty == 0 asks whether the scan equals zero. When it does, continue skips the rest of that turn. The final 2 still counts, so the total is 8.',
      'If you used break at zero, the loop would end immediately. You would get 6 and never read the last scan.',
    ],
    task: 'A zero marks a missing scan. Add every valid quantity, including the readings after a gap.',
    code: `let scans = @input;
let mut total = 0;
for qty in scans {
    if qty == 0 { @edit; }
    total += qty;
}
println!("{total}");`,
    samples: [['Middle gap', '[4, 0, 3]'], ['First gap', '[0, 2, 7]']],
    repair: ['break', 'continue', 'Ending the loop discards later readings. Skipping only the invalid scan lets the next quantity reach the addition.'],
    hint: 'Use the keyword that starts the next turn of a loop.',
    run(i, bad) {
      const scans = i ? [0, 2, 7] : [4, 0, 3];
      const steps: Moment[] = [[2, 'total = 0', 'Start from zero for this batch.']];
      let total = 0;
      for (const qty of scans) {
        if (qty === 0) {
          steps.push([4, 'qty = 0', bad ? 'Stop processing the batch.' : 'Skip this gap and check the next scan.']);
          if (bad) break;
        } else {
          total += qty;
          steps.push([5, 'total = ' + total, 'Add ' + qty + ' to the running count.']);
        }
      }
      return trace(total, ...steps, [7, String(total), 'Report the accumulated quantity.']);
    },
    interview: ['When would break be the correct choice?', 'Use break if zero is an explicit end-of-batch marker and all later entries belong elsewhere.'],
    source: book + 'ch03-05-control-flow.html',
  }),
  program({
    id: 'constants', title: 'Keep the number of seats per van fixed', level: 'Beginner',
    concepts: ['Constants', 'const', 'Type annotation', 'Fixed rule'],
    explain: 'A constant gives a fixed value a name. Use it for a rule that the program knows before it runs, such as the number of passenger seats in each van. You can then use the rule in several calculations.',
    guide: [
      'Think of a sign on each van that says 8 passenger seats. Hiring more vans changes the number of available seats. The sign on each van stays the same.',
      'In const SEATS: u32 = 8; the keyword const announces a constant. Write its name in capitals by convention. The colon introduces its required type. Here u32 means a whole number from zero through 4,294,967,295.',
      'With two vans you have 2 * SEATS, or 16 passenger seats. The star means multiply. Use let for a number such as vans that could come from a booking when the program runs.',
    ],
    task: 'Each van has eight passenger seats and a separate driver seat. Print the total passenger capacity for the booked vans.',
    code: `const SEATS: u32 = 8;
let vans = @input;
let passengers = vans * @edit;
println!("{passengers}");`,
    samples: [['City tour', '3'], ['Station pickup', '5']],
    repair: ['(SEATS + 1)', 'SEATS', 'The extra one sells a place that belongs to the driver in every van. The existing constant already counts exactly the passenger seats.'],
    alternatives: ['(SEATS)'],
    hint: 'Which number on the van already excludes the driver?',
    run(i, bad) {
      const vans = i ? 5 : 3;
      const total = vans * (bad ? 9 : 8);
      return trace(total,
        [1, 'SEATS = 8', 'The compiler knows this fixed value before the trip begins.'],
        [2, 'vans = ' + vans, 'Read the number of vehicles for this booking.'],
        [3, 'passengers = ' + total, bad ? 'Nine per van wrongly includes every driver.' : 'Count all eight passenger seats in each van.'],
        [4, String(total), 'Print the total capacity offered to passengers.']);
    },
    interview: ['Can a new booking supply a const value while the program runs?', 'A constant needs a value the compiler can work out in advance. Read the new booking into a local variable with let. A let binding also stays fixed unless you opt into changes with mut.'],
    source: book + 'ch03-01-variables-and-mutability.html#constants',
  }),
  program({
    id: 'operator-precedence', title: 'Charge delivery once per order', level: 'Beginner',
    concepts: ['Operator precedence', 'Multiplication', 'Addition', 'Parentheses'],
    explain: 'An operator is a sign that tells Rust to do something with values. Precedence is the rule that groups operations when several signs appear together. Getting the grouping right keeps a single delivery fee from being charged for every item.',
    guide: [
      'A cafe sells lunch boxes at 5 each and charges 2 to deliver the entire order. Three boxes cost 15 before delivery and 17 after it.',
      'In 2 + 5 * 3 the star groups 5 and 3 first. Rust adds 2 to their product. This is the same calculation as 2 + (5 * 3).',
      'Parentheses can change the grouping. In (2 + 5) * 3 each box now costs 7 including its own delivery. That gives 21 for the same order.',
    ],
    task: 'Print the price for all the boxes, including just one delivery fee of 2.',
    code: `let boxes = @input;
let price = 5;
let delivery = 2;
let total = @edit;
println!("{total}");`,
    samples: [['Small office', '4'], ['Workshop', '8']],
    repair: ['(delivery + price) * boxes', 'delivery + price * boxes', 'Grouping the fee with the unit price repeats it once for every box. Multiply the unit price by the number of boxes and then add one fee.'],
    alternatives: ['price * boxes + delivery', 'delivery + (price * boxes)', 'boxes * price + delivery'],
    hint: 'Which two quantities should be multiplied together before adding anything?',
    run(i, bad) {
      const boxes = i ? 8 : 4;
      const cost = bad ? 7 * boxes : 2 + 5 * boxes;
      return trace(cost,
        [1, 'boxes = ' + boxes, 'Count the lunches going to one address.'],
        [2, 'price = 5', 'Each lunch costs five.'],
        [3, 'delivery = 2', 'The courier charges two for the order.'],
        [4, 'total = ' + cost, bad ? 'Each of the ' + boxes + ' lunches gets its own fee.' : 'Add two once to the lunch cost of ' + boxes * 5 + '.'],
        [5, String(cost), 'Print the amount due.']);
    },
    interview: ['Why is a one-box test too weak?', 'Both calculations return 7 for one box. Try two boxes. A single delivery gives 12 while two deliveries give 14.'],
    source: 'https://doc.rust-lang.org/reference/expressions.html#expression-precedence',
  }),
  program({
    id: 'scalar-compound', title: 'Read the weight on a parcel label', level: 'Beginner',
    concepts: ['Scalar and compound types', 'Mixed tuple', 'Field position', 'Type checking'],
    explain: 'A scalar holds a single value, such as a whole number or a yes-or-no flag. A compound value groups values together. A parcel label with a weight and a delivery flag is one group, even though its two parts have different types.',
    guide: [
      'On a printed label, weight and priority sit side by side. In (4, true), the first value weighs 4 kilograms and the second says the parcel has priority.',
      'Write (u32, bool) to describe the group. The first field is a nonnegative whole number and the second is either true or false. This ordered group is called a tuple.',
      'If the name label refers to (4, true), label.0 gives the number 4 and label.1 gives the flag true. The dot selects a field by its position, counting from zero.',
    ],
    task: 'The scale display must show just the parcel weight in kilograms. Choose the single field to send to the display.',
    code: `let label: (u32, bool) = @input;
let display = @edit;
println!("{display}");`,
    samples: [['Local delivery', '(6, false)'], ['Express delivery', '(11, true)']],
    repair: ['label.1', 'label.0', 'Printing either field works in Rust. The second field prints a priority flag, so the screen shows a word where staff expect a weight. Choose the first field.'],
    alternatives: ['(label).0'],
    hint: 'Read the two types from left to right. Which position carries the number?',
    run(i, bad) {
      const kg = i ? 11 : 6;
      const value = bad ? String(Boolean(i)) : String(kg);
      return trace(value,
        [1, 'label = (' + kg + ', ' + Boolean(i) + ')', 'One compound value keeps the two readings together.'],
        [2, 'display = ' + value, bad ? 'The second scalar is a flag. Its type is bool.' : 'The first scalar is the weight. Its type is u32.'],
        [3, value, 'The display prints exactly the field it received.']);
    },
    interview: ['How could the compiler help catch this mix-up?', 'Write let display: u32 = label.0. If someone selects label.1, its bool type does not match the required number. Named fields can make the intention even clearer.'],
    source: book + 'ch03-02-data-types.html',
  }),
  program({
    id: 'expressions-statements', title: 'Return the final price from a block', level: 'Beginner',
    concepts: ['Expressions', 'Statements', 'Block value', 'Semicolons'],
    explain: 'An expression produces a value. A statement takes a step such as giving a value a name. Rust can treat a group of steps inside braces as one expression, which makes it useful for calculating a price in stages.',
    guide: [
      'Imagine a cashier writing figures on scrap paper and handing you only the final total. The braces mark the scrap paper. The last expression is the number handed back.',
      'In { let price = 12; price - 2 }, the statement ending in a semicolon names the price. The last expression has no semicolon, so the block gives back 10.',
      'A semicolon after price - 2 would discard that result. With no final expression, this block would give back (), called unit. The semicolon after the closing brace in let due = { ... }; finishes the outer statement.',
    ],
    task: 'Take two off the price of a booking. Keep the reduced price as the value of the block and print it.',
    code: `let price = @input;
let due = {
    let reduced = price - 2;
    @edit
};
println!("{due}");`,
    samples: [['Standard pass', '11'], ['Group pass', '26']],
    repair: ['price', 'reduced', 'The middle statement calculates the discount, but the last expression selects the value that leaves the block. Returning price loses the discount.'],
    alternatives: ['(reduced)'],
    hint: 'Which name contains the smaller amount? End the block with that expression.',
    run(i, bad) {
      const price = i ? 26 : 11;
      const due = bad ? price : price - 2;
      return trace(due,
        [1, 'price = ' + price, 'Start with the listed price.'],
        [3, 'reduced = ' + (price - 2), 'This name is available only inside the braces.'],
        [4, String(due), bad ? 'Choose the original amount even though a lower amount exists.' : 'The final expression supplies the discounted value.'],
        [2, 'due = ' + due, 'Keep the value outside the braces as due.'],
        [6, String(due), 'Print the amount the customer owes.']);
    },
    interview: ['Why can the last line print due but not reduced?', 'The name reduced belongs to the inner block. That name goes out of scope at the closing brace. The block supplies a value that the outer name due can still use.'],
    source: book + 'ch03-03-how-functions-work.html#statements-and-expressions',
  }),
  program({
    id: 'stack-heap', title: 'Measure the text saved in a receipt', level: 'Beginner',
    concepts: ['Stack and heap', 'String owner', 'Length in bytes', 'Releasing memory'],
    explain: 'A running program needs memory for its work. Think of a stack as a pile of work trays, one tray for each active function call. The heap provides separate space for data that may grow, such as the text on a receipt.',
    guide: [
      'For a simple mental picture, put a small claim ticket on a function’s tray. The ticket tells you how to reach a larger storage space. Actual compilers may keep some values in fast storage called registers instead.',
      'A local String owns its text. Its fixed-size record tracks a pointer to the bytes, the number used and the space available. In these nonempty examples the text bytes live on the heap.',
      'String::from("BOX") starts with 3 bytes of text. After push_str("-2") adds 2 bytes, len() gives 5. It counts used text bytes, which can differ from the available space or the number of visible characters.',
    ],
    task: 'A printer has to send the complete receipt code including the two-byte suffix -2. Print the number of text bytes after appending the suffix.',
    code: `let mut receipt = String::from(@input);
let original = receipt.len();
receipt.push_str("-2");
let bytes = @edit;
println!("{bytes}");`,
    samples: [['Shop code', '"SHOP"'], ['Depot code', '"DEPOT"']],
    repair: ['original', 'receipt.len()', 'The earlier number was a separate copy. Changing the text updates the length tracked by the String. Read that length again before printing.'],
    alternatives: ['(receipt).len()'],
    hint: 'Which value describes the text after push_str has finished?',
    run(i, bad) {
      const text = i ? 'DEPOT' : 'SHOP';
      const len = bad ? text.length : text.length + 2;
      return trace(len,
        [1, 'receipt → ' + text, 'The local owner tracks a heap buffer containing this text.'],
        [2, 'original = ' + text.length, 'Save a copy of the byte count.'],
        [3, 'receipt → ' + text + '-2', 'The buffer now holds two more bytes. It may have moved to make room.'],
        [4, 'bytes = ' + len, bad ? 'The earlier copy still gives the old length.' : 'Read the current byte count from the owner.'],
        [5, String(len), 'Print the count. When main ends here, dropping the String releases its buffer.']);
    },
    interview: ['Does growing a String always require a new heap allocation?', 'No. When there is enough unused capacity the new bytes fit in the current buffer. If there is too little room Rust can grow the allocation, which may move it.'],
    source: book + 'ch04-01-what-is-ownership.html#memory-and-allocation',
  }),
  program({
    id: 'vectors', title: 'Add a job to a growing list', level: 'Intermediate',
    concepts: ['Vec', 'push', 'insert', 'Order and capacity'],
    explain: 'A vector (Vec) is an ordered list that can grow. Each item has the same kind of value. Use a vector for a waiting list when you cannot know its final length in advance.',
    guide: [
      'Start with let mut jobs = vec![11, 12]. The vec! macro creates the list. The word mut lets you change it. Its length is 2. Its capacity is the space available before it must get more storage.',
      'If job 19 arrives next, jobs.push(19) gives [11, 12, 19]. Using jobs.insert(0, 19) puts the new job first instead.',
      'The :? inside {jobs:?} asks Rust to show the contents with brackets and commas, a format used when inspecting a program.',
    ],
    alternatives: ['insert(jobs.len(), id)', 'extend([id])'],
    task: 'A new job is joining a waiting list. Preserve the existing order and print the entire list.',
    code: `let mut jobs = vec![11, 12];
let id = @input;
jobs.@edit;
println!("{jobs:?}");`,
    samples: [['Support', '32'], ['Billing', '46']],
    repair: ['insert(0, id)', 'push(id)', 'Inserting at index zero moves both existing jobs behind the new arrival. Appending leaves the earlier jobs first.'],
    hint: 'Call the method that adds id to the end with no index argument.',
    run(i, bad) {
      const id = i ? 46 : 32;
      const jobs = [11, 12];
      if (bad) jobs.unshift(id);
      else jobs.push(id);
      const result = '[' + jobs.join(', ') + ']';
      return trace(result, [1, '[11, 12]', 'Both jobs arrived earlier.'],
        [3, 'position = ' + jobs.indexOf(id), 'The new job joins at this zero-based index.'],
        [4, result, 'The :? format uses the Debug representation of the vector.']);
    },
    interview: ['Why might a reference to one job prevent pushing a new one?', 'Growing beyond capacity may relocate the elements. Rust prevents mutation while a reference into the vector still needs to be used.'],
    source: book + 'ch08-01-vectors.html',
  }),
  program({
    id: 'mutable-borrows', title: 'Update the original stock count', level: 'Intermediate',
    concepts: ['Copy', '&mut', 'Dereferencing', 'Exclusive access'],
    explain: 'You can let a function update your original count by lending it exclusive access for a short time. Rust calls that permission a mutable reference.',
    guide: [
      'If stock holds 6, let mut copy = stock gives copy its own 6. The two counts can change independently.',
      'The call reserve(&mut stock) lends the function permission to change stock. No other code can use stock in a conflicting way during that borrow.',
      'Inside the function, *count follows the reference to the original value. This is called dereferencing. The instruction *count -= 1 subtracts one, leaving stock at 5 and copy at 6.',
    ],
    task: 'Reserve one unit by passing the actual stock count to reserve. Print the remaining stock.',
    code: `fn reserve(count: &mut i32) {
    *count -= 1;
}
let mut stock = @input;
let mut copy = stock;
reserve(@edit);
println!("{stock}");`,
    samples: [['Single item', '1'], ['Full shelf', '14']],
    repair: ['&mut copy', '&mut stock', 'The copy starts at the same value but has its own location. Borrow stock so the write reaches the count that gets printed.'],
    hint: 'Pass an exclusive reference to stock with &mut.',
    run(i, bad) {
      const stock = i ? 14 : 1;
      const result = bad ? stock : stock - 1;
      return trace(result, [5, 'stock = copy = ' + stock, 'Two separate integers now hold equal values.'],
        [6, 'count → ' + (bad ? 'copy' : 'stock'), 'The call lends one location to reserve.'],
        [2, '*count = ' + (stock - 1), 'Dereference the borrowed location and subtract one.'],
        [7, 'stock = ' + result, 'Inspect the original once the borrow ends.']);
    },
    interview: ['Can another function simultaneously borrow the same count for reading?', 'Rust disallows overlapping use of an exclusive mutable borrow and a shared borrow of the same location. Read it after the mutable borrow ends.'],
    source: book + 'ch04-02-references-and-borrowing.html',
  }),
  program({
    id: 'hash-maps', title: 'Count incidents by service', level: 'Intermediate',
    concepts: ['HashMap', 'Keys', 'entry', 'or_insert'],
    explain: 'A hash map (HashMap) lets you look up a value by a name, called a key. Each service can keep a separate incident count even if events arrive in any order.',
    guide: [
      'The use line brings HashMap into the program from Rust’s standard library. A pair like ("api", 3) links the service name to a count of 3.',
      'The call counts.entry("api").or_insert(0) finds that count. It starts a count at 0 only when the key is missing.',
      'The * in *count follows the reference back into the map. Adding one with += changes 3 to 4. A single = would replace the old count.',
    ],
    alternatives: ['= *count +'],
    task: 'The dashboard already has a count for the API. Increment that count when one more incident arrives.',
    code: `use std::collections::HashMap;
let mut counts = HashMap::from([("api", @input)]);
let count = counts.entry("api").or_insert(0);
*count @edit 1;
println!("{count}");`,
    samples: [['Normal shift', '2'], ['Busy shift', '8']],
    repair: ['=', '+=', 'Assignment overwrites the accumulated count with one. Compound addition keeps the existing incidents and includes the new one.'],
    hint: 'Choose the compound addition operator.',
    run(i, bad) {
      const initial = i ? 8 : 2;
      const total = bad ? 1 : initial + 1;
      return trace(total, [2, 'api → ' + initial, 'The service name is the lookup key.'],
        [3, '*count = ' + initial, 'Keep the existing entry and borrow its value.'],
        [4, 'api → ' + total, 'The write changes the value in the map itself.']);
    },
    interview: ['Which test exposes a mistaken overwrite?', 'Start with a key that already has a positive count. A new key starts at zero, so both versions would produce one.'],
    source: book + 'ch08-03-hash-maps.html',
  }),
  program({
    id: 'struct-methods', title: 'Give a shipment its own calculation', level: 'Intermediate',
    concepts: ['struct', 'Fields', 'impl', '&self', 'Associated functions'],
    explain: 'A struct groups information about one thing into a record. Each named part of the record is a field. A shipment can store its parcel count and use it whenever you need its price.',
    guide: [
      'The impl block groups the functions that belong to Shipment. An associated function called new creates a record here. The name Self with a capital S means the Shipment type.',
      'Calling Shipment::new(4) makes a shipment with 4 in its parcels field. When you call load.cost(), &self borrows that specific shipment.',
      'Inside cost, self.parcels reads 4 and the * multiplies it by 40 cents. The result is 160 cents.',
    ],
    task: 'Each parcel in a shipment costs 40 cents to label. Return the label cost for this shipment.',
    code: `struct Shipment { parcels: u32 }
impl Shipment {
    fn new(n: u32) -> Self { Self { parcels: n } }
    fn cost(&self) -> u32 { @edit * 40 }
}
let load = Shipment::new(@input);
println!("{}", load.cost());`,
    samples: [['Courier run', '3'], ['Freight run', '10']],
    repair: ['1', 'self.parcels', 'Multiplying by a constant bills every shipment as one parcel. Read the field on the current instance.'],
    hint: 'Use self, a dot and the field name.',
    run(i, bad) {
      const n = i ? 10 : 3;
      const total = (bad ? 1 : n) * 40;
      return trace(total, [6, 'n = ' + n, 'Call the associated function using the type name.'],
        [3, 'parcels = ' + n, 'Self means Shipment inside this implementation.'],
        [4, 'cost = ' + total, 'The final expression without a semicolon returns the price in cents.'],
        [7, String(total), 'Print the price for this load.']);
    },
    interview: ['Does Rust choose between several new methods by argument count?', 'Rust has no traditional method overloading. Use descriptive associated functions such as new and from_manifest or accept several input types through a generic bound.'],
    source: book + 'ch05-03-method-syntax.html',
  }),
  program({
    id: 'enum-match', title: 'Route an order by delivery mode', level: 'Intermediate',
    concepts: ['enum', 'Variants', 'Pattern matching', 'Exhaustiveness'],
    explain: 'An enum lists the different forms one value can take. Each form is a variant. A pickup needs no distance, while a delivery carries its distance with it.',
    guide: [
      'The :: in Mode::Delivery(4) selects the delivery variant from Mode. The number in parentheses records a 4 km trip.',
      'The match instruction finds the matching form. In Mode::Delivery(km) => km * 3, the pattern gives 4 the name km. The expression after => calculates 12 credits.',
      'Rust checks that every possible case has a rule. This is called exhaustiveness. The separate pickup case supplies a fee of zero.',
    ],
    alternatives: ['3 * km', 'km + km + km'],
    task: 'Charge zero for pickup and 3 credits per kilometre for delivery.',
    code: `enum Mode { Pickup, Delivery(u32) }
let mode = @input;
let fee = match mode {
    Mode::Pickup => 0,
    Mode::Delivery(km) => @edit,
};
println!("{fee}");`,
    samples: [['Short route', 'Mode::Delivery(2)'], ['Long route', 'Mode::Delivery(6)'], ['At the counter', 'Mode::Pickup']],
    repair: ['km', 'km * 3', 'The number carried by Delivery is distance. Multiply by the rate to convert it to credits.'],
    hint: 'Multiply the bound distance km by three.',
    run(i, bad) {
      const km = [2, 6, 0][i]!;
      const fee = bad ? km : km * 3;
      return trace(fee, [2, km ? 'Delivery(' + km + ')' : 'Pickup', 'Only one variant is active for this order.'],
        [km ? 5 : 4, 'fee = ' + fee, km ? 'Bind the distance to km and calculate the delivery fee.' : 'The pickup arm has no distance to unpack.'],
        [7, String(fee), 'Show the calculated charge.']);
    },
    interview: ['What happens if a new Express variant is added here?', 'The current match becomes non-exhaustive. Rust asks for a case that covers Express, prompting a decision about its rate.'],
    source: book + 'ch06-02-match.html',
  }),
  program({
    id: 'option', title: 'Report a missing rack safely', level: 'Intermediate',
    concepts: ['Option', 'Some', 'None', 'get', 'unwrap_or'],
    explain: 'A lookup may find a value or come up empty. Rust uses Option to keep both outcomes explicit. Some holds the value. None means the lookup found nothing.',
    guide: [
      'Count positions from zero. In [4, 8], racks.get(0) borrows the first number. Calling .copied() gives Some(4), a copy of that number wrapped in Option.',
      'An index of 5 is outside this array. The same lookup safely gives None.',
      'The call unwrap_or(0) keeps 4 when present and supplies 0 for None. The original rack list stays unchanged.',
    ],
    alternatives: ['i32::default()', 'Default::default()'],
    task: 'Look up a rack capacity by index. The reporting contract uses zero for a missing rack.',
    code: `let racks = [4, 8];
let index: usize = @input;
let capacity = racks.get(index).copied();
println!("{}", capacity.unwrap_or(@edit));`,
    samples: [['Retired rack', '3'], ['Current rack', '1']],
    repair: ['1', '0', 'Inventing one space for a missing rack can lead to overbooking. Zero is the agreed fallback and only applies to None.'],
    hint: 'Supply the numeric fallback specified in the contract.',
    run(i, bad) {
      const index = i ? 1 : 3;
      const value = [4, 8][index];
      const result = value ?? (bad ? 1 : 0);
      return trace(result, [2, 'index = ' + index, 'The array has slots zero and one.'],
        [3, value === undefined ? 'None' : 'Some(' + value + ')', 'get tests the bounds before borrowing.'],
        [4, String(result), value === undefined ? 'The absent slot activates the fallback.' : 'Keep the actual capacity.']);
    },
    interview: ['When should the caller keep the Option?', 'If a missing rack requires a different action from a real rack with zero capacity, preserve that distinction until the caller decides.'],
    source: std + 'option/enum.Option.html#method.unwrap_or',
  }),
  program({
    id: 'result', title: 'Reject invalid import quantities', level: 'Intermediate',
    concepts: ['Result', 'Ok', 'Err', 'parse', '? propagation'],
    explain: 'Reading a number from a text field can fail. Rust uses Result to carry either a successful value inside Ok or the reason for failure inside Err. This lets a person review bad data.',
    guide: [
      'To parse text is to read it as a chosen kind of value. The call "23".parse::<u32>() asks for a nonnegative whole number and gives Ok(23).',
      'The ? after the call extracts 23 on success. For "23kg", parsing fails and ? sends the error back immediately. Passing an error along this way is called propagation.',
      'The caller uses match to print 23 for the clean field or review for the bad one. In Err(_), the underscore means this branch can ignore the specific error details.',
    ],
    task: 'Parse a nonnegative quantity from a CSV field. Flag malformed input for review rather than treating it as an empty order.',
    code: `use std::num::ParseIntError;
fn units(text: &str) -> Result<u32, ParseIntError> {
    let n = text.parse::<u32>()@edit;
    Ok(n)
}
let raw = @input;
match units(raw) {
    Ok(n) => println!("{n}"),
    Err(_) => println!("review"),
}`,
    samples: [['Bad field', '"7x"'], ['Clean field', '"12"'], ['Negative count', '"-8"']],
    repair: ['.unwrap_or(0)', '?', 'A default zero hides parsing failures inside Ok(0). Propagate the error so the caller can display review.'],
    hint: 'Use the single-character operator that returns early on Err.',
    run(i, bad) {
      const raw = ['7x', '12', '-8'][i]!;
      const reject = i !== 1 && !bad;
      const result = reject ? 'review' : i === 1 ? '12' : '0';
      return trace(result, [6, raw, 'Borrow the incoming text.'],
        [3, i === 1 ? 'Ok(12)' : 'Err(ParseIntError)', 'The type supplied to parse requires an unsigned whole number.'],
        [reject ? 9 : 8, result, reject ? 'Propagating Err skips Ok(n) and selects the review branch.' : 'The function returns a successful quantity to the caller.']);
    },
    interview: ['Why use Result instead of Option for a rejected record?', 'Result can preserve the cause of failure. A caller can distinguish invalid digits from a number too large for u32.'],
    source: book + 'ch09-02-recoverable-errors-with-result.html',
  }),
  program({
    id: 'recursion', title: 'Count the cases in a stepped display', level: 'Intermediate',
    concepts: ['Recursion', 'Base case', 'Recursive call', 'Call stack'],
    explain: 'Recursion means a function calls itself to solve a smaller version of the same problem. Each call waits for the smaller answer before finishing its own work. Use it when a problem naturally breaks into smaller copies.',
    guide: [
      'A shop display has one case on top, two in the next row and three at the bottom. To count three rows, count the bottom three cases and ask how many cases occupy the two rows above.',
      'For a single row the answer is one. This stopping rule is the base case. For each larger display, pass the function one fewer row so it will eventually reach the stopping rule.',
      'With three rows the pending additions are 3 + (2 + 1). The call for one row returns 1, the call for two returns 3, and the original call returns 6. Use a loop for a very tall display to avoid too many waiting calls.',
    ],
    task: 'The two displays each have at least one row. Complete the stopping rule so the count includes the top case.',
    code: `fn cases(rows: u32) -> u32 {
    if rows == 1 { return @edit; }
    rows + cases(rows - 1)
}
let height = @input;
println!("{}", cases(height));`,
    samples: [['Window', '2'], ['Entrance', '4']],
    repair: ['0', '1', 'The smallest display still has one case. Returning zero drops the top case from every total, including those calculated by the waiting calls.'],
    alternatives: ['rows', '1u32'],
    hint: 'How many cases are in the smallest allowed display?',
    run(i, bad) {
      const height = i ? 4 : 2;
      const steps: Moment[] = [[5, 'height = ' + height, 'Read the number of rows.'], [6, 'cases(' + height + ')', 'Ask the function for a total before printing.']];
      for (let n = height; n > 1; n--) {
        steps.push([2, 'rows = ' + n, 'More than one row remains.'],
          [3, n + ' + cases(' + (n - 1) + ')', 'Keep this row waiting while counting the rows above it.']);
      }
      let total = bad ? 0 : 1;
      steps.push([2, 'cases(1) = ' + total, bad ? 'The stopping rule forgets the top row.' : 'One case is the smallest answer.']);
      for (let n = 2; n <= height; n++) {
        steps.push([3, n + ' + ' + total + ' = ' + (n + total), 'Finish the waiting call for ' + n + ' rows.']);
        total += n;
      }
      return trace(total, ...steps, [6, String(total), 'Print the total from the outermost call.']);
    },
    interview: ['What if the shop also allows an empty display?', 'Use zero rows as the stopping rule and return zero there. That also prevents subtracting one from an unsigned zero. Large inputs still need a practical size limit.'],
    source: 'https://google.github.io/comprehensive-rust/print.html#exercise-fibonacci',
  }),
  program({
    id: 'step-debugging', title: 'Find the first wrong invoice total', level: 'Intermediate',
    concepts: ['Debugging', 'Step over', 'Breakpoint', 'Watch a value', 'Expected and actual'],
    explain: 'Debugging means finding the cause of a wrong result and checking the correction. A breakpoint asks a debugger to pause before a chosen line. Stepping runs one part at a time so you can compare the values in memory with your own calculation.',
    guide: [
      'An invoice starts at 20. A discount removes 4, then packing adds 2. Write down the expected values 20, 16 and 18 before inspecting the program.',
      'The instruction due -= 4 means due = due - 4. Use += to add to the current amount. In the trace, stop after the discount. Watch due as you advance one step. If it is already 16 there, look at the packing line next. The first difference narrows your search.',
      'In a local debugger, Step Over runs the current line and pauses at the next stopping point. Here each highlighted snapshot shows the value after that step. Try a second invoice after the repair to rule out a fixed answer.',
    ],
    task: 'Watch due after each line. Keep the four-unit discount and apply the two-unit packing charge once.',
    code: `let price = @input;
let mut due = price;
due -= 4;
due @edit;
println!("{due}");`,
    samples: [['Parcel', '25'], ['Crate', '42']],
    repair: ['-= 2', '+= 2', 'The trace still matches after the discount. The packing line subtracts another two instead of adding a charge. Changing the discount would hide the first wrong step.'],
    alternatives: ['= due + 2'],
    hint: 'Watch the value immediately before packing. Which direction should it move next?',
    run(i, bad) {
      const price = i ? 42 : 25;
      const due = price - 4 + (bad ? -2 : 2);
      return trace(due,
        [1, 'price = ' + price, 'Use the amount on this invoice.'],
        [2, 'due = ' + price, 'Watch the amount due as it changes.'],
        [3, 'due = ' + (price - 4), 'Subtract four. This matches the expected discount.'],
        [4, 'due = ' + due, bad ? 'First mismatch. Expected ' + (price - 2) + ' after adding the packing fee.' : 'The amount rises by two as expected.'],
        [5, String(due), 'The last line shows the value that was already in memory.']);
    },
    interview: ['Why inspect an earlier line if the printed total is wrong?', 'Printing may faithfully show a value calculated incorrectly earlier. Compare the first mismatching step with the rule, correct it and run both invoices again.'],
    source: 'https://code.visualstudio.com/docs/debugtest/debugging',
  }),
  program({
    id: 'copy-clone', title: 'Keep the original label when printing a copy', level: 'Intermediate',
    concepts: ['Copy vs Clone', 'String ownership', 'Independent data', 'Move'],
    explain: 'A copy lets you use a value in two places. For a type that implements Copy, such as a small whole number, a normal assignment can copy the value automatically. A String owns a text buffer. Call clone() to make an independent String you can edit.',
    guide: [
      'Think of copying a reference number onto a form and making a photocopy of a signed document. Copying the number takes a fixed amount of work. Duplicating all the text can take more time as the document grows.',
      'For let id = 8; let saved = id; both names still give 8. With a String, writing let draft = original; transfers ownership, so the old name can no longer be used for that text.',
      'If original holds "A", let mut draft = original.clone(); makes a separate String. Adding "-R" to draft leaves original at "A". Borrow the original instead if you only need to read it.',
    ],
    task: 'The reprint needs an -R suffix. Print the saved number, the original label and then the edited copy, separated by spaces.',
    code: `let id: u32 = 7;
let saved = id;
let original = String::from(@input);
let mut draft = original.clone();
draft.push_str("-R");
println!("{saved} {original} {}", @edit);`,
    samples: [['Local', '"NORTH"'], ['Regional', '"WEST"']],
    repair: ['original', 'draft', 'The suffix was added to the separate String named draft. Reading original again prints the unchanged text twice.'],
    alternatives: ['&draft', 'draft.as_str()'],
    hint: 'Which String received the push_str call?',
    run(i, bad) {
      const label = i ? 'WEST' : 'NORTH';
      const display = '7 ' + label + ' ' + label + (bad ? '' : '-R');
      return trace(display,
        [1, 'id = 7', 'The integer type supports Copy.'],
        [2, 'saved = 7, id = 7', 'Assignment copies this number. Both names are usable.'],
        [3, 'original = ' + label, 'The String owns the original text.'],
        [4, 'draft = ' + label, 'Clone the String into its own buffer.'],
        [5, 'draft = ' + label + '-R', 'Editing the draft leaves the original unchanged.'],
        [6, display, bad ? 'The last field reads the original again.' : 'The two labels now show different text.']);
    },
    interview: ['Does every clone make a separate copy of all underlying data?', 'It depends on the type. String clones its text. Cloning a shared pointer such as Rc gives another owner of the same allocation. Check what Clone means for the type you use.'],
    source: book + 'ch04-01-what-is-ownership.html#variables-and-data-interacting-with-clone',
  }),
  program({
    id: 'generics', title: 'Share a limit across number types', level: 'Advanced',
    concepts: ['Generic functions', 'Type parameters', 'Ord', 'Trait bounds'],
    explain: 'A generic function lets you write one rule for several kinds of values. The letter T stands for a type you will choose when you call the function. That placeholder is called a type parameter.',
    guide: [
      'A trait describes an ability. Ord means Rust can put any two values of this type in a consistent order. The requirement T: Ord is called a trait bound.',
      'In cap(11u8, 6), the suffix u8 selects a small nonnegative integer type. Both inputs and the result use that same type. Calling min picks the smaller value, 6.',
      'For cap(3u64, 6), the wider u64 type has room for much larger counts. The same rule still returns 3.',
    ],
    task: 'Accept the smaller of a request and its limit. Support both small and large unsigned integer types with the same function.',
    code: `fn cap<T: Ord>(requested: T, limit: T) -> T {
    requested.@edit(limit)
}
let requested = @input;
println!("{}", cap(requested, 6));`,
    samples: [['Small counter', '9u8'], ['Large counter', '2u64']],
    repair: ['max', 'min', 'max grants excess capacity for a large request and raises a small one. min respects both the request and the ceiling.'],
    hint: 'Use the Ord method that returns the smaller value.',
    run(i, bad) {
      const request = i ? 2 : 9;
      const accepted = bad ? Math.max(request, 6) : Math.min(request, 6);
      return trace(accepted, [4, 'requested = ' + request, 'The literal suffix gives the integer width.'],
        [5, 'T = ' + (i ? 'u64' : 'u8'), 'Rust infers the type of the limit from the request.'],
        [2, 'accepted = ' + accepted, 'Compare both values using the operation guaranteed by Ord.'],
        [5, String(accepted), 'Display the returned grant.']);
    },
    interview: ['Why does the function require a bound?', 'An unconstrained T could be a type without comparison support. Ord promises the comparison and provides min and max.'],
    source: book + 'ch10-01-syntax.html',
  }),
  program({
    id: 'traits', title: 'Override a default shipping rule', level: 'Advanced',
    concepts: ['trait', 'Default methods', 'impl Trait for Type', 'Composition'],
    explain: 'A trait describes an operation several kinds of values can share. It can include a default method, a ready-made version used unless a type provides a different rule.',
    guide: [
      'The Rate trait gives price a default rule of one credit per kilometre. At 7 km the default gives 7 credits.',
      'Read impl Rate for Express as “here is how Express follows the Rate rules”. The method borrows the delivery with &self. Express.price(7) uses its own rule, charging 14 credits.',
      'If delivery types need to share stored details too, each can contain the same kind of record. Building a larger type from smaller parts is called composition.',
    ],
    alternatives: ['2 * km', 'km + km'],
    task: 'Standard orders use the default rate. Express orders must charge twice the distance.',
    code: `trait Rate {
    fn price(&self, km: u32) -> u32 { km }
}
struct Express;
impl Rate for Express {
    fn price(&self, km: u32) -> u32 { @edit }
}
let distance = @input;
println!("{}", Express.price(distance));`,
    samples: [['City', '5'], ['Regional', '18']],
    repair: ['km', 'km * 2', 'Repeating the default formula drops the express surcharge. The Express implementation needs its own calculation.'],
    hint: 'Return the product of km and two.',
    run(i, bad) {
      const km = i ? 18 : 5;
      const price = bad ? km : 2 * km;
      return trace(price, [8, 'distance = ' + km, 'The order supplies the distance.'],
        [9, 'receiver = Express', 'Select the implementation for this fieldless type.'],
        [6, 'price = ' + price, 'The explicit method replaces the default body.'],
        [9, String(price), 'Show the express price.']);
    },
    interview: ['How do Rust programs share stored data across types?', 'Use composition by placing a shared struct inside each type. A trait can then describe the actions that each type supports.'],
    source: book + 'ch10-02-traits.html',
  }),
  program({
    id: 'lifetimes', title: 'Borrow the shorter label safely', level: 'Advanced',
    concepts: ['Lifetime annotations', 'Input and output references', 'Borrow checker'],
    explain: 'A reference lets you read someone else’s data. Its lifetime is the part of the program where you can safely use it. A borrowed label must still have its original text available whenever you read it.',
    guide: [
      'The function receives two borrowed pieces of text, a and b. The .len() call measures bytes. For "NE1" and "North", 3 <= 5 is true, so the result points to "NE1".',
      'The label \'a in &\'a str is a lifetime annotation. Using it on both inputs and the result tells Rust that the output may borrow from either input.',
      'The borrow checker is the part of Rust that verifies these rules. The caller can only rely on the returned label while both sources are valid. The annotation cannot extend their lives.',
    ],
    task: 'Choose the label that takes fewer bytes. Keep the first label on ties and borrow it without allocating a copy.',
    code: `fn compact<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() @edit b.len() { a } else { b }
}
let code = @input;
let label = compact(code, "North");
println!("{label}");`,
    samples: [['Depot code', '"D1"'], ['Street address', '"Oak Street"'], ['Equal length', '"South"']],
    repair: ['>=', '<=', 'The greater-than comparison picks the longer input. Less than or equal returns the shorter one and resolves ties in favor of a.'],
    hint: 'Choose a when its byte count is smaller than or equal to b’s.',
    run(i, bad) {
      const a = ['D1', 'Oak Street', 'South'][i]!;
      const pick = bad ? a.length >= 5 : a.length <= 5;
      const label = pick ? a : 'North';
      return trace(label, [5, 'a = ' + a + ', b = North', 'The call borrows both strings.'],
        [2, 'lengths = ' + a.length + ', 5', 'Compare the byte lengths of the two ASCII labels.'],
        [6, label, 'The chosen view still points at an input. The annotation allocates no new text.']);
    },
    interview: ['Can adding a lifetime annotation keep a temporary String alive?', 'No. It describes a relationship the compiler must verify. Return an owned String when the function creates text that must outlive the function.'],
    source: book + 'ch10-03-lifetime-syntax.html',
  }),
  program({
    id: 'closures', title: 'Capture a threshold in a predicate', level: 'Advanced',
    concepts: ['Closures', 'Captures', 'filter', 'count'],
    explain: 'A closure is a small function that can use a value from the code around it. Keeping access to that value is called capturing it. This lets you set a speed limit once and check many requests against it.',
    guide: [
      'The bars in |ms: i32| mark the input, a whole number of milliseconds. The comparison uses the surrounding limit. A rule that answers true or false is called a predicate.',
      'If the limit is 150, slow(140) gives false and slow(150) gives true. A value exactly on the boundary counts as slow.',
      'The call iter() borrows each time. The filter operation borrows each of those references for the check. Here |&&ms| removes both layers to get the number.',
      'For [140, 150, 230], filter keeps 150 and 230. The final count() reports 2.',
    ],
    task: 'Count requests that took at least the configured number of milliseconds. Include requests that hit the threshold exactly.',
    code: `let limit = @input;
let slow = |ms: i32| ms @edit limit;
let times = [90, 100, 200, 200, 350];
let count = times.iter().filter(|&&ms| slow(ms)).count();
println!("{count}");`,
    samples: [['Interactive traffic', '100'], ['Background jobs', '200']],
    repair: ['>', '>=', 'A strict comparison discards all readings exactly on the threshold. Include equality to count them.'],
    hint: 'Use the inclusive greater-than operator.',
    run(i, bad) {
      const limit = i ? 200 : 100;
      const included = [90, 100, 200, 200, 350].filter(ms => bad ? ms > limit : ms >= limit);
      return trace(included.length, [2, 'limit = ' + limit, 'The closure reads the surrounding threshold without changing it.'],
        [4, 'kept = ' + included.join(', '), 'iter lends each number and filter borrows each item again. The pattern &&ms extracts the copyable number.'],
        [5, String(included.length), 'count consumes the iterator and reports how many readings qualified.']);
    },
    interview: ['Why can the same closure be called many times?', 'It only reads the threshold. It can implement Fn, which allows repeated calls through a shared reference.'],
    source: book + 'ch13-01-closures.html',
  }),
  program({
    id: 'iterators', title: 'Transform only the requested batch', level: 'Advanced',
    concepts: ['Iterator', 'map', 'take', 'skip', 'collect'],
    explain: 'An iterator supplies the next item when you ask for it. You can describe which items you want and how to change each one before collecting the answers in a list.',
    guide: [
      'With [2, 4, 8, 16], take(3) will keep 2, 4 and 8. In contrast, skip(3) would pass along only 16.',
      'The map step calculates a new value for each item. In |n| *n * 2, the first * reads the borrowed number and the second * multiplies it by two.',
      'The final collect() drives the steps and stores [4, 8, 16] in a Vec<i32>, a list of whole numbers. The original quantities stay intact.',
    ],
    task: 'Double each order quantity in the first batch. Display only the requested number of entries from the start.',
    code: `let batch = @input;
let units = [2, 4, 8, 16];
let result: Vec<i32> = units.iter()
    .@edit(batch)
    .map(|n| *n * 2)
    .collect();
println!("{result:?}");`,
    samples: [['Small batch', '1'], ['Double batch', '2']],
    repair: ['skip', 'take', 'skip discards the first batch. take caps how many items from the start can reach map.'],
    hint: 'Select the adapter that takes the first batch items.',
    run(i, bad) {
      const size = i + 1;
      const units = [2, 4, 8, 16];
      const selected = bad ? units.slice(size) : units.slice(0, size);
      const result = '[' + selected.map(n => n * 2).join(', ') + ']';
      return trace(result, [4, 'batch = ' + size, 'Configure an adapter. No quantity has been doubled yet.'],
        [6, 'pulled = ' + selected.join(', '), 'collect drives the chain. These amounts reach the doubling expression.'],
        [7, result, 'Print the new vector in input order.']);
    },
    interview: ['Would calling map alone update the original array?', 'No. This map produces a lazy iterator of new values. The original array remains unchanged even after collection.'],
    source: book + 'ch13-02-iterators.html',
  }),
  program({
    id: 'modules', title: 'Expose a single billing operation', level: 'Advanced',
    concepts: ['mod', 'pub', 'Paths', 'Privacy'],
    explain: 'A module keeps related code together. It can let other code use a billing calculation while keeping the fee private. If the fee changes, you only have to update one place.',
    guide: [
      'The words mod billing name the module. The declaration const FEE defines a fixed amount. Without pub it stays private to the module and its children.',
      'The pub in pub fn total lets code outside this module call the function. The path billing::total tells Rust where to find it.',
      'For a price of 70 cents, billing::total(70) adds 12 and returns 82. Printing the price directly would miss the fee.',
    ],
    task: 'Report the total invoice in cents, including the flat processing fee. Keep the fee inside the billing module.',
    code: `mod billing {
    const FEE: u32 = 12;
    pub fn total(net: u32) -> u32 { net + FEE }
}
let net = @input;
println!("{}", @edit);`,
    samples: [['Standard invoice', '500'], ['Small invoice', '80']],
    repair: ['net', 'billing::total(net)', 'Printing net bypasses the calculation. The module path calls the public function that includes the fee.'],
    hint: 'Use billing, a double colon and the total function with net as its argument.',
    run(i, bad) {
      const net = i ? 80 : 500;
      const result = net + (bad ? 0 : 12);
      return trace(result, [5, 'net = ' + net, 'Read the price before processing fees.'],
        bad ? [6, 'total skipped', 'The caller prints the raw amount.'] : [3, 'FEE = 12', 'The function can read a private constant in its own module.'],
        [6, String(result), 'Display the amount billed in cents.']);
    },
    interview: ['What changes if the fee increases?', 'Change the internal fee and its tests. Callers using the same public function signature need no code changes.'],
    source: book + 'ch07-03-paths-for-referring-to-an-item-in-the-module-tree.html',
  }),
  program({
    id: 'box', title: 'Count every batch on a linked delivery note', level: 'Advanced',
    concepts: ['Box<T>', 'Heap allocation', 'Ownership', 'Recursive types', 'Option', 'as_deref'],
    explain: 'A delivery note can list one batch and point to the next. A Box owns a value in a memory area called the heap. Keeping a pointer to the next batch gives each record a fixed size even when the chain can grow.',
    guide: [
      'A record that can lead to another record of its own kind has a recursive type. Putting a whole Batch directly inside each Batch would require room for another batch inside that one, with no fixed end. Box<Batch> stores a pointer in its place.',
      'Box::new puts a batch in a box. The type Option<Box<Batch>> allows either Some with the next box or None at the end. The first batch owns the rest of the chain through these links.',
      'Start with a batch of five units pointing to a batch of two. Some(&first) borrows the first record. The loop while let Some(batch) = current runs while there is a record to read. Add five to the total.',
      'Calling batch.next.as_deref() borrows the record inside the next box if one exists. Add two on the next visit. The final link is None, so the loop ends with seven units. Each record stays with its owner.',
    ],
    alternatives: ['batch.next.as_ref().map(|next| next.as_ref())', 'batch.next.as_ref().map(|next| &**next)'],
    task: 'Total the units on the first batch and every linked batch. Leave the delivery note intact so another reader can use it.',
    code: `struct Batch { units: u32, next: Option<Box<Batch>> }
let tail = Box::new(Batch { units: 3, next: None });
let first = Batch { units: @input, next: Some(tail) };
let mut current = Some(&first);
let mut total = 0;
while let Some(batch) = current {
    total += batch.units;
    current = @edit;
}
println!("{total}");`,
    samples: [['Shop delivery', '4'], ['Depot delivery', '11']],
    repair: ['None', 'batch.next.as_deref()', 'Setting current to None ends the walk after the first batch. Borrow the next boxed record from the current batch and let its link decide when to stop.'],
    hint: 'Use the as_deref method on the next field of batch. Remember the parentheses.',
    run(i, bad) {
      const units = i ? 11 : 4;
      const total = units + (bad ? 0 : 3);
      const steps: Moment[] = [
        [2, 'tail = 3 units, next = None', 'The box owns the last batch. Its link marks the end.'],
        [3, 'first = ' + units + ' units', 'Move the box into the first record as its next link.'],
        [4, 'current = Some(&first)', 'Borrow the first record to begin the walk.'],
        [5, 'total = 0', 'No units have been counted.'],
        [7, 'total = ' + units, 'The loop found the first record. Add its units.'],
        [8, bad ? 'current = None' : 'current points to the last batch', bad ? 'The forced stop skips the linked batch.' : 'Borrow the batch inside the next box.'],
      ];
      if (!bad) steps.push([7, 'total = ' + total, 'Add the three units in the last batch.'],
        [8, 'current = None', 'The last record has no next box.']);
      return trace(total, ...steps,
        [6, 'Loop finished', 'The current link contains no record to visit.'],
        [10, String(total), 'Print the sum of the batches actually visited.']);
    },
    interview: ['Why does a box solve the size problem for a recursive record?', 'The compiler knows how much space a pointer to a Batch needs. The next batch occupies separate storage. The number of linked records can therefore change without changing the size of the first record.'],
    source: book + 'ch15-01-box.html',
  }),
  program({
    id: 'rc-arc', title: 'Share one route sheet with a dispatch worker', level: 'Advanced',
    concepts: ['Rc vs Arc', 'Reference counting', 'Shared ownership', 'Atomic operations', 'Arc::ptr_eq'],
    explain: 'Shared ownership lets several parts of a program keep the same data alive. Rust can count the owners. Use Rc within one thread of work. Arc uses atomic updates to its count so owners in different threads can safely share suitable data.',
    guide: [
      'A thread is one sequence of work in a running program. Two views on one thread can share a draft. Rc::new creates its first owner. Rc::clone(&draft) adds another owner of the same value. The value is dropped when its final strong owner goes away.',
      'An atomic update to a count takes effect as one indivisible operation. Arc uses this for its ownership count. The data inside must also be safe to share across threads. Here it is a String that everyone reads.',
      'Publish the draft East once with Arc::new(preview.to_string()). This copies the draft text into a separate published version. Now Arc::clone(&sheet) gives a courier a handle to that same published value.',
      'Arc::ptr_eq compares where two handles point. Cloning the handle gives true. Creating a fresh Arc with another copy of East gives false even though the letters match. The exercise checks this before handing work to another thread.',
    ],
    alternatives: ['sheet.clone()', 'Clone::clone(&sheet)'],
    task: 'Keep the preview on the local thread. Prepare a courier handle to the same published route sheet and print the route with the sharing check.',
    code: `use std::rc::Rc;
use std::sync::Arc;
let draft = Rc::new(String::from(@input));
let preview = Rc::clone(&draft);
let sheet = Arc::new(preview.to_string());
let courier = @edit;
let shared = Arc::ptr_eq(&sheet, &courier);
println!("{draft} shared={shared}");`,
    samples: [['Coastal route', '"Bay"'], ['Inland route', '"Hill"']],
    repair: ['Arc::new(sheet.to_string())', 'Arc::clone(&sheet)', 'Making another Arc around copied text creates a second published sheet. Clone the Arc handle to keep both owners on the same allocation.'],
    hint: 'Follow the preview line, using the thread-safe owner type and a borrow of sheet.',
    run(i, bad) {
      const route = i ? 'Hill' : 'Bay';
      const report = route + ' shared=' + !bad;
      return trace(report,
        [3, 'draft = ' + route, 'One local owner holds the draft text.'],
        [4, 'draft and preview share one value', 'Cloning the Rc gives the preview a second local handle.'],
        [5, 'sheet = ' + route, 'Copy the draft once into a published String owned by an Arc.'],
        [6, bad ? 'Two published values' : 'Two owners of one published value', bad ? 'Copy the text again into a new allocation.' : 'Increase the ownership count of the existing sheet.'],
        [7, 'shared = ' + !bad, 'Compare the addresses of the published allocations without comparing letters.'],
        [8, report, 'Print the route name and whether both handles share the sheet.']);
    },
    interview: ['Does wrapping any value in Arc make it safe to change from several threads?', 'Arc protects the ownership count. The value inside must meet the thread safety requirements too. For shared updates, a suitable value inside a Mutex can provide exclusive access.'],
    source: std + 'sync/struct.Arc.html',
  }),
  program({
    id: 'refcell', title: 'Release a stock preview before a delivery', level: 'Advanced',
    concepts: ['RefCell<T>', 'Interior mutability', 'Runtime borrowing', 'Borrow guards', 'try_borrow_mut', 'drop'],
    explain: 'Interior mutability allows a value to change through a shared reference. RefCell checks the borrowing rules while the program runs. On one thread, an open stock preview can prevent the next update from getting exclusive access.',
    guide: [
      'A guard is a temporary value that keeps a borrow active. For a cell holding six units, let view = stock.borrow(); opens a read guard. The star in *view reads the number inside. Copying six leaves the guard active.',
      'Several readers may coexist. A writer needs exclusive access. While view is alive, stock.try_borrow_mut() returns an error immediately. The ordinary borrow_mut method would panic on this conflict.',
      'Calling drop(view) ends that particular read borrow. A new request for a write guard can now succeed. The pattern if let Ok(mut writer) runs the update only on success. With *writer += 2, six becomes eight.',
      'At the closing brace the write guard goes away, so a final reader can see eight. This example handles a conflict by skipping the update. A stock system should also report or retry a missed delivery.',
    ],
    alternatives: ['std::mem::drop(view)', 'core::mem::drop(view)'],
    task: 'Save the preview count, release the read guard and add two delivered units. Print the counts before and after the attempt.',
    code: `use std::cell::RefCell;
let stock = RefCell::new(@input);
let view = stock.borrow();
let before = *view;
@edit;
if let Ok(mut writer) = stock.try_borrow_mut() {
    *writer += 2;
}
println!("{before} -> {}", stock.borrow());`,
    samples: [['Small shelf', '5'], ['Large shelf', '14']],
    repair: ['drop(stock.borrow())', 'drop(view)', 'The extra borrow opens a second preview and immediately closes only that one. Release the original guard so the writer can borrow the cell exclusively.'],
    hint: 'Pass the original guard from the preview line to drop. The saved number is already independent.',
    run(i, bad) {
      const before = i ? 14 : 5;
      const after = before + (bad ? 0 : 2);
      const steps: Moment[] = [
        [2, 'stock = ' + before, 'Create a cell for this stock count.'],
        [3, 'One active reader', 'The view guard keeps a read borrow open.'],
        [4, 'before = ' + before, 'Copy the count while the read guard is active.'],
        [5, bad ? 'One reader remains' : 'No active readers', bad ? 'Only the new temporary reader closes. The original view remains.' : 'Release the original view. The saved number stays available.'],
        [6, bad ? 'Write request refused' : 'Write guard acquired', bad ? 'An active reader blocks the write. The error skips the update.' : 'Exclusive access is available, so enter the update block.'],
      ];
      if (!bad) steps.push([7, 'stock = ' + after, 'Increase the stored count by two. The guard is released at the end of the block.']);
      return trace(before + ' -> ' + after, ...steps,
        [9, before + ' -> ' + after, 'Borrow for reading again and compare the stored count with the saved preview.']);
    },
    interview: ['Will try_borrow_mut wait for a reader to finish?', 'It returns a Result immediately. A conflicting borrow produces an error. The caller can release its own reader and try again, or report that the update could not proceed.'],
    source: std + 'cell/struct.RefCell.html#method.try_borrow_mut',
  }),
  program({
    id: 'mutex', title: 'Save a worker’s stock update under a lock', level: 'Advanced',
    concepts: ['Mutex<T>', 'Arc<Mutex<T>>', 'Mutual exclusion', 'Lock guards', 'thread::spawn', 'join'],
    explain: 'A mutex is a lock that grants one holder at a time access to a shared value. A warehouse worker can read a count, add a delivery and save the new count before anyone else gets the lock.',
    guide: [
      'Arc::new(Mutex::new(8)) gives shared ownership of a protected count of eight. Clone the Arc for a worker. The function thread::spawn starts the worker. The words move || give its instructions ownership of the cloned handle.',
      'Calling lock() waits for access. Here unwrap() takes the guard from a successful result. A guard keeps the mutex locked while you use it. If a worker panics while holding the lock, a later lock can report a poisoned mutex. This short example assumes success.',
      'The star in *count reads or writes the protected number. Starting from eight, let updated = old + 3; calculates eleven locally. Only *count = updated; saves eleven in the shared counter.',
      'The final expression in the worker returns the planned count. Leaving the block releases its guard. The main thread waits with join(), then takes the lock to check what was actually saved.',
    ],
    alternatives: ['old + 3', '3 + old', '*count + 3'],
    task: 'A worker receives three units. Make the saved count agree with the planned count. Keep the whole update inside the lock.',
    code: `use std::sync::{Arc, Mutex};
let stock = Arc::new(Mutex::new(@input));
let desk = Arc::clone(&stock);
let worker = std::thread::spawn(move || {
    let mut count = desk.lock().unwrap();
    let old = *count;
    let updated = old + 3;
    *count = @edit;
    updated
});
let planned = worker.join().unwrap();
let saved = *stock.lock().unwrap();
println!("planned {planned} saved {saved}");`,
    samples: [['Counter stock', '6'], ['Reserve stock', '18']],
    repair: ['old', 'updated', 'Writing the old count leaves the stock unchanged even though the worker returns a higher number. Write the newly calculated count through the lock guard.'],
    hint: 'Use the same variable that the worker returns on the next line.',
    run(i, bad) {
      const old = i ? 18 : 6;
      const planned = old + 3;
      const saved = bad ? old : planned;
      const report = 'planned ' + planned + ' saved ' + saved;
      return trace(report,
        [2, 'stock = ' + old, 'Create the protected counter.'],
        [3, 'Two handles, one lock', 'Both handles refer to the same stock.'],
        [4, 'Worker started', 'Move the desk handle into the worker. Follow its calculation through completion.'],
        [5, 'Worker holds the lock', 'The guard gives the worker exclusive access.'],
        [6, 'old = ' + old, 'Copy the number from the guard.'],
        [7, 'updated = ' + planned, 'Calculate the new count locally.'],
        [8, 'protected count = ' + saved, bad ? 'Write the previous value back into the shared counter.' : 'Write the increased value through the guard.'],
        [9, 'return ' + planned, 'Return the plan and release the lock as the worker exits.'],
        [11, 'planned = ' + planned, 'The join finishes with the worker’s return value.'],
        [12, 'saved = ' + saved, 'Take the lock in the main thread and copy the stored value.'],
        [13, report, 'Show the returned plan beside the value actually saved.']);
    },
    interview: ['Why wait for the worker before taking the main thread’s read lock?', 'The final report needs the completed update. Reading earlier might show the old count. Holding the lock across join could also leave the worker waiting for a lock the main thread will never release.'],
    source: book + 'ch16-03-shared-state.html',
  }),
  program({
    id: 'send-sync', title: 'Split a two-depot stock check across threads', level: 'Advanced',
    concepts: ['Send', 'Sync', 'Marker traits', 'Shared references', 'Scoped threads', 'move closures'],
    explain: 'Send means ownership of a value can safely move to another thread. Sync means threads can safely share references to the same value. When two depots report together, one thread can read the first count while a worker reads the second from the same list.',
    guide: [
      'Send and Sync are marker traits. They describe safety properties checked by the compiler. In T: Send + Sync, the plus sign requires both properties. The empty check function verifies these bounds for the list at compile time.',
      'For a value of type T, Sync means the shared reference &T is Send. A worker can receive that reference while the owner keeps the list. Here move gives the worker a copy of the shared reference. The original list stays in the main thread.',
      'A scope sets a limit on how long worker threads can run. std::thread::scope waits for its workers before it ends. That lets a worker borrow a list that lives outside the scope. The join call also gives back the worker’s answer.',
      'For the list [2, 9], position 0 holds two and position 1 holds nine. Give one position to each reader. The total is eleven. Thread safety alone cannot tell the readers which depot to select.',
    ],
    alternatives: ['shared.len() - 1', '1usize'],
    task: 'The main thread counts the first depot. Have the worker read the second depot and add its answer exactly once.',
    code: `fn check<T: Send + Sync>(_: &T) {}
let counts = @input;
check(&counts);
let total = std::thread::scope(|scope| {
    let shared = &counts;
    let worker = scope.spawn(move || shared[@edit]);
    counts[0] + worker.join().unwrap()
});
println!("{total}");`,
    samples: [['Morning audit', 'vec![3u32, 8]'], ['Evening audit', 'vec![7u32, 9]']],
    repair: ['0', '1', 'Both threads read position zero. The compiler permits the shared reads, but the second depot is missing. Use position one in the worker.'],
    hint: 'List positions start at zero. Which position comes after the one the main thread reads?',
    run(i, bad) {
      const first = i ? 7 : 3;
      const second = i ? 9 : 8;
      const worker = bad ? first : second;
      return trace(first + worker,
        [2, 'counts = [' + first + ', ' + second + ']', 'The main thread owns a list of two unsigned counts.'],
        [3, 'Vec<u32> meets Send and Sync', 'The compiler verifies the bounds. The check function changes no values.'],
        [4, 'Enter the thread scope', 'The list lives long enough for the scoped worker to finish.'],
        [5, 'shared = &counts', 'Borrow the same list for reading.'],
        [6, 'worker result = ' + worker, bad ? 'The worker reads the first depot again.' : 'The worker reads the second depot through its shared reference.'],
        [7, 'total = ' + first + ' + ' + worker, 'The two reads can happen in either order. Joining supplies the worker result before addition.'],
        [9, String(first + worker), 'Print the sum after the scope ends.']);
    },
    interview: ['Does a Send value always support shared reads from several threads?', 'Send permits transferring ownership. Sharing a reference also requires Sync on the underlying type. For example, RefCell<u32> is Send but its runtime borrow counter makes it unsuitable for shared access across threads.'],
    source: book + 'ch16-04-extensible-concurrency-sync-and-send.html',
  }),
  program({
    id: 'trait-objects', title: 'Choose a ticket printer by waiting time', level: 'Advanced',
    concepts: ['dyn Trait', 'Trait objects', 'Dynamic dispatch', 'Method tables', 'Borrowed trait objects'],
    explain: 'A trait describes operations that different types can provide. A trait object lets a program choose a provider while it runs and call the same method on whichever one it gets. This is called dynamic dispatch. A help desk can select a ticket printer by the length of the wait.',
    guide: [
      'Suppose the Print trait requires a render method. Two types, Rush and Standard, each implement it. The input &self borrows the selected printer. The input id: &str borrows a ticket code. The result String owns the formatted label.',
      'Read &dyn Print as a borrowed value that supports Print. It carries a pointer to the value and a pointer to a table of methods for that type. Calling printer.render(id) uses the selected implementation.',
      'For a ticket waiting 20 minutes, the test minutes >= 15 is true. Choose the Rush printer. With code Q3 its format! expression builds Rush Q3. A wait of four minutes selects the Standard printer and gives Standard Q3.',
    ],
    alternatives: ['15 <= minutes', 'minutes > 14', 'minutes >= 15u32'],
    task: 'At 15 whole minutes or more, print a Rush ticket. For a shorter wait, print a Standard ticket. Keep one shared call to render.',
    code: `trait Print { fn render(&self, id: &str) -> String; }
struct Rush;
struct Standard;
impl Print for Rush {
    fn render(&self, id: &str) -> String { format!("Rush {id}") }
}
impl Print for Standard {
    fn render(&self, id: &str) -> String { format!("Standard {id}") }
}
let (id, minutes) = @input;
let printer: &dyn Print = if @edit { &Rush } else { &Standard };
println!("{}", printer.render(id));`,
    samples: [['At the threshold', '("T8", 15u32)'], ['Short wait', '("R5", 7u32)']],
    repair: ['minutes < 15', 'minutes >= 15', 'The first branch selects Rush. Asking for a short wait reverses the two printers. Include the threshold and every longer wait in the first branch.'],
    hint: 'Use the comparison that reads “minutes is at least fifteen”.',
    run(i, bad) {
      const id = i ? 'R5' : 'T8';
      const minutes = i ? 7 : 15;
      const rush = bad ? minutes < 15 : minutes >= 15;
      const kind = rush ? 'Rush' : 'Standard';
      const label = kind + ' ' + id;
      return trace(label,
        [1, 'Print requires render', 'The compiler checks that each printer provides the required method.'],
        [10, 'id = ' + id + ', minutes = ' + minutes, 'Read this ticket and its whole minutes of waiting.'],
        [11, 'condition = ' + rush + ', printer = ' + kind, 'A true comparison selects Rush. A false comparison selects Standard.'],
        [12, 'printer.render(' + id + ')', 'Use the selected trait object to find the method for this printer.'],
        [rush ? 5 : 8, 'return ' + label, 'The selected implementation builds a new label containing the ticket code.'],
        [12, label, 'Print the returned label through the common call site.']);
    },
    interview: ['When would a borrowed trait object help a desk with several printers?', 'It lets a caller use one method when the selected printer type depends on a runtime choice. Each printer supplies that method. A new printer can share the calling code once the selection rule includes it.'],
    source: book + 'ch18-02-trait-objects.html',
  }),
  program({
    id: 'declarative-macros', title: 'Record a refund with the correct sign', level: 'Advanced',
    concepts: ['Declarative macros', 'macro_rules!', 'Pattern matching', 'Expression fragments', 'Macro expansion'],
    explain: 'A declarative macro matches a pattern in the source and generates Rust code during compilation. A ledger can use the words sale and refund to select different expressions while keeping each entry easy to read.',
    guide: [
      'The words macro_rules! introduce a macro definition. Each rule has a pattern on the left of => and the code to generate on the right. Rust tries the rules in order and uses the first match.',
      'In (refund, $amount:expr), refund must appear exactly as written. The dollar sign introduces a name for the matched input. The word expr means an expression, such as 30 + 5, that produces a value.',
      'The exclamation mark in entry!(refund, 30 + 5) invokes the macro. The refund rule expands to code equivalent to -(30 + 5). The minus sign reverses the sign, giving -35. The sale rule would give 35.',
      'The rule is chosen from the written words during compilation. The generated expression can still use a value such as cents when the program runs.',
    ],
    alternatives: ['entry![refund, cents]', 'entry!{refund, cents}'],
    task: 'A clerk enters a positive refund amount in cents. Use the refund rule to print its negative effect on the ledger.',
    code: `macro_rules! entry {
    (sale, $amount:expr) => { $amount };
    (refund, $amount:expr) => { -($amount) };
}
let cents: i32 = @input;
let change = @edit;
println!("{change}");`,
    samples: [['Postage refund', '125'], ['Item refund', '870']],
    repair: ['entry!(sale, cents)', 'entry!(refund, cents)', 'The sale pattern keeps a positive amount. Use the refund pattern with the same cents value so the macro generates a negative entry.'],
    hint: 'Keep the exclamation mark and both inputs. Replace the transaction word before the comma.',
    run(i, bad) {
      const cents = i ? 870 : 125;
      const change = bad ? cents : -cents;
      return trace(change,
        [6, bad ? 'entry!(sale, cents)' : 'entry!(refund, cents)', 'During compilation Rust matches the word at the start of this invocation.'],
        [bad ? 2 : 3, bad ? 'Expansion uses cents' : 'Expansion uses -(cents)', 'Substitute the matched expression for $amount in the selected rule.'],
        [5, 'cents = ' + cents, 'At runtime the signed integer type i32 can represent either sign for this amount.'],
        [6, 'change = ' + change, bad ? 'The sale expression keeps the amount positive.' : 'The generated minus sign makes the refund negative.'],
        [7, String(change), 'Print the signed change in cents.']);
    },
    interview: ['Could the macro choose its sale or refund rule from text entered after launch?', 'The compiler matches source patterns before the program runs. A value typed later cannot change which rule was expanded. Use a runtime match on the entered value to choose a transaction.'],
    source: book + 'ch20-05-macros.html',
  }),
  program({
    id: 'buffered-logs', title: 'Read a log one line at a time', level: 'Professional',
    concepts: ['BufRead', 'File input', 'Cursor', 'I/O errors'],
    explain: 'A log records events one line at a time. A buffered reader keeps some incoming data ready so you can process each line without loading an entire file first.',
    guide: [
      'The BufRead trait supplies lines(). A Cursor reads the sample from memory. For file input, wrap an opened file in BufReader to use the same method.',
      'The b before a quoted value marks bytes and \\n separates lines. The sample b"INFO boot\\nERROR disk" contains two records.',
      'Reading can fail even after opening a file. These input/output failures are called I/O errors. The let Ok(line) check keeps a valid line. Otherwise eprintln! reports the problem and return stops this function.',
      'The check starts_with("ERROR ") skips the first record and counts the second. The final count is 1. Include the space so a word such as ERRORLESS cannot match.',
    ],
    task: 'Count error records in the sample log and skip informational entries. Keep a read failure separate from a successful count of zero.',
    code: `use std::io::{BufRead, Cursor};
let log = Cursor::new(@input);
let mut errors = 0;
for row in log.lines() {
    let Ok(line) = row else { eprintln!("read failed"); return };
    if line.starts_with(@edit) { errors += 1; }
}
println!("{errors}");`,
    samples: [['API', 'b"INFO ok\\nERROR disk\\nINFO done"'], ['Worker', 'b"ERROR slow\\nERROR busy\\nINFO exit"']],
    repair: ['"INFO "', '"ERROR "', 'The log level is the first field of each record. Match ERROR followed by a space to count just that level.'],
    hint: 'Type the error prefix as a quoted string, including its trailing space.',
    run(i, bad) {
      const rows = i ? ['ERROR slow', 'ERROR busy', 'INFO exit'] : ['INFO ok', 'ERROR disk', 'INFO done'];
      let count = 0;
      const steps: Moment[] = [[2, '3 rows', 'The b prefix supplies bytes, and each newline separates two records.']];
      for (const row of rows) {
        const match = row.startsWith(bad ? 'INFO ' : 'ERROR ');
        if (match) count++;
        steps.push([6, row + ' → ' + count, match ? 'The selected prefix matches. Increment the count.' : 'Skip this level.']);
      }
      return trace(count, ...steps, [8, String(count), 'Report only after all rows have been read successfully.']);
    },
    interview: ['Why test a file parser with a Cursor?', 'Fixed bytes exercise the same line-reading logic without a file path. Separately test open errors, invalid UTF-8 and oversized lines on real files.'],
    source: std + 'io/trait.BufRead.html#method.lines',
  }),
  program({
    id: 'thread-join', title: 'Wait for a background calculation', level: 'Professional',
    concepts: ['Threads', 'spawn', 'move closures', 'join'],
    explain: 'A thread lets one part of a program make progress independently of another. If the main thread needs an answer from a worker thread, it must wait until the worker finishes.',
    guide: [
      'thread::spawn starts a worker and returns a handle you can use to wait for it. In move || batches * 4, the empty bars mean the closure takes no arguments. The word move brings the batch count into it by value.',
      'For 6 batches the worker uses its copy of 6 to calculate 24 records. The original batch count in the main thread stays 6.',
      'worker.join() waits and returns a Result. On success, expect takes out 24. If the worker stopped with a serious error called a panic, expect would make the main thread panic too.',
    ],
    task: 'Process groups of four records in a worker. Report the total number of records after the calculation finishes.',
    code: `use std::thread;
let batches = @input;
let worker = thread::spawn(move || batches * 4);
let records = worker.join().expect("worker panicked");
println!("{}", @edit);`,
    samples: [['Morning load', '3'], ['Night load', '7']],
    repair: ['batches', 'records', 'The original count still represents batches. The joined result contains the number of records after the worker converted units.'],
    hint: 'Print the name bound to the result of join and expect.',
    run(i, bad) {
      const batches = i ? 7 : 3;
      const records = batches * 4;
      const output = bad ? batches : records;
      return trace(output, [3, 'batches = ' + batches, 'Launch the worker with its own copy of the integer.'],
        [4, 'records = ' + records, 'join waits if needed. expect extracts success or panics on worker failure.'],
        [5, String(output), 'Only the main thread prints. The ordering of worker scheduling can vary.']);
    },
    interview: ['Why might creating a thread slow this example down?', 'Startup and synchronization cost more than one multiplication. For substantial work, benchmark a bounded pool and handle worker failures explicitly.'],
    source: book + 'ch16-01-threads.html',
  }),
  program({
    id: 'channels', title: 'Collect messages until a sender closes', level: 'Professional',
    concepts: ['mpsc', 'Channels', 'Senders', 'Blocking receives'],
    explain: 'A channel carries messages between parts of a program. One side sends a value and the other receives it. You can add up a worker’s results as they arrive.',
    guide: [
      'mpsc stands for multiple producers, single consumer. A channel can have several senders and one receiver. Here tx sends and rx receives.',
      'The worker sends one count at a time. The call unwrap() assumes the send succeeded and stops the worker with an error if the receiver has gone away.',
      'The call rx.iter() can wait for the next value. This is a blocking receive. When the worker finishes, its sender goes away. The receiver stops after taking all messages from the closed channel.',
      'If the worker sends 6 and 9, sum() collects a total of 15. Taking only the first message gives 6. The final join waits for the worker to finish.',
    ],
    alternatives: ['sum::<i32>()', 'fold(0, |total, n| total + n)'],
    task: 'A worker reports two partial counts. Sum all messages from the channel before reporting the daily total.',
    code: `use std::{sync::mpsc, thread};
let (tx, rx) = mpsc::channel();
let counts = @input;
let job = thread::spawn(move || {
    for n in counts { tx.send(n).unwrap(); }
});
let total: i32 = rx.iter().@edit;
job.join().unwrap();
println!("{total}");`,
    samples: [['Two depots', '[5, 11]'], ['Two branches', '[3, 4]']],
    repair: ['take(1).sum()', 'sum()', 'Taking just one message discards the second count. Summing the entire iterator waits for the sole sender to finish and includes both values.'],
    hint: 'Consume the receiver with sum and no item limit.',
    run(i, bad) {
      const [a, b] = i ? [3, 4] as const : [5, 11] as const;
      const total = a + (bad ? 0 : b);
      return trace(total, [2, 'tx → rx', 'Create a sender and its receiver.'],
        [5, 'sent = ' + a + ', ' + b, 'One producer sends two values in order. The receiver may run between sends.'],
        [7, 'total = ' + total, bad ? 'Read only the first message.' : 'Consume both messages and stop when the worker drops tx.'],
        [9, String(total), 'After joining the worker, print the total.']);
    },
    interview: ['What if the main thread keeps a sender clone alive?', 'The receiving iterator may wait forever after the final value. Drop all unused senders or use an explicit termination protocol.'],
    source: book + 'ch16-02-message-passing.html',
  }),
  {
    id: 'cargo-tests', title: 'Test a refund boundary with Cargo', level: 'Professional',
    concepts: ['Cargo', '#[test]', 'assert_eq!', 'Boundary values'],
    explain: 'An automated test checks a known example every time you run it. First decide what should happen from the refund policy, then check the program’s answer against that decision.',
    guide: [
      'Cargo is Rust’s build and test tool. The marker #[test] identifies a function Cargo should run as a test.',
      'The last eligible day is a boundary. Pick values on either side as well. Day 13 should qualify, so the pair (13, true) gives the input and the expected result.',
      'The function returns true on day 13. The check assert_eq!(actual, expected) compares true with true and passes. If the values differ the test fails.',
      'To try it locally, run cargo new --lib returns_check, then cd returns_check. Replace src/lib.rs with the example. Run cargo test -- --nocapture to see the printed decision.',
    ],
    task: 'Refunds through day 14 qualify. Predict the printed decision and whether the check passes for the shown day.',
    code: `fn eligible(days: u32) -> bool {
    days @edit 14
}
#[test]
fn check_window() {
    let (days, expected) = @input;
    let actual = eligible(days);
    println!("{actual}");
    assert_eq!(actual, expected);
}`,
    samples: [['Deadline', '(14, true)'], ['Next day', '(15, false)'], ['Early return', '(2, true)']],
    repair: ['<', '<=', 'The strict comparison excludes the last eligible day. Keep the expected result unchanged and include equality in the business rule.'],
    hint: 'Use the inclusive less-than comparison.',
    run(i, bad) {
      const days = [14, 15, 2][i]!;
      const expected = [true, false, true][i]!;
      const actual = bad ? days < 14 : days <= 14;
      const verdict = expected === actual ? 'passed' : 'failed';
      return trace(actual + ' · test ' + verdict, [6, 'days = ' + days + ', expected = ' + expected, 'The sample fixes the expected outcome independently.'],
        [2, 'actual = ' + actual, 'Evaluate the comparison inside eligible.'],
        [8, String(actual), 'The test prints the decision.'],
        [9, verdict, 'Compare the two Boolean values. The trace summarizes the Cargo verdict.']);
    },
    interview: ['Why test day 14 even if days 2 and 15 pass?', 'Only the exact boundary distinguishes less than from less than or equal to. Keep cases below, at and above the cutoff.'],
    source: book + 'ch11-01-writing-tests.html',
  },
  program({
    id: 'async-await', title: 'Reserve two seats when availability arrives', level: 'Professional',
    concepts: ['Async and await', 'Futures', 'Polling', 'Pinning', 'Context', 'Waker', 'Ready and Pending'],
    explain: 'A future represents work that can finish later. An async block creates a future. It can pause at .await while waiting for a result, such as the number of free seats. That lets a program work on something else while it waits.',
    guide: [
      'Creating a future leaves its instructions waiting to run. Asking it to make progress is called polling. A poll can return Ready with a result or Pending if the work needs more time.',
      'Suppose five seats are available. The helper ready(5) creates a future with the answer already available. Inside an async block, ready(5).await gives 5 on the first poll. Reserving two leaves three. No request leaves the computer.',
      'The use lines bring names into scope. The pin! macro keeps the future in place while it is polled. as_mut gives poll temporary access to update it. The &mut in &mut cx lets poll use the context, which carries a way to ask for another poll.',
      'A waker signals that work can resume. Waker::noop() ignores those signals. One manual poll works here because the inner future is already ready. For real waiting, use an executor, a tool that schedules polls when futures ask to wake up. This example would only print pending if the poll could not finish.',
    ],
    task: 'Read the available seats from the ready future. Reserve two and print the number left when the work finishes.',
    code: `use std::future::{ready, Future};
use std::task::{Context, Poll, Waker};
let seats = @input;
let mut booking = std::pin::pin!(async {
    let available = ready(seats).await;
    available @edit 2
});
let mut cx = Context::from_waker(Waker::noop());
let answer = match booking.as_mut().poll(&mut cx) {
    Poll::Ready(left) => left.to_string(),
    Poll::Pending => "pending".to_string(),
};
println!("{answer}");`,
    samples: [['Morning class', '12'], ['Evening class', '19']],
    repair: ['+', '-', 'The future delivers the current capacity. Adding two increases it as if two customers cancelled. Subtract the seats being reserved before returning the result.'],
    hint: 'Which operation leaves three seats after a reservation from five?',
    run(i, bad) {
      const seats = i ? 19 : 12;
      const left = bad ? seats + 2 : seats - 2;
      return trace(left,
        [3, 'seats = ' + seats, 'Start with the local availability sample.'],
        [4, 'booking created and pinned', 'The block describes work. Its seat calculation has yet to run.'],
        [8, 'cx contains a no-op waker', 'Prepare a context for this single poll.'],
        [9, 'Poll booking', 'Enter the async block and let it make progress.'],
        [5, 'available = ' + seats, 'The inner future is ready immediately, so execution continues past await.'],
        [6, 'return ' + left, bad ? 'Add two seats to the available count.' : 'Deduct two reserved seats from the available count.'],
        [10, 'Ready(' + left + ')', 'The completed future returns ' + left + ' seats. The Ready branch converts the count to text.'],
        [13, String(left), 'Print the result of the completed booking.']);
    },
    interview: ['Why would a single poll be unreliable with a network request?', 'The request might still be waiting when poll returns Pending. A real executor keeps the future and polls again after a wake-up. This example ends after its first poll.'],
    source: std + 'future/trait.Future.html#tymethod.poll',
  }),
  program({
    id: 'unsafe-rust', title: 'Read the correct counter from a packing station', level: 'Professional',
    concepts: ['Unsafe Rust', 'Raw pointers', 'Shared references', 'Dereferencing', 'Safety conditions', 'Bounds checks'],
    explain: 'A raw pointer holds a location in memory. Reading through one requires an unsafe block because the compiler cannot establish all the conditions for that read. The programmer must explain why the location is valid. Here a packing station gives us a small, local example to review.',
    guide: [
      'Suppose a station records [6, 22], with rejected packages first and sealed packages second. The expression &counts[1] checks the position and borrows the second count. You can read 22 through this reference in safe Rust.',
      'For this review, convert the reference to *const u16, a raw pointer for reading a 16-bit unsigned number. The star in *ptr reads the value at the pointed-to location. This operation is called dereferencing.',
      'Check the safety comment before the read. The pointer came from a valid reference. The array is still alive, correctly positioned in memory and unchanged. Both selectable positions hold initialised u16 values. The unsafe block adds no test of its own.',
      'Keep the index lookup outside the unsafe block so ordinary bounds checks still apply. A normal packing report can just use counts[1]. The pointer here demonstrates how to review an existing low-level read.',
    ],
    task: 'A station supplies rejected packages first and sealed packages second. Select the sealed count before forming the pointer. Keep the safety conditions unchanged.',
    code: `let counts: [u16; 2] = @input;
let count = &counts[@edit];
let ptr: *const u16 = count;
// SAFETY: ptr comes from a live, aligned reference to an unchanged, initialised count.
let sealed = unsafe { *ptr };
println!("{sealed}");`,
    samples: [['Line A', '[2, 31]'], ['Line B', '[5, 47]']],
    repair: ['0', '1', 'Both positions are valid locations. Position zero holds rejections. Select position one before creating the pointer so the read retrieves the sealed count.'],
    hint: 'Count from zero. Which index picks the second counter?',
    run(i, bad) {
      const counts = i ? [5, 47] : [2, 31];
      const index = bad ? 0 : 1;
      const value = counts[index]!;
      return trace(value,
        [1, 'counts = [' + counts.join(', ') + ']', 'Both counters have initial values and remain alive during the read.'],
        [2, 'count → counts[' + index + ']', 'The checked lookup borrows the selected counter.'],
        [3, 'ptr → counts[' + index + ']', 'The raw pointer refers to the same location as the shared reference.'],
        [5, 'sealed = ' + value, bad ? 'The location is valid but contains ' + value + ' rejections.' : 'The pointer still refers to the sealed count, ' + value + '. Read it once.'],
        [6, String(value), 'Print the copied number. A valid memory read can still select the wrong business field.']);
    },
    interview: ['Does writing unsafe make a raw pointer valid?', 'No. The pointer must already be valid for the operation. For this read it must point to live, aligned, initialised data with no conflicting access. Prefer the safe reference when one is available.'],
    source: book + 'ch20-01-unsafe-rust.html#dereferencing-a-raw-pointer',
  }),
  program({
    id: 'zero-cost-abstractions', title: 'Total the units on low-stock shelves', level: 'Professional',
    concepts: ['Zero-cost abstractions', 'Iterators', 'Lazy evaluation', 'filter', 'sum', 'Optimisation'],
    explain: 'A zero-cost abstraction lets you express a task at a higher level while giving the compiler a way to generate code as efficient as a direct implementation. An inventory report can describe which counts to keep and how to total them without creating another list.',
    guide: [
      'For shelves holding [3, 9, 1] units, counts below five are 3 and 1. A hand-written loop could check each shelf and add those two counts to a running total of 4.',
      'into_iter supplies one count at a time. The test inside filter receives a reference to each count. The pattern |&n| copies that small number into n. A true test passes the count along. A false test skips it.',
      'The filter is lazy, meaning it waits until someone asks for an item. The call to sum asks for the matching items and adds them as it goes. No temporary collection is needed. The u32 type keeps a nonnegative whole number.',
      'Rust can combine these operations into a single loop in an optimised build. The work of reading and adding counts still has a cost. Use cargo build --release and measure realistic inputs before making a speed claim. A compiler could calculate this entire fixed example in advance.',
    ],
    alternatives: ['5 > n', 'n <= 4', '4 >= n'],
    task: 'Total the units remaining on shelves with fewer than five units. A shelf with exactly five should stay out of the total.',
    code: `let counts: [u32; 3] = @input;
let total: u32 = counts.into_iter()
    .filter(|&n| @edit)
    .sum();
println!("{total}");`,
    samples: [['Front aisle', '[4, 2, 10]'], ['Back aisle', '[8, 1, 5]']],
    repair: ['n >= 5', 'n < 5', 'At least five selects well-stocked shelves and includes the boundary. Use a strict less-than check to pass only counts below five to sum.'],
    hint: 'Use n for the shelf count. Which comparison accepts four and rejects five?',
    run(i, bad) {
      const counts = i ? [8, 1, 5] : [4, 2, 10];
      let total = 0;
      const checks = counts.map((n): Moment => {
        const keep = bad ? n >= 5 : n < 5;
        if (keep) total += n;
        return [3, 'n = ' + n + ' · running total = ' + total, keep ? 'The test passes. Give ' + n + ' to sum.' : 'The test fails. Skip this shelf.'];
      });
      return trace(total,
        [1, 'counts = [' + counts.join(', ') + ']', 'Read the three shelf counts in order.'],
        [2, 'Iterator ready', 'Set up a sequence that can supply each number once.'],
        [4, 'sum starts at 0', 'Ask the filter for matching counts. This starts the work.'],
        ...checks,
        [4, 'total = ' + total, bad ? 'The selected shelves each have at least five units. Their combined count is ' + total + '.' : 'Only counts below five contribute to the total of ' + total + '.'],
        [5, String(total), 'Print the number of units on the selected shelves.']);
    },
    interview: ['Does zero cost guarantee that every iterator is faster than a loop?', 'No. The goal is to avoid extra work for the abstraction itself. Compare equivalent code with the same inputs, release settings and measured results. Allocating an extra collection would still have a cost.'],
    source: book + 'ch13-04-performance.html',
  }),
  program({
    id: 'ffi', title: 'Report the size of a stock discrepancy', level: 'Professional',
    concepts: ['FFI', 'Foreign function interface', 'C ABI', 'unsafe extern', 'c_int', 'Absolute value'],
    explain: 'A foreign function interface, or FFI, lets a program call a function written for another language. Both sides must agree on how to pass values and receive a result. This stock report uses the C library on the computer to turn a signed difference into a positive count or zero.',
    guide: [
      'If a shelf should have 10 units and has 7, subtracting the expected count from the actual count gives -3. The absolute value of -3 is 3. An extra three units would also give a discrepancy of 3.',
      'The C function abs accepts and returns a C int. Rust calls this type c_int. The extern "C" block declares the function and its calling rules, called an application binary interface or ABI. The linked C library provides the implementation.',
      'The counts are u8 values from 0 to 255. Convert both to c_int before subtracting so a negative answer fits. Even the mistaken sum is at most 510. Both calculations stay well within the range of a C int and avoid its most negative value, whose absolute value cannot fit.',
      'In Rust 2024 the extern block is marked unsafe. Check that the symbol, argument and return types match the real function. The separate unsafe call relies on this agreement and the range check above. Use a native system with a C library, such as Linux. Ordinary Rust code can use the integer method .abs() directly.',
    ],
    task: 'Each pair gives expected stock first and counted stock second. Pass their signed difference to the C library and print its magnitude for the audit.',
    code: `use std::ffi::c_int;
unsafe extern "C" {
    fn abs(value: c_int) -> c_int;
}
let [expected, counted]: [u8; 2] = @input;
let delta = c_int::from(counted) @edit c_int::from(expected);
// SAFETY: the C signature matches abs and the small input has a representable magnitude.
let gap = unsafe { abs(delta) };
println!("{gap}");`,
    samples: [['First shelf', '[12, 9]'], ['Second shelf', '[8, 14]']],
    repair: ['+', '-', 'The sum combines both inventories. The absolute value of that sum still counts them together. Subtract expected stock from counted stock first so abs receives a surplus or shortage.'],
    hint: 'Which arithmetic sign produces -3 when the counted value is 7 and the expected value is 10?',
    run(i, bad) {
      const expected = i ? 8 : 12;
      const counted = i ? 14 : 9;
      const delta = bad ? counted + expected : counted - expected;
      const gap = Math.abs(delta);
      return trace(gap,
        [3, 'C abs takes and returns c_int', 'The declaration describes the library function that the native build links.'],
        [5, 'expected = ' + expected + ' · counted = ' + counted, 'The first position is the audit target. The second is the shelf count.'],
        [6, 'delta = ' + delta, bad ? 'Convert both values and add them together.' : 'Convert each count to a signed C integer before subtracting the target.'],
        [8, 'abs(' + delta + ') = ' + gap, bad ? 'The C function receives a sum and returns that same positive sum.' : 'The C library returns the magnitude of the difference, ' + gap + '.'],
        [9, String(gap), 'Print the number returned across the language boundary.']);
    },
    interview: ['Why convert both counts before doing the subtraction?', 'An unsigned count cannot represent a shortage below zero. Converting first lets the subtraction produce a signed value. Converting after the subtraction would be too late to prevent unsigned underflow.'],
    source: book + 'ch20-01-unsafe-rust.html#using-extern-functions-to-call-external-code',
  }),
  program({
    id: 'webassembly', title: 'Share a pack calculator with a web app', level: 'Professional',
    concepts: ['WebAssembly', 'Wasm', 'Compilation targets', 'wasm32-unknown-unknown', 'Exported functions', 'Native testing'],
    explain: 'WebAssembly, often called Wasm, is a portable instruction format. A browser or another host can load a Wasm file and call functions it shares. A shop can reuse a Rust pack calculator in a web app. The guided run checks the same calculation as a local program.',
    guide: [
      'Suppose each pack contains six units. Two packs give 12 units. The function accepts a u32, a nonnegative whole number. saturating_mul multiplies and stops at the largest u32 if the product would exceed it. Keep these examples to small counts.',
      'An export is a function a host can call by name. The cfg_attr line applies no_mangle only when compiling for wasm32. It preserves the name tv_pack_count. Rust 2024 marks this attribute unsafe because the name must be unique among linked symbols. The extern "C" function uses a simple integer argument and result.',
      'Save this program as packs.rs. A normal rustc --edition 2024 packs.rs build runs on your computer. Start the executable to check the sample. This checks the arithmetic. The separate Wasm build below checks the export.',
      'With a rustup installation, run rustup target add wasm32-unknown-unknown once. From the source folder run rustc --edition 2024 --target wasm32-unknown-unknown -O packs.rs -o packs.wasm. The target selects Wasm and -O enables optimisation. This target has no ordinary terminal output for println!.',
      'To try a host call with Node.js 22 or newer, save this line as check.mjs beside packs.wasm. Use import { readFileSync } from "node:fs"; const { instance } = await WebAssembly.instantiate(readFileSync("packs.wasm")); console.log(instance.exports.tv_pack_count(2)); then run node check.mjs in that folder. The host prints 12.',
    ],
    alternatives: ['6u32', '6_u32'],
    task: 'The shop sells packs of six. Keep the exported name stable and print the total units for the supplied pack count in the local test.',
    code: `#[cfg_attr(target_arch = "wasm32", unsafe(no_mangle))]
pub extern "C" fn tv_pack_count(packs: u32) -> u32 {
    packs.saturating_mul(@edit)
}
let packs: u32 = @input;
println!("{}", tv_pack_count(packs));`,
    samples: [['Counter order', '3'], ['Online order', '5']],
    repair: ['12', '6', 'Twelve is the total for two packs. Using it as the size of every pack doubles the order. Multiply by the number of units in one pack.'],
    hint: 'Two packs contain twelve units. How many units should the function use for a single pack?',
    run(i, bad) {
      const packs = i ? 5 : 3;
      const size = bad ? 12 : 6;
      const units = packs * size;
      return trace(units,
        [1, 'Native build', 'The wasm32 condition is false for the local test. This trace does not load a Wasm module.'],
        [5, 'packs = ' + packs, 'Use the sample order in the local program.'],
        [6, 'tv_pack_count(' + packs + ')', 'Call the same calculation that the Wasm build exports.'],
        [3, packs + ' × ' + size + ' = ' + units, bad ? 'Each pack counts as twelve units, twice the required size.' : 'Count six units per pack. The product ' + units + ' fits in a u32.'],
        [6, String(units), 'The local program prints the returned count. In a Wasm host, the caller displays the result.']);
    },
    interview: ['Why check both the local result and the Wasm export?', 'A local call can give the right answer even if the module exports a different name or no function at all. Load the built module and call the expected export from the host to verify the boundary.'],
    source: 'https://doc.rust-lang.org/rustc/platform-support/wasm32-unknown-unknown.html',
  }),
  program({
    id: 'memory-layout', title: 'Budget memory for a tray of scanner tags', level: 'Professional',
    concepts: ['Memory layout', 'Size', 'Alignment', 'Padding', 'repr(C)', 'size_of_val', 'Array stride'],
    explain: 'Memory layout describes how values occupy bytes in memory. A record can take up more space than its data fields alone. When budgeting space for many scanner tags, include any extra bytes that keep each tag at a suitable starting address.',
    guide: [
      'A u8 uses one byte. The field [u8; 3] contains three bytes of data. The attribute repr(C, align(4)) gives this record C layout rules and requires it to start at a multiple of four bytes.',
      'Imagine the first tag starts at address 0. Its data uses positions 0, 1 and 2. The next tag must start at 4. Position 3 is unused space called padding. The distance between consecutive array elements is called the stride.',
      'The function size_of_val measures the size in bytes of the value behind a reference. For &tag.data it gives 3. For &tag it gives 4 because the final padding belongs to the record. Two tags in an array take 8 bytes.',
      'These sizes follow from this particular layout. A different record can have different alignment. Measure the actual type you store. This exercise counts the array elements only and leaves out any separate container or allocation overhead.',
    ],
    task: 'Estimate the bytes occupied by an array of complete scanner tags. Include the padding after each tag, including the last one.',
    code: `#[repr(C, align(4))]
struct Tag { data: [u8; 3] }
let tag = Tag { data: [1, 2, 3] };
let count: usize = @input;
let stride = std::mem::size_of_val(@edit);
let bytes = count * stride;
println!("{bytes}");`,
    samples: [['Short tray', '3'], ['Long tray', '5']],
    repair: ['&tag.data', '&tag', 'Measuring the byte array gives three bytes and misses the final padding in every record. Measure the whole Tag to get its four-byte stride.'],
    hint: 'Which reference stops at the whole record before selecting a field?',
    run(i, bad) {
      const count = i ? 5 : 3;
      const stride = bad ? 3 : 4;
      const bytes = count * stride;
      return trace(bytes,
        [1, 'Alignment = 4 bytes', 'The layout requires each Tag in the array to start on a four-byte boundary.'],
        [2, '3 data bytes + 1 padding byte', 'The compiler rounds this record up to the next multiple of four.'],
        [3, 'tag.data = [1, 2, 3]', 'The three sample values fill the data field. Padding carries no tag data.'],
        [4, 'count = ' + count, 'The tray holds this many complete records.'],
        [5, 'stride = ' + stride, bad ? 'The field measurement leaves out padding.' : 'The complete record includes the padding byte.'],
        [6, count + ' × ' + stride + ' = ' + bytes, bad ? 'The budget is short by ' + count + ' bytes, one for each tag.' : 'Allow four bytes for each of the ' + count + ' records, giving ' + bytes + ' bytes.'],
        [7, String(bytes), 'Print the byte budget for the tray.']);
    },
    interview: ['Would you send the four raw bytes for each tag over a network?', 'Define a separate message format and write the three data bytes explicitly. Padding may be uninitialised and has no meaning for the receiver. A memory layout alone is a poor description of a wire format.'],
    source: 'https://doc.rust-lang.org/reference/type-layout.html#size-and-alignment',
  }),
];

export default {
  topics,
  projects: rustProjects,
  project: {
    title: 'Build a dispatch manifest checker',
    brief: 'A depot receives a list of shipments. Each line contains a three-letter depot code and a quantity, like HYD,2. Combine valid quantities for each depot, print the totals in alphabetical order, then report the number of rejected lines. Skip blank lines.',
    preparation: [
      'Keep using the dispatch_check folder you created above. The first cargo test checks the part that reads one row. A passing test there tells you nothing yet about combining several rows.',
      'In the project folder, save a plain text file called sample.txt with HYD,2 and HYD,5 on separate lines. On macOS or Linux run cargo run --quiet < sample.txt. In Windows PowerShell run Get-Content sample.txt | cargo run --quiet. The starter prints HYD=2 and HYD=5 separately.',
      'Read parse first. split_once divides a row at the first comma. A missing comma gives None and ? exits early. The code must have exactly three uppercase ASCII letters (A–Z). The quantity must be a positive whole number that fits in u32. The .ok()? step turns a failed number conversion into None.',
      'Before the loop, create a mutable HashMap<String, u32> for totals and a counter for rejections. The starter skips blank lines. Count a nonblank line that gives None as one rejection. A failed read is a separate error and row? passes it back to the caller.',
      'For a valid row use code.to_owned() for the key so the map can keep it after the line goes away. Use entry and or_insert(0) to borrow that depot’s running total. Adding 5 to the existing 2 should now give 7.',
      'Use checked_add(n) on the current total. Only write a sum returned as Some. If adding would exceed 4,294,967,295, it returns None. Keep the earlier total and add one rejection.',
      'Collect the keys into a vector and call sort() before printing, since HashMap has no alphabetical order. Print each CODE=total on its own line, then rejected=N with the actual count. Repeat the sample. You should see HYD=7 and rejected=0. Add tests for the cases below.',
    ],
    filename: 'main.rs',
    starter: `use std::io::{self, BufRead};

fn parse(line: &str) -> Option<(&str, u32)> {
    let (code, units) = line.split_once(',')?;
    if code.len() != 3 || !code.bytes().all(|b| b.is_ascii_uppercase()) {
        return None;
    }
    let n = units.parse::<u32>().ok()?;
    (n > 0).then_some((code, n))
}

fn main() -> io::Result<()> {
    for row in io::stdin().lock().lines() {
        let line = row?;
        if line.trim().is_empty() { continue; }
        if let Some((code, n)) = parse(&line) {
            println!("{code}={n}");
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::parse;
    #[test]
    fn handles_quantity() {
        assert_eq!(parse("HYD,4"), Some(("HYD", 4)));
        assert_eq!(parse("HYD,0"), None);
    }
}
`,
    checks: [
      'Feed HYD,2 then HYD,5 on separate lines. Expect HYD=7 followed by rejected=0.',
      'Feed HYD,1 then DEL,3. Expect DEL=3 first, HYD=1 second and rejected=0 last.',
      'Feed xy,3 then DEL,0 then a blank line and DEL,4. Expect DEL=4 followed by rejected=2.',
      'Feed BOM,4294967295 then BOM,1. Keep BOM=4294967295 and report rejected=1.',
      'Run cargo test. Include separate assertions for invalid codes, bad quantities and overflow preserving the previous total.',
    ],
    stretch: 'Return Result with a distinct rejection reason for each rule. Write line numbers and reasons to standard error without copying raw records. Keep the totals on standard output unchanged.',
  },
} satisfies Track;
