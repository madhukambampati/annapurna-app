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
];

export default {
  topics,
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
