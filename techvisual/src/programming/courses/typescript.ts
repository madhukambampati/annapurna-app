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
];

export default {
  topics,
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
