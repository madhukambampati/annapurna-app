import type { Moment, Topic, Track } from './model';

const api = (path: string) => 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/' + path + '.html';
const spec = (chapter: string) => 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-' + chapter;
const strings = api('lang/String');

type Lesson<T> = Omit<Topic, 'samples' | 'code' | 'run'> & {
  values: [T, T];
  body: string;
  members?: string;
  imports?: string;
  trace: (value: T, broken: boolean) => [result: number | string | boolean, ...steps: Moment[]];
};

// Traces refer to the example body. Member calls are summarized at their call site.
// Include the Java entry point so a learner with a JDK can run the same Main.java.
function lesson<T extends string | number>(entry: Lesson<T>): Topic {
  const { values, body, imports, members, trace, ...metadata } = entry;
  const header = [
    ...(imports ? imports.split('\n') : []),
    'class Main {',
    ...(members ? members.split('\n').map(s => '  ' + s) : []),
    '  public static void main(String[] args) throws Exception {',
  ];
  const lines = body.split('\n');
  return {
    ...metadata,
    samples: [['Case A', JSON.stringify(values[0])], ['Case B', JSON.stringify(values[1])]],
    code: [...header, ...lines.map(s => '    ' + s), '  }', '}'].join('\n'),
    run(index, broken) {
      const [result, ...steps] = trace(values[index]!, broken);
      return {
        steps: steps.map(([line, state, why]) => [header.length + line, state, why]),
        result: String(result),
      };
    },
  };
}

const topics: Topic[] = [
  lesson({
    id: 'division', title: 'Numbers, operators and decimal division', level: 'Beginner',
    concepts: ['int', 'double', 'division', 'numeric promotion'],
    explain: 'Division splits a total into equal shares. The / sign divides. The kinds of numbers you divide determine whether Java keeps a fractional share.',
    guide: [
      'Start reading inside main. The words throws Exception in these workshop examples allow exceptions, signals of a problem, to pass back to the caller. They do not change the arithmetic.',
      'An int is a whole number. With two ints, 9 / 2 gives 4. Java drops the fraction before saving the answer.',
      'A double can hold a fractional number approximately. In 9 / 2.0 the decimal makes Java treat 9 as a double too. This conversion is called numeric promotion.',
      'Now the result is 4.5. Saving the result of 9 / 2 in a double would give 4.0 because the fraction was already lost.',
    ],
    alternatives: ['2d', '2D', '2.0d', '2.0D', '(double) 2', '2.00'],
    task: 'Report the average minutes per support call across two calls. Keep half minutes.',
    values: [7, 11], body: `int minutes = @input;
double average = minutes / @edit;
System.out.println(average);`,
    repair: ['2', '2.0', 'Two integers divide first and discard the fraction. A decimal divisor makes Java convert minutes to double before division.'],
    hint: 'Write the number of calls as a decimal literal.',
    trace: (n, bad) => {
      const avg = bad ? Math.trunc(n / 2).toFixed(1) : String(n / 2);
      return [avg, [1, 'minutes = ' + n, 'Read the whole-minute total.'], [2, 'average = ' + avg, bad ? 'The fractional minute is lost before assignment.' : 'A double operand preserves this half minute.'], [3, avg, 'After division Java prints the stored double, including the decimal point.']];
    },
    interview: ['When is integer division useful?', 'Use it to count complete groups. For positive counts, % gives the leftover items.'],
    source: spec('15.html#jls-15.17.2'),
  }),
  lesson({
    id: 'boolean-logic', title: 'Combine conditions with boolean logic', level: 'Beginner',
    concepts: ['boolean', 'comparison', '&&', '||', 'short-circuiting'],
    explain: 'A boolean is a yes or no value, written true or false. You can combine two comparisons to decide if a quantity is within a permitted range.',
    guide: [
      'Read && as AND. For 8 units, 8 >= 1 and 8 <= 10 are both true, so the combined answer is true.',
      'Read || as OR. Just one true side is enough. With && and || Java skips the second test if the first settles the question. This is called short-circuiting.',
      'In valid ? qty : 0 the value after ? wins if valid is true. Otherwise the value after the colon wins. With 8 valid units this prints 8.',
    ],
    task: 'Approve only quantities from 1 through 10 inclusive. Print the accepted quantity or zero.',
    values: [12, 5], body: `int qty = @input;
boolean valid = qty >= 1 @edit qty <= 10;
System.out.println(valid ? qty : 0);`,
    repair: ['||', '&&', 'With OR, even a quantity above ten passes the first test. AND checks both limits before accepting.'],
    hint: 'Use the two-character operator that needs both comparisons to be true.',
    trace: (n, bad) => [bad || n <= 10 ? n : 0,
      [1, 'qty = ' + n, 'Both samples clear the lower limit.'],
      [2, 'valid = ' + (bad || n <= 10), bad ? 'OR stops after the true first comparison.' : 'AND must compare this quantity with ten.'],
      [3, 'accepted = ' + (bad || n <= 10 ? n : 0), 'The conditional operator picks the value after ? for true and the one after the colon for false.']],
    interview: ['Why test for a missing reference first in x != null && x.isReady()?', 'A false first test skips the call. Calling a method on null would throw an exception.'],
    source: spec('15.html#jls-15.23'),
  }),
  lesson({
    id: 'switch', title: 'Route a status with a switch expression', level: 'Beginner',
    concepts: ['switch', 'case', 'default', 'expression'],
    explain: 'A switch selects an answer by matching a value against a list of choices. It works well when a team has one destination for each ticket code.',
    guide: [
      'An expression produces a value. In a switch expression, Java looks for a matching case. The arrow -> points to the value to use.',
      'For example, a rule written case "P3" -> "later" would send P3 to later. Quoted text must match exactly, including capital letters.',
      'When the rules mention only P1 and P2, the code P3 reaches default. Here that prints review.',
    ],
    alternatives: ['"P" + "1"'],
    task: 'Route tickets marked P1 to on-call staff and P2 to the daytime team. Keep unknown codes in review.',
    values: ['P1', 'P2'], body: `String priority = @input;
String route = switch (priority) {
  case @edit -> "on-call";
  case "P2" -> "daytime";
  default -> "review";
};
System.out.println(route);`,
    repair: ['"p1"', '"P1"', 'The lowercase label misses the uppercase priority, so the default absorbs a critical ticket.'],
    hint: 'Use the exact quoted critical code, including its capital letter.',
    trace: (p, bad) => {
      const out = p === 'P2' ? 'daytime' : bad ? 'review' : 'on-call';
      return [out, [1, 'priority = ' + p, 'Read the ticket code as text.'], [p === 'P2' ? 4 : bad ? 5 : 3, 'route = ' + out, 'Select the matching case or the fallback.'], [7, out, 'The first matching arrow determines the route. If no label matches, the route is review.']];
    },
    interview: ['Does an arrow case need break?', 'No. Only the selected arrow rule runs. Traditional colon cases can fall through.'],
    source: spec('15.html#jls-15.28'),
  }),
  lesson({
    id: 'for-loop', title: 'Repeat work with a counted for loop', level: 'Beginner',
    concepts: ['for', 'increment', 'remainder', 'continue'],
    explain: 'A counted loop repeats work for a series of numbers. A for loop puts the starting point, the test and the update together so you can see how the count moves.',
    guide: [
      'Read the three parts inside for (int i = 1; i <= 3; i++) in order. Start at 1. Run while i is at most 3. Increment with i++ to add one after each turn.',
      'The % sign finds a remainder. For 3 % 2 the remainder is 1. The test != 0 asks whether that remainder differs from zero.',
      'For an odd number, continue skips the rest of that turn and goes to the update. For an even number, count++ adds one to the number of matches.',
      'With checks 1, 2 and 3 only check 2 is even. The final count is 1.',
    ],
    task: 'Count even-numbered quality checks, including the last check when it is even.',
    values: [4, 6], body: `int last = @input;
int count = 0;
for (int i = 1; i @edit last; i++) {
  if (i % 2 != 0) continue;
  count++;
}
System.out.println(count);`,
    repair: ['<', '<=', 'The strict comparison ends the loop one check early. Include the upper bound.'],
    hint: 'Combine less than and equality.',
    trace: (n, bad) => {
      const steps: Moment[] = [[2, 'count = 0', 'Start with no qualifying checks.']];
      let total = 0;
      for (let i = 1; i <= n - Number(bad); i++) {
        if (i % 2) steps.push([4, 'i = ' + i, 'Remainder one means odd. Continue to the counter update.']);
        else steps.push([5, 'i = ' + i + ', count = ' + ++total, 'Remainder zero means this check counts.']);
      }
      return [total, ...steps, [7, String(total), 'The counter increases once per even check visited. Skipped odd checks add nothing.']];
    },
    interview: ['How would break change this loop?', 'At the first odd check, break would leave the whole loop and the result would be zero.'],
    source: spec('14.html#jls-14.14.1'),
  }),
  lesson({
    id: 'string-equality', title: 'String values, the string pool and equality', level: 'Beginner',
    concepts: ['String', 'literals', 'new', 'reference equality', 'equals'],
    explain: 'A String holds text. Two separate objects can contain the same text, so checking the words and checking which object holds them answer different questions.',
    guide: [
      'A reference tells Java which object you mean. For objects, == tests whether two references point to the very same object. This is reference equality.',
      'A literal is text written in quotes. Java shares matching string literals in a pool. The call new String("PAID") makes a separate object.',
      'If label holds that new object, label == "PAID" is false. The call "PAID".equals(label) compares the letters and returns true.',
    ],
    alternatives: ['label.equals("OPEN")', 'java.util.Objects.equals(label, "OPEN")', 'java.util.Objects.equals("OPEN", label)'],
    task: 'Check whether an incoming ticket label contains exactly the text OPEN.',
    values: ['OPEN', 'CLOSED'], body: `String label = new String(@input);
boolean matches = @edit;
System.out.println(matches);`,
    repair: ['label == "OPEN"', '"OPEN".equals(label)', 'The new object has a different identity from the pooled literal. Calling equals compares the characters.'],
    hint: 'Call equals on the quoted target and pass the incoming label.',
    trace: (s, bad) => [!bad && s === 'OPEN',
      [1, 'label → new String("' + s + '")', 'The constructor deliberately creates a separate object.'],
      [2, 'matches = ' + (!bad && s === 'OPEN'), bad ? 'The two references point to different objects.' : 'Compare each character, including case.'],
      [3, String(!bad && s === 'OPEN'), 'A matching label requires exactly the four characters OPEN when equals is used.']],
    interview: ['Why might == seem to work in a small test?', 'Two identical literal strings share their pooled object. Reading the same text from a file can produce a different object.'],
    source: spec('15.html#jls-15.21.3'),
  }),
  lesson({
    id: 'string-methods', title: 'Clean text without losing the original', level: 'Beginner',
    concepts: ['immutability', 'strip', 'replace', 'toUpperCase', 'Locale.ROOT'],
    explain: 'Cleaning a product code often means keeping the original text for later checks. A Java String cannot change after creation. This property is called immutability.',
    guide: [
      'Call strip() on " qa-3 " to remove both outside spaces. It gives "qa-3" and leaves the original available.',
      'Single quotes enclose one character. The call replace(\'-\', \'_\') changes each dash in the returned text to an underscore, giving "qa_3".',
      'The dots let the next method act on the last result. Call toUpperCase with java.util.Locale.ROOT for language-neutral capitalisation. The new code is QA_3.',
    ],
    alternatives: ['raw.strip().replace(\'-\', \'_\').toUpperCase(java.util.Locale.ROOT)'],
    task: 'Turn an imported product code into uppercase, remove surrounding whitespace and replace the dash with an underscore.',
    values: [' tx-7 ', ' ce-42 '], body: `String raw = @input;
String clean = raw.strip().replace('-', '_');
String key = @edit;
System.out.println(key);`,
    repair: ['raw.toUpperCase(java.util.Locale.ROOT)', 'clean.toUpperCase(java.util.Locale.ROOT)', 'Using raw skips both cleanup steps. Uppercase the returned clean value with a language-neutral locale.'],
    hint: 'Keep the uppercase call and use the variable holding the cleaned text.',
    trace: (s, bad) => {
      const clean = s.trim().replace('-', '_'), key = (bad ? s : clean).toUpperCase();
      return [key, [1, 'raw = "' + s + '"', 'The imported spaces are part of the text.'], [2, 'clean = "' + clean + '"', 'strip removes outside whitespace. replace changes the separator.'], [3, 'key = "' + key + '"', bad ? 'The original input still contains the dash.' : 'Uppercase the cleaned product code.'], [4, key, 'The original string retains its whitespace. Only the cleaned copy has the new separator.']];
    },
    interview: ['Does calling raw.strip() by itself update raw?', 'No. Assign the returned string or chain another operation to use its value.'],
    source: strings,
  }),
  lesson({
    id: 'substring', title: 'Find a separator and extract a substring', level: 'Beginner',
    concepts: ['indexOf', 'substring', 'length', 'UTF-16 positions'],
    explain: 'A substring is part of a longer piece of text. Use a separator such as a slash to find where the part you need ends.',
    guide: [
      'Java starts counting positions at zero. In "LAK/81" the L is at 0, the K at 2 and code.indexOf(\'/\') returns 3.',
      'The start position is included. The end is where copying stops. The call code.substring(0, 3) gives LAK.',
      'length() counts the units Java uses to store text, called UTF-16 code units. LAK uses three units. A single visible symbol can use more than one.',
    ],
    alternatives: ['code.indexOf(\'/\')', 'code.indexOf("/")'],
    task: 'Extract the warehouse prefix before the first slash. The two valid inputs have different prefix lengths.',
    values: ['IN/452', 'SEA/301'], body: `String code = @input;
int slash = code.indexOf('/');
String site = code.substring(0, @edit);
System.out.println(site);`,
    repair: ['slash + 1', 'slash', 'The second index is excluded. Adding one includes the slash in the result.'],
    hint: 'Stop at the index of the delimiter.',
    trace: (s, bad) => {
      const slash = s.indexOf('/'), out = s.slice(0, slash + Number(bad));
      return [out, [2, 'slash = ' + slash, 'Find the first slash from position zero.'], [3, 'site = ' + out, 'Take characters up to the exclusive end.'], [4, out, 'The character at the exclusive end position is the first character omitted.']];
    },
    interview: ['What if there is no slash?', 'indexOf returns -1. Check for a negative index before calling substring or the corrected code will throw.'],
    source: strings,
  }),
  lesson({
    id: 'string-builder', title: 'Build a message from several parts', level: 'Beginner',
    concepts: ['StringBuilder', 'append', 'toString', 'snapshot'],
    explain: 'A StringBuilder lets you assemble a message a piece at a time. You can save a copy midway and keep adding to the message without changing that copy.',
    guide: [
      'Start with a builder containing "Job " and call append(52). Its contents become Job 52.',
      'Calling toString() gives a String snapshot of what is there now. Save it before adding any more text.',
      'After append(" sent"), a new snapshot reads Job 52 sent. The earlier one still reads Job 52.',
    ],
    alternatives: ['String.valueOf(log)', 'log'],
    task: 'Include both the ticket number and the status in a support log message.',
    values: [103, 308], body: `int id = @input;
StringBuilder log = new StringBuilder("Ticket ");
log.append(id);
String early = log.toString();
log.append(" closed");
System.out.println(@edit);`,
    repair: ['early', 'log.toString()', 'The earlier snapshot cannot change when the builder grows. Take a fresh snapshot after appending the status.'],
    hint: 'Call toString on the completed builder.',
    trace: (n, bad) => {
      const early = 'Ticket ' + n, full = early + ' closed';
      return [bad ? early : full, [3, early, 'Append converts the number into text.'], [4, 'early = ' + early, 'Freeze a string snapshot.'], [5, 'log = ' + full, 'Only the builder changes.'], [6, bad ? early : full, 'Only a snapshot taken after the final append can include closed.']];
    },
    interview: ['When might StringBuffer matter?', 'Its operations are synchronized for shared access. A sequence of operations can still require a lock. Prefer a local StringBuilder when one thread builds the message.'],
    source: api('lang/StringBuilder'),
  }),
  lesson({
    id: 'arrays', title: 'Read and update an array slot', level: 'Beginner',
    concepts: ['int[]', 'indices', 'length', 'assignment'],
    explain: 'An array holds a fixed number of items in order. A position, called an index, lets you read or update just one item.',
    guide: [
      'int[] means an array of whole numbers. With int[] stock = {2, 6, 9}, stock[0] reads 2 because the first index is 0.',
      'The length is 3, so stock.length - 1 is 2, the last index.',
      'In stock[2] += 4 the += sign adds 4 to that slot and saves the result there. The three values are now 2, 6 and 13.',
    ],
    alternatives: ['shelves.length + (-1)'],
    task: 'Add incoming stock to the final shelf without assuming how many shelves there are.',
    values: [3, 8], body: `int incoming = @input;
int[] shelves = {4, 7, 10};
int index = @edit;
shelves[index] += incoming;
System.out.println(shelves[2]);`,
    repair: ['0', 'shelves.length - 1', 'Index zero updates the first shelf. The last valid position is one less than the slot count.'],
    hint: 'Subtract one from the length field on shelves.',
    trace: (n, bad) => [bad ? 10 : 10 + n, [2, '[4, 7, 10]', 'Create three numbered slots.'], [3, 'index = ' + (bad ? 0 : 2), 'Select the destination slot.'], [4, bad ? '[' + (4 + n) + ', 7, 10]' : '[4, 7, ' + (10 + n) + ']', 'Read the old number, add the delivery and write it back.'], [5, String(bad ? 10 : 10 + n), 'Only the last slot determines the printed stock, even if another shelf changed.']],
    interview: ['What happens at index shelves.length?', 'Java throws ArrayIndexOutOfBoundsException. An empty array has no valid index.'],
    source: spec('10.html#jls-10.4'),
  }),
  lesson({
    id: 'matrices', title: 'Work with rows and columns', level: 'Beginner',
    concepts: ['two-dimensional arrays', 'jagged rows', 'enhanced for'],
    explain: 'A table stores values in rows and columns. Java models this with an array of rows. Each row is itself an array and can have its own length.',
    guide: [
      'Two pairs of brackets in int[][] mean two dimensions. In {{3}, {2, 5}}, row 0 has one entry and row 1 has two. Uneven rows are called jagged rows.',
      'Choose the row first. Here rooms[1] selects {2, 5}, and rooms[1][0] reads its first value, 2.',
      'In for (int seats : rooms[1]), read the colon as “in”. This enhanced for loop gives seats the values 2 and then 5. Adding them to a total starting at 0 gives 7.',
    ],
    task: 'Total all bookings in the second room. The first room has fewer time slots.',
    values: [3, 7], body: `int[][] rooms = {{2, 1}, {1, @input, 4}};
int total = 0;
for (int seats : rooms[@edit]) {
  total += seats;
}
System.out.println(total);`,
    repair: ['0', '1', 'The outer index selects a room. Index zero chooses the first room and misses all three entries in the second.'],
    hint: 'Count room rows from zero.',
    trace: (n, bad) => {
      const row = bad ? [2, 1] : [1, n, 4];
      let total = 0;
      const steps: Moment[] = [[3, 'room = [' + row.join(', ') + ']', 'Choose the requested row.']];
      for (const seats of row) steps.push([4, 'total = ' + (total += seats), 'Add ' + seats + ' booked seats from this slot.']);
      return [total, ...steps, [6, String(total), 'The total includes all seats in the selected room, even if other rooms have fewer slots.']];
    },
    interview: ['Which length controls the inner loop?', 'Use rooms[r].length for an existing row r. rooms.length counts rows.'],
    source: spec('10.html#jls-10.6'),
  }),
  lesson({
    id: 'constructors', title: 'Give each object its starting state', level: 'Intermediate',
    concepts: ['class', 'instance field', 'constructor', 'this'],
    explain: 'A constructor sets the starting values of a new object. It runs when you use new. In a shipment app, this is where a parcel can remember its weight.',
    guide: [
      'The constructor has the same name as the class and no return type. Calling new Shipment(200) gives its input, called a parameter, the value 200.',
      'The parameter grams and the object’s own storage, the instance field grams, have the same name. Inside this constructor, grams alone means the input.',
      'Read this.grams as “the weight on this object”. After this.grams = grams the object still holds 200 when the constructor finishes.',
    ],
    task: 'Create a shipment that remembers its own weight in grams.',
    members: `static class Shipment {
  int grams;
  Shipment(int grams) { @edit = grams; }
}`,
    values: [450, 725], body: `int weight = @input;
Shipment box = new Shipment(weight);
System.out.println(box.grams);`,
    repair: ['grams', 'this.grams', 'The bare name on both sides assigns the parameter to itself. The instance field stays at its initial zero.'],
    hint: 'Qualify the destination field with the current object.',
    trace: (n, bad) => [bad ? 0 : n, [1, 'weight = ' + n, 'Prepare a constructor argument.'], [2, 'box.grams = ' + (bad ? 0 : n), bad ? 'The field was never assigned.' : 'The constructor writes this shipment’s field.'], [3, String(bad ? 0 : n), 'The printed value comes from the field after the constructor parameter has gone out of scope.']],
    interview: ['Does every class get a no-argument constructor?', 'For a normal class Java supplies a default constructor only if you declare no constructors. This Shipment requires an int.'],
    source: spec('8.html#jls-8.8'),
  }),
  lesson({
    id: 'static-fields', title: 'Separate shared and per-object data', level: 'Intermediate',
    concepts: ['static', 'class field', 'instance field', 'initialization'],
    explain: 'Sometimes you need both a count for each batch and a running count for all batches. A field is a named value on an object or a class.',
    guide: [
      'Initialisation sets a starting value. Java gives an int field a starting value of zero if none is specified here.',
      'An instance field belongs to one object. With new Upload(2) and new Upload(5), the two files fields hold 2 and 5 separately.',
      'A static field belongs to the class and is shared here. Each constructor adds its own batch with +=, so Upload.total goes from 0 to 2 to 7.',
    ],
    task: 'Two uploaders have finished different batches. Print the combined total from this run.',
    members: `static class Upload {
  static int total;
  int files;
  Upload(int n) { files = n; total += n; }
}`,
    values: [4, 6], body: `Upload first = new Upload(3);
Upload last = new Upload(@input);
System.out.println(@edit);`,
    repair: ['last.files', 'Upload.total', 'The final object holds only its own batch size. Read the class field shared across both uploads.'],
    hint: 'Use the class name followed by its shared counter.',
    trace: (n, bad) => [bad ? n : n + 3, [1, 'first.files = 3, total = 3', 'The shared count starts at zero for each new program run.'], [2, 'last.files = ' + n + ', total = ' + (n + 3), 'Add to the same class field.'], [3, String(bad ? n : n + 3), 'The class field counts three more files than the final batch alone.']],
    interview: ['Is a static counter thread-safe?', 'No. Simultaneous updates need coordination. This example runs in a single thread.'],
    source: spec('8.html#jls-8.3.1.1'),
  }),
  lesson({
    id: 'encapsulation', title: 'Protect a balance with encapsulation', level: 'Intermediate',
    concepts: ['private', 'public methods', 'invariants', 'validation'],
    explain: 'Encapsulation means keeping data together with the actions that control it. A wallet can check a payment before changing the balance.',
    guide: [
      'The private field balance keeps the amount inside Wallet. Other code uses public methods such as pay and remaining to work with the wallet.',
      'Validation means checking a request first. The test n > 0 && n <= balance requires a positive amount that the wallet can afford.',
      'The instruction balance -= n subtracts the amount and saves the result. Starting at 100, a payment of 25 leaves 75. A later request for 80 leaves 75 unchanged.',
      'An invariant is a rule that must always hold. Here the wallet must never go below zero.',
    ],
    alternatives: ['n <= balance && n > 0', 'n >= 1 && n <= balance', 'n <= balance && n >= 1', '0 < n && n <= balance', 'n > 0 && balance >= n', 'balance >= n && n > 0'],
    task: 'Reject zero, negative and unaffordable withdrawals. Negative requests must never increase a balance.',
    members: `static class Wallet {
  private int balance = 100;
  public void pay(int n) {
    if (@edit) balance -= n;
  }
  public int remaining() { return balance; }
}`,
    values: [-20, 35], body: `Wallet wallet = new Wallet();
wallet.pay(@input);
System.out.println(wallet.remaining());`,
    repair: ['n <= balance', 'n > 0 && n <= balance', 'A negative number passes the upper limit. Subtracting it adds money. Require a positive amount as well.'],
    hint: 'Check positivity before the existing check and join the tests with AND.',
    trace: (n, bad) => {
      const accepted = (bad || n > 0) && n <= 100, left = accepted ? 100 - n : 100;
      return [left, [1, 'balance = 100', 'Start with one hundred units.'], [2, 'pay(' + n + ')', accepted ? 'The guard accepts this amount and subtracts it.' : 'The guard refuses this amount.'], [3, 'balance = ' + left, 'The public method returns the balance left after the withdrawal check.']];
    },
    interview: ['Why avoid a public balance setter?', 'A caller could assign an invalid balance without going through the payment checks. Validate meaningful operations instead.'],
    source: spec('6.html#jls-6.6'),
  }),
  lesson({
    id: 'method-overloading', title: 'Method overloading with different arguments', level: 'Intermediate',
    concepts: ['method overloading', 'signature', 'compile time', 'parameters'],
    explain: 'Overloading means giving several methods the same name but different lists of inputs. This lets one pricing method handle a basic order and another include packaging.',
    guide: [
      'A parameter names an input in the method definition. An argument is the actual value you supply in a call.',
      'For these methods, the name and the ordered input types form the signature. The compiler checks the code before it runs. This is called compile time.',
      'With one number, quote(30) selects quote(int) and gives 30. The comma in quote(30, 4) supplies a second number, selecting quote(int, int). The bill is 34.',
    ],
    alternatives: ['base, +5'],
    task: 'Include a packaging charge of five units by calling the two-argument overload of quote.',
    members: `static int quote(int base) { return base; }
static int quote(int base, int pack) {
  return base + pack;
}`,
    values: [15, 21], body: `int base = @input;
int bill = quote(@edit);
System.out.println(bill);`,
    repair: ['base', 'base, 5', 'One argument selects the base-only overload. Passing the second int selects the version that adds packaging.'],
    hint: 'Pass the base variable and the packaging amount separated by a comma.',
    trace: (n, bad) => [n + (bad ? 0 : 5), [1, 'base = ' + n, 'Supply the quoted price.'], [2, bad ? 'quote(int)' : 'quote(int, int)', bad ? 'Return the original price unchanged.' : 'Add the packaging charge to the price.'], [3, 'bill = ' + (n + (bad ? 0 : 5)), 'Only the two-argument overload adds the five-unit fee.']],
    interview: ['Can two overloads differ only in return type?', 'No. The method signature must differ. A different number or type of parameters works here.'],
    source: spec('8.html#jls-8.4.9'),
  }),
  lesson({
    id: 'inheritance', title: 'Reuse behaviour through inheritance', level: 'Intermediate',
    concepts: ['extends', 'super', 'subclass', 'base class'],
    explain: 'Inheritance lets a more specialised class reuse work done by a more general one. A chilled shipment can use the same distance charge as an ordinary shipment.',
    guide: [
      'Shipping is the parent, or base class. Chilled extends Shipping makes Chilled a child class, also called a subclass.',
      'The parent method rate multiplies kilometres by two. For 6 km, calling super.rate(6) asks the parent for the regular charge, 12.',
      'The child method adds the cooling charge of 3. The total for 6 km is 15.',
    ],
    alternatives: ['rate(km)', 'this.rate(km)'],
    task: 'A chilled order pays the regular delivery charge plus a three-unit cooling fee.',
    members: `static class Shipping {
  int rate(int km) { return km * 2; }
}
static class Chilled extends Shipping {
  int total(int km) { return @edit + 3; }
}`,
    values: [5, 8], body: `int distance = @input;
Chilled order = new Chilled();
System.out.println(order.total(distance));`,
    repair: ['km', 'super.rate(km)', 'The distance is not a price. Reuse the inherited calculation before adding the fee.'],
    hint: 'Call rate on the parent with km as the argument.',
    trace: (n, bad) => [n * (bad ? 1 : 2) + 3, [1, 'distance = ' + n, 'Read kilometres.'], [2, 'order → Chilled', 'Construct a specialized shipping option.'], [3, 'base = ' + n * (bad ? 1 : 2), bad ? 'The code adds three directly to the distance.' : 'The parent doubles the distance, then total adds three.']],
    interview: ['When might composition be better?', 'When an order has a shipping policy that can change, store that policy as a field. Subclassing describes a stable is-a relationship.'],
    source: spec('8.html#jls-8.1.4'),
  }),
  lesson({
    id: 'method-overriding', title: 'Method overriding for a specific customer', level: 'Intermediate',
    concepts: ['method overriding', '@Override', 'polymorphism', 'runtime dispatch'],
    explain: 'Overriding lets a child class change how it performs an action it inherits. The caller can make the same request to different plans and get different behaviour.',
    guide: [
      'Both Plan and its child Premium define points(int orders). The @Override marker asks Java to check that the child method really replaces an inherited one.',
      'A Plan variable can refer to a Premium object. Java picks the method using the actual object when the call runs. This choice is called runtime dispatch.',
      'For 4 orders a regular plan returns 4 points and a premium plan returns 8. One call taking different forms like this is polymorphism.',
    ],
    task: 'Keep the variable declared as Plan but apply double points using its Premium subclass.',
    members: `static class Plan {
  int points(int orders) { return orders; }
}
static class Premium extends Plan {
  @Override int points(int orders) {
    return orders * 2;
  }
}`,
    values: [3, 7], body: `Plan plan = new @edit();
int points = plan.points(@input);
System.out.println(points);`,
    repair: ['Plan', 'Premium', 'A plain Plan uses the parent method. Construct the specialized object to run the override.'],
    hint: 'Change only the class named after new.',
    trace: (n, bad) => [n * (bad ? 1 : 2), [1, bad ? 'plan → Plan' : 'plan → Premium', 'The declared type permits either of these objects.'], [2, bad ? 'Plan.points' : 'Premium.points', 'The actual object selects which implementation receives ' + n + ' orders.'], [3, 'points = ' + n * (bad ? 1 : 2), 'The base plan returns one point per order and the premium implementation doubles it.']],
    interview: ['How does this compare with overloading?', 'Overload selection uses the parameter list at compile time. The receiver object then determines which override of the chosen instance method runs.'],
    source: spec('8.html#jls-8.4.8.1'),
  }),
  lesson({
    id: 'abstraction', title: 'Share a process with an abstract class', level: 'Intermediate',
    concepts: ['abstraction', 'abstract class', 'abstract method', 'concrete subclass'],
    explain: 'Abstraction lets you use an operation without knowing every detail behind it. An invoice can define how to total a bill while leaving the exact tax rule to each kind of receipt.',
    guide: [
      'An abstract class can contain finished code and unfinished steps. You cannot create an Invoice directly here.',
      'The abstract method tax has no body. Receipt fills it in, making Receipt a concrete subclass, one you can create with new.',
      'A receipt priced at 80 reuses the parent’s total method. Its own tax method divides 80 by 10 to get 8, so the total is 88.',
    ],
    alternatives: ['this.tax(price)'],
    task: 'A receipt must use its tax calculation while reusing the shared invoice total.',
    members: `abstract static class Invoice {
  abstract int tax(int price);
  int total(int price) { return price + @edit; }
}
static class Receipt extends Invoice {
  @Override int tax(int price) { return price / 10; }
}`,
    values: [100, 240], body: `Invoice receipt = new Receipt();
int price = @input;
System.out.println(receipt.total(price));`,
    repair: ['0', 'tax(price)', 'A fixed zero bypasses the step supplied by Receipt. Call the abstract method through the current object.'],
    hint: 'Use the tax method with the price parameter.',
    trace: (n, bad) => [n + (bad ? 0 : n / 10), [1, 'receipt → Receipt', 'Only the concrete subclass can be constructed here.'], [2, 'price = ' + n, 'Both samples divide evenly by ten.'], [3, 'tax = ' + (bad ? 0 : n / 10), bad ? 'The fixed zero omits tax.' : 'total adds the result of Receipt.tax to the price.']],
    interview: ['Can you construct an abstract class directly?', 'No. A concrete subclass must supply all remaining abstract methods before you can create it.'],
    source: spec('8.html#jls-8.1.1.1'),
  }),
  lesson({
    id: 'interfaces', title: 'Connect interchangeable services with an interface', level: 'Intermediate',
    concepts: ['interface', 'implements', 'contract', 'format'],
    explain: 'An interface is a promise about which operations an object provides. Code that needs a message can ask for it without knowing how each channel formats the text.',
    guide: [
      'The contract here is one method, format. It takes an integer and must return a String. The word implements tells Java that a class promises to meet that contract.',
      'A Channel variable can hold either an Email or an Sms object. The chosen object supplies the method.',
      'For ticket 52, channel.format(52) returns Email 52 with an Email object and SMS 52 with an Sms object. Both only produce text.',
    ],
    task: 'Use the SMS formatter for this delivery queue. Only format text locally, without sending a message.',
    members: `interface Channel { String format(int id); }
static class Email implements Channel {
  public String format(int id) { return "Email " + id; }
}
static class Sms implements Channel {
  public String format(int id) { return "SMS " + id; }
}`,
    values: [41, 78], body: `Channel channel = new @edit();
String preview = channel.format(@input);
System.out.println(preview);`,
    repair: ['Email', 'Sms', 'Both implementations satisfy the interface. Only Sms supplies the required prefix.'],
    hint: 'Match the spelling and capitalization of the SMS class declaration.',
    trace: (n, bad) => {
      const name = bad ? 'Email' : 'Sms', result = (bad ? 'Email ' : 'SMS ') + n;
      return [result, [1, 'channel → ' + name, 'Select an implementation of Channel.'], [2, 'preview = ' + result, 'Dispatch format to the chosen object.'], [3, result, 'The selected formatter controls the prefix. Both append the same ticket number.']];
    },
    interview: ['Why is format public on these implementations?', 'An ordinary abstract interface method is implicitly public. The implementing method cannot reduce its visibility.'],
    source: spec('9.html#jls-9.4'),
  }),
  lesson({
    id: 'exceptions', title: 'Recover from an invalid number', level: 'Intermediate',
    concepts: ['try', 'catch', 'NumberFormatException', 'parseInt'],
    explain: 'An exception is a signal that an operation could not finish normally. Handling it lets the program tell a team which stock records need attention.',
    guide: [
      'The try block contains the risky step. Integer.parseInt("6") turns the digits into the whole number 6, giving the message Stock 6.',
      'With "six", Java signals NumberFormatException. It skips the remaining instructions in try.',
      'The matching catch block receives the problem as ex. It sets the message to Review, and execution continues after the block.',
    ],
    task: 'Read an imported quantity. Mark malformed text for review instead of booking it as zero stock.',
    values: ['ten', '17'], body: `String raw = @input;
String status;
try {
  int count = Integer.parseInt(raw);
  status = "Stock " + count;
} catch (NumberFormatException ex) {
  status = @edit;
}
System.out.println(status);`,
    repair: ['"Stock 0"', '"Review"', 'The catch branch reports a made-up count. Return a separate label so a person can check the input.'],
    hint: 'Use the quoted word Review.',
    trace: (s, bad) => {
      const valid = s === '17', out = valid ? 'Stock 17' : bad ? 'Stock 0' : 'Review';
      return [out, [4, valid ? 'count = 17' : 'NumberFormatException', valid ? 'The digits form a valid integer.' : 'The word cannot be parsed as an integer.'], [valid ? 5 : 7, 'status = ' + out, 'Only the path reached after parsing sets the status.'], [9, out, 'A valid count reaches the stock message. Malformed input goes to the catch block.']];
    },
    interview: ['Why catch this specific exception?', 'It handles malformed integer input without hiding unrelated failures. A parsed negative quantity still needs a separate business rule.'],
    source: api('lang/Integer'),
  }),
  lesson({
    id: 'generics', title: 'Carry a typed value in a generic class', level: 'Intermediate',
    concepts: ['type parameters', 'type arguments', 'diamond operator'],
    explain: 'A generic class works with a type you choose later. One envelope design can safely hold different kinds of data in different envelopes.',
    guide: [
      'The T in Envelope<T> stands for a type. This is called a type parameter. The word final means the constructor can assign the value field only once.',
      'The String in Envelope<String> fills the blank with the text type. That specific choice is the type argument. The empty <> in new Envelope<>("Gold") lets Java work it out. This is the diamond operator.',
      'If box holds that envelope, box.read() returns the text Gold. Java checks the type but you still have to pick the correct envelope.',
    ],
    task: 'Read the customer label from the second envelope while keeping both envelopes typed as String.',
    members: `static class Envelope<T> {
  private final T value;
  Envelope(T item) { value = item; }
  T read() { return value; }
}`,
    values: ['Trial', 'Annual'], body: `Envelope<String> old = new Envelope<>("Draft");
Envelope<String> next = new Envelope<>(@input);
String label = @edit.read();
System.out.println(label);`,
    repair: ['old', 'next', 'Both envelopes have the right type. The compiler cannot tell that the earlier envelope is stale.'],
    hint: 'Choose the name of the second envelope.',
    trace: (s, bad) => {
      const label = bad ? 'Draft' : s;
      return [label, [1, 'old → Draft', 'Here T stands for String. The diamond <> lets Java infer the type argument.'], [2, 'next → ' + s, 'The final field is assigned when this envelope is constructed.'], [3, 'label = ' + label, 'The return type of read is String for either envelope.'], [4, label, 'The chosen envelope supplies a String. Its type alone cannot guarantee it is current.']];
    },
    interview: ['Can T stand for a primitive int?', 'Java type arguments are reference types. Use Integer for a wrapped int.'],
    source: spec('4.html#jls-4.5'),
  }),
  lesson({
    id: 'array-list', title: 'Manage a changing list of jobs', level: 'Intermediate',
    concepts: ['List', 'ArrayList', 'add', 'get', 'size'],
    explain: 'A list keeps items in order and can include repeats. An ArrayList can grow as new jobs arrive, so you do not have to choose a final size in advance.',
    guide: [
      'An import lets you use a short name like ArrayList for a class in the Java library. List<String> means the entries are text.',
      'Start with new ArrayList<>() and call add to put each job at the end.',
      'After adding Build, Check and Send, jobs.size() gives 3. Counting positions from zero puts the jobs at 0, 1 and 2.',
      'Calling jobs.get(2) reads Send. Subtract one from size() to find that last position for any nonempty list.',
    ],
    task: 'Show the most recently added job in a nonempty queue.',
    imports: 'import java.util.*;',
    values: ['Review', 'Publish'], body: `List<String> jobs = new ArrayList<>();
jobs.add("Build");
jobs.add(@input);
int index = @edit;
System.out.println(jobs.get(index));`,
    repair: ['0', 'jobs.size() - 1', 'The oldest job sits at zero. Subtract one from the current size to select the newest entry.'],
    hint: 'Call size on jobs before subtracting one.',
    trace: (s, bad) => [bad ? 'Build' : s, [2, '[Build]', 'Append the initial task.'], [3, '[Build, ' + s + ']', 'The list now has two jobs in insertion order.'], [4, 'index = ' + Number(!bad), 'Convert the size to a valid zero-based index.'], [5, bad ? 'Build' : s, 'get reads the job at the chosen index without removing it.']],
    interview: ['How is a list different from an array?', 'An array has fixed length. A resizable list can grow. Some lists such as List.of results are unmodifiable.'],
    source: api('util/ArrayList'),
  }),
  lesson({
    id: 'sets', title: 'Remove duplicate registrations with a set', level: 'Intermediate',
    concepts: ['Set', 'HashSet', 'uniqueness', 'equals', 'hashCode'],
    explain: 'A set keeps only one copy of each distinct value. This is useful when someone sends the same registration twice.',
    guide: [
      'List.of("AI", "Web", "AI") creates a list with three entries. Passing that list to new HashSet<>(requests) collects its distinct names.',
      'A HashSet uses hashCode() to narrow the search to possible matches, then checks equality with equals(). Two different names can share a hash code.',
      'The two AI entries match. The set contains AI and Web once each, so size() returns 2. This is the uniqueness rule.',
    ],
    alternatives: ['new HashSet<>(requests)'],
    task: 'Count distinct course registrations after a retry sends the first ID again.',
    imports: 'import java.util.*;',
    values: ['QA', 'Cloud'], body: `List<String> requests = List.of("QA", "QA", @input);
Set<String> unique = new HashSet<>(requests);
System.out.println(@edit.size());`,
    repair: ['requests', 'unique', 'The list counts delivery attempts. The set counts distinct course names.'],
    hint: 'Read the size of the set you just built.',
    trace: (s, bad) => {
      const count = new Set(['QA', s]).size;
      return [bad ? 3 : count, [1, 'requests = 3', 'Two requests already repeat QA.'], [2, 'unique = ' + count, 'An equal course name cannot enlarge the set.'], [3, String(bad ? 3 : count), 'Repeated names count once in the set and every time in the list.']];
    },
    interview: ['What must a custom ID do to work in a HashSet?', 'Equal IDs need equal hash codes. Avoid changing the fields that determine equality while an ID is stored.'],
    source: api('util/HashSet'),
  }),
  lesson({
    id: 'maps', title: 'Update a count by its key', level: 'Intermediate',
    concepts: ['Map', 'HashMap', 'put', 'getOrDefault'],
    explain: 'A map pairs a label, called a key, with a value. It lets you find the current count for one category without searching through every entry.',
    guide: [
      'HashMap is one kind of map. In Map<String, Integer>, String means text keys and Integer means whole-number values.',
      'Calling counts.put("sale", 2) sets one count. counts.getOrDefault("sale", 0) finds 2. A missing key gives the fallback 0 and leaves the map unchanged.',
      'A second put on the same key replaces the value. For 5 new sales, add 5 to the previous 2 and save 7 under "sale".',
    ],
    alternatives: ['"ref" + "und"'],
    task: 'Add today’s refunds to a running count and treat an unseen category as zero.',
    imports: 'import java.util.*;',
    values: [4, 8], body: `Map<String, Integer> counts = new HashMap<>();
counts.put("refund", 3);
int today = @input;
int before = counts.getOrDefault(@edit, 0);
counts.put("refund", before + today);
System.out.println(counts.get("refund"));`,
    repair: ['"refunds"', '"refund"', 'The extra letter produces a different key. The fallback silently discards the existing count.'],
    hint: 'Read the same quoted key used for both writes.',
    trace: (n, bad) => {
      const before = bad ? 0 : 3;
      return [before + n, [2, 'refund → 3', 'Store the previous count.'], [4, 'before = ' + before, bad ? 'The misspelled key triggers the fallback.' : 'Find the old value by its exact key.'], [5, 'refund → ' + (before + n), 'Replace the old mapping with the sum.'], [6, String(before + n), 'The saved result includes the earlier three refunds only when the read used the exact same key.']];
    },
    interview: ['Does getOrDefault insert the missing key?', 'No. It returns a fallback for an absent key. A write such as put changes the map.'],
    source: api('util/Map'),
  }),
  lesson({
    id: 'record-enum', title: 'Represent a ticket with a record and an enum', level: 'Advanced',
    concepts: ['enum', 'record', 'accessor', 'value equality'],
    explain: 'An enum limits a choice to a fixed list of names. A record keeps related values together. You can use both to describe a group of tickets by its status and count.',
    guide: [
      'The enum State defines two allowed choices, OPEN and CLOSED. State.OPEN selects the first one. The == operator checks for that exact enum choice.',
      'new Batch(State.OPEN, 6) groups the status and count. A record provides methods called accessors. Here state() gives OPEN and count() gives 6.',
      'Two Batch records with the same status and count compare equal using equals(). This is value equality.',
      'If the batch is open, the report includes its 6 tickets. Changing only the status to CLOSED gives 0 open tickets.',
    ],
    task: 'Return the number of open tickets in one batch. Exclude closed tickets.',
    members: `enum State { OPEN, CLOSED }
record Batch(State state, int count) {}`,
    values: [9, 14], body: `Batch batch = new Batch(State.OPEN, @input);
boolean open = batch.state() == State.@edit;
System.out.println(open ? batch.count() : 0);`,
    repair: ['CLOSED', 'OPEN', 'The enum comparison checks the wrong category. Compare with the constant for unfinished work.'],
    hint: 'Enter the uppercase name of the active state.',
    trace: (n, bad) => [bad ? 0 : n, [1, 'Batch(OPEN, ' + n + ')', 'The record stores a state and a count.'], [2, 'open = ' + !bad, 'An enum constant has a stable identity, so == works here.'], [3, String(bad ? 0 : n), 'Only an open batch contributes its count.']],
    interview: ['Is every record deeply immutable?', 'No. Each component field is final, but a referenced object such as a list may still change. Use defensive copies when needed.'],
    source: spec('8.html#jls-8.10'),
  }),
  lesson({
    id: 'lambdas', title: 'Pass a calculation as a lambda', level: 'Advanced',
    concepts: ['lambda', 'functional interface', 'IntUnaryOperator', 'capture'],
    explain: 'A lambda is a short way to write an action and give it to another part of a program. The program can save a pricing rule now and apply it to a price later.',
    guide: [
      'Read price -> price + fee as “take a price and add the fee”. The name before the arrow is the input. The part after it calculates the answer.',
      'Here fee comes from outside the lambda. Using that local value inside the rule is called capture. Java requires this local variable to keep its assigned value.',
      'IntUnaryOperator is a functional interface. Its single abstract method, applyAsInt, takes one int and gives one back. With a fee of 3, rule.applyAsInt(20) returns 23.',
    ],
    alternatives: ['fee + price', 'Integer.sum(price, fee)'],
    task: 'Apply the current surcharge once to a parcel price. The pricing rule must read the fee from the enclosing method.',
    imports: 'import java.util.function.IntUnaryOperator;',
    values: [40, 60], body: `int fee = 5;
IntUnaryOperator rule = price -> @edit;
int quote = rule.applyAsInt(@input);
System.out.println(quote);`,
    repair: ['price - fee', 'price + fee', 'The body of the lambda subtracts a discount. The requested surcharge increases the price.'],
    hint: 'Add fee to price in the lambda body.',
    trace: (n, bad) => {
      const out = n + (bad ? -5 : 5);
      return [out, [2, 'rule captures fee = 5', 'Create the action before a price is known.'], [3, 'price = ' + n + ', quote = ' + out, 'applyAsInt executes the action with this price.'], [4, String(out), 'A surcharge raises the price by five. Subtracting five would apply a discount.']];
    },
    interview: ['Can this lambda capture a local fee that is reassigned later?', 'No. Captured local variables must be final or effectively final, meaning they keep the same assignment.'],
    source: spec('15.html#jls-15.27'),
  }),
  lesson({
    id: 'streams', title: 'Filter and add values with a stream', level: 'Advanced',
    concepts: ['stream', 'filter', 'mapToInt', 'sum', 'lazy evaluation'],
    explain: 'A stream lets you describe how to process a sequence of items in stages. You can keep certain entries, convert their values and then calculate one total.',
    guide: [
      'List.of(6, -2, 3) groups three amounts. The word var asks Java to infer a local variable’s type from its starting value.',
      'Calling stream() starts the description. The test in filter(n -> n > 0) keeps 6 and 3 because only those amounts are positive.',
      'mapToInt(n -> n) converts each Integer object to its plain int value. Here the amounts stay 6 and 3.',
      'sum() starts the work and gives 9. Waiting for that final operation before processing entries is called lazy evaluation.',
    ],
    task: 'Sum only positive payments in cents. Negative entries represent refunds and belong in a separate report.',
    imports: 'import java.util.List;',
    values: [30, 70], body: `var entries = List.of(20, -5, @input);
int paid = entries.stream()
    .filter(n -> n @edit 0)
    .mapToInt(n -> n)
    .sum();
System.out.println(paid);`,
    repair: ['!=', '>', 'Removing only zeros still counts the refund. A positive comparison selects incoming payments.'],
    hint: 'Keep a number when it is greater than zero.',
    trace: (n, bad) => {
      const paid = 20 + n - (bad ? 5 : 0);
      return [paid, [1, '[20, -5, ' + n + ']', 'var asks the compiler to infer the list type.'], [3, bad ? 'keep nonzero' : 'keep positive', 'Describe a rule. No list items have been examined yet.'], [4, 'Integer → int', 'Plan to unpack each selected number.'], [5, 'paid = ' + paid, 'sum starts the traversal and adds matching entries.'], [6, String(paid), 'Including the negative entry would reduce the reported payments by five.']];
    },
    interview: ['Can a stream be reused after sum?', 'No. Start another stream from the original collection for a second calculation.'],
    source: api('util/stream/Stream'),
  }),
  lesson({
    id: 'files', title: 'Write and read a temporary text file', level: 'Advanced',
    concepts: ['Path', 'Files', 'UTF-8', 'append', 'finally'],
    explain: 'A text file can keep a record of work after a program stops. When you add another entry, decide whether the old text should stay.',
    guide: [
      'Files.createTempFile creates an empty file and returns its location, called a Path. The example writes only to this temporary file.',
      'Files.writeString saves the letters as bytes using a standard called UTF-8. Write "run-" first.',
      'With APPEND a second write adds text to the end. After adding "C18", Files.readString gives run-C18. Replacing the content would leave just C18.',
      'The finally block runs when leaving try, even on an exception. Here it attempts to delete the temporary file.',
    ],
    task: 'Preserve the run prefix and add a job number. With a local JDK this example creates its own temporary file and removes it afterwards. The browser models both steps in memory.',
    imports: 'import java.nio.file.*;',
    values: ['A71', 'B92'], body: `Path path = Files.createTempFile("job", ".txt");
try {
  Files.writeString(path, "run-");
  Files.writeString(path, @input, StandardOpenOption.@edit);
  System.out.println(Files.readString(path));
} finally {
  Files.deleteIfExists(path);
}`,
    repair: ['TRUNCATE_EXISTING', 'APPEND', 'Truncating removes all existing content before writing. Appending puts the number at the end.'],
    hint: 'Choose the uppercase option that writes at the end of a file.',
    trace: (s, bad) => {
      const out = (bad ? '' : 'run-') + s;
      return [out, [1, 'file created', 'Start with a new empty file.'], [3, 'file = run-', 'Write a UTF-8 text prefix.'], [4, 'file = ' + out, bad ? 'Replace the prefix with the ID.' : 'Keep the prefix and append the ID.'], [5, out, 'Read and print the complete text.'], [7, 'file removed', 'On the successful path shown here, finally removes the temporary file after printing.']];
    },
    interview: ['How would you process a very large log?', 'Avoid reading it all into a single string. Read lines with a buffered reader inside try-with-resources so it closes even on errors.'],
    source: api('nio/file/Files'),
  }),
  lesson({
    id: 'atomic-counter', title: 'Coordinate threads with an atomic counter', level: 'Advanced',
    concepts: ['Thread', 'start', 'join', 'AtomicInteger', 'race conditions'],
    explain: 'A thread is a sequence of work inside a program. Two threads can work on separate batches at the same time, but both may need to update the same count.',
    guide: [
      'If two workers read 0 and separately write 2 and 5, the later write hides the other. A result that depends on such timing is a race condition.',
      'AtomicInteger offers an update that cannot be interrupted by another update to that count. addAndGet(5) adds five as a single operation.',
      'The empty () before -> means the worker action needs no input. Call start() on each Thread to begin. The order in which they run can change.',
      'Call join() on both workers to wait for them. For batches of 2 and 5 the protected counter reports 7, regardless of order.',
    ],
    alternatives: ['getAndAdd(batch)'],
    task: 'Count every file handled by two workers. Wait for both to finish before printing the total.',
    imports: 'import java.util.concurrent.atomic.AtomicInteger;',
    values: [4, 7], body: `int batch = @input;
AtomicInteger count = new AtomicInteger();
Thread a = new Thread(() -> count.addAndGet(2));
Thread b = new Thread(() -> count.@edit);
a.start();
b.start();
a.join();
b.join();
System.out.println(count.get());`,
    repair: ['incrementAndGet()', 'addAndGet(batch)', 'The increment counts one batch as one file. Use the atomic method that adds the whole batch size.'],
    hint: 'Use the method from worker a with batch as its argument.',
    trace: (n, bad) => {
      const total = 2 + (bad ? 1 : n);
      return [total, [2, 'count = 0', 'Both worker actions capture this same object.'], [5, 'a started', 'Worker a will add two.'], [6, 'b started', 'Actual scheduling can vary. The two atomic additions commute.'], [8, 'count = ' + total, 'Both joins have returned, so the two updates are complete.'], [9, String(total), 'The final count includes two files from a and the amount actually added by b.']];
    },
    interview: ['Does join make a plain shared increment safe?', 'No. Waiting ensures completed updates are visible. It does not stop two increments from reading the same old value during execution.'],
    source: api('util/concurrent/atomic/AtomicInteger'),
  }),
  lesson({
    id: 'boundary-tests', title: 'Write a regression test for a threshold', level: 'Professional',
    concepts: ['test cases', 'boundary values', 'assertions', 'JUnit'],
    explain: 'A regression test checks whether an old rule still works after a change. A boundary is the exact value where the required behaviour changes.',
    guide: [
      'For free shipping from 50, try 49, 50 and 51. Each test case needs both an input and an expected fee from the rule.',
      'An assertion checks a claim about the result. For 51 the agreed fee is 0. If the method returns 0, the comparison succeeds and the report says PASS 0.',
      'JUnit is a Java testing library that can perform assertions. This example uses a plain comparison for the two supplied cases, so it needs no extra library.',
    ],
    task: 'Shipping is free from 50 units inclusive. Repair the pricing rule without changing the test. This standalone version reports the first mismatch. In JUnit, use assertEquals(expected, actual) inside a test.',
    members: `static int fee(int subtotal) {
  return subtotal @edit 50 ? 0 : 5;
}`,
    values: [50, 49], body: `int subtotal = @input;
int expected = subtotal == 49 ? 5 : 0;
int actual = fee(subtotal);
String status = actual == expected ? "PASS " : "FAIL ";
System.out.println(status + actual);`,
    repair: ['>', '>=', 'Greater than alone charges an order of exactly 50. The inclusive comparison gives that order free shipping.'],
    hint: 'Use the greater-than comparison that accepts equality.',
    trace: (n, bad) => {
      const expected = n === 49 ? 5 : 0, actual = n >= 50 && !bad ? 0 : 5;
      const status = actual === expected ? 'PASS ' : 'FAIL ';
      return [status + actual, [2, 'expected = ' + expected, 'Read the expected fee for this one of two specified cases.'], [3, 'actual = ' + actual, 'Run the implementation independently.'], [4, status.trim(), 'Compare the fee with the agreed value.'], [5, status + actual, 'A mismatch exposes a regression even if the program compiled.']];
    },
    interview: ['Why keep the test expectation independent of the implementation?', 'Repeating a faulty expression in both places hides the defect. Use explicit examples such as 49 → 5, 50 → 0 and 51 → 0 in a parameterized JUnit test.'],
    source: 'https://docs.junit.org/current/writing-tests/assertions.html',
  }),
  lesson({
    id: 'jdbc', title: 'Read a JDBC result without a database', level: 'Professional',
    concepts: ['JDBC', 'ResultSet', 'cursor', 'column index', 'try-with-resources'],
    explain: 'Java Database Connectivity (JDBC) is a standard way for Java programs to work with database tables. You can practise reading a result using a small table kept entirely in memory.',
    guide: [
      'The sample method builds a CachedRowSet, a local table that supports the ResultSet operations for reading rows. Its two columns hold an order ID and a payment.',
      'The cursor marks where you are in the table. It starts before the first row. If rows.next() returns true, you can read the current row.',
      'For a row containing 701 and 42, rows.getInt(1) gives 701 and rows.getInt(2) gives 42. A JDBC column index starts at one.',
      'The try ( ... ) form is called try-with-resources. It closes the row set when the block ends, including when reading fails.',
    ],
    task: 'Read the paid amount from a two-column report. The first column holds the order ID. The helper creates the same disconnected sample a test might supply.',
    imports: 'import javax.sql.rowset.*;\nimport java.sql.Types;',
    members: `static CachedRowSet sample(int paid) throws Exception {
  RowSetMetaDataImpl meta = new RowSetMetaDataImpl();
  meta.setColumnCount(2);
  meta.setColumnType(1, Types.INTEGER);
  meta.setColumnType(2, Types.INTEGER);
  CachedRowSet rows = RowSetProvider.newFactory().createCachedRowSet();
  rows.setMetaData(meta);
  rows.moveToInsertRow();
  rows.updateInt(1, 701);
  rows.updateInt(2, paid);
  rows.insertRow();
  rows.moveToCurrentRow();
  rows.beforeFirst();
  return rows;
}`,
    values: [35, 89], body: `try (CachedRowSet rows = sample(@input)) {
  if (rows.next()) {
    int paid = rows.getInt(@edit);
    System.out.println(paid);
  }
}`,
    repair: ['1', '2', 'Column one is a valid integer but contains the order ID. The second column contains the paid amount.'],
    hint: 'Count the columns starting at one.',
    trace: (n, bad) => [bad ? 701 : n, [1, '[701, ' + n + ']', 'The sample row exists. The cursor starts before it.'], [2, 'cursor = row 1', 'next returns true and positions the cursor.'], [3, 'paid = ' + (bad ? 701 : n), 'Read one column from the current row.'], [4, String(bad ? 701 : n), 'Print the value. Leaving the try block closes the row set.']],
    interview: ['How should a real query accept a customer ID?', 'Use a PreparedStatement with a parameter and bind the ID. Name selected columns explicitly and close the JDBC resources. This disconnected sample executes no SQL.'],
    source: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/ResultSet.html',
  }),
  lesson({
    id: 'dependency-injection', title: 'Test a service with constructor injection', level: 'Professional',
    concepts: ['dependency injection', 'service interfaces', 'test doubles', 'Spring'],
    explain: 'A dependency is something a program needs to do its job. A checkout service needs a rule to calculate discounts. Passing in that rule when you build the service is called constructor injection.',
    guide: [
      'An interface named Discount defines what a discount rule must provide. Its amount method takes a price and returns a reduction.',
      'A test double is a predictable stand-in. For example, supply a rule price -> 2 to a checkout test. If the price is 30, the service should subtract 2 and return 28.',
      'Swap in price -> price / 10 for the same price. The discount is now 3 and the result is 27. Checkout itself stays unchanged.',
      'Spring is a Java framework that can supply dependencies automatically. Here the call to new Checkout supplies the rule directly.',
    ],
    alternatives: ['this.policy.amount(price)'],
    task: 'Verify that the checkout service actually uses its injected discount policy rather than a fixed fallback.',
    members: `interface Discount { int amount(int price); }
static class Checkout {
  private final Discount policy;
  Checkout(Discount rule) { this.policy = rule; }
  int due(int price) { return price - @edit; }
}`,
    values: [40, 80], body: `Discount tenPercent = price -> price / 10;
Checkout service = new Checkout(tenPercent);
int total = service.due(@input);
System.out.println(total);`,
    repair: ['1', 'policy.amount(price)', 'The hard-coded reduction ignores the supplied policy. Delegate the calculation to the object held in policy.'],
    hint: 'Call amount on policy with price as its argument.',
    trace: (n, bad) => {
      const discount = bad ? 1 : n / 10, total = n - discount;
      return [total, [1, 'rule = 10%', 'Define a policy for these multiples of ten.'], [2, 'service.policy → tenPercent', 'The constructor receives the policy.'], [3, 'reduction = ' + discount, bad ? 'The service ignores its dependency.' : 'Checkout asks the injected policy for the discount.'], [4, 'total = ' + total, 'The amount due is the original price minus the reduction selected inside due.']];
    },
    interview: ['How would you test the service without an application server?', 'Create a Checkout with a small test implementation of Discount. Assert how due behaves with zero and nonzero discounts. A separate integration test can verify Spring wiring.'],
    source: 'https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html',
  }),
  lesson({
    id: 'future-composition', title: 'Combine two service results safely', level: 'Professional',
    concepts: ['CompletableFuture', 'thenCombine', 'join', 'asynchronous composition'],
    explain: 'A future stands for a result that may arrive later. You can describe what to do with two results before either one arrives. This is called asynchronous composition.',
    guide: [
      'A CompletableFuture can hold a result or a failure. For this example, completedFuture creates an already available result without contacting a service.',
      'Use thenCombine to create a third future. After both inputs succeed, the action (price, fee) -> price + fee receives their values. For 25 and 7, it calculates 32.',
      'Calling join() gives you 32. If the work is still running, join waits. A failure can cause join to throw an exception.',
    ],
    alternatives: ['fee + price', 'Integer.sum(price, fee)'],
    task: 'Prepare the invoice amount when separate services supply the subtotal and delivery fee.',
    imports: 'import java.util.concurrent.CompletableFuture;',
    values: [65, 93], body: `var cart = CompletableFuture.completedFuture(@input);
var shipping = CompletableFuture.completedFuture(7);
var invoice = cart.thenCombine(shipping,
    (price, fee) -> @edit);
System.out.println(invoice.join());`,
    repair: ['price', 'price + fee', 'Waiting for both results does not add them automatically. The combining function must use both values.'],
    hint: 'Add the lambda’s second parameter to the first.',
    trace: (n, bad) => {
      const total = bad ? n : n + 7;
      return [total, [1, 'cart → ' + n, 'Represent the completed subtotal.'], [2, 'shipping → 7', 'The fee also completed successfully.'], [4, 'invoice → ' + total, 'Both inputs are ready, so the combining function can run.'], [5, String(total), 'join returns the result here. Incomplete work could block the caller.']];
    },
    interview: ['What if the shipping calculation fails?', 'The normal combining action cannot run. The combined future completes exceptionally and join can throw CompletionException. Define an explicit recovery policy before invoicing.'],
    source: api('util/concurrent/CompletableFuture'),
  }),
];

export default {
  topics,
  project: {
    title: 'Build an invoice reconciliation tool',
    brief: 'Finance receives one text record per payment. Duplicate records would double the balance. Build a command-line Java 21 tool that groups accepted payments by customer. Each line has a payment ID, customer and amount in whole cents, separated by commas with no quoted fields. Strip whitespace, uppercase the customer with Locale.ROOT, reject missing fields and nonpositive or invalid amounts, and count each valid payment ID once. Use the first valid row for that ID. Print totals in customer order. Save the starter as Main.java and run java Main.java. It prints an empty map until you implement post.',
    filename: 'Main.java',
    preparation: [
      'Start with just one row, "p9, Cafe ,120". The starter passes each row to post. The word return on its own exits post early and lets main continue with the next row.',
      'The split call separates fields at commas. The -1 keeps a missing final value visible. Check the field count before indexing. Use strip() on each field and isEmpty() to detect a blank.',
      'Use toUpperCase(Locale.ROOT) to give customer names one consistent spelling. Keep the payment ID separate. An import such as java.util.* makes names like Locale and HashSet available.',
      'Parse the amount with Integer.parseInt in a try block. Catch NumberFormatException and skip that row. Reject zero and negative values before adding the ID to seen.',
      'Create a Payment with the clean values. Its id(), customer() and cents() methods read the three fields. A set returns true from add only for a new ID. A repeated valid ID must leave totals unchanged.',
      'A TreeMap keeps the customer names sorted. Long can hold a larger total than Integer. Use 0L for the initial long value in getOrDefault. Add the cents and use put to save the result. The one-row trial should print {CAFE=120}.',
    ],
    starter: `import java.util.*;

class Main {
  record Payment(String id, String customer, int cents) {}

  static void post(String line, Set<String> seen, Map<String, Long> totals) {
    String[] fields = line.split(",", -1);
    if (fields.length != 3) return;
    // Strip each field and reject blanks. Parse cents inside try/catch.
    // Build a Payment for valid rows. Only continue when seen.add(id) is true.
    // Update the customer total using getOrDefault or merge.
  }

  public static void main(String[] args) {
    String[] rows = {"x1, shop,250", "x1,SHOP,250", "x2,Shop,50",
                     "x3,Cafe,75", "x4,SHOP,bad"};
    Set<String> seen = new HashSet<>();
    Map<String, Long> totals = new TreeMap<>();
    for (String row : rows) post(row, seen, totals);
    System.out.println(totals);
  }
}`,
    checks: [
      'Run the supplied batch. Expect {CAFE=75, SHOP=300}. Explain how the duplicate x1 is stopped.',
      'Run only "p1,Desk,0", "p1,Desk,140" and "p2,Desk,-2". Expect {DESK=140}. A rejected row must not reserve its ID.',
      'Run only "z1,,35", "z2,Shop,", "z3,Shop,ten" and "z4,Shop,4,extra". Expect {} and no exception.',
      'Submit "a1, Lab ,20" twice plus "a2,lab,20". Expect {LAB=40}. Document the ID rule and save the test inputs and outputs in a README.',
    ],
    stretch: 'Read a UTF-8 file with a buffered reader. Record rejected row numbers without logging customer data. Add parameterized JUnit tests for repeated IDs, whitespace and integer overflow.',
  },
} satisfies Track;
