import { count } from './input';
import type { Exercise, LanguageCourse, Trace, TraceFrame } from './types';

// Only the bounded number can vary in each example. The browser traces the
// arithmetic below and never executes displayed JavaScript or learner input.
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

const cartLine = 'const next = items + 1;';
const shippingLine = 'if (subtotal >= 50) {';
const pointsLine = 'points = points + 2;';
const amountLine = 'const amount = units * 4;';
const sumLine = 'total = total + item.qty;';

const course: LanguageCourse = {
  id: 'javascript',
  version: 'JavaScript ES2015+ · Node.js 22+',
  local: 'Node.js runs JavaScript on your computer. Open a terminal (PowerShell on Windows, Terminal on macOS or Linux) and type node --version. If the command is missing or the version is below 22, use the Node.js download link, choose a current LTS release and follow the instructions for your system. Reopen the terminal and check the version again. Save one console example as shop.js in a plain text editor. Open a terminal in that folder and type node shop.js to see the output. Examples that create page elements need a browser.',
  references: [
    { title: 'MDN · JavaScript grammar, names and types', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types' },
    { title: 'MDN · Decisions and conditions', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling' },
    { title: 'MDN · Loops and iteration', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration' },
    { title: 'MDN · Functions', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions' },
    { title: 'MDN · Indexed collections', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections' },
    { title: 'MDN · Working with objects', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects' },
    { title: 'Node.js · Run scripts from the command line', url: 'https://nodejs.org/en/learn/command-line/run-nodejs-scripts-from-the-command-line' },
    { title: 'Node.js · Download for your operating system', url: 'https://nodejs.org/en/download' },
  ],
  steps: [
    example({
      title: 'Variables and types · update a shopping cart',
      concept: 'JavaScript lets you give a computer instructions. A variable is a name you use to refer to a value. Its type tells you what kind of value you have, such as a number or a piece of text.',
      syntaxHelp: 'Read “const items = 4;” as “give items the fixed value 4”. The = assigns it, const prevents reassignment and the semicolon ends the instruction. Quotes mark text. 4 + 1 gives 5, while 4 + "1" joins the digits into "41". In console.log(items), the dot selects the print action and the parentheses hold what to show.',
      analogy: 'A shop shows a count beside its cart icon. When a shopper adds one item, the page needs a new count based on the old one.',
      input: { label: 'Items already in the cart', valueText: count('item'), min: 0, max: 8, initial: 2 },
      prediction: {
        question: 'The cart contains 2 items. What will the console print after adding the number 1?',
        choices: ['21', '3', '2'], correct: 1,
        feedback: [
          '21 would come from 2 + "1". Look for quotation marks around the 1 before deciding whether to join the digits.',
          'Both inputs are numbers. Adding one gives a new count of 3.',
          '2 is the starting count called items. The print instruction asks for next, the result after adding one.',
        ],
        why: 'Both values are numbers, so + calculates 2 plus 1. The original name items still refers to 2.',
      },
      practice: {
        value: 7, task: 'Set the slider to 7 items. Step through the addition and check that next becomes 8 while items stays 7.',
        why: 'The calculation creates a new result. Only console.log sends it to the output area.',
      },
      bug: {
        task: 'The page joins a digit to the count. Make every click increase the count by exactly one.',
        hint: 'Quotation marks make "1" text. Which repair adds a number?',
        fixes: [
          { line: 'const next = items - 1;', feedback: 'Subtracting 1 removes an item. A cart with 2 items would drop to 1.' },
          { line: cartLine, feedback: 'When one side of + is text here, JavaScript turns the other side into text and joins them. Removing the quotes restores addition.' },
          { line: 'const next = items * 2;', feedback: 'Multiplying by 2 doubles the count. A cart with 2 items would jump to 4 after one click.' },
        ],
        correct: 1,
      },
      run(items, broken): Trace {
        const next = broken ? items + '1' : items + 1;
        return {
          lines: ['const items = ' + items + ';', broken ? 'const next = items + "1";' : cartLine, 'console.log(next);'],
          frames: [
            { line: 1, vars: { items }, note: 'The name items now refers to the number ' + items + '.' },
            { line: 2, vars: { items, next }, note: broken
              ? 'One side is text, so + joins the digits into the text "' + next + '".'
              : 'Add one to ' + items + '. The new name next refers to the number ' + next + '.' },
            { line: 3, vars: { items, next }, note: 'Print next. The display alone cannot tell you whether those digits came from text or a number.', output: String(next) },
          ],
        };
      },
      takeaway: 'Check the type of each value before using +. The same symbol can add numbers or join text.',
    }),
    example({
      title: 'Conditions · apply free shipping',
      concept: 'A condition is a question with a true or false answer. A program uses the answer to decide which instructions to run.',
      syntaxHelp: 'In if (subtotal >= 50) { ... }, the parentheses hold the test. The >= sign means “at least”. Instructions inside the braces run when the test is true. An optional else block runs when it is false. Using let lets you change the fee later. For $60 the test passes, so the fee changes.',
      analogy: 'A checkout clerk starts with a $5 delivery fee and removes it for orders worth $50 or more. An order worth exactly $50 qualifies.',
      input: { label: 'Order subtotal in dollars', valueText: count('dollar'), min: 40, max: 60, initial: 50 },
      prediction: {
        question: 'The order subtotal is exactly $50. Which shipping fee in dollars does the rule print?',
        choices: ['5', '50', '0'], correct: 2,
        feedback: [
          '5 is the starting fee. It would stay 5 at exactly $50 if the comparison used > alone. Look at the extra = in >=.',
          '50 is the order subtotal. The last instruction prints shipping, a separate amount. Follow the line that updates that name.',
          'The cutoff includes exactly $50. The shop removes the fee.',
        ],
        why: 'The test includes equality. At $50 the condition is true, so the fee changes to zero.',
      },
      practice: {
        value: 49, task: 'Set the slider to 49 dollars. Watch which line gets skipped and check that the printed fee stays 5.',
        why: '49 is below the cutoff. The program goes directly from the condition to the print instruction.',
      },
      bug: {
        task: 'The shop charges shipping at exactly $50. Make every order from $50 upwards qualify.',
        hint: 'A strict > test leaves out the boundary. Check $49, $50 and $51.',
        fixes: [
          { line: shippingLine, feedback: 'The test subtotal >= 50 includes the boundary and every larger amount. Lower amounts retain the original fee.' },
          { line: 'if (subtotal < 50) {', feedback: 'The < sign gives free shipping only to orders below $50. A $49 order would qualify and a $50 order would still pay $5.' },
          { line: 'if (subtotal >= 55) {', feedback: 'The >= 55 check starts free shipping at $55. It misses orders from $50 to $54, which should also ship for free.' },
        ],
        correct: 0,
      },
      run(subtotal, broken): Trace {
        const qualifies = broken ? subtotal > 50 : subtotal >= 50;
        const shipping = qualifies ? 0 : 5;
        const frames: TraceFrame[] = [
          { line: 1, vars: { subtotal }, note: 'Read the order value before shipping.' },
          { line: 2, vars: { subtotal, shipping: 5 }, note: 'Set the starting shipping fee to $5. The word let allows a later change.' },
          { line: 3, vars: { subtotal, shipping: 5 }, note: subtotal + (broken ? ' > 50' : ' >= 50') + ' is ' + qualifies + '. ' +
            (qualifies ? 'Enter the block to remove the fee.' : 'Skip the block and keep the $5 fee.') },
        ];
        if (qualifies) frames.push({ line: 4, vars: { subtotal, shipping }, note: 'Assign zero to shipping. The order subtotal is unchanged.' });
        frames.push({ line: 6, vars: { subtotal, shipping }, output: String(shipping), note: 'Print the shipping charge in dollars.' });
        return {
          lines: ['const subtotal = ' + subtotal + ';', 'let shipping = 5;', broken ? 'if (subtotal > 50) {' : shippingLine, '  shipping = 0;', '}', 'console.log(shipping);'],
          frames,
        };
      },
      takeaway: 'Try the amount just below a cutoff, the cutoff itself and the next amount above it.',
    }),
    example({
      title: 'Loops · award loyalty points',
      concept: 'A loop repeats a group of instructions. A counter keeps track of how many turns have finished so the program knows when to stop.',
      syntaxHelp: 'Read while (processed < orders) as “repeat while fewer orders have been processed than we have”. After each turn, processed = processed + 1 adds one to the old count and saves it. With two orders the counter goes from 0 to 1 to 2. At 2 the test fails and the loop stops.',
      analogy: 'A loyalty desk adds two points for each completed order. The customer can see a running balance after each addition.',
      input: { label: 'Completed orders', valueText: count('order'), min: 1, max: 5, initial: 3 },
      prediction: {
        question: 'Three orders earn two points each. What will the last printed balance be?',
        choices: ['6', '3', '2'], correct: 0,
        feedback: [
          'Each order earns two more points. The three printed balances are 2, 4 and 6.',
          '3 counts the orders processed. The program prints the points balance, which grows by two each time.',
          '2 is the first balance. The loop still has two orders left. Carry that first balance forward as you add the next points.',
        ],
        why: 'The balances are 2, 4 and 6. Once the counter reaches 3, the next test is false.',
      },
      practice: {
        value: 4, task: 'Set the slider to 4 orders. Watch the balance rise through 2, 4, 6 and 8. Step once more to see the final condition check.',
        why: 'After four passes, processed equals orders. The loop checks again and stops without printing a fifth balance.',
      },
      bug: {
        task: 'Each receipt shows a balance of 2. Carry the old balance into each update and add two points.',
        hint: 'Read the old value on the right of = before replacing it on the left.',
        fixes: [
          { line: 'points = points + 1;', feedback: 'Adding 1 awards only one point per order. Three orders would earn 3 points instead of 6.' },
          { line: 'points = points * 2;', feedback: 'The balance starts at 0. Multiplying 0 by 2 leaves it at 0 on every pass.' },
          { line: pointsLine, feedback: 'Assigning 2 repeatedly discards earlier points. Adding 2 to the previous balance retains them.' },
        ],
        correct: 2,
      },
      run(orders, broken): Trace {
        let processed = 0;
        let points = 0;
        const balances: number[] = [];
        const frames: TraceFrame[] = [
          { line: 1, vars: { orders }, note: 'Read how many orders need points.' },
          { line: 2, vars: { orders, processed }, note: 'No orders have been processed yet.' },
          { line: 3, vars: { orders, processed, points }, note: 'Start the balance at zero.' },
        ];
        function record(line: number, note: string) {
          frames.push({ line, vars: { orders, processed, points }, note, output: balances.join('\n') });
        }
        while (processed < orders) {
          record(4, processed + ' is less than ' + orders + '. Start order ' + (processed + 1) + '.');
          points = broken ? 2 : points + 2;
          record(5, broken ? 'Replace the balance with 2. Earlier points are lost.' : 'Add two points to the previous balance.');
          processed += 1;
          record(6, 'Record one more completed order. The counter is now ' + processed + '.');
          balances.push(points);
          record(7, 'Print the updated balance and go back to the condition.');
        }
        record(4, 'All ' + orders + ' orders are done. The condition is false and the loop ends.');
        return {
          lines: [
            'const orders = ' + orders + ';', 'let processed = 0;', 'let points = 0;', 'while (processed < orders) {',
            '  ' + (broken ? 'points = 2;' : pointsLine), '  processed = processed + 1;', '  console.log(points);', '}',
          ],
          frames,
        };
      },
      takeaway: 'Track the counter and the running balance separately. One decides when to stop and the other remembers the result.',
    }),
    example({
      title: 'Functions · price an order line',
      concept: 'A function is a reusable set of instructions. Calling the function runs those instructions. A function can take an input and hand back a result.',
      syntaxHelp: 'In function priceFor(units), units is the input name, called a parameter. Calling priceFor(2) supplies 2 as the input value, called an argument. The * sign multiplies, so 2 * 4 gives 8. The word return passes the result back to the line that called the function.',
      analogy: 'A shop charges $4 per refill. The checkout asks a pricing desk for the cost of a given quantity. The desk sends back an amount for the checkout to print.',
      input: { label: 'Refills ordered', valueText: count('refill'), min: 1, max: 8, initial: 3 },
      prediction: {
        question: 'The checkout calls priceFor with 3 refills. What amount in dollars comes back?',
        choices: ['7', '12', '4'], correct: 1,
        feedback: [
          '7 comes from adding 3 and 4. Check the * sign. Every refill costs $4, so there is a $4 charge for each of the three refills.',
          'The call passes in 3. Multiplying by the price of 4 gives a total of 12.',
          '4 is the price for a single refill. The input units tells the function how many of those charges to include.',
        ],
        why: 'The parameter units receives 3. The function multiplies it by 4, then returns 12.',
      },
      practice: {
        value: 5, task: 'Set the slider to 5 refills. Follow the value 20 back to subtotal. Notice when the local names units and amount leave the trace.',
        why: 'The local names belong to this call. After it finishes, the caller keeps the returned number in subtotal.',
      },
      bug: {
        task: 'The pricing desk adds the quantity to the unit price. Restore the $4 charge for each refill.',
        hint: 'Each extra unit should add another $4 to the price.',
        fixes: [
          { line: amountLine, feedback: 'Multiplication by 4 charges for every unit. A fixed amount would only be right for one refill.' },
          { line: 'const amount = units - 4;', feedback: 'This subtracts 4 from the refill count. For 3 refills, the price would be negative (3 − 4 = −1).' },
          { line: 'const amount = 4;', feedback: 'A fixed $4 charge ignores the quantity. Three refills would cost just $4 instead of $12.' },
        ],
        correct: 0,
      },
      run(quantity, broken): Trace {
        const units = quantity;
        const amount = broken ? units + 4 : units * 4;
        const subtotal = amount;
        return {
          lines: [
            'function priceFor(units) {', '  ' + (broken ? 'const amount = units + 4;' : amountLine),
            '  return amount;', '}', 'const quantity = ' + quantity + ';', 'const subtotal = priceFor(quantity);', 'console.log(subtotal);',
          ],
          frames: [
            { line: 5, vars: { quantity }, note: 'The function is available. Its body waits for a call. Record the order quantity.' },
            { line: 1, vars: { quantity, units }, note: 'Line 6 calls priceFor. Inside this call, units receives ' + units + '.' },
            { line: 2, vars: { quantity, units, amount }, note: broken ? 'Add 4 to the count. This mixes two different units.' : 'Multiply the refill count by the $4 unit price.' },
            { line: 3, vars: { quantity, units, amount }, note: 'Return ' + amount + ' to the waiting calculation on line 6.' },
            { line: 6, vars: { quantity, subtotal }, note: 'The caller stores the result in subtotal. The local names inside the function are no longer available.' },
            { line: 7, vars: { quantity, subtotal }, note: 'The checkout prints the subtotal in dollars.', output: String(subtotal) },
          ],
        };
      },
      takeaway: 'A function can return a number without printing it. The caller decides how to use that number.',
    }),
    example({
      title: 'Arrays and objects · pack a mixed order',
      concept: 'An array is an ordered list. An object groups facts about one thing under names called properties. A list of objects can keep a product name and its quantity together in each row.',
      syntaxHelp: 'In { name: "Pen", qty: 5 }, each colon pairs a name with a value. A comma separates the pairs. Square brackets [ ] hold a list of rows. The first row is order[0], so order[0].qty reads 5 if the pens come first. In for (const item of order), item takes one row at a time. The dot in item.qty reads that row’s quantity.',
      analogy: 'A packing slip has one row per product. Add the quantities across rows to find the number of individual items going into the parcel.',
      input: { label: 'Caps in the middle row', valueText: count('cap'), min: 1, max: 6, initial: 4 },
      prediction: {
        question: 'The slip lists 2 bags, 4 caps and 3 mugs. What total should the packing desk print?',
        choices: ['3', '12', '9'], correct: 2,
        feedback: [
          '3 counts product rows. Each row can contain several items. Look at the qty value on every row.',
          '12 would count the four caps three times. The name item moves to a different row on each turn. Use its own quantity each time.',
          'The running total goes from 2 to 6 to 9 as the loop visits all three rows.',
        ],
        why: 'Three rows describe 2 + 4 + 3 individual items. Each pass adds the quantity from the current row.',
      },
      practice: {
        value: 5, task: 'Set the slider to 5 caps. Look for running totals of 2, 7 and 10 as item moves through the list.',
        why: 'Changing the cap row affects the second addition. The last pass still adds three mugs.',
      },
      bug: {
        task: 'The packer counts the middle row three times. Read the quantity from the current product on every pass.',
        hint: 'order[1] always means the second row. The name item changes on each pass.',
        fixes: [
          { line: 'total = total + order[0].qty;', feedback: 'order[0] always reads the first row instead of the current item. The loop adds 2 bags three times and counts 6 items.' },
          { line: sumLine, feedback: 'The loop assigns the next object to item. Its qty property gives the amount to add for that product.' },
          { line: 'total = total + order[2].qty;', feedback: 'order[2] always reads the third row. Counting 3 mugs three times gives 9 even if the number of caps changes.' },
        ],
        correct: 1,
      },
      run(caps, broken): Trace {
        const rows = [{ name: 'Bag', qty: 2 }, { name: 'Cap', qty: caps }, { name: 'Mug', qty: 3 }];
        const order = rows.map(row => row.name + ' × ' + row.qty).join(', ');
        let total = 0;
        const frames: TraceFrame[] = [
          { line: 5, vars: { order }, note: 'Lines 1 to 5 create a list of three objects. The trace shows each product and its quantity.' },
          { line: 6, vars: { order, total }, note: 'Start with an empty parcel.' },
        ];
        for (const row of rows) {
          const item = row.name + ' × ' + row.qty;
          frames.push({ line: 7, vars: { order, total, item }, note: 'The loop selects the next product, ' + row.name + '.' });
          total += broken ? caps : row.qty;
          frames.push({ line: 8, vars: { order, total, item }, note: broken
            ? 'The fixed position 1 reads the cap quantity every time.'
            : 'Add ' + row.qty + ' from the current product. The parcel now contains ' + total + ' items.' });
        }
        frames.push({ line: 10, vars: { order, total }, note: 'All three rows have been visited. Print the number of packed items.', output: String(total) });
        return {
          lines: [
            'const order = [', '  { name: "Bag", qty: 2 },', '  { name: "Cap", qty: ' + caps + ' },',
            '  { name: "Mug", qty: 3 }', '];', 'let total = 0;', 'for (const item of order) {',
            '  ' + (broken ? 'total = total + order[1].qty;' : sumLine), '}', 'console.log(total);',
          ],
          frames,
        };
      },
      takeaway: 'Use an array to preserve order, an object to group related facts and the current loop item to read each row once.',
    }),
  ],
};

export default course;
