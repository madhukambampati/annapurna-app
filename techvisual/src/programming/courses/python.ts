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
  lesson(['Order form', '12'], ['Return form', '4'], {
    id: 'type-conversion', level: 'Beginner', title: 'Convert text to a number',
    concepts: ['str', 'int', 'numeric operators', 'repetition'],
    explain: 'A type tells Python what a value can do. A string (str) is text, even when every character looks like a digit. Multiplying text by two repeats it. Convert a count to a whole number (int) before doing arithmetic.',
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
  lesson(['Morning load', 15], ['Late load', 23], {
    id: 'division', level: 'Beginner', title: 'Separate full boxes from leftovers',
    concepts: ['/', '//', '%', 'precedence'],
    explain: 'Division can answer different questions. / gives a quotient, // rounds that quotient down, and % gives the remainder. Multiplication and division happen before addition unless you use parentheses.',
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
    concepts: ['bool', 'and', 'or', 'not', 'truthiness', 'conditional expression'],
    explain: 'A condition selects an action. Python treats empty text, zero, None (no value) and empty collections as false in a condition. The word not flips the truth value. Use “and” when both checks must pass. Use “or” when either is enough.',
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
  lesson(['Warehouse', 'DEL-204'], ['Storefront', 'PUN-75'], {
    id: 'string-slices', level: 'Beginner', title: 'Read a character or a slice of text',
    concepts: ['strings', 'indexing', 'negative indexes', 'slicing', 'len'],
    explain: 'A string is an ordered sequence of Unicode code points, numbers that represent text elements. A position, or index, starts at zero. A negative index counts back from the end. A slice [start:stop] includes start and stops just before stop. len counts code points.',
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
    explain: 'Strings are immutable. A method such as strip returns a value you can keep, leaving the original text intact. strip removes surrounding whitespace. casefold prepares text for case-insensitive matching. replace substitutes matching text throughout the string.',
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
    explain: 'A delimiter is a character that separates values. split cuts text into a list at a delimiter. join takes strings in order and puts a chosen separator between them. Use this approach when the separator cannot occur inside a value.',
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
    concepts: ['f-strings', 'field width', 'zero padding', 'decimal formatting'],
    explain: 'An f-string places values into text at the braces. A format specification after a colon controls the display. For a decimal integer, d selects decimal notation and a leading zero pads the field with zeros. Formatting leaves the number unchanged.',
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
    explain: 'A while loop repeats while its condition is true. continue skips the rest of one pass. break leaves the loop completely. Move the position forward before a possible continue so the loop cannot get stuck on the same item.',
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
  lesson(['Pickup', ['M3', 'N6']], ['Dispatch', ['X9', 'X4', 'N2']], {
    id: 'list-copy', level: 'Intermediate', title: 'Edit a list without losing the original',
    concepts: ['lists', 'append', 'shallow copy', 'aliasing', 'identity'],
    explain: 'A list is an ordered collection you can change. Assigning it to another name gives both names access to the same object. A shallow copy creates a new outer list containing the same items. This is enough for a list of immutable text labels.',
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
    id: 'tuple-unpacking', level: 'Intermediate', title: 'Give each field of a pair a name',
    concepts: ['tuples', 'unpacking', 'positional order'],
    explain: 'A tuple groups items in a fixed order. Once created, its slots cannot be reassigned. Unpacking assigns an item to each name from left to right. It is useful for a small record whose positions have agreed meanings.',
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
    id: 'sets', level: 'Intermediate', title: 'Count distinct requests',
    concepts: ['sets', 'duplicates', 'membership', 'hashable keys'],
    explain: 'A set keeps distinct values and supports membership checks with in. It uses a hash, a small lookup value computed from each member, to help find items. Use a set when each identifier should count once and you do not need its position.',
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
    concepts: ['dictionary', 'get', 'default values', 'max with key'],
    explain: 'A dictionary maps a key to a value. Its get method can supply a default when a key has no entry yet. Looking up the old count before writing a new count lets one pass summarise a stream of events.',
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
    explain: 'A matrix is a grid with rows and columns. In a list of lists, grid[row][column] follows two indexes. A comprehension builds one value per loop pass. Use it to create independent rows when each row needs its own updates.',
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
    explain: 'A comprehension can keep only items that pass a condition. sorted returns a new list in order, leaving the input alone. Choose descending order when a larger value should appear first.',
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
    explain: 'Scope determines where Python looks for a name. A parameter is local to one function call. A default supplies an argument only when the caller omits it. Keeping a calculation dependent on parameters makes its behaviour easier to test.',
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
    explain: 'An exception signals that an operation could not finish normally. A try block groups the operation that may fail. A matching except block handles that specific failure. Keep the protected block small so unrelated mistakes remain visible.',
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
    explain: 'A file object supplies text a little at a time. A with block closes the resource on exit, even after an exception. StringIO behaves like a text file in memory, so you can practise without touching a disk. For a real UTF-8 file use open(path, encoding="utf-8").',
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
    explain: 'A module groups reusable code under a name. import makes that name available, and a dot selects an item from it. The standard math module includes ceil, which rounds up, and floor, which rounds down.',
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
  lesson(['First allocation', 4], ['Recount', 9], {
    id: 'class-state', level: 'Advanced', title: 'Give each object its own stock count',
    concepts: ['class', 'object', '__init__', 'self', 'instance attributes', 'encapsulation'],
    explain: 'A class describes related data and actions. Calling the class creates an object, and __init__ sets its starting values. Inside a method, self refers to the object receiving the call. Keeping updates inside a method gives you one place to enforce rules. This grouping is called encapsulation.',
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
    explain: 'Inheritance lets a more specific class reuse behaviour from a base class. Overriding defines a replacement method with the same name on the child. In this single-parent example super() lets the replacement ask the parent for its share of the calculation.',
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
    explain: 'An abstraction hides details behind a small agreement. Here every delivery option can quote a price. Polymorphism means the same call can behave differently depending on the object. Python can use an object that supports the expected operation without requiring a shared parent. This is called duck typing.',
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
    explain: 'Type hints document the values a function expects and returns. A static checker can inspect these hints before a program runs. A dataclass uses annotated fields to generate common methods such as __init__, saving you from writing a constructor for every small record.',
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
    explain: 'An iterator supplies values one at a time and remembers its position. A generator function uses yield to hand back a value and pause. Its next request resumes there. This makes it useful for processing large streams without building another list of all the results.',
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
    explain: 'Functions can be passed to other functions as values. A decorator receives a function and returns a replacement. A wrapper is a replacement that calls the original and adds behaviour around it. It remembers the original function after the decorator returns. This retained access is called a closure.',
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
  lesson(['Receipt', '{"paid": false, "ref": "A2"}'], ['Refund', '{"paid": true, "ref": "R5"}'], {
    id: 'json', level: 'Professional', title: 'Read a JSON payment flag',
    concepts: ['JSON', 'deserialization', 'booleans', 'input validation'],
    explain: 'JSON is a text format for exchanging data between applications. Decoding it with json.loads turns a JSON object into a Python dictionary and true or false into a boolean. The delivered string and the values inside it have different meanings.',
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
    explain: 'A timestamp with a UTC offset describes an instant and the local clock reading at that instant. Two services can log the same instant differently. Converting each reading to UTC, the shared reference time, lets an investigator compare events consistently.',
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
    explain: 'A coroutine is a computation that can pause while waiting for a result. async def defines one. await can let the event loop, Python’s coordinator for these operations, run other work. asyncio.gather schedules the supplied coroutines together and collects successful results in input order.',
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
    explain: 'A thread is an independent path of work within one process. A thread pool reuses a limited number of workers. It is useful for overlapping blocking operations such as waiting for files. map provides results in input order. This tiny calculation demonstrates collection order and makes no speed claim.',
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
    explain: 'A unit test checks a small rule in isolation. A test case compares what you expected with what the program actually returned. A boundary is a point where the answer changes. Checking both sides can expose a rule that silently excludes one valid input.',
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
];

export default {
  topics,
  project: {
    title: 'Build a refund reconciliation report',
    brief: 'A payments team receives one JSON record per line. Retried events must never double-count a refund. Complete the Python 3.12 script locally using the standard library. Keep the first valid refund per ID, ignore blank lines, count malformed or invalid records for review and total positive integer cents by team. Use type(cents) is int to reject booleans, which are a subclass of int. Run python3 refunds.py. The starter stops at NotImplementedError until you replace that line. Make all four checks pass and document the duplicate rule in your README.',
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
