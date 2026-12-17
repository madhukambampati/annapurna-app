import { count } from './input';
import type { Exercise, LanguageCourse, Trace, TraceFrame } from './types';

// The examples accept whole numbers from their own controls. Keep the trace
// and the displayed source in sync even if a saved control value is damaged.
function example(step: Exercise): Exercise {
  const { min, max, initial } = step.input;
  return {
    ...step,
    run(value, broken) {
      const valid = Number.isInteger(value) && value >= min && value <= max;
      return step.run(valid ? value : initial, broken);
    },
  };
}

const stock = example({
  title: 'Update stock with a variable',
  concept: 'Python is a language for giving a computer instructions. A variable is a name for a value. Each value has a type, such as a whole number or text. Python works out the right side of = first, then makes the name on the left refer to that result. The minus sign subtracts. Use print to show the result as output on screen.',
  analogy: 'A warehouse clerk keeps one figure labelled “in stock”. When three units leave, the clerk updates that figure and sends the new count to the sales team.',
  syntaxHelp: 'Read one line at a time. In stock = 6, the name stock refers to the number 6. After stock = stock - 2, print(stock) displays 4. The parentheses tell print what to display. Quotes mark text, so print("stock") displays the word stock.',
  input: { label: 'Units in stock before pickup', valueText: count('unit'), min: 3, max: 12, initial: 8 },
  prediction: {
    question: 'A courier takes 3 units from a stock of 8. What number will Python print?',
    choices: ['8', '5', '11'], correct: 1,
    feedback: [
      '8 is the starting stock. Follow the second line that begins with stock = before reading the final line.',
      'The pickup removes three units. Python prints the updated count of 5.',
      '11 would mean the courier brought three more units. The minus sign means those units leave the warehouse.',
    ],
    why: 'Python subtracts 3 from 8. The name stock now refers to 5 when print reads it.',
  },
  practice: {
    value: 3, task: 'Set the slider to 3 units. Step past the pickup and check that the remaining stock prints as 0.',
    why: 'The courier took every unit. Zero is a valid count and Python can print it.',
  },
  bug: {
    task: 'The count goes up when a courier collects stock. Repair the calculation so every pickup reduces the balance by 3.',
    hint: 'Start with all available units. Take away the quantity collected.',
    fixes: [
      { line: 'stock = picked', feedback: 'This replaces the stock count with the pickup quantity. It gives 3 for every starting count, even when all 3 units leave.' },
      { line: 'stock = picked - stock', feedback: 'This subtracts the stock from the pickup. With 8 units in stock, 3 minus 8 gives −5, but 5 units remain.' },
      { line: 'stock = stock - picked', feedback: 'Subtract the collected quantity from the previous stock. Reversing the order would produce a negative count when some units remain.' },
    ],
    correct: 2,
  },
  run(start, broken): Trace {
    const picked = 3;
    const left = broken ? start + picked : start - picked;
    return {
      lines: [
        `stock = ${start}`,
        'picked = 3',
        broken ? 'stock = stock + picked' : 'stock = stock - picked',
        'print(stock)',
      ],
      frames: [
        { line: 1, vars: { stock: start }, note: `The name stock now refers to the starting count, ${start}.` },
        { line: 2, vars: { stock: start, picked }, note: 'The name picked refers to 3. The stock calculation still has to happen.' },
        { line: 3, vars: { stock: left, picked }, note: broken
          ? `The plus sign adds the pickup. Stock rises from ${start} to ${left}.`
          : `Python calculates ${start} minus 3 and updates stock to ${left}.` },
        { line: 4, vars: { stock: left, picked }, output: String(left), note: 'print shows the current stock. Reading a value leaves it unchanged.' },
      ],
    };
  },
  takeaway: 'Read the calculation on the right first. Then follow the name on the left to its new value.',
});

const delivery = example({
  title: 'Choose a delivery fee with if and else',
  concept: 'A condition is a question with a yes or no answer. Python uses if to ask it. A yes runs the lines under if. A no runs the lines under else. Spaces at the start of each line show which group it belongs to. This spacing is called indentation. The sign >= means “greater than or equal to”.',
  analogy: 'A shop offers free delivery from ₹500 upwards. The cashier checks the order amount and chooses one of two fees.',
  syntaxHelp: 'The colon (:) after if or else introduces a group of indented lines. A line back at the left edge runs after the choice. Compare 7 > 7 (no), 7 >= 7 (yes) and 7 == 7 (yes). A single = assigns a value. The pair == checks for equality.',
  input: { label: 'Order amount in rupees', valueText: count('rupee'), min: 495, max: 505, initial: 500 },
  prediction: {
    question: 'Delivery costs ₹40 below ₹500. At exactly ₹500, which number does print show for the fee?',
    choices: ['0', '40', '500'], correct: 0,
    feedback: [
      'Exactly ₹500 qualifies. Python sets fee to zero and skips else.',
      '₹40 applies below the cutoff. Look at the equal sign in >= and decide whether exactly ₹500 qualifies.',
      '₹500 is the order amount. Read the name inside print to see which number the program displays.',
    ],
    why: 'The equal part of >= includes the exact cutoff. Python assigns zero to fee and skips the other branch.',
  },
  practice: {
    value: 499, task: 'Set the slider to ₹499. Watch which line sets fee and check that the output is 40.',
    why: 'One rupee below the cutoff, the condition is false. Only the line inside else sets the fee.',
  },
  bug: {
    task: 'A customer spending exactly ₹500 was charged. Repair the rule so orders of ₹500 and above qualify for free delivery.',
    hint: 'Check three amounts around the cutoff. ₹499 pays the fee, while ₹500 and ₹501 both qualify.',
    fixes: [
      { line: 'if amount >= 500:', feedback: '>= includes the cutoff and larger amounts. == means exactly equal, and <= means at most.' },
      { line: 'if amount == 500:', feedback: '== accepts only ₹500. A customer spending ₹501 would still pay ₹40 for delivery.' },
      { line: 'if amount <= 500:', feedback: '<= gives free delivery to orders of ₹500 or less. That includes ₹499 and leaves out ₹501.' },
    ],
    correct: 0,
  },
  run(amount, broken): Trace {
    const free = broken ? amount > 500 : amount >= 500;
    const fee = free ? 0 : 40;
    return {
      lines: [
        `amount = ${amount}`,
        broken ? 'if amount > 500:' : 'if amount >= 500:',
        '    fee = 0',
        'else:',
        '    fee = 40',
        'print(fee)',
      ],
      frames: [
        { line: 1, vars: { amount }, note: `The shop records an order for ₹${amount}.` },
        { line: 2, vars: { amount }, note: `Is ${amount} ${broken ? 'more than' : 'at least'} 500? ${free ? 'Yes. Take the first branch.' : 'No. Follow the else branch.'}` },
        { line: free ? 3 : 5, vars: { amount, fee }, note: free
          ? 'Set fee to 0 and skip the alternative fee.'
          : 'The first branch was skipped. Here the fee is 40.' },
        { line: 6, vars: { amount, fee }, output: String(fee), note: 'This line starts at the left edge, so both paths reach the same print instruction.' },
      ],
    };
  },
  takeaway: 'Test the exact cutoff as well as a value on each side. Watch which lines Python skips.',
});

const packing = example({
  title: 'Repeat a packing task with a loop',
  concept: 'A loop repeats a group of instructions. In a for loop, one name refers to each item in turn. range(start, stop) supplies whole numbers beginning at start and ending just before stop. The indented lines run once per number.',
  analogy: 'A packer puts two labels on every parcel. After each parcel the packer records the running total of labels used.',
  syntaxHelp: 'Read “for parcel in” as “give parcel the next number”. In range(1, 2 + 1), the comma separates the start from the stop. Python calculates 3 as the stop, so you visit 1 and 2. That extra 1 lets the last parcel number appear. The colon starts the repeated lines.',
  input: { label: 'Parcels to pack', valueText: count('parcel'), min: 2, max: 6, initial: 3 },
  prediction: {
    question: 'For 3 parcels, what numbers appear in order if the packer starts at zero and prints the total after each pair of labels?',
    choices: ['2\n2\n2', '2\n4', '2\n4\n6'], correct: 2,
    feedback: [
      'Each parcel uses two labels, but the counter starts at zero only once. Each pass adds to the total from the last pass.',
      'That covers two parcels. Check the stop value after Python adds 1 to parcels. Which number comes just before that stop?',
      'Each parcel adds two labels. The totals are 2, 4 and 6.',
    ],
    why: 'The three passes share the same labels variable. Each pass adds two to the previous total before printing it.',
  },
  practice: {
    value: 4, task: 'Set the slider to 4 parcels. Check that the fourth line of output shows 8 and the earlier three lines are still visible.',
    why: 'Each pass adds two labels to the running total. Four parcels need eight labels.',
  },
  bug: {
    task: 'The final parcel gets skipped. Choose a range that visits parcel numbers 1 through parcels, including both ends.',
    hint: 'range(1, 3) supplies only 1 and 2. Think about where to stop to reach 3.',
    fixes: [
      { line: 'for parcel in range(0, parcels + 1):', feedback: 'Starting at 0 adds an extra parcel numbered 0. For 3 parcels, the loop would use 8 labels instead of 6.' },
      { line: 'for parcel in range(1, parcels + 1):', feedback: 'Adding one to the stop lets the final parcel number appear. Starting at 0 adds a parcel and starting at 2 misses the first.' },
      { line: 'for parcel in range(2, parcels + 1):', feedback: 'Starting at 2 skips parcel 1. With 3 parcels, the loop visits only 2 and 3 and uses just 4 labels.' },
    ],
    correct: 1,
  },
  run(parcels, broken): Trace {
    const stop = broken ? parcels : parcels + 1;
    const frames: TraceFrame[] = [
      { line: 1, vars: { parcels }, note: `There are ${parcels} parcels waiting.` },
      { line: 2, vars: { parcels, labels: 0 }, note: 'Set labels to zero once, before the loop begins.' },
    ];
    const printed: number[] = [];
    let labels = 0;
    for (let parcel = 1; parcel < stop; parcel++) {
      frames.push({ line: 3, vars: { parcels, labels, parcel }, output: printed.join('\n'),
        note: `Select parcel ${parcel}. The stop value ${stop} is excluded.` });
      labels += 2;
      frames.push({ line: 4, vars: { parcels, labels, parcel }, output: printed.join('\n'),
        note: `Add two labels to ${labels - 2}. The new total is ${labels}.` });
      printed.push(labels);
      frames.push({ line: 5, vars: { parcels, labels, parcel }, output: printed.join('\n'),
        note: 'Print the total on a new line. Return to the loop to look for another parcel.' });
    }
    frames.push({ line: 3, vars: { parcels, labels, parcel: stop - 1 }, output: printed.join('\n'),
      note: `The range has no more numbers. ${broken ? 'One parcel was missed.' : 'Every parcel was packed.'} The name parcel keeps its last value.` });
    return {
      lines: [
        `parcels = ${parcels}`, 'labels = 0',
        broken ? 'for parcel in range(1, parcels):' : 'for parcel in range(1, parcels + 1):',
        '    labels = labels + 2', '    print(labels)',
      ],
      frames,
    };
  },
  takeaway: 'Start the count before the loop, update it inside the loop and check the final number that range supplies.',
});

const rental = example({
  title: 'Return a price from a function',
  concept: 'A function is a reusable set of instructions. Use def to define it. Calling the function runs it. A parameter is a local name for an input, available inside the function. Use return to hand a result back to the line that called it.',
  analogy: 'A meeting room costs ₹400 per hour. A booking clerk gives the number of hours to a colleague, who calculates the charge and sends it back for the invoice.',
  syntaxHelp: 'In def estimate(hours): the parentheses name the input and the colon starts the instructions. In estimate(2), hours takes the value 2 for this call. The star (*) means multiply, so 2 * 400 gives 800. Use return to send that amount back and print to display it.',
  input: { label: 'Hours booked', valueText: count('hour'), min: 1, max: 8, initial: 3 },
  prediction: {
    question: 'A room costs ₹400 per hour. For a 3-hour booking, what number will the invoice print?',
    choices: ['400', '1200', '3'], correct: 1,
    feedback: [
      '₹400 pays for one hour. Follow the multiplication by hours inside estimate to price the whole booking.',
      'The function returns the three-hour charge of ₹1,200. The final print shows that value.',
      '3 is the input in hours. Look at the name after return to find which value reaches the invoice.',
    ],
    why: 'The function multiplies 3 by 400. It returns 1200 to the caller, which saves the result as invoice and prints it.',
  },
  practice: {
    value: 5, task: 'Set the slider to 5 hours. Follow the charge back to invoice and check that 2000 appears once.',
    why: 'The function returns the calculated value to the booking code. Only the final line displays it.',
  },
  bug: {
    task: 'The price appears on screen, but invoice receives None, Python’s marker for no value. Repair the function so the caller gets the charge.',
    hint: 'A function that reaches its end without return gives the caller None. Which value needs to leave the function?',
    fixes: [
      { line: 'return hours', feedback: 'This returns the number of hours. For 3 hours, the invoice would show 3 instead of the ₹1200 charge.' },
      { line: 'return 400', feedback: 'This always returns the hourly rate of ₹400, even when the booking lasts several hours.' },
      { line: 'return charge', feedback: 'The caller needs the calculated price. Returning the input hours or just the hourly rate leaves the multiplication unused.' },
    ],
    correct: 2,
  },
  run(booked, broken): Trace {
    const charge = booked * 400;
    const invoice = broken ? 'None' : charge;
    const estimate = 'function';
    const inside = { estimate, booked, hours: booked, charge };
    const earlier = broken ? String(charge) : '';
    return {
      lines: [
        'def estimate(hours):', '    charge = hours * 400',
        broken ? '    print(charge)' : '    return charge',
        `booked = ${booked}`, 'invoice = estimate(booked)', 'print(invoice)',
      ],
      frames: [
        { line: 1, vars: { estimate }, note: 'Define estimate. Python saves the instructions and skips the body until a call.' },
        { line: 4, vars: { estimate, booked }, note: `The booking lasts ${booked} hours. The next line calls estimate with that number.` },
        { line: 2, vars: inside, note: `The call on line 5 gives hours the value ${booked}. The * sign means multiply. The local charge is ₹${charge}.` },
        { line: 3, vars: inside, output: earlier, note: broken
          ? 'print displays the charge. The function reaches its end and returns None.'
          : `Pass ${charge} back to line 5. This return produces no screen output.` },
        { line: 5, vars: { estimate, booked, invoice }, output: earlier,
          note: `The call finishes. The local names hours and charge are no longer available here. The caller assigns ${invoice} to invoice.` },
        { line: 6, vars: { estimate, booked, invoice }, output: broken ? `${charge}\nNone` : String(invoice),
          note: 'The booking code displays the value that came back from the function.' },
      ],
    };
  },
  takeaway: 'Use return to give a value to the caller. Use print when a person needs to see a value.',
});

const analysis = example({
  title: 'Group support time with a list and a dictionary',
  concept: 'A list keeps items in order and allows repeats. A dictionary pairs each unique label, called a key, with a value. Square brackets after the dictionary name look up a key. Updating that entry lets you keep a separate total for each team.',
  analogy: 'Three calls go to Web, Ops and Web again. Picture a call log alongside a timesheet with one total per team. Read each call in order and add its minutes to the right team.',
  syntaxHelp: '["IT", "HR"] lists two calls. Quotes mark text and a comma separates entries. In {"IT": 4, "HR": 0}, braces group the totals and each colon pairs a team with its minutes. If team holds "IT", totals[team] reads 4. Adding 3 to that entry gives IT 7 while HR stays at 0.',
  input: { label: 'Minutes per call', valueText: count('minute per call', 'minutes per call'), min: 1, max: 15, initial: 5 },
  prediction: {
    question: 'Each call lasts 5 minutes. Web takes the first and third calls, and Ops takes the second. How many minutes will the report print for Web?',
    choices: ['10', '15', '5'], correct: 0,
    feedback: [
      'Two calls increased the Web total, giving 10 minutes. Ops has a separate entry.',
      '15 is the time across both teams. On the second call, team holds "Ops". Check which entry the final print selects.',
      '5 accounts for one Web call. The last call returns to the same Web entry and adds to its earlier total.',
    ],
    why: 'Web receives two calls. The middle call adds five minutes only to Ops.',
  },
  practice: {
    value: 8, task: 'Set the slider to 8 minutes per call. Follow the two dictionary entries. Look for Web at 16 and Ops at 8, then check which number prints.',
    why: 'Two visits to the Web key add 8 twice. The last line asks for Web alone, so the output is 16.',
  },
  bug: {
    task: 'A KeyError means the requested label is missing. The broken lookup asks for the literal word “team”. Repair the line to update the current team’s running total.',
    hint: 'Quotes mean exact text. Without quotes, team refers to the name selected by the loop.',
    fixes: [
      { line: 'totals[team] = totals[team] + minutes', feedback: 'On each pass, read the current team’s total and update that same entry. Replacing a total loses earlier calls. Always updating Web also counts the Ops call.' },
      { line: 'totals[team] = minutes', feedback: 'This replaces the previous total. Two 5-minute Web calls would leave Web at 5 minutes instead of 10.' },
      { line: 'totals["Web"] = totals["Web"] + minutes', feedback: 'This always adds minutes to Web, even during the Ops call. Ops stays at zero.' },
    ],
    correct: 0,
  },
  run(minutes, broken): Trace {
    const teams = ['Web', 'Ops', 'Web'] as const;
    const totals = { Web: 0, Ops: 0 };
    const calls = '["' + teams.join('", "') + '"]';
    const snapshot = () => ({ minutes, calls, totals: `{"Web": ${totals.Web}, "Ops": ${totals.Ops}}` });
    const frames: TraceFrame[] = [
      { line: 1, vars: { minutes }, note: `Each call lasts ${minutes} minutes in this example.` },
      { line: 2, vars: { minutes, calls }, note: 'The list holds one team name per call. Both Web entries matter.' },
      { line: 3, vars: snapshot(), note: 'The dictionary starts with a zero balance for each team.' },
    ];
    for (const team of teams) {
      frames.push({ line: 4, vars: { ...snapshot(), team }, note: `Read the next call. The name team now refers to the text “${team}”.` });
      if (broken) {
        frames.push({ line: 5, vars: { ...snapshot(), team }, error: "KeyError: 'team'",
          note: 'The dictionary contains Web and Ops. Looking up the quoted word “team” fails before any total changes. Execution stops here.' });
        break;
      }
      const previous = totals[team];
      totals[team] += minutes;
      frames.push({ line: 5, vars: { ...snapshot(), team },
        note: `For ${team}, add ${minutes} to ${previous}. The new total is ${totals[team]}. The other team keeps its previous total.` });
    }
    if (!broken) {
      const vars = { ...snapshot(), team: teams.at(-1)! };
      frames.push({ line: 4, vars, note: 'The list has no more calls. The two totals are ready to read.' });
      frames.push({ line: 6, vars, output: String(totals.Web), note: 'The quoted key “Web” selects the Web total for the report.' });
    }
    return {
      lines: [
        `minutes = ${minutes}`, `calls = ${calls}`, 'totals = {"Web": 0, "Ops": 0}', 'for team in calls:',
        broken ? '    totals[team] = totals["team"] + minutes' : '    totals[team] = totals[team] + minutes',
        'print(totals["Web"])',
      ],
      frames,
    };
  },
  takeaway: 'Keep repeated observations in a list. Use a dictionary to accumulate one total per key.',
});

const python: LanguageCourse = {
  id: 'python',
  version: 'Python 3.12',
  local: 'For local practice open a terminal, the app where you type commands. Check Python with python3 --version on macOS or Linux, or py -3 --version on Windows. If needed, follow the installation guide for your system. Save one example as plain text in practice.py, keeping its indentation. In that folder run python3 practice.py or py -3 practice.py on Windows. No extra packages are needed.',
  references: [
    { title: 'Python setup · Install and run Python on your computer', url: 'https://docs.python.org/3/using/index.html' },
    { title: 'Python tutorial · Numbers, assignment and lists', url: 'https://docs.python.org/3/tutorial/introduction.html' },
    { title: 'Python tutorial · Branches, loops, range and functions', url: 'https://docs.python.org/3/tutorial/controlflow.html' },
    { title: 'Python tutorial · Dictionaries and keys', url: 'https://docs.python.org/3/tutorial/datastructures.html' },
    { title: 'Python · Check the type of a value with isinstance', url: 'https://docs.python.org/3.12/library/functions.html#isinstance' },
    { title: 'Python · Exchange records with JSON', url: 'https://docs.python.org/3.12/library/json.html' },
  ],
  steps: [stock, delivery, packing, rental, analysis],
};

export default python;
