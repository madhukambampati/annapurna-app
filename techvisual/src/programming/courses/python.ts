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
  lesson(['Pickup', ['M3', 'N6']], ['Dispatch', ['X9', 'X4', 'N2']], {
    id: 'list-copy', level: 'Intermediate', title: 'Edit a list without losing the original',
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
    id: 'tuple-unpacking', level: 'Intermediate', title: 'Give each field of a pair a name',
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
    id: 'sets', level: 'Intermediate', title: 'Count distinct requests',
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
];

export default {
  topics,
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
