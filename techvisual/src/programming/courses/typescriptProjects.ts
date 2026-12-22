import type { PracticeProject } from './model';

// Reviewed 2026-12-22. Each project uses its own folder. The compiler combines
// intake.ts and checks.ts as scripts so the checks can call the learner's code.
function checks(body: string) {
  return `async function runChecks() {
  const failures: string[] = [];
  function check(rule: string, passed: boolean) {
    if (!passed) failures.push(rule);
  }

${body}

  if (failures.length > 0) throw new Error(failures.join("\\n"));
  console.log("All 5 checks passed");
}

runChecks();
`;
}

export const typescriptProjects: PracticeProject[] = [
  {
    id: 'typed-calculator',
    title: 'Build a typed calculator',
    brief: 'A workshop planner needs to add, subtract, multiply and divide lengths. Limit the choice of operation to four symbols. Show a number whenever the calculation works and a clear message when it cannot give a finite answer. Save the calculator in its own folder.',
    preparation: [
      'Run the starter. It prints No result because answer starts at null, our signal for a missing answer. The sample asks how long each of four equal pieces would be if you cut a strip of length 18.',
      'An operator is a symbol that chooses a calculation. In Operator, each vertical bar means “or”. Try replacing "/" in the sample with "%". The compiler should reject this fifth choice. Restore "/" before continuing.',
      'The type number includes Infinity and NaN, a value that means “not a number”. Use Number.isFinite on each input. Return null immediately if either fails. This also prevents a division by Infinity from looking like a valid zero.',
      'For op === "+", set answer to left + right. Use subtraction for "-" and multiplication for "*". Keep left first. For example, 3 minus 7 gives -4.',
      'For "/", return null if right is zero. Otherwise set answer to left / right. Leave fractions as they are. The final line in calculate checks the answer too, because multiplying two large numbers can give Infinity.',
      'Save intake.ts and repeat the compiler command after each change. Run node intake.js only after a successful check. The two question marks choose the message for null and keep a valid answer of zero.',
    ],
    filename: 'intake.ts',
    starter: `type Operator = "+" | "-" | "*" | "/";

function calculate(left: number, op: Operator, right: number): number | null {
  // Reject non-finite inputs.
  let answer: number | null = null;
  // Set answer for the chosen operation. Guard against division by zero.
  return answer !== null && Number.isFinite(answer) ? answer : null;
}

const result = calculate(18, "/", 4);
console.log(result ?? "No result");`,
    checks: [
      'Run the completed sample and expect 4.5. Change the operation to "*" and expect 72.',
      'Try calculate(2.5, "+", 3) and expect 5.5. Try calculate(2, "-", 5) and expect -3.',
      'Use calculate(0, "/", 4) and expect 0. Swap the numbers and expect No result.',
      'Try calculate(1, "/", Infinity) and calculate(1e308, "*", 10). Expect No result for both. The notation 1e308 means 1 followed by 308 zeros.',
    ],
    stretch: 'Add "%" to the allowed operations. Use the remainder to find the length left after cutting whole pieces. Try a length of 17 with pieces of length 5, then guard against a piece length of zero.',
    tests: checks(`  check("Add fractional lengths", calculate(1.25, "+", 2.5) === 3.75);
  check("Subtract in order and keep zero",
    calculate(2, "-", 9) === -7 && calculate(6, "-", 6) === 0);
  check("Multiply both inputs", calculate(3.5, "*", 4) === 14);
  check("Keep fractional quotients and guard the divisor",
    calculate(7, "/", 2) === 3.5 && calculate(0, "/", 2) === 0 &&
    calculate(2, "/", 0) === null);
  check("Reject non-finite inputs and results",
    calculate(Infinity, "+", 2) === null && calculate(4, "/", Infinity) === null &&
    calculate(NaN, "-", 1) === null && calculate(1e308, "*", 10) === null);`),
  },
  {
    id: 'student-records',
    title: 'Report results from student records',
    brief: 'A training centre wants to know who passed a quiz and who needs another attempt. A missing mark means the tutor still needs to grade the quiz. A recorded zero has a different meaning. Produce one result per student in the original order. Use fictional IDs and keep these files in a separate folder.',
    preparation: [
      'Run the starter. All three students show Pending. An interface lists the fields a record can contain. Every Student needs a text id. The question mark in mark? means the number can be missing, as it is for B2.',
      'Work inside the loop. Read student.mark into a local name such as mark. When it equals undefined, leave the outcome as Pending. Check explicitly for undefined because a test such as if (mark) skips zero too.',
      'For a present mark, Number.isInteger(mark) checks for a whole number. Mark it Invalid if it fails that check, falls below 0 or exceeds 100. Do this before deciding who passed.',
      'A valid mark of 50 or more earns Pass. A lower valid mark earns Retry. Use an if and an else so each student gets just one outcome. TypeScript checks the spelling against the four choices in Outcome.',
      'The line with push adds the ID, one space and the outcome to a new list. The original records stay unchanged. Keep return after the loop. The final join puts a divider between results for display.',
      'Edit the sample list at the bottom. Save, compile and run the new JavaScript after each change. Try the number 0 first, then remove that mark entirely. Explain why only the second result should be Pending.',
    ],
    filename: 'intake.ts',
    starter: `interface Student {
  id: string;
  mark?: number;
}
type Outcome = "Pending" | "Invalid" | "Pass" | "Retry";

function results(students: readonly Student[]): string[] {
  const lines: string[] = [];
  for (const student of students) {
    let outcome: Outcome = "Pending";
    // Check a present mark, then decide whether the student passed.
    lines.push(student.id + " " + outcome);
  }
  return lines;
}

const sample: Student[] = [{ id: "A1", mark: 50 }, { id: "B2" }, { id: "C3", mark: 0 }];
console.log(results(sample).join(" | ") || "No records");`,
    checks: [
      'Run the original sample after your changes. Expect A1 Pass | B2 Pending | C3 Retry.',
      'Give A1, B2 and C3 marks of 49, 50 and 100. Expect A1 Retry | B2 Pass | C3 Pass.',
      'Change the three marks to -1, 50.5 and 101. Expect A1 Invalid | B2 Invalid | C3 Invalid.',
      'Try an empty list and expect No records. Then try just { id: "D4", mark: 0 } inside the list and expect D4 Retry.',
    ],
    stretch: 'Add a count for each outcome below the report. Use the original sample and check that the four counts add up to three, including one Pending and no Invalid results.',
    tests: checks(`  check("Keep a missing mark pending",
    results([{ id: "N" }]).join("|") === "N Pending");
  check("Zero and 49 both need another attempt",
    results([{ id: "Z", mark: 0 }, { id: "L", mark: 49 }]).join("|") === "Z Retry|L Retry");
  check("Include both ends of the passing range",
    results([{ id: "A", mark: 50 }, { id: "B", mark: 100 }]).join("|") === "A Pass|B Pass");
  check("Reject fractions and marks outside the scale",
    [-1, 99.5, 101, NaN].every(mark =>
      results([{ id: "X", mark }]).join("|") === "X Invalid"));
  const rows = [{ id: "R", mark: 82 }, { id: "A", mark: 77 }, { id: "K", mark: 30 }];
  const before = JSON.stringify(rows);
  check("Keep the original rows and order, then start an empty report",
    results(rows).join("|") === "R Pass|A Pass|K Retry" &&
    JSON.stringify(rows) === before && results([]).length === 0);`),
  },
  {
    id: 'shopping-cart',
    title: 'Build a shopping cart with a bundle offer',
    brief: 'A stationery shop gives away one pad in every group of three pads in a cart. Ink always costs full price. Print the cost before the offer, the saving and the final total in cents. Use fictional purchases in a fresh folder. No money changes hands.',
    preparation: [
      'Run the starter. It shows three zeros because the loop has yet to count anything. Each line describes one product and how many the shopper wants. The same product can appear on several lines.',
      'Record<Product, number> means every product code has a numeric price. Look up prices[line.code] to find the price of one item. Try changing a sample code to "glue" and compile again. The Product type catches the unknown code. Restore the original code.',
      'Inside the loop, check each quantity with Number.isInteger. The shop accepts 1 through 99 units per line. A fraction or a number outside that range spoils the whole bill. Return null immediately so the shopper sees Check quantity.',
      'Add the unit price times the quantity to subtotal. For a line with code "pad", also add its quantity to pads. Count all pads before applying the offer. Two on one line and one on another still form a group of three.',
      'Replace the zero in the saving calculation. Divide pads by 3 and use Math.floor to count complete groups. Multiply that count by the price of one pad. For seven pads, two groups save 400 cents.',
      'Save, compile and run the sample again. The final line prints the three amounts with a slash between them. Subtract the saving only once. Empty carts still have three zero amounts.',
    ],
    filename: 'intake.ts',
    starter: `type Product = "pad" | "ink";
type CartLine = { code: Product; quantity: number };
type Bill = { subtotal: number; saving: number; total: number };
const prices: Record<Product, number> = { pad: 200, ink: 75 };

function checkout(lines: readonly CartLine[]): Bill | null {
  let subtotal = 0;
  let pads = 0;
  for (const line of lines) {
    // Reject a bad quantity. Add the line cost and count the pads.
  }
  const saving = 0; // One pad is free per full group of three.
  return { subtotal, saving, total: subtotal - saving };
}

const cart: CartLine[] = [
  { code: "pad", quantity: 2 },
  { code: "ink", quantity: 1 },
  { code: "pad", quantity: 1 }
];
const bill = checkout(cart);
console.log(bill === null ? "Check quantity" : [bill.subtotal, bill.saving, bill.total].join(" / "));`,
    checks: [
      'Run the original cart. The three pads cost 600 cents and the ink costs 75. Expect 675 / 200 / 475.',
      'Remove the last line of pads. With two pads and one ink, expect 475 / 0 / 475. Remove all items and expect 0 / 0 / 0.',
      'Try seven pads on their own. Expect 1400 / 400 / 1000. Switch the code to "ink" and expect 525 / 0 / 525.',
      'Put 99 ink units on a line and expect 7425 / 0 / 7425. Try 100, 0 and 1.5 in turn. Expect Check quantity each time, even if another line is valid.',
    ],
    stretch: 'Add a third product costing 125 cents. Let TypeScript show where the price list needs updating. Check that buying three of the new item costs 375 cents and leaves the pad saving unchanged.',
    tests: checks(`  function matches(value: Bill | null, subtotal: number, saving: number, total: number) {
    return value !== null && value.subtotal === subtotal &&
      value.saving === saving && value.total === total;
  }
  check("Bill an empty cart and a small mixed cart at full price",
    matches(checkout([]), 0, 0, 0) &&
    matches(checkout([{ code: "pad", quantity: 2 }, { code: "ink", quantity: 3 }]), 625, 0, 625));
  check("Give one free pad at exactly three",
    matches(checkout([{ code: "pad", quantity: 3 }]), 600, 200, 400));
  check("Combine pad quantities across lines",
    matches(checkout([{ code: "pad", quantity: 2 }, { code: "ink", quantity: 2 },
      { code: "pad", quantity: 2 }]), 950, 200, 750));
  check("Count every complete group and keep the extra pad at full price",
    matches(checkout([{ code: "pad", quantity: 7 }]), 1400, 400, 1000));
  check("Allow 99 units and reject the whole cart for a bad quantity",
    matches(checkout([{ code: "ink", quantity: 99 }]), 7425, 0, 7425) &&
    [-1, 0, 1.5, 100, NaN].every(quantity =>
      checkout([{ code: "pad", quantity: 1 }, { code: "ink", quantity }]) === null));`),
  },
  {
    id: 'typed-api-client',
    title: 'Build a typed API client for room availability',
    brief: 'An API is a set of rules for programs to exchange information. A client asks for information and uses the reply. Build a client that asks how many seats a room has left. Tell staff whether the room is full, the reply is unusable or the service failed. Use only the fictional offline service in this project. Save both files in their own folder.',
    preparation: [
      'Run the starter. It prints Invalid reply even though the sample room has zero seats left. A mock is a local stand-in for a service. Our mock takes a room code and returns a promise, which represents a reply that can arrive later. No network connection or account is involved.',
      'The request parameter holds the function that supplies a reply. The line with await calls it once with the requested code and waits for the result. If the promise rejects, execution jumps to catch. Change the return there to { kind: "offline" }.',
      'The reply starts as unknown. TypeScript cannot check what a service actually sends. In the try block, return { kind: "invalid" } if typeof reply is not "object" or if reply === null. Even null gives "object" when checked with typeof.',
      'Check "code" in reply and "seats" in reply before reading either field. Return the invalid result if a field is absent or the code differs from the one requested. A valid count for another room could send a visitor to the wrong place.',
      'Use typeof to check that reply.seats is a number. Require a whole number of zero or more with Number.isInteger and a range check. Keep zero, which means the room is full. Reject a text count such as "2" without converting it.',
      'For a valid reply return { kind: "ok", seats: reply.seats }. Each result has a kind label. The display function uses that label to access seats only for success. Save, compile and run. Edit only the mock to try the cases below.',
    ],
    filename: 'intake.ts',
    starter: `type RoomRequest = (code: string) => Promise<unknown>;
type SeatResult =
  | { kind: "ok"; seats: number }
  | { kind: "invalid" }
  | { kind: "offline" };

async function readSeats(code: string, request: RoomRequest): Promise<SeatResult> {
  try {
    const reply = await request(code);
    // Check the object, room code and seat count. Return a valid count.
    return { kind: "invalid" };
  } catch {
    // Distinguish a failed request from a bad reply.
    return { kind: "invalid" };
  }
}

function display(result: SeatResult): string {
  if (result.kind === "offline") return "Service unavailable";
  if (result.kind === "invalid") return "Invalid reply";
  return result.seats === 0 ? "Room full" : "Seats left " + result.seats;
}

const mock: RoomRequest = async code => ({ code, seats: 0 });
readSeats("R2", mock).then(result => console.log(display(result)));`,
    checks: [
      'Use the supplied mock. Expect Room full. Change seats to 4 and expect Seats left 4.',
      'Change the mock to async code => ({ code, seats: "4" }). Expect Invalid reply. Try -1 and 1.5 instead of the quoted text. Both should fail too.',
      'Try async () => ({ code: "R3", seats: 2 }) while asking for R2. Expect Invalid reply. Try async () => null and expect the same message.',
      'Use async () => { throw new Error("Busy"); } as the mock function. Expect Service unavailable. Restore the original mock and check for Room full again.',
    ],
    stretch: 'Retry once when the mock rejects a request. Make the first attempt fail and the second return three seats. Check that a malformed reply still gets only one attempt and that two failures end with Service unavailable.',
    tests: checks(`  const calls: string[] = [];
  const open = await readSeats("B7", async code => {
    calls.push(code);
    return { code, seats: 6 };
  });
  check("Ask once for the requested room and return its seat count",
    calls.length === 1 && calls[0] === "B7" && open.kind === "ok" && open.seats === 6);
  const full = await readSeats("A1", async code => ({ code, seats: 0 }));
  check("Keep a valid zero", full.kind === "ok" && full.seats === 0);
  const broken: unknown[] = [null, "busy", {}, { code: "A1" }, { seats: 2 },
    { code: "A2", seats: 2 }];
  const replies = await Promise.all(broken.map(value => readSeats("A1", async () => value)));
  check("Reject incomplete or mismatched replies", replies.every(r => r.kind === "invalid"));
  const counts = await Promise.all(["2", -1, 2.5, Infinity, NaN].map(seats =>
    readSeats("C5", async code => ({ code, seats }))));
  check("Reject invalid counts", counts.every(r => r.kind === "invalid"));
  const failed = await readSeats("D3", async () => { throw new Error("Busy"); });
  check("Report a rejected request separately", failed.kind === "offline");`),
  },
];
