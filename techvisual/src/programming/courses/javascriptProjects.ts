import type { PracticeProject } from './model';

// Reviewed 2026-12-22. Each download runs locally with Node.js 22 or newer.
// The filename comparison keeps each command-line example quiet when checks.mjs imports it.
export const javascriptProjects: PracticeProject[] = [
  {
    id: 'interactive-calculator',
    title: 'Build an interactive calculator',
    brief: 'A print shop needs quick answers while quoting a job. Let a colleague type two numbers with an operation between them and see the answer in the terminal. Handle addition, subtraction, multiplication and division. Save both files in a new folder for this calculator.',
    preparation: [
      'Run node dispatch.mjs. The first check accepts null for a blank input. Here null means there is no answer. The second check expects 15 for 8 plus 7. It fails because calculate has no arithmetic rules yet.',
      'Try node dispatch.mjs 8 + 7. The list process.argv.slice(2) holds the three pieces of text after the filename. Giving inputs lets you try one rule at a time. Edit only calculate. The word export lets the extra tests call it too.',
      'The starter checks for blank text before using Number to convert each input. Without that check, a space would become zero. Use Number.isFinite on left and right. Return null if either fails. This rejects unreadable numbers and infinity.',
      'An operator is a symbol that chooses a calculation. When op === "+", set result to left + right. Save and try 8 + 7 again. If you see 87, you joined the original text. Use the converted numbers.',
      'Add a rule for "-" that subtracts right from left. For "x" multiply with left * right. For "/" divide left by right, first returning null if right is zero. Compare the operator with each allowed symbol as plain text.',
      'Keep the final return. It gives back a finite result, including zero, or null if no rule matched or the answer is too large. Run node dispatch.mjs again. Both checks should now pass.',
    ],
    filename: 'dispatch.mjs',
    starter: `import assert from "node:assert/strict";

export function calculate(first, op, second) {
  if (first.trim() === "" || second.trim() === "") return null;
  const left = Number(first);
  const right = Number(second);
  // Reject a non-finite input here.
  let result;
  // Set result for +, -, x and /. Check for zero before dividing.
  return Number.isFinite(result) ? result : null;
}

// Run this part only when you launch this file directly.
if (process.argv[1] === import.meta.filename) {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    assert.equal(calculate(" ", "+", "7"), null);
    assert.equal(calculate("8", "+", "7"), 15);
    console.log("Calculator checks passed. Try node dispatch.mjs 6 x 4");
  } else if (args.length === 3) {
    const answer = calculate(args[0], args[1], args[2]);
    console.log(answer ?? "Invalid calculation");
  } else {
    console.log("Enter two numbers and an operator, e.g. node dispatch.mjs 8 + 7");
  }
}`,
    checks: [
      'Run node dispatch.mjs 2.5 x 4. Expect 10. Change x to + and expect 6.5.',
      'Try node dispatch.mjs 3 - 8. Expect -5. Swap 3 and 8 and expect 5.',
      'Run node dispatch.mjs 0 / 4 and expect 0. Reverse the numbers and expect Invalid calculation.',
      'Try node dispatch.mjs two + 3 and node dispatch.mjs 2 plus 3. Both should print Invalid calculation. Run node dispatch.mjs again to check the original examples.',
    ],
    stretch: 'Add a remainder operation named mod. Use it to count the pages left over after filling bundles of ten. Try 23, 20 and a bundle size of zero.',
    tests: `import assert from "node:assert/strict";
import { calculate } from "./dispatch.mjs";

assert.deepEqual([calculate("2.5", "+", "3"), calculate("6", "x", "-2")],
  [5.5, -12], "Use numeric addition and multiplication");
assert.deepEqual([calculate("3", "-", "10"), calculate("4", "-", "4")],
  [-7, 0], "Subtract in the given order and keep zero");
assert.deepEqual([calculate("7", "/", "2"), calculate("0", "/", "4")],
  [3.5, 0], "Keep a fractional answer and allow zero on the left");
assert.deepEqual([calculate("4", "/", "0"), calculate("1", "plus", "2")],
  [null, null], "Reject division by zero and unknown operators");
assert.deepEqual([
  calculate("2", "+", "  "), calculate("2kg", "x", "3"),
  calculate("5", "/", "Infinity"), calculate("1e308", "x", "10")
], [null, null, null, null], "Reject blank, unreadable and non-finite values");
console.log("All 5 checks passed");
`,
  },
  {
    id: 'to-do-list',
    title: 'Build a to-do list for a shift handover',
    brief: 'At the end of a shift, the next team needs a list of unfinished jobs. Read short instructions in order. Add a job once, remove it when someone finishes it and show the jobs still open. Each run starts with an empty list. Keep this project in its own folder.',
    preparation: [
      'Run node dispatch.mjs. An empty set of instructions already gives an empty list. The second check fails because adding Pack boxes leaves the list empty. Work inside the loop in openTasks.',
      'Try node dispatch.mjs "add Pack boxes" "add Call driver". The quotes keep each instruction together. The loop reads one instruction at a time from the list after the filename.',
      'The first branch recognises the exact prefix "add ". The call slice(4) skips those four characters. Then trim() removes spaces around the job name. Skip an empty name. Keep capitals and spaces inside a name.',
      'Use tasks.includes(name) to find out whether a job is already open. For a new job, tasks.push(name) adds it to the end. Run the two instructions again and look for both jobs in order.',
      'The second branch handles "done ". Use tasks.indexOf(name) to get the position. Zero means the first job. A missing job gives -1. Only for a position of zero or more, use tasks.splice(position, 1) to remove one job. A position of -1 would remove the last job by mistake.',
      'Leave any other instruction alone. Completing a job frees its name, so a later add can place it at the end again. Run node dispatch.mjs to check the first two examples.',
    ],
    filename: 'dispatch.mjs',
    starter: `import assert from "node:assert/strict";

export function openTasks(instructions) {
  const tasks = [];
  for (const instruction of instructions) {
    if (instruction.startsWith("add ")) {
      const name = instruction.slice(4).trim();
      // Append a nonempty job only if it is new.
    } else if (instruction.startsWith("done ")) {
      const name = instruction.slice(5).trim();
      // Find this job and remove it only if present.
    }
  }
  return tasks;
}

// Run this part only when you launch this file directly.
if (process.argv[1] === import.meta.filename) {
  const instructions = process.argv.slice(2);
  if (instructions.length === 0) {
    assert.deepEqual(openTasks([]), []);
    assert.deepEqual(openTasks(["add Pack boxes"]), ["Pack boxes"]);
    console.log('List checks passed. Try node dispatch.mjs "add Call driver"');
  } else {
    const jobs = openTasks(instructions);
    console.log("Open jobs", jobs.length);
    for (const job of jobs) console.log("- " + job);
  }
}`,
    checks: [
      'Run node dispatch.mjs "add Pack boxes" "add Call driver" "done Pack boxes". Expect Open jobs 1 followed by - Call driver.',
      'Try node dispatch.mjs "add Tidy" "add   Tidy " "add   ". Expect one job named Tidy.',
      'Try node dispatch.mjs "add File" "done file" "done Print". File should stay open. Job names are case sensitive.',
      'Run node dispatch.mjs "add A" "add B" "done A" "add A". Expect B followed by A. Now run node dispatch.mjs "done B" alone and expect Open jobs 0.',
    ],
    stretch: 'Add an undo instruction. Save a copy of the list before each successful change. Check that undo after completing a middle job puts it back in its original position.',
    tests: `import assert from "node:assert/strict";
import { openTasks } from "./dispatch.mjs";

assert.deepEqual(openTasks(["add  Check stock  ", "add ", "add Check stock", "add Print"]),
  ["Check stock", "Print"], "Clean names and keep each open job once");
assert.deepEqual(openTasks(["add A", "add B", "add C", "done  B "]),
  ["A", "C"], "Remove only the named job");
assert.deepEqual(openTasks(["add A", "add B", "done C", "done a", "delete B"]),
  ["A", "B"], "Ignore missing names, different capitals and unknown commands");
assert.deepEqual(openTasks(["add A", "add B", "done A", "done A", "add A"]),
  ["B", "A"], "A reopened job goes to the end");
assert.deepEqual(openTasks(["add File", "done File"]),
  [], "Start each call empty and allow the list to empty again");
console.log("All 5 checks passed");
`,
  },
  {
    id: 'quiz-app',
    title: 'Build a quiz app for JavaScript revision',
    brief: 'Give a study partner three multiple-choice questions in the terminal. Let them enter their choices in order and see their score. Each question is worth one point. A skipped question earns zero and leaves the other answers in place. Save the quiz files together in a fresh folder.',
    preparation: [
      'Run node dispatch.mjs. Read the questions. An answer key is a list of the correct letters in question order. The first check gives zero for an empty answer list. The second expects one point for B on question one.',
      'Try node dispatch.mjs B A B. The three letters after the filename become a list of answers. Use a dash to skip a question in the middle. The program prints a score even before you finish the marking rule.',
      'Work inside score. The loop starts at position zero and visits each entry in key. The first answer belongs to key[0]. The loop stops at the end of the key so extra replies cannot earn points.',
      'Read answers[i] at the current position. If the player stopped early, the missing value is undefined. Use answers[i] ?? "" to supply empty text before calling any text methods.',
      'Call trim() to remove spaces around the reply, then toUpperCase() to turn a lowercase letter into a capital. Leave the original list alone. For example, " b " becomes "B".',
      'Compare the cleaned reply with key[i] using ===. Add one to points only for an exact match. Keep the return after the loop so every question gets a turn. Rerun node dispatch.mjs and try your own choices.',
    ],
    filename: 'dispatch.mjs',
    starter: `import assert from "node:assert/strict";

export function score(key, answers) {
  let points = 0;
  for (let i = 0; i < key.length; i++) {
    // Read one reply, allowing for a missing answer.
    // Clean it and award one point for an exact match.
  }
  return points;
}

// Run this part only when you launch this file directly.
if (process.argv[1] === import.meta.filename) {
  const key = ["B", "A", "B"];
  const answers = process.argv.slice(2);
  console.log('1. Which value is text? A. 7   B. "7"');
  console.log("2. Where does an array start? A. Index 0   B. Index 1");
  console.log("3. Which prints output? A. trim   B. console.log");
  if (answers.length === 0) {
    assert.equal(score(key, []), 0);
    assert.equal(score(key, ["B"]), 1);
    console.log("Quiz checks passed. Run node dispatch.mjs followed by your three letters.");
  } else {
    console.log("Score", score(key, answers), "of", key.length);
  }
}`,
    checks: [
      'Run node dispatch.mjs B A B. Expect Score 3 of 3. Change the first B to A and expect Score 2 of 3.',
      'Try node dispatch.mjs " b " a b. Expect Score 3 of 3 after cleaning the replies.',
      'Try node dispatch.mjs B - B and expect Score 2 of 3. Run node dispatch.mjs B and expect Score 1 of 3.',
      'Run node dispatch.mjs A B A B. The first three answers are all wrong. Expect Score 0 of 3 even though the extra letter is B.',
    ],
    stretch: 'After showing the score, print the numbers of questions to revisit. For B, a skipped question and A, expect questions 2 and 3. Check that a perfect score gives an empty review list.',
    tests: `import assert from "node:assert/strict";
import { score } from "./dispatch.mjs";

assert.equal(score(["A", "B", "B", "A"], ["A", "B", "B", "A"]), 4,
  "Use the supplied key and its length");
const replies = [" b ", "a", "B"];
assert.deepEqual([score(["B", "A", "A"], replies), replies], [2, [" b ", "a", "B"]],
  "Clean without changing the original replies");
assert.equal(score(["A", "B", "A"], ["A", "-", "A"]), 2,
  "Keep each answer in its own position");
assert.equal(score(["B", "A", "B"], ["B", "AB"]), 1,
  "Ignore a partial match and a missing last answer");
assert.equal(score(["A"], ["B", "A"]), 0,
  "Do not count an extra reply or carry over points");
console.log("All 5 checks passed");
`,
  },
  {
    id: 'weather-dashboard',
    title: 'Build an offline weather dashboard',
    brief: 'A weather dashboard brings a place, its temperature and sky conditions together in one view. Let a reader choose a town and a temperature unit. Use only the fictional readings in the file. They stay the same between runs and the dashboard works offline. Use a separate folder for these two files.',
    preparation: [
      'Run node dispatch.mjs. Each row in readings describes one fictional town. The first check expects null for a town outside the list. The second fails because the starter also returns null for Cloudwick, where the temperature is zero.',
      'Try node dispatch.mjs "Moss Quay" F. The quotes keep the town together. The optional last letter chooses Celsius (C) or Fahrenheit (F). Leaving it out selects C. The terminal prints a reminder that the data is fictional.',
      'Edit weatherLine. Return null for a unit other than uppercase C or F. Remove outer spaces from the requested town with trim() and use toLowerCase() so a reader can type either moss quay or Moss Quay.',
      'Read one row at a time. Compare row.town.toLowerCase() with the cleaned name. Use continue to skip a different town. Keep the final return null outside the loop so a match can appear later.',
      'For a match, check Number.isFinite(row.celsius). A missing or unreadable temperature must give null. Zero is a valid reading. For C keep the original value. For F multiply by 9, divide by 5 and add 32. So 20 °C becomes 68 °F.',
      'Use Math.round on the final temperature to show the nearest whole degree. Join the original town name, temperature with unit and sky description using " | " between them. Return a line like "Moss Quay | 68 °F | Clear". Run node dispatch.mjs again.',
    ],
    filename: 'dispatch.mjs',
    starter: `import assert from "node:assert/strict";

const readings = [
  { town: "Cloudwick", celsius: 0, sky: "Snow" },
  { town: "Moss Quay", celsius: 20, sky: "Clear" },
  { town: "Frost Tor", celsius: -3, sky: "Cloudy" }
];

export function weatherLine(rows, town, unit) {
  // Check the unit and clean the requested town.
  for (const row of rows) {
    // Skip other towns. Check the temperature in the matching row.
    // Convert if needed, round and return one line.
  }
  return null;
}

// Run this part only when you launch this file directly.
if (process.argv[1] === import.meta.filename) {
  const args = process.argv.slice(2);
  console.log("Fictional weather sample");
  if (args.length === 0) {
    assert.equal(weatherLine(readings, "Unknown", "C"), null);
    assert.equal(weatherLine(readings, "Cloudwick", "C"), "Cloudwick | 0 °C | Snow");
    console.log('Weather checks passed. Try node dispatch.mjs "Moss Quay" F');
  } else if (args.length <= 2) {
    const line = weatherLine(readings, args[0], args[1] ?? "C");
    console.log(line ?? "Reading unavailable");
  } else {
    console.log('Use quotes around the town, e.g. node dispatch.mjs "Moss Quay" F');
  }
}`,
    checks: [
      'Run node dispatch.mjs " moss QUAY ". Expect Moss Quay | 20 °C | Clear below the fictional sample label.',
      'Try node dispatch.mjs Cloudwick F. Expect Cloudwick | 32 °F | Snow. Leave out F and expect Cloudwick | 0 °C | Snow.',
      'Run node dispatch.mjs "Frost Tor" F. The converted temperature is 26.6. Expect Frost Tor | 27 °F | Cloudy.',
      'Try node dispatch.mjs Elsewhere C and node dispatch.mjs Cloudwick K. Both should show Reading unavailable. Run the extra checks to try a missing temperature.',
    ],
    stretch: 'Add a second set of fictional readings for the evening. Show the change in Celsius for a chosen town. Try a fall from 2 to -1 and an evening with no reading. Label both samples as fictional.',
    tests: `import assert from "node:assert/strict";
import { weatherLine } from "./dispatch.mjs";

const sample = [
  { town: "Leaf Gate", celsius: -5, sky: "Snow" },
  { town: "Pine Arc", celsius: 11.4, sky: "Rain" }
];
assert.equal(weatherLine(sample, "  PINE arc ", "C"), "Pine Arc | 11 °C | Rain",
  "Find a later town and display its original spelling");
assert.equal(weatherLine(sample, "Pine Arc", "F"), "Pine Arc | 53 °F | Rain",
  "Convert before rounding");
assert.equal(weatherLine(sample, "Leaf Gate", "F"), "Leaf Gate | 23 °F | Snow",
  "Allow a temperature below zero");
assert.deepEqual([weatherLine(sample, "Pine", "C"), weatherLine(sample, "Leaf Gate", "K")],
  [null, null], "Reject a partial town name or unsupported unit");
assert.deepEqual([
  weatherLine([{ town: "Vale", sky: "Mist" }], "Vale", "C"),
  weatherLine([{ town: "Vale", celsius: "5", sky: "Mist" }], "Vale", "F")
], [null, null], "A missing or text reading is unavailable");
console.log("All 5 checks passed");
`,
  },
  {
    id: 'shopping-cart',
    title: 'Build a shopping cart for a stationery shop',
    brief: 'A shopper wants to know what they would pay before placing an order. Add the item prices, work out delivery and show the total. Use whole cents and fictional items. The cart starts empty each time and never takes a payment. Put both files in a new folder for this project.',
    preparation: [
      'Run node dispatch.mjs. The subtotal is the cost of the items before delivery. All three amounts are zero for an empty cart. The second check expects a 500-cent book with free delivery. It fails because the loop has not added the price.',
      'Try node dispatch.mjs pad pen. Each word after the filename adds one item. The prices object pairs each lowercase item code with a price in cents. For example, prices["pad"] gives 400.',
      'Work inside checkout. For each code, test Object.hasOwn(prices, code). This checks that the shop listed the code itself. If it did not, return null immediately so the shopper never sees a bill for only part of the order.',
      'Add prices[code] to subtotal once per item. Keep repeated codes. Two pens cost 99 plus 99, or 198 cents. Try the command with two pens and check the subtotal before working on delivery.',
      'After the loop, set delivery to 75 cents only when subtotal is greater than zero and below 500. Exactly 500 qualifies for free delivery. Charge at most once per order.',
      'The final line returns the subtotal, delivery and their sum as a single object. Run node dispatch.mjs again. Then compare carts one cent below and one cent above the free delivery limit.',
    ],
    filename: 'dispatch.mjs',
    starter: `import assert from "node:assert/strict";

const prices = { pen: 99, marker: 101, pad: 400, book: 500 };

export function checkout(codes) {
  let subtotal = 0;
  for (const code of codes) {
    // Reject an unknown code. Add the price of each listed item.
  }
  let delivery = 0;
  // Apply delivery once, after adding all the prices.
  return { subtotal, delivery, total: subtotal + delivery };
}

// Run this part only when you launch this file directly.
if (process.argv[1] === import.meta.filename) {
  const codes = process.argv.slice(2);
  if (codes.length === 0) {
    assert.deepEqual(checkout([]), { subtotal: 0, delivery: 0, total: 0 });
    assert.deepEqual(checkout(["book"]), { subtotal: 500, delivery: 0, total: 500 });
    console.log("Cart checks passed. Try node dispatch.mjs pad pen");
  } else {
    const bill = checkout(codes);
    if (bill === null) {
      console.log("Unknown item. Choose pen, marker, pad or book.");
    } else {
      console.log("Subtotal", bill.subtotal, "cents");
      console.log("Delivery", bill.delivery, "cents");
      console.log("Total", bill.total, "cents");
    }
  }
}`,
    checks: [
      'Run node dispatch.mjs pen pen. Expect a subtotal of 198 cents, delivery of 75 and a total of 273.',
      'Try node dispatch.mjs pad pen. Expect a subtotal of 499 cents and a total of 574 after delivery.',
      'Run node dispatch.mjs book and node dispatch.mjs pad marker. Expect totals of 500 and 501 cents, each with zero delivery.',
      'Try node dispatch.mjs pad pencil pen. Expect an unknown item message and no bill. Remove pencil and check that the same cart now totals 574 cents.',
    ],
    stretch: 'Offer a coupon worth 50 cents on orders with a subtotal of at least 500 cents. Keep free delivery based on the price before the discount. Test a book with the coupon and expect a total of 450 cents.',
    tests: `import assert from "node:assert/strict";
import { checkout } from "./dispatch.mjs";

assert.deepEqual(checkout(["pen", "pen", "marker"]),
  { subtotal: 299, delivery: 75, total: 374 }, "Count each item and charge delivery once");
assert.deepEqual(checkout(["pad", "pen"]),
  { subtotal: 499, delivery: 75, total: 574 }, "Charge delivery just below 500");
assert.deepEqual(checkout(["book"]),
  { subtotal: 500, delivery: 0, total: 500 }, "Include the exact delivery threshold");
assert.deepEqual(checkout(["marker", "pad"]),
  { subtotal: 501, delivery: 0, total: 501 }, "Give free delivery just above 500");
assert.deepEqual([checkout(["pen", "pencil", "book"]), checkout(["constructor"])],
  [null, null], "Reject the whole cart for any code outside the price list");
console.log("All 5 checks passed");
`,
  },
];
