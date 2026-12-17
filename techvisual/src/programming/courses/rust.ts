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
];

export default {
  topics,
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
