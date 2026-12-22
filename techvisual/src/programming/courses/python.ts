import { pythonProjects } from './pythonProjects';
import type { Moment, Run, Topic, Track } from './model';

// Python 3.12. These author-controlled literals contain strings, integers and lists.
// The model and snippet receive the same value. Nothing typed by a learner is executed.
type Pair<T> = [label: string, value: T];
type Study<T> = Omit<Topic, 'run' | 'samples'> & { run: (value: T, broken: boolean) => Run };

function lesson<T>(a: Pair<T>, b: Pair<T>, study: Study<T>): Topic {
  return {
    ...study,
    source: 'https://docs.python.org/3.12/' + study.source,
    samples: [[a[0], JSON.stringify(a[1])], [b[0], JSON.stringify(b[1])]],
    run: (index, broken) => study.run((index === 1 ? b : a)[1], broken),
  };
}
const trace = (result: number | string, ...steps: Moment[]): Run => ({ result: String(result), steps });
const quote = (value: string) => JSON.stringify(value);

const topics: Topic[] = [
  lesson(['Opening message', 'Hello World'], ['Second message', 'Shop open'], {
    id: 'first-greeting', level: 'Beginner', title: 'Run a welcome message at the counter',
    concepts: ['programming', 'install Python', 'Hello World', 'first program', 'print', 'terminal'],
    explain: 'A program is a set of instructions for a computer. Programming means writing those instructions in a language the computer can run. Python is one such language. A shop wants every new checkout screen to show the same greeting.',
    guide: [
      'Start here in the browser. A simulation shows each line. For example, print("Welcome") tells Python to display Welcome. Quotes mark the text. The parentheses hold what you want to display.',
      'You can give text a name. With message = "Welcome", the name message refers to that text. Read = as “give the name on the left the value on the right”. Then print(message) shows Welcome. Keeping the name in quotes would show the word message.',
      'To try real Python locally, get Python 3 from python.org/downloads or use your system’s Python 3. A terminal is an app for typing commands. In Terminal on macOS or Linux type python3 --version. In Windows PowerShell type py -3 --version. Look for Python 3 and its version number.',
      'In a plain text editor, type print("Hello World") and save as hello.py in a new folder. Make sure the name ends in .py, with no .txt after it. Open a terminal in that folder. Run python3 hello.py or, on Windows, py -3 hello.py. Look for Hello World. If Python cannot find the file, check the folder and filename.',
    ],
    task: 'Show the checkout greeting. Predict exactly what the customer sees. Then compare the second message.',
    code: 'message = @input\nprint(@edit)',
    repair: ['"message"', 'message', 'The quotes make Python print the literal word message. Without them it looks up the greeting you named on line one.'],
    hint: 'Do you want the letters of the name or the text that the name refers to?',
    run: (message, bad) => trace(bad ? 'message' : message,
      [1, 'message = ' + quote(message), 'Keep the greeting for the next instruction. Nothing has appeared on screen yet.'],
      [2, bad ? 'Text in quotes' : 'Read message', bad ? 'The quoted word goes straight to the screen.' : 'Look up the greeting and display it without its surrounding quotes.']),
    interview: ['How can you tell that Python ran your saved file?', 'Change the greeting, save the file and run it again. Seeing the new words checks both the file and the instruction. A version number alone only tells you Python is installed.'],
    source: 'using/index.html',
  }),
  lesson(['Morning ticket', 'A12'], ['Evening ticket', 'C19'], {
    id: 'first-execution', level: 'Beginner', title: 'Follow a ticket from code to screen',
    concepts: ['source code', 'interpreter', 'compiler', 'runtime', 'execution order', 'output'],
    explain: 'Source code is the text you write. Running it makes the computer carry out the instructions. An interpreter is a program that runs code. The runtime provides the services it needs, like keeping track of names and showing output.',
    guide: [
      'The counter clerk writes a ticket number down, copies it to a receipt, then starts a new ticket. The receipt still carries the earlier number.',
      'When you run a file with CPython, the usual Python implementation, a compiler first translates its text to simpler instructions called bytecode. The interpreter then carries out those instructions. A spelling mistake that breaks the grammar can prevent the whole file from running.',
      'Read these lines in order. With ticket = "B07" and then receipt = ticket, both names refer to "B07". Later ticket = "Next" changes what ticket refers to. It does not change receipt. Only print produces screen output here.',
    ],
    task: 'A ticket is copied before the desk switches to the next customer. Predict the one value the receipt displays.',
    code: 'ticket = @input\nreceipt = ticket\nticket = "Next"\nprint(@edit)',
    repair: ['ticket', 'receipt', 'The current ticket has already changed. The earlier number is still available through receipt.'],
    hint: 'Follow the two names separately after line three. Which one still refers to the first number?',
    run: (ticket, bad) => trace(bad ? 'Next' : ticket,
      [1, 'ticket = ' + quote(ticket), 'After translation, execution begins with the first assignment.'],
      [2, 'receipt = ' + quote(ticket), 'The second instruction gives the same text another name.'],
      [3, 'ticket = "Next"', 'Only ticket changes. The receipt still refers to ' + ticket + '.'],
      [4, bad ? 'Read ticket' : 'Read receipt', bad ? 'The runtime displays the new label instead of the ticket number.' : 'The runtime displays the number saved for this customer.']),
    interview: ['Can you change the output without editing the print line?', 'Yes. Move the receipt assignment after the change to ticket. The interpreter will then find the newer value when it reaches that assignment.'],
    source: 'tutorial/interpreter.html',
  }),
  lesson(['Dispatch label', 'Ready'], ['Collection label', 'Packed'], {
    id: 'first-comments', level: 'Beginner', title: 'Keep a staff note off a delivery label',
    concepts: ['syntax', 'comments', '#', 'quotes', 'strings'],
    explain: 'Syntax means the rules for writing a valid instruction. A comment is a note for people reading the code. In Python, a # outside quoted text begins a comment that continues to the end of that line.',
    guide: [
      'In print("Sent")  # customer copy, Python displays Sent. The comment explains why the line is there. The parentheses and closing quote belong before the comment.',
      'In print("Order #9"), the # sits inside quotes. It is part of the order label, so the output is Order #9.',
      'Put a # at the beginning of a line to leave the whole line as a note. A comment cannot complete a missing closing parenthesis.',
    ],
    task: 'Keep the delivery state on the customer label. The note about the loading bay is only for staff.',
    code: '# Customer label\nstate = @input  # from dispatch\nprint(@edit)  # loading bay 3',
    repair: ['state, "# loading bay 3"', 'state', 'A comma gives print another value to display. Quoted staff text becomes visible. Keep the note outside the instruction.'],
    hint: 'Look at the position of the closing parenthesis. Which text is still inside the call?',
    run: (state, bad) => trace(state + (bad ? ' # loading bay 3' : ''),
      [2, 'state = ' + quote(state), 'Python skips the first line and ignores the note after the value on line two.'],
      [3, bad ? 'Two values' : 'One value', bad ? 'The second quoted value is printed with a space before it.' : 'The note after the closing parenthesis stays off the label.']),
    interview: ['Would a comment be a safe place for a private password?', 'No. Anyone with the source can read comments. Leaving a note off the printed label does not protect the source file.'],
    source: 'reference/lexical_analysis.html#comments',
  }),
  lesson(['Pickup desk', 'Nila'], ['Return desk', 'Ravi'], {
    id: 'first-input', level: 'Beginner', title: 'Read a pickup name and print a receipt',
    concepts: ['input()', 'standard input', 'print()', 'output', 'keyboard'],
    explain: 'Input is information a program receives. Output is information it sends back. In a terminal, input() waits for one line of typing and returns that line as text when you press Enter.',
    guide: [
      'For example, name = input() waits for you. Type Sam without quotes and press Enter. Python gives the name on the left the text "Sam". Pressing Enter ends the line and is left out of the text.',
      'In print("For", name), the comma separates two things to display. Python puts a space between them. The receipt reads For Sam.',
      'The browser supplies the sample name for this trace. In your own .py file run the same code, type the name in the comment when it waits, then press Enter. Only the program’s printed line counts as output.',
    ],
    task: 'Print the pickup name after the word For. Compare the receipts from two different desks.',
    code: '# Type @input without the quotes, then press Enter\ncustomer = input()\nprint("For", @edit)',
    repair: ['"customer"', 'customer', 'The quoted word is the same for every pickup. Use the name bound to the text returned by input().'],
    hint: 'Check whether each customer would see a different name on the receipt.',
    run: (customer, bad) => trace('For ' + (bad ? 'customer' : customer),
      [2, 'Waiting for one line', 'The program pauses here. This simulation supplies the keyboard text from the example.'],
      [2, 'customer = ' + quote(customer), 'Enter ends the input line. The name now refers to the typed text.'],
      [3, bad ? 'Fixed label' : 'Personalised receipt', bad ? 'The quoted word never changes with the input.' : 'Print joins the two values with a space and finishes the line.']),
    interview: ['If someone enters 007, what does input() give you?', 'It gives you the text "007", including the leading zeros. That is helpful for ticket numbers. For arithmetic you would first convert the text to a number.'],
    source: 'library/functions.html#input',
  }),
  lesson(['Order form', '12'], ['Return form', '4'], {
    id: 'type-conversion', level: 'Beginner', title: 'Convert text to a number',
    concepts: ['str', 'int', 'multiplication', 'text repetition'],
    explain: 'When a form sends a count as text, convert it to a number before working out a total. Python uses the type of each value to decide what an operation means.',
    guide: [
      'Quotes mark a string (str), which is text. The * sign repeats text, so "6" * 2 gives "66".',
      'int("6") reads those digits as the whole number 6. Now the same * sign multiplies. The result of 6 * 2 is 12.',
    ],
    alternatives: ['int(raw, 10)', 'int(raw, base=10)'],
    task: 'The form supplied a box count as text. Print the number of labels needed at two per box.',
    code: 'raw = @input\nboxes = @edit\nprint(boxes * 2)',
    repair: ['str(raw)', 'int(raw)', 'Converting to text again leaves a string. Converting to an integer makes * perform multiplication.'],
    hint: 'Which conversion reads a whole number from digits?',
    run: (raw, bad) => trace(bad ? raw.repeat(2) : Number(raw) * 2,
      [1, 'raw = ' + quote(raw), 'Quotes mark the incoming value as text.'],
      [2, 'boxes = ' + (bad ? quote(raw) : raw), bad ? 'The type is still str.' : 'The digits now represent one integer.'],
      [3, 'boxes × 2', bad ? 'Python repeats the characters.' : 'Each box needs two labels.']),
    interview: ['What if the input is "2.5"?', 'int("2.5") raises ValueError. Ask for a whole count instead of silently rounding someone’s order.'],
    source: 'library/functions.html#int',
  }),
  lesson(['Morning delivery', 4], ['Evening delivery', 7], {
    id: 'error-messages', level: 'Beginner', title: 'Find the line that stopped a packing slip',
    concepts: ['Reading error messages', 'traceback', 'NameError', 'debugging'],
    explain: 'An error message tells you what went wrong. When a running program stops with an error, Python usually shows the steps that led there. That report is called a traceback. Read it from the bottom up.',
    guide: [
      'Imagine bill.py has three lines. The first sets cost = 8, the second sets fee = 2 and the third says print(amount + fee).',
      'Start at the bottom of the report. “NameError: name \'amount\' is not defined” means Python could not find a value for amount. Look up to the last file entry, “File "bill.py", line 3”. That is where Python tried to use the missing name.',
      'Check earlier lines. The price already has a name, cost. Change line 3 to print(cost + fee) and run it again. It prints 10. Finding a cause, making a change and checking the result is called debugging.',
      'The walkthrough shows just the line number and the final error message. An error can stop the program before it prints anything.',
    ],
    alternatives: ['extra + received', '(received + extra)'],
    task: 'A packing slip should show the number of parcels received plus one spare. In the broken version, find the unknown name and repair the calculation for both deliveries.',
    code: 'received = @input\nextra = 1\npacked = @edit\nprint(packed)',
    repair: ['stock + extra', 'received + extra', 'Line 3 asks for stock, but line 1 named the delivery count received. Use that name so the total follows the delivery size.'],
    hint: 'Which name on line 1 already holds the delivery count? Add the spare to that value.',
    run(received, bad) {
      const steps: Moment[] = [
        [1, 'received = ' + received, 'Remember the delivery count under the name received.'],
        [2, 'extra = 1', 'One spare parcel goes on the slip.'],
      ];
      if (bad) return trace("NameError: name 'stock' is not defined", ...steps,
        [3, 'Line 3 · NameError', 'Python cannot find stock. It stops here, so packed gets no value and line 4 never prints.']);
      return trace(received + 1, ...steps,
        [3, 'packed = ' + (received + 1), 'Both names are available. Add one spare to the delivery count.'],
        [4, 'print(packed)', 'The slip now shows the total. Check it again with a different delivery size.']);
    },
    interview: ['Why check earlier lines if the traceback points to line 3?', 'Line 3 is where Python noticed the problem. A spelling mistake or a skipped assignment earlier can also leave a name without a value.'],
    source: 'tutorial/errors.html#exceptions',
  }),
  lesson(['Morning load', 15], ['Late load', 23], {
    id: 'division', level: 'Beginner', title: 'Separate full boxes from leftovers',
    concepts: ['/', '//', '%', 'precedence'],
    explain: 'When you pack items into boxes, you need two answers. How many boxes can you fill, and how many items are left?',
    guide: [
      'For 14 items in groups of four, 14 / 4 gives 3.5. Floor division, written 14 // 4, rounds down to 3 full boxes.',
      'The % sign finds the remainder. After packing 12 items, 14 % 4 gives 2. A comma in print(3, 2) displays the two values with a space between them.',
      'Order of operations is called precedence. Multiplication and division come before addition unless parentheses change the order.',
    ],
    task: 'A box holds six units. Print the number of full boxes followed by the loose units.',
    code: 'units = @input\nfull = units // 6\nloose = units @edit 6\nprint(full, loose)',
    repair: ['//', '%', 'Floor division counts groups. The remainder counts the units left after forming the groups.'],
    hint: 'Use the remainder operator on the second calculation.',
    run(units, bad) {
      const n = Math.floor(units / 6);
      return trace(n + ' ' + (bad ? n : units % 6),
        [2, 'full = ' + n, 'Six units fit in each full box.'],
        [3, 'loose = ' + (bad ? n : units % 6), bad ? 'This counts the same boxes twice.' : 'Subtract ' + n * 6 + ' packed units from ' + units + '.']);
    },
    interview: ['How can you check the two answers?', 'For a positive box size, full × size + loose must equal the input, with loose between zero and size minus one.'],
    source: 'tutorial/introduction.html#numbers',
  }),
  lesson(['Unassigned', ''], ['Claimed', 'Mira'], {
    id: 'truth', level: 'Beginner', title: 'Combine rules and handle empty values',
    concepts: ['bool', 'and', 'or', 'not', 'truthiness', 'if and else'],
    explain: 'Sometimes a rule depends on two answers. For example, send a reminder only when a bill is due and the payment field is empty.',
    guide: [
      'True and False are yes and no values, called booleans. bool("") gives False because the text is empty. bool("paid") gives True. This way of treating values as yes or no is called truthiness.',
      'Zero, an empty collection and None (no value) also count as false. The word not flips the answer, so not "" gives True.',
      'Use and when both checks must pass, or when either is enough. If due is True and payment is "", then due and not payment gives True.',
      'The expression "send" if due else "wait" chooses a value. It gives "send" when due is True.',
    ],
    alternatives: ['not bool(owner)', 'owner == ""', 'len(owner) == 0', 'not len(owner)'],
    task: 'Notify the desk only if an urgent ticket has no owner. Compare the two owner fields.',
    code: 'owner = @input\nurgent = True\nnotify = urgent and @edit\nprint("page" if notify else "quiet")',
    repair: ['bool(owner)', 'not owner', 'bool(owner) is true for a named owner. Negating the owner tests for an empty field.'],
    hint: 'Reverse the truth of the owner field.',
    run(owner, bad) {
      const flag = bad ? !!owner : !owner;
      return trace(flag ? 'page' : 'quiet',
        [1, 'owner = ' + quote(owner), owner ? 'A name is present.' : 'An empty string counts as false.'],
        [3, 'notify = ' + (flag ? 'True' : 'False'), 'Urgency passes, so the second check determines the result.'],
        [4, flag ? 'page' : 'quiet', 'A true notify flag picks page. A false flag picks quiet.']);
    },
    interview: ['Will a field of three spaces count as empty?', 'No. It contains three characters. Strip whitespace before testing the field.'],
    source: 'library/stdtypes.html#truth-value-testing',
  }),
  lesson(['First ticket', 60], ['Second ticket', 30], {
    id: 'elif', level: 'Beginner', title: 'Choose one queue for a waiting customer',
    concepts: ['elif', 'if elif else', 'first matching condition'],
    explain: 'The word elif means “else if”. Use it when several rules could apply but you want just one result. Python checks the rules in order and stops at the first match. An else at the end handles everything left over.',
    guide: [
      'A desk sends waits of 60 minutes or more to a manager, 30 to 59 minutes to a reviewer and shorter waits to the normal queue. Put the longest wait first because a 60-minute wait also reaches 30.',
      'For a 35-minute wait, if minutes >= 60: asks “at least 60?” The answer is no. Next, elif minutes >= 30: asks “at least 30?” The answer is yes. Only the indented line under that rule runs.',
      'The colon starts the instructions for a rule. Line up if, elif and else at the same left edge. At 12 minutes both tests fail, so Python runs the indented line under else.',
    ],
    alternatives: ['elif 30 <= minutes', 'elif minutes > 29'],
    task: 'Route waits of 60 minutes or more to Manager, 30 to 59 minutes to Review and shorter waits to Normal. All waits are in whole minutes.',
    code: 'minutes = @input\nif minutes >= 60:\n    queue = "Manager"\n@edit:\n    queue = "Review"\nelse:\n    queue = "Normal"\nprint(queue)',
    repair: ['if minutes > 30', 'elif minutes >= 30', 'A second if starts a new decision and can overwrite Manager with Review. Use elif to keep the first match and >= to include exactly 30.'],
    hint: 'Continue the first decision and include exactly 30. Replace only the words and comparison before the colon.',
    run(minutes, bad) {
      const manager = minutes >= 60;
      const steps: Moment[] = [
        [1, 'minutes = ' + minutes, 'Read the whole number of minutes this ticket has waited.'],
        [2, 'minutes >= 60 → ' + (manager ? 'True' : 'False'), manager ? 'This wait reaches the manager rule.' : 'The first rule does not apply. Try the next one.'],
      ];
      let queue = 'Manager';
      if (manager) steps.push([3, 'queue = "Manager"', bad ? 'A separate if comes next, so the choice could still change.' : 'The first rule matched. Skip the rest of this decision.']);
      if (bad || !manager) {
        const review = bad ? minutes > 30 : minutes >= 30;
        steps.push([4, 'minutes ' + (bad ? '>' : '>=') + ' 30 → ' + (review ? 'True' : 'False'),
          bad ? 'A new if checks even a ticket already assigned to a manager. It excludes exactly 30.' : 'This rule includes a wait of exactly 30 minutes.']);
        if (review) {
          queue = 'Review';
          steps.push([5, 'queue = "Review"', manager ? 'The second decision replaced the earlier choice.' : 'The review rule matches, so skip else.']);
        } else {
          queue = 'Normal';
          steps.push([7, 'queue = "Normal"', 'The last test failed, so Python uses its else branch.']);
        }
      }
      return trace(queue, ...steps, [8, 'print(queue)', 'Show the final queue on the ticket.']);
    },
    interview: ['What if you put the 30-minute rule first and the 60-minute rule under elif?', 'A 70-minute ticket would go to Review. The first rule would already be true, so Python would skip the manager rule. Test overlapping rules in the intended priority order.'],
    source: 'tutorial/controlflow.html#if-statements',
  }),
  lesson(['Warehouse', 'DEL-204'], ['Storefront', 'PUN-75'], {
    id: 'string-slices', level: 'Beginner', title: 'Read a character or a slice of text',
    concepts: ['strings', 'indexing', 'negative indexes', 'slicing', 'len'],
    explain: 'A string is text in order. You can read one position or take a short piece called a slice. This helps you extract part of a tracking code.',
    guide: [
      'For ref = "HYD-8", positions start at zero. ref[0] gives "H" and ref[1] gives "Y". Looking up one position is called indexing.',
      'A slice uses [start:stop]. ref[0:2] takes positions 0 and 1 and stops before position 2, giving "HY". Leave out the start to begin at zero.',
      'A negative index counts backwards. ref[-1] gives "8". len(ref) gives 5. Python counts text units called Unicode code points, so one visible symbol can count as several units.',
    ],
    alternatives: ['0:3', '0:3:1', ':3:1', ':3:', '0:3:'],
    task: 'Print the three-letter depot code and the final check digit from each tracking ID.',
    code: 'ref = @input\ndepot = ref[@edit]\ncheck = ref[-1]\nprint(depot, check)',
    repair: [':2', ':3', 'The first three positions are 0, 1 and 2. A stop of 2 leaves out the third letter.'],
    hint: 'Leave the start empty. Put the stop just beyond the final letter you want.',
    run(ref, bad) {
      const depot = ref.slice(0, bad ? 2 : 3);
      return trace(depot + ' ' + ref.at(-1),
        [1, 'len(ref) = ' + ref.length, 'These identifiers contain only ASCII characters.'],
        [2, 'depot = ' + quote(depot), bad ? 'Only positions 0 and 1 survive.' : 'Position 3 holds a dash and is excluded.'],
        [3, 'check = ' + ref.at(-1), 'The slice reads the prefix. Index −1 finds the last digit regardless of ID length.']);
    },
    interview: ['What happens when a string is shorter than the requested slice?', 'A slice stops at the available boundary. A single index outside the string raises IndexError.'],
    source: 'tutorial/introduction.html#text',
  }),
  lesson(['Copied label', '  West  '], ['Imported label', '  South Bay  '], {
    id: 'string-methods', level: 'Beginner', title: 'Clean and compare labels without changing the original',
    concepts: ['immutability', 'strip', 'casefold', 'replace', 'equality'],
    explain: 'A text-cleaning operation gives you a result you can save while keeping the original text. Python strings stay unchanged once created. This property is called immutability.',
    guide: [
      'A method is an action you call on a value using a dot and parentheses. For label = "  EAST ", label.strip() gives "EAST". It removes spaces at both ends.',
      'Save that result as clean. Then clean.casefold() gives "east" for matching. Use == to check equality. clean.casefold() == "east" gives True.',
      'The + sign joins text. "[" + "east" + "]" gives "[east]". The replace method can also change a copy, as in "EAST".replace("E", "L") giving "LAST".',
    ],
    alternatives: ['lstrip().rstrip()', 'rstrip().lstrip()', 'strip(None)'],
    task: 'Print a lowercase lookup key inside brackets. Trim both ends and keep spaces inside a region name.',
    code: 'label = @input\nclean = label.@edit\nkey = clean.casefold()\nprint("[" + key + "]")',
    repair: ['lstrip()', 'strip()', 'lstrip removes only leading whitespace. Trailing spaces would become part of the key.'],
    hint: 'Use the method that handles both edges.',
    run(label, bad) {
      const clean = bad ? label.trimStart() : label.trim();
      return trace('[' + clean.toLowerCase() + ']',
        [1, 'label = ' + quote(label), 'The imported field includes padding.'],
        [2, 'clean = ' + quote(clean), 'The original label remains available for audit.'],
        [3, 'key = ' + quote(clean.toLowerCase()), 'The sample letters are ASCII. Case folding changes capitals and preserves spaces.']);
    },
    interview: ['Why can two labels look the same but fail an equality check?', 'A trailing space is a real character. Inspect repr(label) and compare consistently cleaned keys using ==.'],
    source: 'library/stdtypes.html#string-methods',
  }),
  lesson(['Overnight import', 'red|blue|green'], ['Manual import', 'silver|gold'], {
    id: 'split-join', level: 'Beginner', title: 'Split a field, then join its parts',
    concepts: ['split', 'join', 'delimiters', 'list order'],
    explain: 'A field can hold several labels in one piece of text. Split it into separate labels to work with them, then join them in the order you need.',
    guide: [
      'A delimiter marks the gap between labels. In "one/two", the delimiter is "/". Using "one/two".split("/") gives the list ["one", "two"].',
      'Choose a new separator and call join on it. " + ".join(["one", "two"]) produces "one + two". Only the gap between labels gets the separator.',
      'Look for the vertical bar | in the incoming data. This approach works when the labels themselves cannot contain the delimiter.',
    ],
    alternatives: ['\'|\''],
    task: 'Turn the pipe-separated labels into a human-readable list separated by a comma and a space.',
    code: 'field = @input\nlabels = field.split(@edit)\nprint(", ".join(labels))',
    repair: ['","', '"|"', 'The input uses pipes. Splitting on a comma keeps the entire field as one item, so join inserts nothing.'],
    hint: 'Quote the character you see between two labels in the input.',
    run(field, bad) {
      const labels = field.split(bad ? ',' : '|');
      return trace(labels.join(', '), [2, 'labels = ' + JSON.stringify(labels), 'Each match marks a boundary between labels.'],
        [3, 'separators = ' + (labels.length - 1), 'Only the gaps between the items receive commas.']);
    },
    interview: ['Can split(",") safely parse any CSV record?', 'No. A quoted value can contain a comma. Use the standard csv module for CSV files.'],
    source: 'library/stdtypes.html#str.split',
  }),
  lesson(['First till', 7], ['Second till', 38], {
    id: 'string-formatting', level: 'Beginner', title: 'Format a receipt number',
    concepts: ['f-strings', 'field width', 'zero padding', 'decimal integers'],
    explain: 'A receipt can display extra zeros without changing the number used in calculations. An f-string inserts a value into text wherever you put braces.',
    guide: [
      'For n = 5, f"ID-{n}" displays the value inside the braces and gives "ID-5".',
      'A colon inside braces starts the display instructions. In f"ID-{n:03d}", 0 fills unused spaces with zeros, 3 sets the minimum width and d selects whole numbers in base ten.',
      'The result is "ID-005". The original n still equals 5.',
    ],
    alternatives: ['04', '0=4d', '0>4d'],
    task: 'Make a receipt label starting with R- and at least four digits. Preserve the number for later arithmetic.',
    code: 'number = @input\nlabel = f"R-{number:@edit}"\nprint(label)',
    repair: ['02d', '04d', 'Two columns cannot show the four positions that this label requires. Width four pads short numbers on the left.'],
    hint: 'Keep the zero and d. Change the minimum width.',
    run(n, bad) {
      const label = 'R-' + String(n).padStart(bad ? 2 : 4, '0');
      return trace(label, [1, 'number = ' + n, 'The till provides an integer.'],
        [2, 'label = ' + quote(label), 'Padding applies to the decimal digits. The R- prefix sits outside the field width.']);
    },
    interview: ['Does a width of four cut a five-digit value?', 'No. Width sets a minimum. To display a decimal price to two places, a different format such as .2f controls precision.'],
    source: 'tutorial/inputoutput.html#formatted-string-literals',
  }),
  lesson(['Low signal', [0, 25, 65, 84]], ['High signal', [0, 71, 95]], {
    id: 'loop-control', level: 'Beginner', title: 'Skip missing readings and stop at a match',
    concepts: ['while', 'break', 'continue', 'comparisons'],
    explain: 'A search often has to skip missing entries and stop at the first useful one. A while loop repeats a group of instructions as long as its condition is true.',
    guide: [
      'Take [0, 32, 68, 92]. Start the position i at 0. len gives the number of readings, here 4. The test i < 4 means there is another position to read.',
      'Read the value at readings[i]. Then i += 1 moves to the next position, just like i = i + 1. Move before skipping so the search cannot get stuck.',
      'The pair == checks equality. At 0, continue skips the rest of this pass and checks the loop condition again. At 32 the reading is present but below 60.',
      'At 68, break ends the entire loop. The result is 68 even though 92 comes later. If there is no match, the starting value −1 stays in place.',
    ],
    task: 'In this sensor feed zero means missing. Print the first reading at or above 60, or −1 when there is none.',
    code: 'readings = @input\ni = 0\nfound = -1\nwhile i < len(readings):\n    value = readings[i]\n    i += 1\n    if value == 0:\n        @edit\n    if value >= 60:\n        found = value\n        break\nprint(found)',
    repair: ['break', 'continue', 'A missing sample should skip only this pass. Exiting early hides all later readings.'],
    hint: 'Jump back to the condition after a missing sample.',
    run(values, bad) {
      const steps: Moment[] = [[3, 'found = -1', 'Keep a fallback in case no reading qualifies.']];
      for (const [i, value] of values.entries()) {
        steps.push([6, 'value = ' + value + ', i = ' + (i + 1), 'Read the current position, then prepare the next.']);
        if (value === 0) {
          steps.push([8, 'value = 0', bad ? 'Exit before seeing valid readings.' : 'Skip this missing reading.']);
          if (bad) break;
        } else if (value >= 60) return trace(value, ...steps, [10, 'found = ' + value, 'Save the first qualifying value.'], [11, 'break', 'The first qualifying result ends the loop, so even a larger later value is ignored.']);
      }
      return trace(-1, ...steps, [12, 'found = -1', 'No match was saved.']);
    },
    interview: ['What if the counter advances only after the missing-value check?', 'continue could skip the increment. The next pass would repeatedly inspect the same missing reading.'],
    source: 'tutorial/controlflow.html#break-and-continue-statements',
  }),
  lesson(['First counter', 3], ['Second counter', 5], {
    id: 'constants', level: 'Beginner', title: 'Keep a packing fee the same for every order',
    concepts: ['constants', 'UPPER_CASE', 'named values', 'fees'],
    explain: 'A constant is a value you intend to keep the same while the program runs. A descriptive name gives a fixed business rule one place to live. By convention Python programmers use capital letters for that name.',
    guide: [
      'A store charges two cents once per order. With PACKING_FEE = 2 and a goods total of 10 cents, the final charge is 10 + 2, or 12 cents.',
      'The goods total can change on the next order. The packing fee stays at two cents. Python still allows another assignment to PACKING_FEE, so the capital letters are a message to readers.',
    ],
    task: 'Each pen costs ten cents. Add the two-cent packing fee once to the whole order. Compare different pen counts.',
    code: 'PACKING_FEE = 2\npens = @input\ngoods = pens * 10\nprint(goods + @edit)',
    repair: ['pens * PACKING_FEE', 'PACKING_FEE', 'Multiplying the fee by the pen count charges it for every pen. Add it just once to the goods total.'],
    hint: 'If a customer buys three pens, how many times do you pack the order?',
    run: (n, bad) => trace(10 * n + (bad ? n : 1) * 2,
      [1, 'PACKING_FEE = 2', 'Give the fixed fee a name and keep all money in cents.'],
      [2, 'pens = ' + n, 'This quantity depends on the order.'],
      [3, 'goods = ' + n * 10, 'Multiply only the pen price by the quantity.'],
      [4, 'Fee added = ' + (bad ? 2 * n : 2), bad ? 'Each pen incorrectly adds another fee.' : 'Add one fee to the subtotal, regardless of quantity.']),
    interview: ['Does Python stop a later assignment to PACKING_FEE?', 'No. The name is a convention. Test more than one quantity to check the rule. A one-pen order would hide the mistake.'],
    source: 'tutorial/introduction.html#numbers',
  }),
  lesson(['Open counter', ['New', 'Ready', 'Hold']], ['Second shift', ['Hold', 'New', 'Ready']], {
    id: 'enumerate', level: 'Beginner', title: 'Find a ready order by its queue number',
    concepts: ['enumerate()', 'positions', 'loops', 'numbered lists'],
    explain: 'enumerate gives you two things as you walk through a list. One is a running number. The other is the item at that position. Use it when a customer needs a position as well as a label.',
    guide: [
      'For a line of people called Jo and Lee, enumerate(names, start=1) gives the pairs (1, "Jo") and (2, "Lee"). Without start=1, the numbers would begin at zero.',
      'In for number, name in enumerate(names, start=1), Python gives each part of the pair its own name. The first trip through the loop sets number to 1 and name to "Jo".',
      'The printed ticket numbers can start at one even though the first item in the list is still at index zero.',
    ],
    task: 'The first order has ticket 1. Call the ticket marked Ready. Each sample has exactly one ready order.',
    code: 'orders = @input\nfor ticket, state in enumerate(orders, start=@edit):\n    if state == "Ready":\n        print(ticket)\n        break',
    repair: ['0', '1', 'Starting at zero gives each customer a ticket one smaller than the number on the queue display.'],
    hint: 'Start counting at the number printed on the first ticket.',
    run: (orders, bad) => {
      const steps: Moment[] = [[1, 'orders = ' + JSON.stringify(orders), 'Keep the states in their arrival order.']];
      const start = bad ? 0 : 1;
      for (const [i, state] of orders.entries()) {
        const n = i + start;
        steps.push([2, 'ticket = ' + n + ', state = ' + quote(state), 'Read the ticket number and the state together.'],
          [3, 'Ready? ' + (state === 'Ready' ? 'Yes' : 'No'), state === 'Ready' ? 'Call this ticket.' : 'Try the next ticket.']);
        if (state === 'Ready') return trace(n, ...steps,
          [4, 'Print ' + n, bad ? 'Counting from zero shifts this ticket down by one.' : 'The printed number counts customers from one.'],
          [5, 'Stop', 'Leave the loop after the first match.']);
      }
      return trace('', ...steps);
    },
    interview: ['Does start=1 skip the first order?', 'No. It changes the counter’s first value. The loop still visits the first order.'],
    source: 'library/functions.html#enumerate',
  }),
  lesson(['Pickup', ['M3', 'N6']], ['Dispatch', ['X9', 'X4', 'N2']], {
    id: 'list-copy', level: 'Beginner', title: 'Edit a list without losing the original',
    concepts: ['lists', 'append', 'shallow copy', 'aliasing', 'identity'],
    explain: 'When you need to edit a list but keep an earlier version, make a separate list first. A second name alone still points to the same list.',
    guide: [
      'For saved = ["A"], working = saved gives one list two names. This is aliasing. Calling working.append("B") adds "B" at the end, and both names now show ["A", "B"].',
      'Start again with saved = ["A"]. This time use working = saved.copy() before appending "B". You now have lists of lengths 1 and 2.',
      'The copy is shallow. Only the outer list is new. An item that is itself a list would still be shared. The test saved is working checks identity, meaning whether both names refer to the very same list.',
    ],
    alternatives: ['saved[:]', 'list(saved)', '[*saved]', 'saved[::]', 'saved[::1]', '[item for item in saved]'],
    task: 'Add a rush order to the working list. Print the original count followed by the updated count.',
    code: 'saved = @input\nworking = @edit\nworking.append("R1")\nprint(len(saved), len(working))',
    repair: ['saved', 'saved.copy()', 'Assignment alone shares the list. A copy lets append change only the working list.'],
    hint: 'Call the list method that creates a shallow copy.',
    run(items, bad) {
      const original = items.length + Number(bad);
      return trace(original + ' ' + (items.length + 1),
        [2, bad ? 'saved → A ← working' : 'saved → A, working → B', 'Each letter represents a distinct list object.'],
        [3, 'saved = ' + original + ' items, working = ' + (items.length + 1) + ' items', 'append changes the list named working in place.']);
    },
    interview: ['How would you detect two names referring to the same list?', 'Use saved is working to compare identity. The == operator compares contents, so separate copies can compare equal.'],
    source: 'tutorial/datastructures.html#more-on-lists',
  }),
  lesson(['Dock scan', ['Q1', 'open']], ['Desk scan', ['P6', 'closed']], {
    id: 'tuple-unpacking', level: 'Beginner', title: 'Give each field of a pair a name',
    concepts: ['tuples', 'unpacking', 'positional order'],
    explain: 'A tuple keeps related values together in a fixed order. You can read the items by position and give each one a name.',
    guide: [
      'tuple(["B5", "ready"]) makes the pair ("B5", "ready"). Its two positions cannot be reassigned.',
      'With ticket, state = ("B5", "ready"), ticket gets "B5" and state gets "ready". This is called unpacking. The order of the names determines what each receives.',
    ],
    alternatives: ['_, state', '(ticket, state)', '(_, state)', '[ticket, state]'],
    task: 'The scanner sends a ticket number followed by its state. Print only the state.',
    code: 'record = tuple(@input)\n@edit = record\nprint(state)',
    repair: ['state, ticket', 'ticket, state', 'Names do not select fields by meaning. The second name receives the second value.'],
    hint: 'Put the identifier name first and the state name second.',
    run(pair, bad) {
      const value = pair[bad ? 0 : 1]!;
      return trace(value, [1, 'record = (' + pair.map(quote).join(', ') + ')', 'tuple keeps both fields in order.'],
        [2, 'state = ' + quote(value), bad ? 'The first name received an ID.' : 'The second name receives the state.']);
    },
    interview: ['What if three items arrive for these two names?', 'Python raises ValueError. Validate the input or use a starred target to collect extra fields deliberately.'],
    source: 'tutorial/datastructures.html#tuples-and-sequences',
  }),
  lesson(['Retry log', ['k', 'k', 'v']], ['Night log', ['x', 'x', 'y', 'z']], {
    id: 'sets', level: 'Beginner', title: 'Count distinct requests',
    concepts: ['sets', 'duplicates', 'membership', 'hashable values'],
    explain: 'A set keeps one copy of each distinct value. It lets you count unique IDs even when a request appears in the log several times.',
    guide: [
      'With log = ["A", "B", "A", "C"], set(log) keeps three different IDs. len(set(log)) gives 3. A set does not promise a particular order.',
      'Use "B" in ids to ask if the set contains "B". This membership check gives True for the example.',
      'Python uses a number called a hash to help find possible matches, then checks equality. A hashable value has a stable hash and equal values must have equal hashes. Strings qualify, while lists can change and cannot be set members.',
    ],
    alternatives: ['frozenset'],
    task: 'A client retries a request with the same ID. Count distinct IDs in each log.',
    code: 'log = @input\nids = @edit(log)\nprint(len(ids))',
    repair: ['list', 'set', 'A list keeps repeated IDs. Building a set removes repeat occurrences before counting.'],
    hint: 'Choose a collection that holds at most one copy of each ID.',
    run(log, bad) {
      const ids = [...new Set(log)];
      return trace(bad ? log.length : ids.length, [1, 'requests = ' + log.length, 'Retries occupy separate entries.'],
        [2, 'ids = ' + (bad ? log : ids).join(' · '), bad ? 'All entries remain.' : 'Set order is unspecified. Only the number of distinct IDs matters.']);
    },
    interview: ['Why can a string go in a set but a list cannot?', 'Members need a stable hash and compatible equality. Strings are hashable. Mutable lists are unhashable.'],
    source: 'tutorial/datastructures.html#sets',
  }),
  lesson(['Web queue', ['web', 'api', 'web']], ['Batch queue', ['api', 'api', 'api', 'web']], {
    id: 'dictionary-counts', level: 'Intermediate', title: 'Count events by key',
    concepts: ['dictionary', 'get', 'default values', 'max'],
    explain: 'A dictionary lets you keep a different running count for each label. Start a new count the first time you meet a label and add to it next time.',
    guide: [
      'Start with counts = {}, an empty dictionary. counts.get("pay", 0) looks for the key "pay". If it is missing, get returns the default 0 without adding an entry.',
      'For ["pay", "pay", "mail", "pay"], the first "pay" starts at 0 and adds 1. Its next two visits raise the count to 2, then 3. "mail" has its own count of 1.',
      'counts.values() supplies the numbers 3 and 1. max picks 3, the largest count.',
    ],
    alternatives: ['counts.setdefault(name, 0)', '(counts[name] if name in counts else 0)'],
    task: 'Print the largest event count for any one service. Each sample has at least one event.',
    code: 'events = @input\ncounts = {}\nfor name in events:\n    counts[name] = @edit + 1\nprint(max(counts.values()))',
    repair: ['0', 'counts.get(name, 0)', 'Resetting every event to zero plus one loses the earlier tally. Only a missing service starts at zero.'],
    hint: 'Read the named entry from counts with a fallback of zero.',
    run(events, bad) {
      const counts = new Map<string, number>();
      const steps: Moment[] = [[2, 'counts = {}', 'Begin with an empty mapping.']];
      for (const key of events) {
        const old = bad ? 0 : (counts.get(key) ?? 0);
        counts.set(key, old + 1);
        steps.push([4, key + ' → ' + (old + 1), 'Adding one to ' + old + ' updates this service. The report takes the largest count.']);
      }
      return trace(Math.max(...counts.values()), ...steps);
    },
    interview: ['How would you print the busiest service name?', 'max(counts, key=counts.get) compares the counts but returns a key. Ties choose the first encountered key. Handle empty input separately.'],
    source: 'library/stdtypes.html#dict.get',
  }),
  lesson(['First shift', 3], ['Second shift', 8], {
    id: 'matrices', level: 'Intermediate', title: 'Update a single cell in a table',
    concepts: ['nested lists', '2D indexing', 'matrix', 'list comprehension'],
    explain: 'A matrix is a grid of rows and columns. Keep each row in its own list so changing one row leaves the others alone.',
    guide: [
      'In grid = [[2, 3], [5, 7]], the outer list holds two rows. grid[0] selects the first row [2, 3]. A second index picks a column, so grid[0][1] is 3. This is two-dimensional (2D) indexing.',
      'Changing grid[0][1] to 6 gives [[2, 6], [5, 7]]. The second row keeps its 7.',
      'To start with empty counts, a list comprehension builds one row on each pass. In [row for row in rows], the part before for supplies each item. A fresh [0, 0] there makes a separate row. The name _ indicates an unused counter.',
    ],
    alternatives: ['[[0, 0], [0, 0]]', '[[0, 0] for i in range(2)]', '[[0, 0] for row in range(2)]', '[[0] * 2 for _ in range(2)]'],
    task: 'Record a count only in the first row, second column. Print that column for the first and second rows.',
    code: 'count = @input\ngrid = @edit\ngrid[0][1] = count\nprint(grid[0][1], grid[1][1])',
    repair: ['[[0, 0]] * 2', '[[0, 0] for _ in range(2)]', 'Multiplication repeats a reference to one row. Building a fresh list on each of two passes keeps the rows independent.'],
    hint: 'Use a comprehension that makes [0, 0] twice. Name the unused loop counter _.',
    run: (count, bad) => trace(count + ' ' + (bad ? count : 0),
      [2, bad ? 'row 0 → A, row 1 → A' : 'row 0 → A, row 1 → B', 'The letters identify row objects, regardless of matching cell values.'],
      [3, '[[0, ' + count + '], [0, ' + (bad ? count : 0) + ']]', bad ? 'Both positions lead to the changed row.' : 'The second row still contains two zeros.']),
    interview: ['Would grid.copy() fix the original shared rows?', 'No. It copies the outer list. Copy each row independently if the cells themselves are immutable.'],
    source: 'faq/programming.html#how-do-i-create-a-multidimensional-list',
  }),
  lesson(['First run', [7, 2, 11, 5]], ['Second run', [3, 8, 14, 9]], {
    id: 'sorting', level: 'Intermediate', title: 'Filter and rank response times',
    concepts: ['list comprehension', 'filtering', 'sorted', 'reverse', 'slicing'],
    explain: 'To find the slowest responses, first keep the values that qualify. Next put them in order. Finally take only the results you need.',
    guide: [
      'A list comprehension builds a list from a loop. Read [t for t in times if t >= 5] as “keep each time t of at least 5”. With [1, 6, 12, 7] that leaves [6, 12, 7].',
      'sorted makes a new list without changing its input. The reverse option changes the order from smallest first to largest first, giving [12, 7, 6].',
      'The slice [:2] stops before position 2. It keeps [12, 7].',
    ],
    task: 'Ignore responses below five seconds. Show the two slowest remaining times, largest first.',
    code: 'times = @input\nslow = [t for t in times if t >= 5]\nranked = sorted(slow, reverse=@edit)\nprint(ranked[:2])',
    repair: ['False', 'True', 'Ascending order hides the largest values after slicing. Turning reverse on puts them first.'],
    hint: 'Set the reverse option to the Python boolean for yes.',
    run(times, bad) {
      const slow = times.filter(t => t >= 5);
      const ranked = [...slow].sort((a, b) => bad ? a - b : b - a);
      return trace('[' + ranked.slice(0, 2).join(', ') + ']', [2, 'slow = ' + JSON.stringify(slow), 'Keep the boundary value five.'],
        [3, 'ranked = ' + JSON.stringify(ranked), 'Sort the filtered numbers.'], [4, 'positions 0 and 1', 'After ranking, the slice keeps the first two values by stopping before position two.']);
    },
    interview: ['When would you use list.sort()?', 'Use it when the caller wants the same list reordered in place. It returns None, so assigning its result back to the list name loses that reference.'],
    source: 'howto/sorting.html#sorting-basics',
  }),
  lesson(['Default tariff', 8], ['Weekend tariff', 15], {
    id: 'function-scope', level: 'Intermediate', title: 'Keep a function’s working values local',
    concepts: ['parameters', 'keyword arguments', 'scope', 'default values'],
    explain: 'A function can use its own input names each time it runs. Scope means the part of a program where a name is available.',
    guide: [
      'In def quote(base, extra=5), base and extra are parameters, the local names for values passed into the function. With quote(20), the missing extra uses its default of 5. The result is 25.',
      'In quote(20, extra=7), extra=7 is a keyword argument. It names which input should receive 7. The result becomes 27.',
      'A name defined outside the function at the top of the file is global. An old fee there would stay the same even when the caller changed extra.',
    ],
    task: 'Quote a base price of 100 plus the selected fee. A separate global fee belongs to an old contract.',
    code: 'fee = 2\ndef quote(base, extra=5):\n    return base + @edit\nselected = @input\nprint(quote(100, extra=selected))',
    repair: ['fee', 'extra', 'fee resolves to the global value 2. The local parameter extra already contains the caller’s chosen amount.'],
    hint: 'Look at the keyword used by the call and use its parameter name.',
    run: (n, bad) => trace(100 + (bad ? 2 : n),
      [4, 'selected = ' + n, 'The selected fee is independent of the older global fee.'],
      [5, 'base = 100, extra = ' + n, 'The keyword argument overrides the default.'],
      [3, '100 + ' + (bad ? 2 : n), bad ? 'Python finds fee outside the function.' : 'The local extra value is used.']),
    interview: ['Why is a list risky as a default argument?', 'A default is evaluated when the function is defined. Mutating a default list affects later calls. A None default lets the function create a fresh list when needed.'],
    source: 'tutorial/controlflow.html#default-argument-values',
  }),
  lesson(['Invalid field', 'N/A'], ['Valid field', '17'], {
    id: 'exceptions', level: 'Intermediate', title: 'Recover from one specific conversion failure',
    concepts: ['try', 'except', 'ValueError', 'fallback'],
    explain: 'A failed operation can interrupt a program. Python signals the problem with an exception. Catching the specific problem you expect lets the rest of the program continue.',
    guide: [
      'Inside try, int("23") reads 23 successfully. Python skips the matching except section because nothing failed.',
      'int("late") raises ValueError because the text cannot be read as a whole number. The indented lines after except ValueError: provide a backup, called a fallback. Here they send the quantity for review.',
      'Protect only the conversion. A different mistake, such as a misspelled name, should still be visible.',
    ],
    alternatives: ['\'review\''],
    task: 'Read an integer. Print “review” for an invalid quantity because zero is a real stock count.',
    code: 'field = @input\ntry:\n    qty = int(field)\nexcept ValueError:\n    qty = @edit\nprint(qty)',
    repair: ['0', '"review"', 'A zero silently turns missing data into an inventory decision. A separate label lets an operator investigate.'],
    hint: 'Quote the requested review label. Leave valid quantities alone.',
    run(field, bad) {
      const invalid = field === 'N/A';
      const result = invalid ? (bad ? '0' : 'review') : field;
      const steps: Moment[] = [[3, invalid ? 'ValueError' : 'qty = ' + field, invalid ? 'The text has no valid integer representation.' : 'Conversion succeeded. Skip the handler.']];
      if (invalid) steps.push([5, 'qty = ' + result, 'The handler chooses how to represent this failed conversion.']);
      return trace(result, ...steps, [6, result, 'Only a failed conversion uses the fallback. Valid numbers reach print directly.']);
    },
    interview: ['Why does the valid sample pass even before the repair?', 'The handler runs only on failure. Testing a valid value alone misses the faulty fallback.'],
    source: 'tutorial/errors.html#handling-exceptions',
  }),
  lesson(['First export', 'sku\nA2\nC4\n'], ['Second export', 'sku\nK7\nL6\nP9\n'], {
    id: 'file-reading', level: 'Intermediate', title: 'Read a file one line at a time',
    concepts: ['text I/O', 'with', 'context managers', 'iteration', 'StringIO'],
    explain: 'You can read a report one line at a time, skip its heading and count the remaining rows. The exercise uses text in memory, so it needs no access to files on your device.',
    guide: [
      'Text input and output (I/O) means reading and writing text. The import line brings in StringIO, which lets Python read a string like a file. In "ref\\nD3\\n", each \\n starts a new line.',
      'The words with and as give the open stream a name. A context manager handles cleanup when the indented group ends. For this stream it closes the file, even on an error.',
      'next(stream, None) reads one line, here the heading "ref". If there is no line to read, it returns None. Each read moves forward.',
      'Iteration means visiting the remaining lines in order. sum(1 for line in stream) adds one for each row. Only "D3" remains, so the result is 1. The final newline ends that row.',
      'On your computer, open(path, encoding="utf-8") can replace StringIO for a text file saved with UTF-8, a way to store text as bytes.',
    ],
    alternatives: ['next(stream, "")', 'stream.readline()', 'next(stream, False)'],
    task: 'Each export has one header. Print the number of data rows. A final newline ends the last row.',
    code: 'from io import StringIO\nwith StringIO(@input) as stream:\n    @edit\n    count = sum(1 for line in stream)\nprint(count)',
    repair: ['pass', 'next(stream, None)', 'pass does nothing. Reading one line first consumes the header. The None default also handles an empty stream.'],
    hint: 'Advance stream by one record, with None as the default.',
    run(data, bad) {
      const n = data.trimEnd().split('\n').length;
      return trace(n - Number(!bad), [2, 'stream → sku', 'The first unread line is the column name.'],
        [3, bad ? 'stream → sku' : 'stream → first ID', 'Iteration resumes at the current position.'],
        [4, 'count = ' + (bad ? n : n - 1), 'The generator supplies a one for each remaining line.'],
        [5, 'stream.closed = True', 'Each line still unread after the header step contributes one. The count survives closing the stream.']);
    },
    interview: ['When is iterating safer than read()?', 'When a file may be large, line-by-line processing can avoid keeping the entire contents in memory. One very long line can still use substantial memory.'],
    source: 'tutorial/inputoutput.html#reading-and-writing-files',
  }),
  lesson(['North depot', 21], ['South depot', 36], {
    id: 'modules', level: 'Intermediate', title: 'Reuse code from a standard module',
    concepts: ['import', 'module namespace', 'math.ceil', 'math.floor'],
    explain: 'A module is a collection of code you can reuse. Python includes a math module for calculations such as rounding a value to a whole number.',
    guide: [
      'After import math, the dot in math.ceil chooses a function from the names in that module. This group of names is its namespace.',
      'With 47 cartons and 10 places per van, 47 / 10 gives 4.7. math.floor(4.7) rounds down to 4. That leaves 7 cartons behind.',
      'math.ceil(4.7) rounds up to 5. For an exact load such as 40 cartons, both methods give 4 vans.',
    ],
    task: 'Reserve enough vans for a shipment. Each van holds ten cartons and a partly filled van still occupies one slot.',
    code: 'import math\ncartons = @input\nvans = math.@edit(cartons / 10)\nprint(vans)',
    repair: ['floor', 'ceil', 'Rounding down counts only full vans. Rounding up reserves a slot for any remainder.'],
    hint: 'Choose the math function that rounds toward positive infinity.',
    run: (n, bad) => trace(bad ? Math.floor(n / 10) : Math.ceil(n / 10),
      [1, 'math', 'Import the standard module. No package installation is needed.'],
      [2, 'cartons = ' + n, 'The load includes a remainder.'],
      [3, 'cartons / 10 = ' + n / 10, bad ? 'Drop the fractional part of this positive number.' : 'Round up to a whole vehicle.']),
    interview: ['Why prefer import math to importing everything with *?', 'math.ceil shows exactly where ceil came from. Importing every public name can hide another function with the same name.'],
    source: 'tutorial/modules.html',
  }),
  lesson(['Small return', 2], ['Large return', 4], {
    id: 'recursion', level: 'Intermediate', title: 'Count items in nested return boxes',
    concepts: ['recursion', 'base case', 'recursive call', 'return values'],
    explain: 'Recursion means a function calls itself on a smaller version of a problem. Each call waits for the smaller answer. A stopping rule, called the base case, lets the last call answer without calling again.',
    guide: [
      'Imagine a box containing one return and a smaller box. Every smaller box also contains one return, until you find an empty box. With one filled box you count 1 + 0, or 1.',
      'Define count(0) as 0. To solve count(2), put one item aside and ask for count(1). That call waits for count(0). The answers come back as 0, then 1, then 2.',
      'Each unfinished call needs memory. A very long chain can reach Python’s recursion limit. A loop would be simpler for just counting boxes. Recursion is especially useful when each box can contain several smaller boxes.',
    ],
    task: 'The number of filled boxes is known. Each holds one item. Include the final empty box in the walk without counting an item inside it.',
    code: 'def count(boxes):\n    if boxes == 0:\n        return @edit\n    return 1 + count(boxes - 1)\n\nprint(count(@input))',
    repair: ['1', '0', 'An empty box contributes zero. Starting with one at the base adds a phantom return to every answer.'],
    hint: 'Imagine receiving only the last, empty box. How many items could you send back?',
    run: (n, bad) => {
      const steps: Moment[] = [[6, 'count(' + n + ')', 'Call the function with the number of filled boxes.']];
      for (let i = n; i > 0; i--) {
        steps.push([2, 'boxes = ' + i, 'This box has an item. The stopping rule does not apply yet.'],
          [4, '1 + count(' + (i - 1) + ')', 'Keep one item waiting and ask for the smaller count.']);
      }
      const base = bad ? 1 : 0;
      steps.push([2, 'boxes = 0', 'The last box is empty.'], [3, 'return ' + base, bad ? 'This invents an extra item.' : 'Return zero without calling the function again.']);
      for (let i = 1; i <= n; i++) steps.push([4, 'return ' + (base + i), 'Add the waiting item from box ' + i + ' to the smaller answer.']);
      return trace(n + base, ...steps, [6, 'Total = ' + (n + base), 'All calls have returned. Print the final count.']);
    },
    interview: ['What happens if the call uses boxes instead of boxes - 1?', 'For a positive input it keeps asking the same question. It never reaches zero, so Python eventually raises RecursionError.'],
    source: 'tutorial/controlflow.html#defining-functions',
  }),
  lesson(['Local trip', 3], ['Cross-town trip', 7], {
    id: 'lambda', level: 'Intermediate', title: 'Quote a courier fee with a short rule',
    concepts: ['lambda', 'anonymous function', 'expression', 'function argument'],
    explain: 'A lambda expression creates a small function without a def statement. The name before the colon stands for an input. Python returns the value of the expression after the colon when the function is called.',
    guide: [
      'Think of a price desk that takes a distance and a pricing rule. A different rule can use the same desk. The desk calls the rule once with that distance.',
      'In lambda km: km * 3, km stands for the distance. When called with 4, this rule returns 12. Writing the expression supplies the rule. Calling it calculates the fee.',
      'Use a named function when a long calculation would make the rule hard to read. A lambda body is a single expression.',
    ],
    task: 'Pass a price rule to the courier desk. The fee is twice the distance, in whole credits.',
    code: 'def quote(distance, rule):\n    return rule(distance)\n\nkm = @input\nprint(quote(km, lambda d: d @edit 2))',
    repair: ['+', '*', 'Adding two gives a fixed extra charge. Multiplication gives two credits for each kilometre.'],
    hint: 'If the distance doubles, the entire fee should double.',
    run: (n, bad) => trace(bad ? n + 2 : n * 2,
      [1, 'quote is ready', 'Define the desk function. No trip has been priced yet.'],
      [4, 'km = ' + n, 'Read the trip distance.'],
      [5, 'Function supplied', 'Pass the short rule as the second argument to quote.'],
      [2, 'd = ' + n, 'The desk calls the rule with the distance.'],
      [5, bad ? n + ' + 2' : n + ' × 2', bad ? 'This adds just two credits to the distance.' : 'Return twice the distance and print the quote.']),
    interview: ['When is a named def clearer?', 'Use def when the rule needs multiple statements, documentation or reuse across the application. A short local rule can stay close to its caller.'],
    source: 'tutorial/controlflow.html#lambda-expressions',
  }),
  lesson(['Two orders', [2, 4]], ['Next delivery', [3, 1, 5]], {
    id: 'map', level: 'Intermediate', title: 'Convert each carton count to units',
    concepts: ['map()', 'iterator', 'transformation', 'function argument'],
    explain: 'map takes a function and a collection of inputs. It gives you an iterator, a source of results that calculates the next one when asked. Each input gets transformed by the same rule.',
    guide: [
      'A warehouse packs six units in every carton. A function units returning cartons * 6 converts one order. Calling units(2) gives 12.',
      'map(units, [1, 2]) passes the function itself. No parentheses follow units here. list asks for every result, giving [6, 12]. A second list call on that same exhausted iterator gives [].',
    ],
    task: 'Print the individual unit counts in the original order. These cartons each contain four units.',
    code: 'def units(cartons):\n    return cartons @edit 4\n\norders = @input\nconverted = map(units, orders)\nprint(list(converted))',
    repair: ['+', '*', 'The map operation sends each count to units. Fixing that one rule multiplies every carton count by four.'],
    hint: 'Work through one order first. Two cartons must contain eight units.',
    run: (orders, bad) => {
      const values = orders.map(n => bad ? n + 4 : n * 4);
      const steps: Moment[] = orders.map((n, i) => [2, n + ' cartons → ' + values[i] + ' units', 'The list asks map to convert the next count.']);
      return trace('[' + values.join(', ') + ']',
        [4, 'orders = ' + JSON.stringify(orders), 'Each value belongs to a separate order.'],
        [5, 'Iterator ready', 'Set up the transformation. The rule has not run yet.'],
        [6, 'Build the list', 'Request the results from the iterator.'], ...steps,
        [6, values.length + ' converted orders', 'Print one result per order in the original sequence.']);
    },
    interview: ['Does map remove a zero-size order?', 'No. This rule turns zero into zero. Removing an order based on a condition is filtering.'],
    source: 'library/functions.html#map',
  }),
  lesson(['Morning counts', [0, 4, 1]], ['Evening counts', [2, 0, 6]], {
    id: 'filter', level: 'Intermediate', title: 'Keep only orders ready to ship',
    concepts: ['filter()', 'condition', 'predicate', 'iterator'],
    explain: 'filter keeps inputs for which a function answers yes. This yes-or-no function is often called a predicate. The result is an iterator. Asking it for values gives you the original items that passed the check.',
    guide: [
      'A picking desk should skip orders with no items. For an item count n, the question n > 0 is false for zero and true for any positive count.',
      'list(filter(ready, [1, 0, 3])) calls ready for each count. If ready checks for a positive count, the result is [1, 3]. It does not replace those counts with True.',
    ],
    task: 'Select positive counts only. Zero means an order has no stock to send.',
    code: 'def ready(n):\n    return n @edit 0\n\ncounts = @input\nprint(list(filter(ready, counts)))',
    repair: ['>=', '>', 'Including equality keeps the empty orders. A strict comparison drops them and leaves all positive counts unchanged.'],
    hint: 'Test a count exactly equal to zero. Should it reach the shipping desk?',
    run: (counts, bad) => {
      const kept = counts.filter(n => bad ? n >= 0 : n > 0);
      const steps: Moment[] = counts.map(n => [2, 'n = ' + n, (bad || n > 0) ? 'The condition is true. Keep this count.' : 'Zero does not pass. Move to the next count.']);
      return trace('[' + kept.join(', ') + ']', [4, 'Counts received', 'The list includes an empty order.'],
        [5, 'Select orders', 'The list requests all passing values from filter.'], ...steps,
        [5, 'Keep ' + kept.length, 'Print the counts that passed, in their original order.']);
    },
    interview: ['How is filter different from map?', 'Filter selects which original items survive. Map applies a conversion to each item. You can filter out empty orders before calculating units.'],
    source: 'library/functions.html#filter',
  }),
  lesson(['First delivery', [3, 2]], ['Second delivery', [5, 1, 2]], {
    id: 'reduce', level: 'Intermediate', title: 'Roll deliveries into a closing balance',
    concepts: ['functools.reduce()', 'accumulator', 'initial value', 'running total'],
    explain: 'reduce combines items into one answer. It carries a working value, called the accumulator, from one item to the next. An initial value says what to begin with before reading the first item.',
    guide: [
      'A clerk starts with four units and receives two more, then one more. The running count moves from 4 to 6 to 7.',
      'reduce(add, [2, 1], 4) first calls add(4, 2), then add(6, 1). If there are no deliveries the answer is the opening four. Import reduce from Python’s functools module.',
      'For straightforward addition, sum(deliveries, opening) is simpler. A custom combining function helps when each update must use a more complicated rule.',
    ],
    task: 'Open with ten items. Combine all arrivals into one closing count, including the opening stock exactly once.',
    code: 'from functools import reduce\ndef add(total, delivery):\n    return total + delivery\n\narrivals = @input\nprint(reduce(add, arrivals, @edit))',
    repair: ['0', '10', 'Zero counts only the new arrivals. Start with the ten items already on the shelf.'],
    hint: 'What should the answer be on a day with no deliveries?',
    run: (arrivals, bad) => {
      let total = bad ? 0 : 10;
      const steps: Moment[] = [[5, 'arrivals = ' + JSON.stringify(arrivals), 'Read the deliveries in order.'], [6, 'Initial total = ' + total, 'Set the opening stock before combining items.']];
      for (const n of arrivals) {
        const old = total;
        total += n;
        steps.push([3, old + ' + ' + n + ' = ' + total, 'Carry this result into the next call.']);
      }
      return trace(total, ...steps, [6, 'Closing stock = ' + total, 'Print the single accumulated value.']);
    },
    interview: ['Why supply a starting value?', 'It includes the opening stock and defines a result for an empty list. Without a starting value, reduce cannot combine an empty list.'],
    source: 'library/functools.html#functools.reduce',
  }),
  lesson(['Parts order', '"Cable, blue",7'], ['Office order', '"Paper, A4",12'], {
    id: 'csv-files', level: 'Intermediate', title: 'Read a quantity from a supplier file',
    concepts: ['CSV files', 'csv.reader', 'columns', 'quoted fields', 'StringIO'],
    explain: 'A CSV file stores rows of text. Commas usually separate the fields in each row. A field can contain a comma too. A CSV reader understands where a quoted field ends so that it can find the next column correctly.',
    guide: [
      'A supplier sends "Tea, green",4. This row has two fields. The comma between Tea and green belongs to the name. Splitting at every comma would make three pieces.',
      'StringIO lets us use the sample text like an open file. csv.reader reads rows, next takes the first row, and row[1] selects the second field because counting begins at zero. The quantity arrives as text.',
      'For a real UTF-8 file, use with open("orders.csv", newline="", encoding="utf-8") as file: and loop over csv.reader(file) inside the block. Check headers, row lengths and quantities before billing anyone. Our samples each have one valid row and no header.',
    ],
    task: 'Read the second field as a number. Print the quantity without losing your place when the product name contains a comma.',
    code: 'import csv\nfrom io import StringIO\nfile = StringIO(@input)\nrow = next(csv.reader(file))\nprint(@edit)',
    repair: ['len(row)', 'int(row[1])', 'len(row) counts columns. Select the second column and convert its digits to a whole number to get the order quantity.'],
    alternatives: ['int(row[-1])'],
    hint: 'Both rows have the same number of columns. Which field changes the quantity?',
    run: (record, bad) => {
      const qty = Number(record.slice(record.lastIndexOf(',') + 1));
      return trace(bad ? 2 : qty,
        [3, record, 'The example keeps the complete supplier line in a file-like object.'],
        [4, 'Two fields', 'The comma inside the quotes belongs to the name. The following comma separates the quantity.'],
        [5, bad ? 'Column count = 2' : 'Quantity = ' + qty, bad ? 'This counts fields regardless of their contents.' : 'Read the text in the second field and convert it to a number.']);
    },
    interview: ['Why is a missing second field different from a quantity of zero?', 'Zero is a supplied value. A missing field leaves the quantity unknown. Check the row and send an incomplete order for review.'],
    source: 'library/csv.html#csv.reader',
  }),
  lesson(['Dispatch app', 'dispatch'], ['Quotes app', 'quotes'], {
    id: 'virtual-environments', level: 'Intermediate', title: 'Give a shop app its own Python environment',
    concepts: ['virtual environments', 'venv', 'isolation', 'pyvenv.cfg'],
    explain: 'A virtual environment is a folder with a Python interpreter and its own place for installed packages. A package is reusable code. Two apps can use different versions of a package without repeatedly changing each other’s setup.',
    guide: [
      'Imagine giving each counter a separate tool drawer. Python’s venv module prepares the drawer. In a project folder run python3 -m venv .venv on macOS or Linux, or py -3 -m venv .venv on Windows. The -m option runs a module by name.',
      'To use that Python directly, run .venv/bin/python --version on macOS or Linux or .\\.venv\\Scripts\\python.exe --version in Windows PowerShell. You can use this explicit path without activating anything.',
      'The example creates an empty practice environment in a temporary folder. Path joins folder names with /. The configuration file pyvenv.cfg belongs inside the environment. The with block cleans up the temporary folder when the example finishes.',
      'This small example omits pip for speed. A regular venv command normally includes it. A virtual environment separates installed packages. It does not prevent a program from reading files that you can read.',
    ],
    task: 'Find the environment’s configuration file and print the project name and whether the file exists. Use the simulation or run locally with Python 3.12 and its venv module.',
    code: 'from pathlib import Path\nfrom tempfile import TemporaryDirectory\nimport venv\nwith TemporaryDirectory() as temp:\n    base = Path(temp)\n    folder = base / @input\n    venv.EnvBuilder(with_pip=False).create(folder)\n    config = @edit / "pyvenv.cfg"\n    print(folder.name, config.is_file())',
    repair: ['base', 'folder', 'The temporary parent can hold many projects. Only the environment’s own folder contains its pyvenv.cfg.'],
    hint: 'Which folder did you pass to create on the previous line?',
    run: (app, bad) => trace(app + (bad ? ' False' : ' True'),
      [4, 'Temporary workspace', 'Prepare an empty location for this run.'],
      [6, 'Folder = ' + app, 'Build the path for this project.'],
      [7, app + '/pyvenv.cfg', 'Create a Python environment including its configuration file.'],
      [8, bad ? 'pyvenv.cfg' : app + '/pyvenv.cfg', bad ? 'Look one level too high.' : 'Look inside this project’s environment.'],
      [9, bad ? 'Found? No' : 'Found? Yes', 'Print the folder name and the file check before automatic cleanup.']),
    interview: ['How could two projects need different packages even with the same Python version?', 'Their code can depend on different package features. Separate environments let each project install and test the versions it needs.'],
    source: 'library/venv.html',
  }),
  lesson(['Approved release', '2.32.3'], ['Compatibility check', '2.32.4'], {
    id: 'pip', level: 'Intermediate', title: 'Prepare a repeatable package install',
    concepts: ['pip', 'dependencies', 'version pinning', 'virtual environments'],
    explain: 'pip is a tool for installing Python packages. A package your app needs is called a dependency. Pinning a version means asking for one specific release so a teammate can try the same setup.',
    guide: [
      'Run the Python from your project’s virtual environment with -m pip --version to check which installer it uses. For example, .venv/bin/python -m pip --version on macOS or Linux shows the path. On Windows use .\\.venv\\Scripts\\python.exe -m pip --version.',
      'A package requirement such as requests==2.32.3 asks for exactly that version. The two equals signs here are part of pip’s version notation. The >= sign would allow newer releases too.',
      'An installer reads package requirements from a text file when you use python -m pip install -r requirements.txt with your chosen interpreter. The exercise only prints a requirement. The historical versions here illustrate syntax. Review current security guidance before installing any dependency.',
    ],
    task: 'A teammate is reproducing an old test. Generate one line of requirements.txt for the exact recorded release. Nothing will be installed.',
    code: 'version = @input\nrequirement = "requests" + @edit + version\nprint(requirement)',
    repair: ['">="', '"=="', 'A minimum allows a later version. A pin asks pip for the particular release recorded in the test.'],
    hint: 'Use the comparison spelling that allows only one release.',
    run: (version, bad) => trace('requests' + (bad ? '>=' : '==') + version,
      [1, 'Version = ' + version, 'Keep the version as text. It contains more than one dot.'],
      [2, bad ? 'Minimum allowed' : 'Exact match', 'Join the package name, the version rule and the release number.'],
      [3, 'One requirement', bad ? 'Later releases could be selected too.' : 'The text asks for exactly this version. Printing does not install it.']),
    interview: ['Does pinning one package guarantee an identical environment?', 'No. Its dependencies, the operating system and the Python version can differ. Record and check the full dependency set for reproducible builds.'],
    source: 'installing/index.html',
  }),
  lesson(['City desk', 'New Town'], ['Coastal desk', 'Bay & Pier'], {
    id: 'api-requests', level: 'Intermediate', title: 'Request a local forecast for a delivery',
    concepts: ['API requests', 'HTTP GET', 'query parameters', 'urlencode', 'response', 'urllib'],
    explain: 'An API is an agreed way for programs to ask each other for something. A request describes what you want. A response brings back a result. A weather service needs to know which city the driver will visit.',
    guide: [
      'A GET request asks to read data. The text after ? in an address carries named inputs. In ?city=Hill+Road the input is called city and its text is Hill Road.',
      'urlencode prepares text for an address. A space can become +. An ampersand normally separates inputs, so a literal & in a city name must be written as %26. A Request object describes the message without sending it.',
      'The local stand-in below reads the query with parse_qs. That function groups each name’s values into a list. The first [0] value is the city. get supplies a default list when a name is missing. The reply is a simple label.',
      'A real HTTP call also needs a timeout and checks for connection failures, response status and malformed data. This example uses a reserved .invalid address and never opens a connection.',
    ],
    task: 'Send the right input name to the stand-in service. Print the returned label with the original city spelling.',
    code: 'from urllib.parse import urlencode, urlsplit, parse_qs\nfrom urllib.request import Request\n\ndef forecast(request):\n    query = parse_qs(urlsplit(request.full_url).query)\n    return "Forecast for " + query.get("city", ["unknown"])[0]\n\ncity = @input\nquery = urlencode({@edit: city})\nrequest = Request("https://weather.invalid/forecast?" + query)\nprint(forecast(request))',
    repair: ['"town"', '"city"', 'The request can be well formed and still use the wrong input name. The service reads city, so town leaves it without a location.'],
    hint: 'Read the name the service looks for on line six.',
    run: (place, bad) => {
      const field = bad ? 'town' : 'city';
      const query = field + '=' + encodeURIComponent(place).replaceAll('%20', '+');
      return trace('Forecast for ' + (bad ? 'unknown' : place),
        [8, 'city = ' + quote(place), 'Read the location as plain text.'],
        [9, query, 'Encode spaces and any literal ampersand as part of a single input.'],
        [10, 'GET /forecast?' + query, 'Prepare the request. No network connection is opened.'],
        [11, 'Call the local stand-in', 'Hand the request object to the function.'],
        [5, field + ' → ' + place, 'Split the address and decode the query.'],
        [6, bad ? 'city missing' : 'city = ' + place, bad ? 'The contract calls for city. Use the fallback.' : 'Select the first value for the requested field.'],
        [11, 'Print reply', 'Display the text returned by the service.']);
    },
    interview: ['Why test with Bay & Pier in addition to a simple city name?', 'An unencoded ampersand can split one value into two inputs. A simple name would hide that mistake. Check that the service receives the entire value.'],
    source: 'library/urllib.parse.html#urllib.parse.urlencode',
  }),
  lesson(['Repeated digits', 'T-900 T-123'], ['Single ticket', 'T-248'], {
    id: 'regular-expressions', level: 'Intermediate', title: 'Check the whole support ticket code',
    concepts: ['regular expressions', 'regex', 're.fullmatch', 'pattern', 'validation'],
    explain: 'A regular expression is a pattern that describes acceptable text. Use it when many different strings must follow the same format. A support ticket here must start with T- and have exactly three digits after it.',
    guide: [
      'In T-[0-9]{3}, T- stands for those literal characters. [0-9] allows one digit from zero to nine. {3} asks for exactly three of them. T-045 passes and T-45 is too short.',
      'Python’s re module can search for a matching piece or check the whole field. fullmatch returns a match object on success and None if any part of the field fails. The expression is not None gives a yes-or-no result.',
      'A pattern validates shape. It cannot tell whether the ticket exists or whether someone may read it.',
    ],
    task: 'Accept exactly one complete ticket code. Reject two codes pasted into the same field.',
    code: 'import re\nfield = @input\npattern = r"T-[0-9]{3}"\nfound = re.@edit(pattern, field)\nprint(found is not None)',
    repair: ['search', 'fullmatch', 'search can find one valid code inside a longer field. fullmatch requires the entire text to obey the rule.'],
    hint: 'Choose the check that rejects extra text even when the first code looks valid.',
    run: (field, bad) => {
      const ok = bad ? /T-[0-9]{3}/.test(field) : /^T-[0-9]{3}$/.test(field);
      return trace(ok ? 'True' : 'False',
        [2, 'field = ' + quote(field), 'Read the entire field, including spaces.'],
        [3, 'T- and three digits', 'The r prefix keeps backslashes literal in a Python pattern string. This example needs none.'],
        [4, ok ? 'Match' : 'No match', bad ? 'Searching accepts the first matching part.' : 'Check all characters from start to finish.'],
        [5, ok ? 'Valid shape' : 'Reject field', 'Print whether the check returned a match object.']);
    },
    interview: ['Why would a code with the right shape still fail at the support desk?', 'The code may not exist. Check the format first and then look up the ticket with the appropriate permissions.'],
    source: 'library/re.html#re.fullmatch',
  }),
  lesson(['First allocation', 4], ['Recount', 9], {
    id: 'class-state', level: 'Advanced', title: 'Give each object its own stock count',
    concepts: ['class', 'object', '__init__', 'self', 'instance attributes', 'encapsulation'],
    explain: 'A class describes a kind of thing, such as a warehouse bin, including what it remembers and what it can do. Each bin you create is a separate object with its own count.',
    guide: [
      'The line class Bin: starts the description. Calling Bin(2) creates a bin and runs __init__ to give it its starting count. The double underscores are part of this special method name.',
      'A method is a function defined on a class. Its first input here is self, the particular bin receiving the call. self.units is a value kept on that bin, called an instance attribute.',
      'With a = Bin(2) and b = Bin(7), a.receive() makes self refer to a. The instruction self.units += 1 raises its count to 3. The count in b stays at 7.',
      'Grouping the count and the method that updates it is called encapsulation. That method gives you a place to check a delivery before changing the count.',
    ],
    alternatives: ['Bin(units=0)'],
    task: 'A delivery adds one unit to the first warehouse bin. Print both bins to confirm the second one stays empty.',
    code: 'class Bin:\n    def __init__(self, units):\n        self.units = units\n    def receive(self):\n        self.units += 1\nfirst = Bin(@input)\nsecond = @edit\nfirst.receive()\nprint(first.units, second.units)',
    repair: ['first', 'Bin(0)', 'Using first twice gives two names to one bin. Calling the class again creates another bin with its own count.'],
    hint: 'Construct a new bin with an initial quantity of zero.',
    run: (units, bad) => trace((units + 1) + ' ' + (bad ? units + 1 : 0),
      [6, 'first → A', 'Create the first bin.'],
      [3, 'A.units = ' + units, 'The initializer records the count on that object.'],
      [7, bad ? 'second → A' : 'second → B, B.units = 0', bad ? 'No initializer runs a second time.' : 'The empty bin starts separately.'],
      [8, 'self → A', 'Calling first.receive() binds self to the first bin.'],
      [5, 'A.units = ' + (units + 1), 'Only bin A receives the unit. Reading a different bin still gives its original count.']),
    interview: ['Why avoid a shared class attribute for a list of deliveries?', 'All instances could append to the same list. Allocate self.deliveries = [] inside __init__ when each bin needs a separate history.'],
    source: 'tutorial/classes.html#class-and-instance-variables',
  }),
  lesson(['Priority parcel', 5], ['Priority pallet', 11], {
    id: 'inheritance', level: 'Advanced', title: 'Override a method and reuse the base rule',
    concepts: ['inheritance', 'method overriding', 'super()', 'overloading in Python'],
    explain: 'A new shipping plan can reuse an existing plan’s calculation and add its own fee. This reuse is called inheritance.',
    guide: [
      'In class Priority(Shipping), Shipping is the parent class. Priority is the child. Defining fee again in the child changes which version runs for priority orders. This is overriding.',
      'The child can call super().fee(kg) to ask the parent for its price. For 4 kg the parent returns 8. Adding 3 gives a priority price of 11.',
      'Overloading means offering different ways to call the same name. In ordinary Python code, a second def with the same name replaces the first. Use an optional input with a default for a simpler call.',
    ],
    alternatives: ['super().fee(kg=kg)', 'super(Priority, self).fee(kg)'],
    task: 'Priority shipping should cost the ordinary service charge plus three. The base charge is twice the weight.',
    code: 'class Shipping:\n    def fee(self, kg):\n        return kg * 2\nclass Priority(Shipping):\n    def fee(self, kg):\n        return @edit + 3\nplan = Priority()\nprint(plan.fee(@input))',
    repair: ['kg', 'super().fee(kg)', 'Raw weight omits the ordinary rate. Calling the inherited calculation first also keeps the surcharge correct when the base rate changes.'],
    hint: 'Use super() to call the parent fee method with the weight argument.',
    run(kg, bad) {
      const steps: Moment[] = [[7, 'plan → Priority', 'This plan inherits from Shipping.'],
        [8, 'kg = ' + kg, 'Method lookup starts with the Priority implementation.']];
      if (!bad) steps.push([3, 'base = ' + kg * 2, 'The inherited rule doubles the weight.']);
      const fee = (bad ? kg : kg * 2) + 3;
      return trace(fee, ...steps, [6, 'fee = ' + fee, 'Add three once to the amount calculated inside Priority.fee.']);
    },
    interview: ['Can I overload fee by writing two ordinary def fee methods with different argument counts?', 'The second definition normally replaces the first in the class. Use defaults for optional arguments. typing.overload describes call signatures to type checkers and still needs one runtime implementation.'],
    source: 'tutorial/classes.html#inheritance',
  }),
  lesson(['Restock', 8], ['Pickup', 14], {
    id: 'polymorphism', level: 'Advanced', title: 'Ask different services the same question',
    concepts: ['abstraction', 'polymorphism', 'duck typing', 'composition'],
    explain: 'Several services can answer the same request in different ways. Asking each one for a quote lets you compare prices without needing to know how each price was calculated.',
    guide: [
      'The shared request, quote(km), hides the detailed rules. That simple way to ask is an abstraction.',
      'For a 3 km trip, Local().quote(3) returns 4 and Express().quote(3) returns 6. The same method call runs a different rule for each service. This is polymorphism.',
      'A program can combine objects to do a larger job, called composition. Here the comparison uses both services. Each only needs to support quote(km). Relying on that ability is called duck typing.',
      'The loop collects [4, 6]. min gives the cheaper price, 4. max gives the higher price, 6.',
    ],
    task: 'Choose the cheaper delivery quote. Both local and express services must contribute a price.',
    code: 'class Local:\n    def quote(self, km):\n        return km + 1\nclass Express:\n    def quote(self, km):\n        return km * 2\nkm = @input\nservices = [Local(), Express()]\nprices = [s.quote(km) for s in services]\nprint(@edit(prices))',
    repair: ['max', 'min', 'max picks the expensive route. The lowest quoted amount is the minimum of the two results.'],
    hint: 'Choose the built-in function that returns the smallest item.',
    run: (km, bad) => trace(bad ? 2 * km : km + 1,
      [8, 'services = [Local, Express]', 'Keep the objects in one list.'],
      [9, 's → Local', 'Ask the first object for a quote.'],
      [3, 'Local → ' + (km + 1), 'Add the local handling charge.'],
      [6, 'Express → ' + 2 * km, 'The next call uses the express rule.'],
      [10, 'prices = [' + (km + 1) + ', ' + 2 * km + ']', bad ? 'Choose the highest quote.' : 'Choose the cheapest quote.']),
    interview: ['How could a dispatch service support more carriers?', 'Let it hold a list of carrier objects and call quote on each. This is composition. A new carrier can join by supporting the same call and returning a price in the same units.'],
    source: 'glossary.html#term-duck-typing',
  }),
  lesson(['Single pack', 6], ['Trade pack', 13], {
    id: 'annotations', level: 'Advanced', title: 'Describe a record with types',
    concepts: ['type hints', 'dataclass', 'field defaults', 'return annotation'],
    explain: 'A type hint tells readers what kind of value to provide or expect. It can help catch a mistake such as passing text where a calculation needs a number.',
    guide: [
      'In quantity: int, the colon introduces a hint that quantity should be a whole number. The = 250 in unit_cents: int = 250 gives a default price.',
      'The @dataclass line asks Python to build useful methods, including __init__, from these named fields. Order(3) therefore sets quantity to 3 and uses the default price.',
      'In total(order: Order) -> int, the arrow marks the expected result type, called a return annotation. Here 3 cartons at 250 cents give 750. A type-checking tool can inspect the hints before a run. Python does not enforce them automatically.',
    ],
    alternatives: ['order.unit_cents * order.quantity'],
    task: 'Each carton costs 250 cents. Calculate the whole order in cents, including every carton.',
    code: 'from dataclasses import dataclass\n@dataclass\nclass Order:\n    quantity: int\n    unit_cents: int = 250\n\ndef total(order: Order) -> int:\n    return @edit\n\nprint(total(Order(@input)))',
    repair: ['order.unit_cents', 'order.quantity * order.unit_cents', 'Returning the unit price bills only one carton. Read both fields to multiply by the ordered quantity.'],
    hint: 'Multiply the quantity field by the unit_cents field on order.',
    run: (qty, bad) => trace(bad ? 250 : qty * 250, [2, 'Order.__init__', 'The decorator generates an initializer from the declared fields.'],
      [10, 'quantity = ' + qty + ', unit_cents = 250', 'The caller supplies the quantity and keeps the default price.'],
      [8, bad ? '250' : qty + ' × 250', 'Multiplying the per-carton price by the carton count gives the whole order in cents.']),
    interview: ['Does quantity: int reject a string at runtime?', 'No. An annotation alone does not check input at runtime. Validate incoming values before constructing the order.'],
    source: 'library/dataclasses.html',
  }),
  lesson(['Routed jobs', [2, 6, 10]], ['Holding queue', [5, 8, 11]], {
    id: 'generators', level: 'Advanced', title: 'Process a stream without losing its first item',
    concepts: ['yield', 'generators', 'iterators', 'next', 'exhaustion'],
    explain: 'A generator lets you work with one result at a time. It remembers where it paused, so the next request picks up from there.',
    guide: [
      'In def durations, yield sends back a value and pauses the function. Calling durations([3, 4]) gives an iterator, an object that supplies values on demand.',
      'next(stream) asks for the first duration. It adds 1 to 3 and gives 4. Save that 4 if you will need it again.',
      'sum(stream) resumes at the second job, adds 1 to 4 and gets 5. Together the two jobs take 4 + 5 = 9 minutes.',
      'After the last value the iterator is exhausted. A fresh sum on that same stream gives 0 because there is nothing left to read.',
    ],
    alternatives: ['sum(stream) + first', 'sum(stream, first)', 'sum(stream, start=first)'],
    task: 'Report the total time for every job. Each job includes one extra minute for the handoff.',
    code: 'def durations(jobs):\n    for minutes in jobs:\n        yield minutes + 1\nstream = durations(@input)\nfirst = next(stream)\nprint(@edit)',
    repair: ['sum(stream)', 'first + sum(stream)', 'next consumed the first duration. sum only sees what remains, so include the saved first value once.'],
    hint: 'Add the saved first duration to the sum of the remaining stream.',
    run(jobs, bad) {
      const values = jobs.map(m => m + 1);
      const rest = values.slice(1).reduce((a, b) => a + b, 0);
      return trace(rest + (bad ? 0 : values[0]!), [4, 'stream ready', 'Calling durations creates a generator. Its loop has not started yet.'],
        [3, 'yield ' + values[0], 'next asks for one result, suspending the loop here.'],
        [5, 'first = ' + values[0], 'This value has left the stream.'],
        [6, 'sum(stream) = ' + rest, 'sum resumes the generator until the remaining jobs run out.']);
    },
    interview: ['What happens if the input queue is empty?', 'next(stream) raises StopIteration immediately. Use next(stream, 0) here when zero is an appropriate duration for no work.'],
    source: 'tutorial/classes.html#generators',
  }),
  lesson(['One scan', 9], ['Scan batch', 25], {
    id: 'decorators', level: 'Advanced', title: 'Wrap a price rule with a service charge',
    concepts: ['first-class functions', 'closures', 'decorators', 'functools.wraps'],
    explain: 'A decorator lets you add a rule around an existing function. Here the original function calculates a price and an extra rule adds a service fee.',
    guide: [
      'Start with the original cost function. At two cents per scan, cost(4) would give 8 cents before any fee.',
      'Python can pass a function as a value. This is what “first-class functions” means. The line @service above cost has the effect of cost = service(cost). The input fn receives the original function.',
      'service creates a new function named wrapped and returns it. When you later call cost(4), wrapped runs. It remembers fn even after service has finished. This remembered access is a closure.',
      'Inside wrapped, fn(4) gets the original 8 cents. Adding the flat 5 cents gives 13. Adding 5 to the scan count first would charge for nine scans.',
      'The imported helper functools.wraps, used as @wraps(fn), keeps information such as the original function name for people inspecting the code.',
    ],
    alternatives: ['5 + fn(n)', 'fn(n=n) + 5'],
    task: 'Charge two cents per scan, then add a flat five cents once per order.',
    code: 'from functools import wraps\ndef service(fn):\n    @wraps(fn)\n    def wrapped(n):\n        return @edit\n    return wrapped\n\n@service\ndef cost(n):\n    return 2 * n\n\nprint(cost(@input))',
    repair: ['fn(n + 5)', 'fn(n) + 5', 'Adding five before calling the price rule bills five extra scans. Add five cents after calculating the original cost.'],
    hint: 'Call fn with n unchanged, then add the service charge.',
    run: (n, bad) => trace(bad ? (n + 5) * 2 : n * 2 + 5,
      [8, 'cost → wrapped', 'Decoration assigns the returned wrapper to the name cost.'],
      [12, 'n = ' + n, 'The call enters the wrapper.'],
      [10, 'scan cost = ' + 2 * (bad ? n + 5 : n), 'fn still points to the original price rule.'],
      [5, bad ? 'added 5 scans' : 'added 5 cents', 'Adding five outside the call charges five cents once. Adding it inside charges for five extra scans.']),
    interview: ['Why use wraps(fn)?', 'It preserves metadata such as the original name and documentation on the wrapper, which helps debugging and inspection.'],
    source: 'library/functools.html#functools.wraps',
  }),
  lesson(['Small dispatch', [3, 8]], ['Large dispatch', [7, 12]], {
    id: 'multiprocessing', level: 'Advanced', title: 'Collect packing totals from separate processes',
    concepts: ['multiprocessing', 'process isolation', 'ProcessPoolExecutor', 'return values'],
    explain: 'A process is a running program with its own memory. Multiprocessing gives separate processes parts of a job. Think of two packing desks working from copies of one dispatch sheet. A change on a copy does not update the original.',
    guide: [
      'Suppose two orders contain 4 and 6 items. Give each desk its own order and ask it to add one carton. The replies are 5 and 7. The original sheet still says 4 and 6.',
      'In a saved .py file, the __name__ check starts the pool only when you run the file directly. It prevents a worker importing the file from starting more workers. Keep the worker function at the top level so workers can find it.',
      'ProcessPoolExecutor starts up to two workers here. pool.map sends each order to a worker and returns results in input order. The lists travel as copies. The with block closes the pool after the work finishes.',
      'Run this as a file, outside a notebook. Actual worker scheduling can vary. Process setup and copying can cost more than these tiny jobs save.',
    ],
    task: 'Each desk adds one carton to its order. Print the total number of items and cartons using the replies sent back to the main process.',
    code: 'from concurrent.futures import ProcessPoolExecutor\ndef pack(order):\n    order.append(1)\n    return sum(order)\n\nif __name__ == "__main__":\n    orders = [[n] for n in @input]\n    with ProcessPoolExecutor(max_workers=2) as pool:\n        replies = list(pool.map(pack, orders))\n    print(sum(@edit))',
    repair: ['sum(order) for order in orders', 'replies', 'The workers added cartons to copies. Summing the original lists omits both cartons. The returned totals include them.'],
    hint: 'Which list crossed back from the workers after they finished packing?',
    run(values, bad) {
      const totals = values.map(n => n + 1);
      const steps: Moment[] = [[7, 'orders = ' + JSON.stringify(values.map(n => [n])), 'The main process creates one order per desk.'],
        [8, 'Worker limit = 2', 'Each process has its own memory. The trace follows the jobs in input order.']];
      for (const n of values) {
        steps.push([3, 'Worker copy = [' + n + ', 1]', 'A carton goes onto the copy in a worker.'],
          [4, 'Return ' + (n + 1), 'Send this order total back to the main process.']);
      }
      return trace((bad ? values : totals).reduce((a, b) => a + b, 0), ...steps,
        [9, 'replies = ' + JSON.stringify(totals), 'Both worker results are available. The original order lists are unchanged.'],
        [10, bad ? 'Original quantities' : 'Returned totals', bad ? 'The original lists leave out the two cartons.' : 'Each reply already includes its carton.']);
    },
    interview: ['When might separate processes be a poor choice?', 'If each job takes very little computation or needs a large copy of the data, sending the work can take longer than doing it locally. Measure with a realistic batch first.'],
    source: 'library/concurrent.futures.html#processpoolexecutor',
  }),
  lesson(['Receipt', '{"paid": false, "ref": "A2"}'], ['Refund', '{"paid": true, "ref": "R5"}'], {
    id: 'json', level: 'Professional', title: 'Read a JSON payment flag',
    concepts: ['JSON', 'deserialization', 'booleans', 'input validation'],
    explain: 'JSON is a way to send data as text between programs. Before making a decision, read the field inside the message.',
    guide: [
      'For example, the message {"ready": false} still contains text. Testing the whole message with bool would say True because the text is present.',
      'json.loads turns that text into Python values. This decoding is called deserialization. A JSON object becomes a dictionary. The yes or no value false becomes the Python boolean False.',
      'Look up record["ready"] to get False. When you see \\" inside a quoted Python string, the backslash keeps the quote in the message.',
      'Input validation means checking what arrived. Before a real lookup, check that the message parsed, the field exists and it holds a boolean.',
    ],
    alternatives: ['record[\'paid\']', 'record.get("paid")', 'record.get(\'paid\')'],
    task: 'Print the paid flag from a sample response. Both sample documents have been checked for a boolean paid field.',
    code: 'import json\nbody = @input\nrecord = json.loads(body)\nprint(@edit)',
    repair: ['bool(body)', 'record["paid"]', 'The whole response is nonempty even for an unpaid receipt. Check the decoded flag itself.'],
    hint: 'Look up the quoted paid key on record.',
    run(body, bad) {
      const record: { paid: boolean; ref: string } = JSON.parse(body);
      const status = record.paid ? 'True' : 'False';
      return trace(bad ? 'True' : status, [2, 'body → nonempty str', 'The raw response is text, including its punctuation.'],
        [3, 'ref = ' + record.ref + ', paid = ' + status, 'Decoding recovers the boolean value.'],
        [4, bad ? 'bool(body)' : 'record["paid"]', bad ? 'Check whether text arrived.' : 'Read the payment decision.']);
    },
    interview: ['What if the response uses the string "false"?', 'That nonempty string is truthy. Check that the field is a bool and reject a mismatched response before making payment decisions.'],
    source: 'library/json.html#json.loads',
  }),
  lesson(['Morning run', '2026-01-02T06:45:00+05:30'], ['Evening run', '2026-01-02T21:30:00-04:00'], {
    id: 'timestamps', level: 'Professional', title: 'Compare logs across time zones',
    concepts: ['datetime', 'UTC', 'ISO 8601', 'time zones'],
    explain: 'Two logs can show different clock times for the same event. Convert both to one shared time, UTC, to put the events in order.',
    guide: [
      'ISO 8601 is a way to write dates and times. In 2026-05-02T01:15:00+02:00, T separates the date from the clock. The offset +02:00 means this clock runs two hours ahead of UTC.',
      'datetime.fromisoformat reads the text as a date and time. astimezone(timezone.utc) finds the same moment on the UTC clock. Subtracting two hours here crosses midnight.',
      'strftime displays the result. In "%Y-%m-%d %H:%M", the first three fields give year, month and day. The last two give hour and minute. Here the output is 2026-05-01 23:15.',
    ],
    alternatives: ['astimezone(tz=timezone.utc)'],
    task: 'Print the UTC date and minute of each event. Check what happens near midnight.',
    code: 'from datetime import datetime, timezone\nstamp = datetime.fromisoformat(@input)\nutc = stamp.@edit\nprint(utc.strftime("%Y-%m-%d %H:%M"))',
    repair: ['replace(tzinfo=timezone.utc)', 'astimezone(timezone.utc)', 'Replacing the zone label keeps the local clock reading and changes the instant. Converting zones preserves the instant.'],
    hint: 'Call astimezone with the UTC timezone object.',
    run(stamp, bad) {
      const result = (bad ? stamp : new Date(stamp).toISOString()).slice(0, 16).replace('T', ' ');
      return trace(result, [2, 'offset = ' + stamp.slice(-6), 'Read the explicit offset supplied by the service.'],
        [3, 'UTC clock = ' + result, bad ? 'The old clock reading was relabelled.' : 'An offset ahead of UTC is subtracted. An offset behind UTC is added.'],
        [4, result, 'UTC conversion removes the offset from the local clock, including any move across midnight.']);
    },
    interview: ['What if the log omits the UTC offset?', 'Determine the source time zone before converting. A local time during a daylight-saving transition may identify two different instants.'],
    source: 'library/datetime.html#datetime.datetime.astimezone',
  }),
  lesson(['Nearby regions', [4, 9]], ['Remote regions', [7, 12]], {
    id: 'async-await', level: 'Professional', title: 'Wait for two operations and keep both results',
    concepts: ['async def', 'await', 'event loop', 'asyncio.gather'],
    explain: 'When two requests spend time waiting, Python can make progress on one while the other waits. This lets you collect both answers without handling each request from start to finish in turn.',
    guide: [
      'async def defines a function that can pause. Calling read(6) creates a coroutine, a piece of work waiting to run. Its eventual answer here is 6.',
      'asyncio.run(main()) starts the coordinator, called the event loop. The word await lets a function wait for a result. While it waits, the loop can run other ready work.',
      'Here await asyncio.sleep(0) deliberately gives other work a turn. It contacts no outside service.',
      'asyncio.gather(read(6), read(8)) schedules both reads. Awaiting it gives [6, 8] in request order even if the second read finishes first. Their sum is 14.',
    ],
    alternatives: ['counts[0] + counts[1]', 'counts[1] + counts[0]', 'sum(counts, 0)'],
    task: 'Combine item counts from two regions. sleep(0) models yielding to the event loop without contacting a service. Run this example as a script.',
    code: 'import asyncio\nasync def read(n):\n    await asyncio.sleep(0)\n    return n\n\nasync def main():\n    a, b = @input\n    counts = await asyncio.gather(read(a), read(b))\n    print(@edit)\n\nasyncio.run(main())',
    repair: ['counts[0]', 'sum(counts)', 'The first entry belongs to only one region. Sum the two completed counts to include both.'],
    hint: 'Apply the total function to counts after awaiting both operations.',
    run: ([a = 0, b = 0], bad) => trace(bad ? a : a + b,
      [11, 'main scheduled', 'Start an event loop for this script.'],
      [7, 'a = ' + a + ', b = ' + b, 'Unpack the regional counts.'],
      [8, 'two reads scheduled', 'gather arranges both operations before collecting results.'],
      [3, 'reads yield', 'Each sleep allows other scheduled work to run.'],
      [8, 'counts = [' + a + ', ' + b + ']', 'The order follows the arguments, even if completion order varies.'],
      [9, bad ? 'first region' : 'both regions', 'The list contains one count per region. Summing that list covers both regions.']),
    interview: ['Will async make a long calculation faster?', 'A calculation that never yields can block the event loop. Use an appropriate worker or process for substantial CPU work and measure the overhead.'],
    source: 'library/asyncio-task.html#asyncio.gather',
  }),
  lesson(['Desk A', [2, 5]], ['Desk B', [4, 11]], {
    id: 'workers', level: 'Professional', title: 'Collect independent jobs from a thread pool',
    concepts: ['threads', 'ThreadPoolExecutor', 'map', 'shutdown'],
    explain: 'A program can give independent jobs to a limited team of workers. This can save time when one job waits for a file and another can start.',
    guide: [
      'Each path of work inside a running program is a thread. ThreadPoolExecutor creates a pool of reusable threads. max_workers=2 limits the pool to two workers.',
      'pool.map(charge, batch) applies charge to each invoice. For [6, 9], adding one to each gives [7, 10]. list collects the results in the original order, regardless of which worker finished first.',
      'The second charge is at position 1, giving 10. Leaving the with block waits for the jobs and shuts down the pool. This example demonstrates ordering without claiming faster arithmetic.',
    ],
    task: 'Two invoices arrive in a batch. Add one handling unit to each and print the charge for the second invoice.',
    code: 'from concurrent.futures import ThreadPoolExecutor\ndef charge(n):\n    return n + 1\nbatch = @input\nwith ThreadPoolExecutor(max_workers=2) as pool:\n    costs = list(pool.map(charge, batch))\nprint(costs[@edit])',
    repair: ['0', '1', 'Position zero belongs to the first invoice. The second invoice stays at position one regardless of which worker finishes first.'],
    hint: 'Count list positions starting from zero.',
    run: ([a = 0, b = 0], bad) => trace((bad ? a : b) + 1,
      [4, 'batch = [' + a + ', ' + b + ']', 'Each invoice has its own input position.'],
      [5, 'worker limit = 2', 'The executor may use up to two threads.'],
      [6, 'costs = [' + (a + 1) + ', ' + (b + 1) + ']', 'Collect values in the same order as the invoices.'],
      [7, 'index = ' + (bad ? 0 : 1), 'The pool shuts down on leaving with. Position one still holds the charge for the second input.']),
    interview: ['Why return individual results instead of having workers update a shared total?', 'Concurrent reads and writes can lose updates unless coordinated. Returning values lets one caller combine them without shared mutation.'],
    source: 'library/concurrent.futures.html#concurrent.futures.ThreadPoolExecutor',
  }),
  lesson(['Exact minimum', 50], ['Below minimum', 49], {
    id: 'boundary-tests', level: 'Professional', title: 'Prove a boundary with an automated test',
    concepts: ['unit test', 'unittest', 'assertEqual', 'boundary cases', 'regression'],
    explain: 'A unit test checks one small rule automatically. At a cutoff, check the exact value and the nearest value on the other side to catch a rule that excludes the cutoff by mistake.',
    guide: [
      'Suppose a ticket becomes urgent at 10 minutes. A test for 9 expects "normal". A test for 10 expects "urgent". Using > 10 would fail the second test.',
      'The unittest module supplies testing tools. A class based on unittest.TestCase groups checks. In a method whose name starts with test_, self.assertEqual(actual, expected) reports a failure if the values differ.',
      'unittest.main() finds and runs the tests in this script. Run them again after changes to catch a regression, when a rule that used to work breaks.',
    ],
    task: 'Shipping is free from 50 units, including 50 itself. Run both samples. The local script prints one decision and the test runner writes its report separately.',
    code: 'import unittest\ndef shipping(value):\n    return "free" if value @edit 50 else "paid"\n\nclass ShippingTest(unittest.TestCase):\n    def test_minimum(self):\n        self.assertEqual(shipping(50), "free")\n    def test_below(self):\n        self.assertEqual(shipping(49), "paid")\n\nprint(shipping(@input))\nunittest.main()',
    repair: ['>', '>=', 'An exclusive comparison sends exactly 50 to the paid branch. Include equality to satisfy both tests.'],
    hint: 'Use the comparison that includes the stated minimum.',
    run(n, bad) {
      const result = (bad ? n > 50 : n >= 50) ? 'free' : 'paid';
      return trace(result, [11, 'value = ' + n, 'Call the rule with the selected sample.'],
        [3, 'decision = ' + result, 'The comparison decides which label the function returns.'],
        [11, 'stdout = ' + result, 'Print this decision before running the tests.'],
        [12, bad ? '1 of 2 tests failed' : '2 of 2 tests passed', bad ? 'test_minimum expected free at 50. test_below passed.' : 'Both assertions agree with the contract.']);
    },
    interview: ['Why keep a test after fixing a bug?', 'It becomes a regression test. If a later edit reintroduces the strict comparison, the failed assertion identifies the exact input and expected decision.'],
    source: 'library/unittest.html#basic-example',
  }),
  lesson(['Service desk', 3], ['Returns desk', 5], {
    id: 'garbage-collection', level: 'Professional', title: 'Release finished tickets from memory',
    concepts: ['memory management', 'reference counting', 'garbage collection', 'cycles', 'weak references'],
    explain: 'A program needs memory to hold each object it uses. A reference is a way to reach an object. Garbage collection reclaims objects the program can no longer reach. Keeping a ticket on a live list keeps it reachable, even after the customer leaves.',
    guide: [
      'CPython normally counts references and releases an object when that count falls to zero. A ticket that points back to itself forms a cycle. It can have a reference even after the last outside link disappears.',
      'Picture two tickets in a tray. A weak reference is like a tracking slip that lets you ask whether a ticket still exists without keeping it alive. Call the slip with () to get the object, or None if it is gone.',
      'Clear the tray and run gc.collect() to ask Python to look for unreachable cycles. Both slips now return None. If you clear only the slips, both tickets remain in the tray.',
      'The example counts released tickets. The collector can also find unrelated objects, and releasing objects need not immediately reduce the memory reported by the operating system.',
    ],
    task: 'All tickets in this tray have closed. Release the references in the tray and print how many tickets the tracking slips confirm are gone.',
    code: 'import gc, weakref\nclass Ticket:\n    def __init__(self):\n        self.link = self\ntray = [Ticket() for _ in range(@input)]\nslips = [weakref.ref(t) for t in tray]\n@edit.clear()\ngc.collect()\nprint(sum(s() is None for s in slips))',
    repair: ['slips', 'tray', 'Removing the tracking slips destroys the evidence and leaves the tray holding each ticket. Clearing the tray makes the self-linked tickets unreachable.'],
    hint: 'Which list owns the strong references, and which list do you need for the final count?',
    run: (count, bad) => trace(bad ? 0 : count,
      [5, count + ' tickets', 'Create the tickets. Each one points to itself and also has an outside link from the tray.'],
      [6, count + ' weak references', 'The slips can observe the tickets without extending their lifetime.'],
      [7, bad ? 'No slips' : 'Empty tray', bad ? 'The tray still owns the tickets.' : 'Only the cycles remain. No strong reference from outside reaches a ticket.'],
      [8, bad ? 'Still reachable' : 'Unreachable cycles collected', 'The collector can reclaim cycles only after their outside links disappear.'],
      [9, bad ? 'No observations' : count + ' missing objects', bad ? 'An empty collection of slips gives a sum of zero.' : 'Each slip now returns None, contributing one to the count.']),
    interview: ['Why might forcing collection fail to fix a growing service?', 'A long-lived list or cache can still point to old records. Inspect which objects keep those records reachable and set a retention policy. Repeated collection cannot remove objects that remain in use.'],
    source: 'library/gc.html',
  }),
  lesson(['Two tills', 3], ['Longer receipts', 7], {
    id: 'gil', level: 'Professional', title: 'Estimate how two billing threads share Python',
    concepts: ['global interpreter lock', 'GIL', 'threads', 'CPU-bound work', 'CPython 3.12'],
    explain: 'A thread is one path of work inside a process. In a normal CPython 3.12 interpreter, a lock called the GIL lets only one thread run Python bytecode at a time. Bytecode is the set of instructions Python makes from your source.',
    guide: [
      'Imagine two clerks sharing one calculator. Each needs four turns. Even if both are ready, eight turns are needed in total. They can take turns in different orders.',
      'Our model has two threads in one interpreter. Each needs the same number of turns doing only Python calculations. One slot means one thread can run those instructions per turn. The // operator divides into whole groups. Here the division is exact.',
      'A thread waiting for a file can release the lock. Some libraries also release it during calculations done outside Python. Those cases are outside this model, as are separate processes and other interpreter builds.',
    ],
    task: 'Estimate the total turns needed by two equally busy threads in this one interpreter. This is a simplified calculation, not a timing measurement.',
    code: 'threads = 2\nturns_each = @input\nslots = @edit\nwork = threads * turns_each\nprint(work // slots)',
    repair: ['threads', '1', 'The number of threads counts the workers waiting for turns. Only one can run Python bytecode at once in this interpreter.'],
    hint: 'Two workers are ready. How many share the calculator at the same instant?',
    run: (n, bad) => trace(bad ? n : n * 2,
      [1, 'threads = 2', 'Both billing jobs share one interpreter.'],
      [2, 'turns_each = ' + n, 'Each thread needs this many turns without waiting for files or the network.'],
      [3, 'slots = ' + (bad ? 2 : 1), bad ? 'This assumes one simultaneous execution slot per thread.' : 'The GIL gives one thread at a time a turn to execute Python bytecode.'],
      [4, 'work = ' + n * 2, 'Count the turns requested by both threads.'],
      [5, bad ? 'Two slots assumed' : 'One slot shared', bad ? 'Dividing by two assumes both calculations run at once.' : 'All turns use the same slot. The order of turns does not change the total.']),
    interview: ['Does this lock protect a balance check followed by a withdrawal?', 'No. Another thread can change the balance between the check and the update. Protect the whole operation with a suitable lock or use an atomic database transaction.'],
    source: 'glossary.html#term-global-interpreter-lock',
  }),
  lesson(['Small roll', 3], ['Large roll', 6], {
    id: 'bytecode', level: 'Professional', title: 'Inspect the calculation behind a label price',
    concepts: ['CPython execution', 'bytecode', 'compilation', 'dis', 'BINARY_OP'],
    explain: 'CPython translates a function into a code object containing instructions called bytecode. Calling the function runs those instructions with your values. The dis module turns the instructions into names you can inspect.',
    guide: [
      'Suppose a label costs 4 cents. Two labels should cost 8 cents. Read the calculation as three actions. Load the quantity, load 4, then multiply.',
      'In CPython 3.12, dis.get_instructions(price) lets you inspect the function without calling it. Find BINARY_OP, the instruction for an operation on two values. Its argrepr field shows the operator, such as * for multiplication.',
      'next takes the first matching instruction. The sample function has just one such operation. Calling price(2) then supplies the real quantity and returns 8. The two printed fields would read * 8.',
      'Instruction names and layouts depend on the interpreter and version. Use CPython 3.12 for this exercise. A compiler can even calculate fixed expressions in advance.',
    ],
    task: 'Check the price rule by printing the operator found in the compiled function followed by the charge in cents.',
    code: 'import dis\ndef price(units):\n    return units @edit 4\nsteps = dis.get_instructions(price)\nop = next(s for s in steps if s.opname == "BINARY_OP")\nprint(op.argrepr, price(@input))',
    repair: ['+', '*', 'Addition applies a flat increase of four. Multiplication charges four for each unit. Inspect the operator as well as the final amount.'],
    hint: 'Which operation repeats the four-cent charge once per label?',
    run(n, bad) {
      const symbol = bad ? '+' : '*';
      const cents = bad ? n + 4 : n * 4;
      return trace(symbol + ' ' + cents,
        [2, 'price defined', 'The function has compiled instructions. Its body has not yet run.'],
        [4, 'Instruction iterator', 'Ask dis to describe the function’s bytecode.'],
        [5, 'BINARY_OP ' + symbol, 'Read the symbol for the operation on units and 4.'],
        [6, 'units = ' + n, 'Call price with the quantity for this roll.'],
        [3, n + ' ' + symbol + ' 4 = ' + cents, 'Load the argument and the constant, perform the operation and return the charge.'],
        [6, 'Print operator and cents', 'The inspection and the calculation agree on the operator used.']);
    },
    interview: ['Does seeing the expected operator prove the whole price rule is correct?', 'No. The constant could still be wrong. Test known quantities and expected totals, and use instruction inspection only as evidence about how this interpreter translated the code.'],
    source: 'library/dis.html#dis.get_instructions',
  }),
  lesson(['Courier codes', [2, 4, 2, 4]], ['Warehouse codes', [1, 3, 1, 7]], {
    id: 'cache-misses', level: 'Professional', title: 'Avoid recalculating repeated delivery quotes',
    concepts: ['performance optimisation', 'caching', 'lru_cache', 'cache misses', 'measurement'],
    explain: 'Optimisation means improving a measured cost while keeping the answer correct. A cache saves earlier results so a repeated request can reuse one. Count how often the calculation actually runs before deciding whether keeping those results is worth the memory.',
    guide: [
      'A clerk quotes zone 5 three times. Without a saved price, that takes three calculations. With a saved price the first request is a miss and the next two are hits. The calculation runs just once.',
      'The @lru_cache line wraps the quote function. maxsize=4 remembers up to four recent inputs. A size of zero disables storage. When full, this cache drops the least recently used entry to make room.',
      'cache_info().misses counts requests without a saved result. Each sample starts with an empty cache and fits in four entries. This measures repeated work, not elapsed time. For a cheap calculation the lookup itself can cost more than the work saved.',
    ],
    task: 'Keep up to four zone prices in memory. Predict the number of calculations for a single batch, including repeated zones.',
    code: 'from functools import lru_cache\n@lru_cache(maxsize=@edit)\ndef quote(zone):\n    return zone * 50\nfor zone in @input:\n    quote(zone)\nprint(quote.cache_info().misses)',
    repair: ['0', '4', 'With zero slots every request is a miss. Four slots hold all distinct zones in these batches, so repeated zones reuse the earlier quote.'],
    hint: 'How many saved prices can a zero-sized cache keep?',
    run(zones, bad) {
      const saved = new Set<number>();
      const steps: Moment[] = [[2, 'Capacity = ' + (bad ? 0 : 4), 'Start with no saved quotes.']];
      let misses = 0;
      for (const zone of zones) {
        const hit = saved.has(zone);
        steps.push([6, 'Zone ' + zone, hit ? 'Hit. Return the saved price without entering the function.' : 'Miss. Run the price calculation.']);
        if (!hit) {
          misses++;
          if (!bad) saved.add(zone);
          steps.push([4, zone * 50 + ' cents', bad ? 'Return the quote without saving it.' : 'Remember this result for the same zone.']);
        }
      }
      return trace(misses, ...steps, [7, 'misses = ' + misses, 'Each miss caused one calculation in this single-threaded example.']);
    },
    interview: ['What can go wrong if the price list changes during a shift?', 'The same zone can return an outdated price. Clear the cache when rates change or include the rate version in the key. Compare results and timings with a representative workload before adopting the change.'],
    source: 'library/functools.html#functools.lru_cache',
  }),
  lesson(['Spring release', '1.2.0'], ['Summer release', '1.3.0'], {
    id: 'package-version', level: 'Professional', title: 'Check a pricing package before distribution',
    concepts: ['packaging', 'distribution', 'pyproject.toml', 'version', 'wheel', 'tomllib'],
    explain: 'Packaging prepares code for someone else to install. A distribution is the file you share, such as a wheel that an installer can unpack. The project name and version tell the receiving team which release it is getting.',
    guide: [
      'Imagine a sealed parcel with a name and release number on its label. A Python project can put that information in a plain text file called pyproject.toml. Its [project] section can declare name and version.',
      'The sample holds a small part of that file in a string. Triple quotes allow several lines. The f before them inserts the value of release where you see {release}. For release "1.1.0", the version line would read version = "1.1.0".',
      'tomllib.loads turns that text into a dictionary. Read the project section and then its version field. Keep the dots and final zero because a version is text.',
      'For a complete project with a build backend configured, the separately installed build tool can create a source archive and wheel with python -m build. Test the wheel in a clean environment before sharing it. This exercise checks only the label and creates no files.',
    ],
    task: 'Before the warehouse receives a release, print its declared version from the example project metadata.',
    code: 'import tomllib\nrelease = @input\nlabel = f\'\'\'[project]\nname = "desk-quotes"\nversion = "{release}"\n\'\'\'\nproject = tomllib.loads(label)["project"]\nprint(project[@edit])',
    repair: ['"name"', '"version"', 'The name identifies the package across releases. The version field distinguishes the particular release you are preparing.'],
    hint: 'Which field changes when the pricing team releases a new version under the same name?',
    run: (release, bad) => trace(bad ? 'desk-quotes' : release,
      [2, 'release = ' + quote(release), 'Choose the version for this batch.'],
      [3, '[project] metadata', 'Insert the release into the version line of the example project file.'],
      [7, 'name and version', 'Parse the text and open the project section.'],
      [8, bad ? 'Read name' : 'Read version', bad ? 'The name stays the same for both releases.' : 'Print the version string exactly as declared.']),
    interview: ['Can reading the project version confirm that the wheel contains the right code?', 'No. Install the built file in a clean environment, check its installed version, import it and run a known price calculation. That can expose missing files or an old build with a correct-looking label.'],
    source: 'library/tomllib.html#tomllib.loads',
  }),
];

export default {
  topics,
  projects: pythonProjects,
  project: {
    title: 'Build a refund reconciliation report',
    brief: 'A payments team needs one refund total per team. The same refund can arrive twice. Build a report that counts the first valid refund for each ID, ignores empty lines and counts invalid rows for review. Use whole cents to keep money amounts exact.',
    preparation: [
      'Find the line that raises NotImplementedError in refunds.py. It deliberately stops the starter. Replace that line with your own checks at the same indentation.',
      'Each line is a JSON message. The starter skips blanks and catches malformed text. The test area under if __name__ == "__main__": runs when you start the file directly. It uses json.dumps to turn a sample dictionary into text.',
      'Check isinstance(row, dict) before reading fields. This asks whether the decoded row is a dictionary. Even a valid JSON value like 7 fails this check. Increment review once for a bad row and use continue to move on.',
      'Read the three fields with row.get("id"), row.get("team") and row.get("cents"). A missing key gives None. For each label, use isinstance(value, str) and value.strip() to require text with at least one non-space character. Check the type first so Python can skip strip on a missing value.',
      'For money, require type(cents) is int and cents > 0. Python treats True as a kind of integer, so isinstance(True, int) passes. Checking the exact type rejects it.',
      'Only after validation, skip a refund ID already in seen. Record a new one with seen.add(refund_id). Get the existing team total with totals.get(team, 0) and add the new cents. Return the totals and review count after the loop finishes.',
      'Trace one small example first. Two identical valid entries for ID x at 45 cents for Ops and one malformed line should give a total of 45 for Ops and one review. Document the duplicate rule in your README, the short file explaining your project.',
    ],
    filename: 'refunds.py',
    starter: [
      'import json',
      'from io import StringIO',
      '',
      'def reconcile(lines):',
      '    seen, totals, review = set(), {}, 0',
      '    for line in lines:',
      '        if not line.strip():',
      '            continue',
      '        try:',
      '            row = json.loads(line)',
      '        except json.JSONDecodeError:',
      '            review += 1',
      '            continue',
      '        # Validate a dict, nonblank string id and team, and positive integer cents.',
      '        # Count rejected rows, skip repeats and add each new amount to its team.',
      '        raise NotImplementedError("Complete validation and aggregation")',
      '    return totals, review',
      '',
      'if __name__ == "__main__":',
      '    first = json.dumps({"id": "r1", "team": "Web", "cents": 320})',
      '    sample = StringIO("\\n".join([first, first, "bad json"]))',
      '    print(reconcile(sample))',
    ].join('\n'),
    checks: [
      'Run the supplied sample. Expect ({"Web": 320}, 1) with duplicate r1 counted once.',
      'Use a blank line and a malformed line. Expect an empty totals dictionary and one row for review.',
      'Give r2 from Ops a boolean true amount, then a valid 85-cent amount. Expect Ops 85 and one review. Only valid IDs enter seen.',
      'Send r3 for Web at 40 cents and r4 for Web at 55. Expect Web 95 and zero reviews. Add a unittest assertion for this result.',
    ],
    stretch: 'Replace StringIO with a local UTF-8 file in a with block. Add a command-line filename, sort the team keys in the output, and demonstrate the invalid-record tests using only synthetic data.',
  },
} satisfies Track;
