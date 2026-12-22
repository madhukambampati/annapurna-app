// Browser exercises for Python 3. Last reviewed 2026-12-22.
// Each recall task changes the problem as well as the inputs.
// Keep runnable solutions in tests, outside the learner bundle.
export type ShopId = 'print' | 'stock' | 'discount' | 'basket' | 'tax' | 'audit' | 'checkout' | 'returns';
export interface ShopCase {
  label: string;
  input: string;
  expected: string;
  why: string;
}

export interface ShopTask {
  concept: string;
  analogy: string;
  brief: string;
  starter: string;
  sample: string;
  walk: string;
  hints: string[];
  discussion: string;
  reasoning: string;
  cases: ShopCase[];
  references: { label: string; url: string }[];
}

const docs = 'https://docs.python.org/3/';
const names = { label: 'Numbers and assignment', url: docs + 'tutorial/introduction.html#numbers' };
const show = { label: 'The print function', url: docs + 'library/functions.html#print' };
const decide = { label: 'Choosing with if', url: docs + 'tutorial/controlflow.html#if-statements' };
const repeat = { label: 'Repeating with for', url: docs + 'tutorial/controlflow.html#for-statements' };
const helper = { label: 'Defining functions', url: docs + 'tutorial/controlflow.html#defining-functions' };

// Inputs are fixed exercise data. JSON numbers, strings and flat numeric
// lists here have the same spelling in Python. No learner data is interpolated.
function check(label: string, values: Record<string, number | string | number[]>, output: string | number, why: string): ShopCase {
  return {
    label, input: Object.entries(values).map(([key, value]) => key + ' = ' + JSON.stringify(value)).join('\n'),
    expected: String(output), why,
  };
}

const tasks: Record<ShopId, { first: ShopTask; recall: ShopTask }> = {
  print: {
    first: {
      concept: 'A program is a set of instructions a computer follows. A variable is a name for a value. In Python, = makes the name on the left refer to the value on the right. To show that value on screen, put the name inside print().',
      analogy: 'A shelf label stays the same while the number of packs on that shelf changes.',
      brief: 'The scanner gives you a number called qty, short for quantity. Write one instruction to display that number alone. Each customer has a different quantity.',
      starter: '',
      sample: 'lane = 4\nprint(lane)',
      walk: 'The first line gives 4 the name lane. Nothing appears yet. Python then looks up lane and displays 4. The round brackets hold what you want to show.',
      hints: ['The input line already runs before your code. Leave its value alone.', 'Use print with the supplied name between the brackets. Quotes would print the letters of the name.'],
      discussion: 'Why would a program that always shows 3 seem to work at first?',
      reasoning: 'It would pass an order of three packs by coincidence. Change the input to one pack to check that the program reads the scanner.',
      cases: [3, 1, 0, 12, 24].map(qty => check(qty + (qty === 1 ? ' pack' : ' packs'), { qty }, qty, 'The scanner supplied ' + qty + '. Display its value once, without a label.')),
      references: [names, show],
    },
    recall: {
      concept: 'Text in quotes is called a string. Two names can hold different strings. Python follows print instructions from top to bottom.',
      analogy: 'A parcel needs the town first and the street on the next line. The order of the printed lines matters.',
      brief: 'A printer receives aisle and item. Print the item first and its aisle second, on separate lines. Keep spaces and any leading zero.',
      starter: '',
      sample: 'town = "Pune"\nstreet = "Park Road"\nprint(town)\nprint(street)',
      walk: 'The first two lines give names to text. The last two display Pune, then Park Road on the next line. The quotes are part of the code only.',
      hints: ['The order of the inputs need not be the order of the output.', 'Use two print instructions. Look up each name without quotes.'],
      discussion: 'Why keep an aisle code like "03" as text?',
      reasoning: 'It is a label. Turning it into the number 3 loses the zero the customer sees on the sign.',
      cases: ([['03', 'Green tea'], ['B7', 'Oats'], ['01', 'Oats'], ['01', 'Tea']] as const).map(([aisle, item]) =>
        check(item + ' · ' + aisle, { aisle, item }, item + '\n' + aisle, 'The shopper reads the product before the exact aisle code.')),
      references: [show, { label: 'Text in Python', url: docs + 'tutorial/introduction.html#text' }],
    },
  },
  stock: {
    first: {
      concept: 'An expression gives a value. In a calculation, use - to subtract and * to multiply. You can name the result, then print it. Subtracting by itself does not change either input.',
      analogy: 'A shop starts with a full shelf. Every pack sold leaves one fewer pack to sell.',
      brief: 'The starting pack count is called stock. The number the customer bought is called sold. Print the remaining count. The shop never sells more than it has in this exercise.',
      starter: '',
      sample: 'minutes = 40\nused = 12\nleft = minutes - used\nprint(left)',
      walk: 'Python looks up 40 and 12, subtracts 12, then gives the result 28 the name left. The last line displays 28.',
      hints: ['Start with the earlier count. Which number reduces it?', 'You can print a calculation directly, or save it under a new name first.'],
      discussion: 'What should the result be when the last pack is sold?',
      reasoning: 'The shelf is empty, so the remaining count is zero. Showing the number sold would give the wrong count for the next customer.',
      cases: ([[12, 5], [12, 0], [3, 3], [0, 0], [100, 1]] as const).map(([stock, sold]) =>
        check(stock + ' before · ' + sold + ' sold', { stock, sold }, stock - sold, 'Take ' + sold + ' away from ' + stock + '. Both numbers count packs.')),
      references: [names],
    },
    recall: {
      concept: 'A calculation can join several changes. Use * to multiply. Multiplication happens before addition and subtraction. Brackets can make that order clearer.',
      analogy: 'Unpacking three boxes adds all their contents to the shelf, even if the invoice lists just three boxes.',
      brief: 'The shelf starts with stock loose packs. A delivery brings boxes full of packs, with size packs in each box. Remove the count called damaged. Print how many usable packs remain. A delivery can contain zero boxes.',
      starter: '',
      sample: 'rows = 3\nseats = 8\nextra = 2\nprint((rows * seats) + extra)',
      walk: 'Three rows of eight give 24 seats. Two extra chairs bring that to 26, which is printed.',
      hints: ['Change boxes into packs before you add anything.', 'Add the delivery to the opening count. Subtract damaged once from the combined count.'],
      discussion: 'How would you catch a program that adds the number of boxes directly to stock?',
      reasoning: 'Test a box containing more than one pack. For two boxes of six the count must rise by twelve before damage, rather than two.',
      cases: ([[4, 3, 6, 2], [4, 0, 6, 2], [0, 2, 12, 0], [7, 1, 5, 12], [4, 3, 5, 2]] as const).map(([stock, boxes, size, damaged]) =>
        check(boxes + ' boxes of ' + size, { stock, boxes, size, damaged },
          stock + boxes * size - damaged, 'The delivery adds ' + boxes * size + ' packs. Remove ' + damaged + ' damaged packs once.')),
      references: [names],
    },
  },
  discount: {
    first: {
      concept: 'A condition is a question with a yes or no answer. Python calls these answers True and False. An if line ends in a colon. Indent the next line with four spaces to run it only for yes. An else line covers no.',
      analogy: 'A cashier checks whether a receipt meets the amount printed on a coupon before taking money off.',
      brief: 'The bill before savings is called subtotal. Use whole rupees. At ₹500 or more, deduct ₹50 exactly once. Below ₹500, keep the original amount. Print just the amount after savings.',
      starter: '',
      sample: 'visits = 3\nif visits >= 3:\n    print("Gift")\nelse:\n    print("Regular")',
      walk: 'The sign >= means greater than or equal to. Use < for less than and <= for less than or equal to. Three qualifies, so Python prints Gift. Only one of the two indented instructions runs.',
      hints: ['Check the wording “or more”. An order of exactly ₹500 qualifies.', 'Use subtotal as the starting amount in both branches. Subtract the fixed saving only in the qualifying branch.'],
      discussion: 'Which two adjacent prices would reveal a mistake at the cutoff?',
      reasoning: '₹499 must stay at ₹499. ₹500 must drop to ₹450. Testing only a much larger bill could miss the equality mistake.',
      cases: [720, 499, 500, 501, 0, 1000].map(subtotal =>
        check('₹' + subtotal, { subtotal }, subtotal >= 500 ? subtotal - 50 : subtotal,
          subtotal >= 500 ? 'This purchase reaches ₹500. Remove one ₹50 coupon, even for a large order.' : 'This receipt is below ₹500. Keep its full amount.')),
      references: [decide],
    },
    recall: {
      concept: 'When three outcomes are possible, elif adds another test after if. Python takes the first matching branch and skips the rest.',
      analogy: 'A delivery desk checks the weight of a parcel before choosing one of three shipping bands.',
      brief: 'weight is a parcel’s weight in grams. Print 20 for up to 500 g, 35 for more than 500 through 1000 g, or 60 for anything heavier. All weights are positive.',
      starter: '',
      sample: 'age = 11\nif age < 5:\n    print("Free")\nelif age <= 12:\n    print("Child")\nelse:\n    print("Adult")',
      walk: 'Eleven misses the first test and meets the second. The sign <= includes the limit. The program prints Child once.',
      hints: ['Which weight band includes exactly 1000 g?', 'Test the lightest band first. The middle test then only needs to check its upper limit.'],
      discussion: 'What could go wrong with two separate if statements?',
      reasoning: 'A parcel weighing 300 g meets both upper limits. Two independent checks could print two charges. A single chain selects just one.',
      cases: [650, 1, 500, 501, 1000, 1001].map(weight =>
        check(weight + ' g', { weight }, weight <= 500 ? 20 : weight <= 1000 ? 35 : 60,
          weight <= 500 ? 'The light band includes 500 g.' : weight <= 1000 ? 'The middle band includes 1000 g.' : 'This parcel exceeds the second limit.')),
      references: [decide],
    },
  },
  basket: {
    first: {
      concept: 'A list holds items in order inside square brackets. A for loop visits each item. A running total starts at zero and grows each time another item is added.',
      analogy: 'A checkout scanner adds each new price to the amount already on screen. Scanning two identical packs counts both.',
      brief: 'prices holds one whole-rupee price per item. Use a loop to add them and print only the final subtotal. An empty basket costs zero.',
      starter: '',
      sample: 'times = [4, 7]\nminutes = 0\nfor time in times:\n    minutes = minutes + time\nprint(minutes)',
      walk: 'The name time refers to 4 on the first turn and 7 on the second. Each turn reads the old total before replacing it. Moving print back to the left places it after the loop. It shows 11 once.',
      hints: ['Set a total before the loop so the empty basket has a value too.', 'Indent only the addition. Leave the output instruction after the loop.'],
      discussion: 'Why is a basket containing two equal prices a useful test?',
      reasoning: 'Equal prices can belong to different products. A calculation that removes duplicates would undercharge the customer.',
      cases: [[60, 40, 15], [], [12], [20, 20], [0, 15, 0, 90], [2, 4, 6, 8, 9, 1]].map(prices =>
        check(prices.length ? 'Prices ' + prices.join(', ') : 'Empty basket', { prices }, prices.reduce((sum, n) => sum + n, 0),
          prices.length ? 'Count every listed price once. Only the final sum goes on the receipt.' : 'There are no turns in this loop. The starting total must still print.')),
      references: [repeat, { label: 'Lists', url: docs + 'tutorial/introduction.html#lists' }],
    },
    recall: {
      concept: 'A loop can check a condition each time it visits a value. A counter adds one for each match, regardless of how large the value is.',
      analogy: 'An inspector puts one tick on a sheet for each nearly empty shelf.',
      brief: 'counts lists the packs on each shelf. Print how many shelves have fewer than 3 packs. Include shelves with zero. With no shelves, print 0.',
      starter: '',
      sample: 'ages = [9, 13, 15]\nteens = 0\nfor age in ages:\n    if age >= 13:\n        teens += 1\nprint(teens)',
      walk: 'The extra indentation puts the update inside the test. += 1 adds one to the previous count. Two ages in this group qualify, so the output is 2.',
      hints: ['A shelf with 2 packs contributes one shelf. A shelf with 3 contributes nothing.', 'Begin at zero and increase the counter by one only when the shelf qualifies.'],
      discussion: 'Why include a shelf with no packs?',
      reasoning: 'An empty shelf is the most urgent one. Accidentally testing the count as a yes or no value would skip zero.',
      cases: [[5, 2, 0, 3], [3], [2], [], [0, 0, 1], [5, 4, 7], [1, 2, 3, 4, 0]].map(counts =>
        check(counts.length ? 'Shelf counts ' + counts.join(', ') : 'No shelves', { counts }, counts.filter(n => n < 3).length,
          'Count one shelf per entry below 3. Adding the number of packs answers a different question.')),
      references: [repeat, decide],
    },
  },
  tax: {
    first: {
      concept: 'A function gives a calculation a name so it can be reused. def starts its definition. A parameter is the local name for an input. return sends the result back to the line that called the function.',
      analogy: 'A cashier hands a bill to a colleague for a calculation. The colleague gives the figure back to the cashier, who decides whether to print it.',
      brief: 'The price after savings is called net. Print only the tax. Our fictional GST (goods and services tax) is ₹5 per ₹100, rounded down to whole rupees. Try writing a function and printing its result. This exercise checks the output only. Real tax rates and rounding rules vary.',
      starter: '',
      sample: 'def crates(bottles):\n    return bottles // 6\nprint(crates(13))',
      walk: 'The call gives bottles the value 13. Use // to divide and round down. Thirteen bottles fill two crates of six with one bottle left. The function returns 2, then print displays 2.',
      hints: ['For 5%, first multiply the amount by 5, then divide by 100. Rounding earlier can lose money.', 'Write the calculation with * to multiply and // to divide. If you use a function, put return inside it and print the result outside.'],
      discussion: 'Why does rounding before multiplication give the wrong result for ₹150?',
      reasoning: 'Dividing 150 by 100 and rounding down first gives 1. Multiplying by 5 would then give 5. Five percent of 150 is 7.5, so the agreed tax is ₹7.',
      cases: [150, 0, 19, 20, 21, 599, 1000].map(net =>
        check('₹' + net + ' after savings', { net }, Math.floor(net * 5 / 100),
          'The tax is ' + net * 5 + ' divided by 100, rounded down. Leave out the original price.')),
      references: [helper, names],
    },
    recall: {
      concept: 'A function can use more than one input. When calling it, pass the values in the same order as the names in its definition.',
      analogy: 'A courier charges for every parcel box used, including the last partly filled one.',
      brief: 'items is a count and capacity is how many items fit in a box. Every box costs ₹4 to ship. Print the fee for the fewest boxes needed, including any partial box. No items means no fee. Try a function with two inputs.',
      starter: '',
      sample: 'def spare(days, week):\n    return days % week\nprint(spare(17, 7))',
      walk: 'The inputs are 17 and 7. The % operator finds the remainder after division. Two full weeks use 14 days, so the function returns 3 and print displays 3.',
      hints: ['Count full boxes. An extra box is needed only when some items are left over.', 'For nonnegative counts, adding capacity minus one before // capacity rounds up. Multiply the box count by 4.'],
      discussion: 'Why is it unsafe to always add one box after dividing?',
      reasoning: 'An exact multiple already fits. Charging for another box would overcharge on a full shipment and even on an empty order.',
      cases: ([[13, 6], [12, 6], [0, 5], [1, 5], [6, 1], [13, 4]] as const).map(([items, capacity]) =>
        check(items + (items === 1 ? ' item' : ' items') + ' · ' + capacity + ' per box', { items, capacity }, Math.ceil(items / capacity) * 4,
          items % capacity ? 'One partly filled box is needed after the full ones.' : 'All items fit exactly. No extra box is needed.')),
      references: [helper, names],
    },
  },
  audit: {
    first: {
      concept: 'A boundary is where a rule changes its answer. Debugging means finding why a program disagrees with that rule. Reproduce the failure, change one thing and retest both sides.',
      analogy: 'If a shelf warning appears one sale too late, the team can run out before the next delivery arrives.',
      brief: 'Support reports that a low-stock warning sometimes goes missing. Run the supplied code first. After selling sold packs out of stock, print Reorder if 5 or fewer remain. Otherwise print Ready. Repair the rule for all sales.',
      starter: 'left = stock - sold\nif left < 5:\n    print("Reorder")\nelse:\n    print("Ready")',
      sample: 'capacity = 8\npeople = 8\nprint(people == capacity)',
      walk: 'The sign == asks whether two values are equal. Eight matches eight so the screen shows True. A single = gives a name a value.',
      hints: ['Work out the remaining packs by hand for the failed sale. Is the count wrong, or the decision?', 'Compare the output for 4, 5 and 6 packs left. Which test includes equality?'],
      discussion: 'What test should stay in the shop’s test set after this repair?',
      reasoning: 'Keep sales leaving 4, 5 and 6 packs. They catch a missing equality case and a cutoff moved by one pack in either direction.',
      cases: ([[10, 5], [10, 4], [10, 6], [5, 0], [6, 6], [99, 1]] as const).map(([stock, sold]) =>
        check(stock - sold + ' left from ' + stock, { stock, sold }, stock - sold <= 5 ? 'Reorder' : 'Ready',
          stock - sold <= 5 ? 'The shelf has reached the warning level or fallen below it.' : 'More than five packs remain. A warning would be early.')),
      references: [decide, { label: 'Comparisons', url: docs + 'reference/expressions.html#comparisons' }],
    },
    recall: {
      concept: 'A running balance depends on the direction of every change. A refund reduces what the customer paid. A wrong sign can cause the amount to grow when it should shrink.',
      analogy: 'A customer hands over cash for a purchase. During a refund the cashier hands some of that money back.',
      brief: 'A report works on days without refunds. paid is the original amount, and refunds lists amounts given back. Run the starter and repair it to print the amount the shop kept. Refunds never exceed the payment.',
      starter: 'kept = paid\nfor amount in refunds:\n    kept += amount\nprint(kept)',
      sample: 'balance = 20\nbalance -= 3\nprint(balance)',
      walk: 'The -= instruction subtracts 3 from the previous balance and assigns the result to balance. The display shows 17.',
      hints: ['The opening amount is correct. Inspect its value after the first refund.', 'Each refund moves money out of the shop. Keep the update inside the loop.'],
      discussion: 'Why might an existing test still pass with this bug?',
      reasoning: 'With no refunds the loop body never runs. An empty list tests the starting balance but cannot expose a wrong sign in the update.',
      cases: ([[100, [20, 5]], [100, []], [100, [100]], [85, [20, 20]], [85, [0, 2, 4]]] as const).map(([paid, values]) =>
        check('₹' + paid + ' · ' + values.length + ' refunds', { paid, refunds: [...values] }, paid - values.reduce<number>((sum, n) => sum + n, 0),
          values.length ? 'Each amount reduces what the shop keeps, including repeated amounts.' : 'Nothing was given back. Keep the opening amount.')),
      references: [repeat, names],
    },
  },
  checkout: {
    first: {
      concept: 'A checkout must keep the invoice and stock count consistent. A rejected sale must change neither the customer’s balance nor the stock. A successful sale follows a fixed order of calculations.',
      analogy: 'The cashier counts available packs, applies a coupon, calculates tax on the reduced price and hands over a receipt.',
      brief: 'Build a checkout for one product. stock is available packs, qty is requested packs and price is rupees per pack. If qty exceeds stock, charge zero and keep all stock. Otherwise deduct ₹50 once from a subtotal of ₹500 or more. Add fictional GST of 5% on the reduced amount, rounding the tax down to whole rupees. Print two numbers on separate lines, amount due first and remaining stock second.',
      starter: '',
      sample: 'seats = 5\nparty = 6\naccepted = 0\nif party <= seats:\n    accepted = party\nprint(accepted)\nprint(seats - accepted)',
      walk: 'Six people cannot fit. The accepted count stays at zero and all five seats remain. The two lines show 0 and 5. A refusal can still have a measurable result.',
      hints: ['Separate the decisions. Compute the subtotal with multiplication, apply the discount once, then calculate tax on what remains.', 'Use separate if blocks at the same indentation. A final stock check can replace the charge with zero and leave stock unchanged. Print after all decisions.'],
      discussion: 'How could a correct receipt still hide a serious defect?',
      reasoning: 'A rejected order could show zero due while still removing stock. Check both results together. A real shop would also have to guard against two cashiers selling the last pack at the same time.',
      cases: [checkoutCase(14, 10, 55), checkoutCase(10, 10, 50), checkoutCase(11, 10, 50), checkoutCase(9, 10, 50),
        checkoutCase(0, 1, 99), checkoutCase(6, 6, 83), checkoutCase(8, 7, 72), checkoutCase(3, 1, 19), checkoutCase(99, 99, 99)],
      references: [decide, names],
    },
    recall: {
      concept: 'A change request updates a business rule. Replace the outdated rule and check that unrelated behavior still works. Here the number of packs determines savings.',
      analogy: 'A wholesaler gives a lower unit price for a full crate, even if the total value is small.',
      brief: 'Use stock, qty and price for a wholesale order. For at least 12 packs, take ₹2 off every pack. Prices are whole rupees per pack, at least ₹2. There is no other discount. Add fictional GST of 5% to the discounted order, rounding tax down once. Reject the whole order if it exceeds stock. Print the amount due then remaining stock on separate lines. A refusal costs zero and leaves stock unchanged.',
      starter: '',
      sample: 'hours = 4\nrate = 60\nif hours >= 4:\n    rate -= 5\nprint(rate * hours)',
      walk: 'Four hours qualify for a rate of 55 per hour. The new rate applies to all four hours. The result is 220.',
      hints: ['Test 11 and 12 packs at the same price. An expensive order for 11 packs still pays the ordinary price.', 'Calculate savings per pack before multiplying, then calculate tax on the combined order. Check stock independently.'],
      discussion: 'How would you prove the old coupon rule has actually been removed?',
      reasoning: 'Try a costly order below 12 packs and a cheap one at exactly 12. Only the second qualifies. A separate refusal test protects the stock rule.',
      cases: ([[15, 12, 10], [15, 11, 60], [11, 12, 60], [12, 12, 2], [20, 13, 43], [5, 5, 10], [0, 1, 3]] as const)
        .map(([stock, qty, price]) => {
          const net = qty * (price - (qty >= 12 ? 2 : 0));
          return check(qty + ' at ₹' + price + ' · ' + stock + ' available', { stock, qty, price },
            qty > stock ? '0\n' + stock : (net + Math.floor(net / 20)) + '\n' + (stock - qty),
            qty > stock ? 'No partial deliveries. Leave stock intact.' : 'The revised subtotal is ₹' + net + '. Add tax once, then check stock separately.');
        }),
      references: [decide, names],
    },
  },
  returns: {
    first: {
      concept: 'A return changes two records. Only packs still eligible for return may increase stock and cause a refund. Including earlier returns keeps the total returned count within the original sale.',
      analogy: 'A customer bought four packs and already returned three. A second request for two packs cannot be accepted in full.',
      brief: 'sold is the original quantity and prior is the count already returned. A customer asks to return qty more packs. Accept only a positive quantity within the remaining allowance. paid is the final rupees paid per pack, including tax and savings. stock counts the packs already on the shelf. Print the refund and then the updated stock on separate lines. For a rejected request print 0 and the unchanged stock. Never recalculate tax or accept part of a request.',
      starter: '',
      sample: 'issued = 6\nused = 5\nrequested = 1\nprint(requested > 0 and requested <= issued - used)',
      walk: 'Use > for greater than. The word and requires both tests to pass. The request is positive and one voucher remains, so the output is True.',
      hints: ['The return limit comes from the original sale and earlier returns. The shelf count tells you where to add accepted packs.', 'Start with a refund of zero. Inside one if, check both the lower and upper limits, then update the refund and stock together.'],
      discussion: 'If a refund request times out, can the cashier safely send it again?',
      reasoning: 'A quantity limit alone cannot identify a repeated request. A real shop would give each return a unique ID, check the refund record and reuse that ID if a retry is necessary. Here each test models only one decision.',
      cases: ([[4, 1, 2, 60, 5], [4, 1, 3, 60, 5], [4, 1, 4, 60, 5], [4, 0, 4, 60, 5], [2, 2, 1, 40, 0],
        [3, 0, -1, 15, 2], [3, 0, 0, 15, 2], [2, 0, 1, 75, 0]] as const).map(([sold, prior, qty, paid, stock]) => {
        const eligible = qty > 0 && qty <= sold - prior;
        return check(qty + ' requested · ' + (sold - prior) + ' eligible', { sold, prior, qty, paid, stock },
          eligible ? (qty * paid) + '\n' + (stock + qty) : '0\n' + stock,
          eligible ? 'Each approved pack refunds ₹' + paid + ' and adds one to shelf stock.' : 'Reject the entire request. The refund and the change in stock are both zero.');
      }),
      references: [decide, { label: 'Combining conditions', url: docs + 'reference/expressions.html#boolean-operations' }],
    },
    recall: {
      concept: 'An exchange needs two available quantities. The customer must have enough packs eligible to return and the shop must have enough replacements. Both stock changes must succeed together.',
      analogy: 'At a service desk, staff hold the new product before accepting the old one. If there is no replacement, the customer keeps the original.',
      brief: 'Exchange qty packs for an equal number of a different flavour at the same price. The receipt allows up to eligible packs. The two shelf counts are original for the old flavour and available for replacements. Accept a positive quantity only if both the receipt and replacement stock allow it. Print three lines in order. First print Accepted or Declined, then the new original count and finally the new available count. A refusal leaves both counts unchanged. All returned packs can be resold.',
      starter: '',
      sample: 'guests = 3\nchairs = 4\nmeals = 2\nprint(guests <= chairs and guests <= meals)',
      walk: 'There are enough chairs but too few meals. The combined test prints False. Satisfying just one limit is insufficient.',
      hints: ['Treat original and available as two separate shelves. Check every limit before moving a pack.', 'Use and to join three comparisons. An accepted quantity adds to original and subtracts from available.'],
      discussion: 'What should stay the same after a successful exchange?',
      reasoning: 'The combined count on the two shelves stays the same. That alone would also pass if nothing moved, so verify each individual count and the decision too.',
      cases: ([[3, 5, 2, 1], [2, 2, 2, 0], [3, 1, 2, 7], [1, 3, 2, 7], [3, 3, 0, 4], [3, 3, -1, 4], [0, 1, 1, 9]] as const)
        .map(([eligible, available, qty, original]) => {
          const accepted = qty > 0 && qty <= eligible && qty <= available;
          return check(qty + ' requested · ' + eligible + ' eligible · ' + available + ' on hand', { eligible, available, qty, original },
            accepted ? 'Accepted\n' + (original + qty) + '\n' + (available - qty) : 'Declined\n' + original + '\n' + available,
            accepted ? 'The old flavour comes back and the new one leaves.' : 'Both shelves keep their original counts because a limit was missed.');
        }),
      references: [decide, { label: 'Combining conditions', url: docs + 'reference/expressions.html#boolean-operations' }],
    },
  },
};

export function shopTask(id: ShopId, recall: boolean): ShopTask {
  return recall ? tasks[id].recall : tasks[id].first;
}

// The interactive checkout uses whole inputs. Reject invalid data before
// generating a Python program or doing arithmetic on it.
export function checkoutCase(stock: number, qty: number, price: number): ShopCase {
  if (![stock, qty, price].every(n => Number.isInteger(n) && n <= 99) || stock < 0 || qty < 1 || price < 1) {
    throw new RangeError('Use stock from 0 to 99 and quantity and price from 1 to 99.');
  }
  const label = qty + ' at ₹' + price + ' · ' + stock + ' available';
  const input = { stock, qty, price };
  if (qty > stock) return check(label, input, '0\n' + stock, 'The shelf cannot fill this order. Charge zero and keep every pack.');
  const subtotal = price * qty;
  const discount = subtotal >= 500 ? 50 : 0;
  const net = subtotal - discount;
  const tax = Math.floor(net * 5 / 100);
  return check(label, input, (net + tax) + '\n' + (stock - qty),
    'From ₹' + subtotal + ', take off ₹' + discount + ' and add ₹' + tax + ' tax. Remove ' + qty + ' packs from stock.');
}
