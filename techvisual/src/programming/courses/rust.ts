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
    explain: 'A numeric type determines what a number can represent. A u32 stores nonnegative whole numbers. An f64 can approximate fractions. Dividing two integers drops any fractional part before the next step runs.',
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
    explain: 'A Boolean value answers a yes or no question. The operator && requires both answers to be true. The operator || accepts either answer. Rust can skip the second check once the first decides the outcome.',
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
    explain: 'A String owns a growable block of text. A string slice, written &str, borrows a view of text. The trim method returns a view without whitespace at the ends. A case conversion can then create a new String without changing the original.',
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
    explain: 'An owned String can grow when it is mutable. String::from copies a string slice into a new owned buffer. push_str copies more text to its end. The input slice stays available because the method only borrows it.',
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
    explain: 'UTF-8 is the encoding Rust uses for strings. A byte is a unit of stored data. One Unicode scalar value can occupy one to four bytes. Counting visible letters is a separate problem because several scalar values can form a single displayed character.',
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
    explain: 'A slice views a continuous part of a sequence without copying it. Rust string slice positions count bytes. Both ends must fall on UTF-8 character boundaries. These route identifiers start with three ASCII letters followed by a dash.',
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
    explain: 'An array holds a fixed number of values of one type. The type [i32; 3] means three signed integers. An index is a position measured from zero, so a sequence of three readings ends at index two.',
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
    explain: 'A nested array can represent a grid. The first index picks a row, then the second picks a value within it. A tuple groups values by position and can mix types. Destructuring gives separate names to its parts.',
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
    explain: 'Loop control decides what happens to the remaining items. continue skips the rest of one iteration. break ends the whole loop. An accumulator holds a running total as successive values arrive.',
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
    explain: 'A vector is a list whose length can change. Its elements share a type. The vec! macro creates a vector from initial values, and mut allows the list to grow. push appends an item while insert places one at a specified position.',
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
    explain: 'A mutable reference gives temporary permission to change a value owned elsewhere. The caller passes &mut and the function writes through the reference with *. A copied integer has its own storage, so changing that copy leaves the original untouched.',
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
    explain: 'A hash map associates a key with a value, like a service name with its incident count. The entry method locates the key. or_insert provides an initial value only when the key is missing, then returns mutable access to its count.',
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
    explain: 'A struct groups related data under field names. An impl block attaches behavior to that type. A method can borrow the particular shipment through &self. An associated function without self can construct a value, often by convention called new.',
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
    explain: 'An enum represents one of several named possibilities. A variant can carry its own data. match selects a branch by pattern and can unpack that data. The compiler checks that every possible variant has a branch.',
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
    explain: 'Option represents a value that might be absent. Some carries a value and None represents absence. Array get returns an Option containing a reference when the index exists. copied turns that borrowed integer into an owned copy.',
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
    explain: 'Result describes a fallible operation. Ok carries its successful value and Err carries a reason for failure. Inside a function that returns a compatible Result, the ? operator extracts a success or returns the error to the caller immediately.',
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
    explain: 'A generic function can work with several types through a type parameter such as T. A trait describes a capability. Writing T: Ord requires a consistent total ordering so the function can compare any two values of this type.',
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
    explain: 'A trait is a contract for behavior. A trait can supply a default method, and a type can supply its own implementation. This lets different types respond to the same operation without inheriting a parent class and its fields.',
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
    explain: 'A lifetime describes where a reference stays valid. A shared lifetime name such as \'a connects borrowed inputs to the returned view. Rust can then prevent the caller from keeping the result after either potential source disappears.',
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
    explain: 'A closure is a callable expression that can use values from its surrounding code. A predicate is a function that answers yes or no. The filter adapter keeps only the items whose predicate returns true.',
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
    explain: 'An iterator delivers items on demand. Adapters such as map describe a transformation that runs as the items are pulled. A consumer such as collect asks for the results and stores them in a new collection.',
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
    explain: 'A module groups related code and controls which names callers can access. Items are private by default. A public function can combine internal details into one operation so callers use the same rule every time.',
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
    explain: 'A buffered reader keeps incoming bytes ready so your program can process them line by line. The BufRead interface works on files and on a Cursor over a small in-memory fixture. Each line can succeed or fail, so even a file that opened successfully may produce a read error.',
    task: 'Count error records, ignoring informational entries. Use the built-in sample log. A real file could supply the same interface via BufReader::new(File::open(path)?).',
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
    explain: 'A thread is an independently scheduled chain of instructions. spawn starts a worker and returns a handle. A move closure takes captured values into the worker, copying simple integers. join waits for the worker to finish and reports whether it panicked.',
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
    explain: 'A channel lets one part of a program send values to another. A receiver can wait for successive messages. After every sender is dropped and queued messages are drained, the receiver iterator finishes.',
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
    explain: 'An automated test runs a function on known inputs and compares the actual value with a business rule. Cargo is Rust’s build and test tool. It discovers functions marked #[test]. A failed assert_eq! causes the test to fail.',
    task: 'Refunds through day 14 qualify. Run this as src/lib.rs in a new cargo new --lib returns_check project with cargo test -- --nocapture. Predict the printed decision and test result.',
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
    brief: 'A depot receives one record per line in the form CODE,units. Each code must contain exactly three uppercase ASCII letters. Units must be positive u32 integers. Reject malformed rows without losing earlier totals. Ignore blank lines. Start with cargo new dispatch_check and replace src/main.rs with the starter. It reads standard input and echoes valid rows. Add a HashMap for totals, count rejected rows, handle overflow with checked_add and print one total per code in alphabetical order followed by rejected=N. Use cargo run --quiet with a sample file redirected to standard input. Add unit tests and run cargo test.',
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
