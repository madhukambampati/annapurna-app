import type { PracticeProject } from './model';

// Each project is a separate folder with a single source file and a small JDK-only test program.
function checks(body: string) {
  return `import java.util.*;

class ProjectChecks {
  static void check(String rule, boolean passed) {
    if (!passed) throw new AssertionError("Check failed: " + rule);
    System.out.println(rule + " passed");
  }

  public static void main(String[] args) {
${body}
    System.out.println("All 5 checks passed");
  }
}
`;
}

export const javaProjects: PracticeProject[] = [
  {
    id: 'student-management',
    title: 'Build a student management system for a training centre',
    brief: 'A class roster is the list of students enrolled in a class. The centre adds a student when it receives a course fee. Keep one entry per student ID, even if two learners have the same name. Correct a name without losing the recorded fee. Use fictional students and whole fee units. Save both Java files in a fresh folder for this project.',
    preparation: [
      'Run java Main.java. The starter prints {} because neither method changes the roster yet. Try only the first enrol call. Its three inputs are the ID, the student name and the fee already paid.',
      'A map finds a value by its key. Here the key is a student ID. The value is a Student record, a pair containing the name and fee. The TreeMap prints entries in ID order.',
      'Write enrol first. The examples supply text for IDs and names. Use strip() on both to remove outer spaces. Skip an empty field or a fee of zero or less. A return on its own leaves this method without a change.',
      'Use roster.containsKey(id) with the cleaned ID to detect a duplicate. Leave the first entry alone. For a new ID use put to save a new Student. IDs are case sensitive.',
      'In rename, clean both inputs as before. Use roster.get(id) to look up the current record. A missing ID gives null. Ignore a missing ID or a blank new name.',
      'A record keeps its original fields. Put a replacement Student under the same ID, with the corrected name and the old fee read through fee(). Print the roster before and after rename to check what changed.',
    ],
    filename: 'Main.java',
    starter: `import java.util.*;

class Main {
  record Student(String name, int fee) {}
  final Map<String, Student> roster = new TreeMap<>();

  void enrol(String id, String name, int fee) {
    // Clean both fields. Add only a new ID with a positive fee.
  }

  void rename(String id, String name) {
    // Replace an existing record while keeping its original fee.
  }

  public static void main(String[] args) {
    Main course = new Main();
    course.enrol("S2", "Lee", 25);
    course.enrol(" S1 ", "Mia", 30);
    course.enrol("S1", "Alex", 99);
    course.enrol("S3", "Ray", 0);
    course.rename("S1", "Mira");
    System.out.println(course.roster);
  }
}`,
    checks: [
      'Run the completed sample. Expect {S1=Student[name=Mira, fee=30], S2=Student[name=Lee, fee=25]}.',
      'Give S1 and S2 the same name. Both entries should remain. Try to add S1 again with a larger fee and verify the old fee survives.',
      'Try an empty ID, a name made of spaces and a negative fee. None should add a student. A later valid enrolment for that ID should work.',
      'Try to rename an unknown ID or change a name to spaces. Verify that the roster stays exactly as it was.',
    ],
    stretch: 'Add a second class. Allow a student to join both classes and report paid fees per class. Test that a name correction does not move a fee between classes.',
    tests: checks(`    Main c = new Main();
    c.enrol(" S1 ", " Mia ", 30);
    check("Clean ID and name", c.roster.equals(Map.of("S1", new Main.Student("Mia", 30))));

    c.enrol("S1", "Alex", 99);
    c.enrol("S2", "Mia", 25);
    check("Only the ID must be unique", c.roster.equals(Map.of(
        "S1", new Main.Student("Mia", 30), "S2", new Main.Student("Mia", 25))));

    c.rename(" S1 ", " Mira ");
    check("Keep the fee", c.roster.get("S1").equals(new Main.Student("Mira", 30)));

    var before = Map.copyOf(c.roster);
    c.enrol(" ", "Kai", 5);
    c.enrol("S3", " ", 5);
    c.enrol("S3", "Kai", -5);
    c.enrol("S4", "Sol", 0);
    c.rename("S2", " ");
    c.rename("S9", "Lee");
    check("Bad edits leave the roster unchanged", before.equals(c.roster));

    c.enrol("S3", "Kai", 5);
    check("A rejected ID can be used later",
        c.roster.size() == 3 && c.roster.get("S3").equals(new Main.Student("Kai", 5)));`),
  },
  {
    id: 'atm-simulator',
    title: 'Build an ATM simulator that tracks cash and account balance',
    brief: 'An ATM must have enough cash to pay a requested amount, even if the customer has enough money in the account. Simulate withdrawals for one fictional account. The machine holds only 20-unit notes. Record each payout and change both counts only on success. No real cards, PINs or payments are involved. Use a new folder for the two Java files.',
    preparation: [
      'Run java Main.java. The starter prints an empty payout log {}, then the unchanged balance and note count, 160 and 5. Work inside withdraw. Replace its temporary return false when you implement the rules.',
      'Start each run with a nonnegative balance and note count. Check that amount is positive. The % operator gives the remainder. A request for 30 leaves 10 after dividing by 20, so this machine must refuse it.',
      'For an exact multiple, divide amount by 20 to get the number of notes. A request for 60 needs three. Compare money with balance and the note count with notes. The units matter.',
      'Return false if either supply is too small. Check both limits before changing any fields. Equality is allowed. A withdrawal may leave zero money or zero notes.',
      'On success, subtract the amount from balance and the number of notes from notes. Use payouts.put with payouts.size() + 1 as the next receipt number and amount as the value. Return true.',
      'Trace the sample on paper. The first 60 uses three notes. The next 60 has enough account money but needs one more note than the machine has. The last 40 uses the remaining two notes.',
    ],
    filename: 'Main.java',
    starter: `import java.util.*;

class Main {
  int balance;
  int notes;
  final Map<Integer, Integer> payouts = new TreeMap<>();

  Main(int balance, int notes) {
    this.balance = balance;
    this.notes = notes;
  }

  boolean withdraw(int amount) {
    // Reject invalid requests before changing the two supplies.
    // Record only successful payouts, starting with receipt 1.
    return false;
  }

  public static void main(String[] args) {
    Main atm = new Main(160, 5);
    atm.withdraw(60);
    atm.withdraw(60);
    atm.withdraw(40);
    System.out.println(atm.payouts);
    System.out.println(atm.balance);
    System.out.println(atm.notes);
  }
}`,
    checks: [
      'Run the sample. Expect {1=60, 2=40}, then 60 and 0 on separate lines. The rejected request must leave no gap in receipt numbers.',
      'Start with 40 and two notes. Withdraw 40. Expect true, one receipt and both counts at zero.',
      'Start with 20 and five notes. Request 40. Expect false, an empty payout log and unchanged supplies.',
      'Request 0, -20 and 30 on a fresh machine. Expect three refusals with no changes. A valid 20 should still earn receipt 1.',
    ],
    stretch: 'Add 50-unit notes. Test a request for 60 with one 50 and three 20s available. Explain why taking the largest note first can leave a remainder the machine cannot pay.',
    tests: checks(`    Main atm = new Main(160, 5);
    boolean first = atm.withdraw(60);
    check("Three notes paid", first && atm.balance == 100 && atm.notes == 2
        && atm.payouts.equals(Map.of(1, 60)));

    boolean second = atm.withdraw(60);
    check("Too few notes", !second && atm.balance == 100 && atm.notes == 2
        && atm.payouts.equals(Map.of(1, 60)));

    boolean third = atm.withdraw(40);
    check("Use the last notes", third && atm.balance == 60 && atm.notes == 0
        && atm.payouts.equals(Map.of(1, 60, 2, 40)));

    Main small = new Main(20, 5);
    boolean refused = !small.withdraw(40);
    check("Account limit", refused && small.balance == 20 && small.notes == 5
        && small.payouts.isEmpty());

    Main exact = new Main(40, 2);
    boolean invalid = !exact.withdraw(0) && !exact.withdraw(-20) && !exact.withdraw(30);
    check("Invalid requests then exact balance", invalid && exact.withdraw(40)
        && exact.balance == 0 && exact.notes == 0 && exact.payouts.equals(Map.of(1, 40)));`),
  },
  {
    id: 'banking',
    title: 'Build a banking app for transfers between two accounts',
    brief: 'A transfer moves money from one account to another. What leaves the first must arrive in the second. Use whole cents and a unique payment reference so a repeated instruction cannot move the money twice. This simulation runs one request at a time in memory. Closing it clears all records. Use only the fictional accounts provided and a separate folder for these Java files.',
    preparation: [
      'Run java Main.java. The starter prints {} and {A=900, B=100}. The first map holds completed transfers by reference. The second holds balances by account ID.',
      'Complete transfer. Its text inputs are case-sensitive codes. Assume non-null codes and nonnegative starting balances. Reject a blank reference with isBlank(), any reference already in payments, and any amount of zero or less.',
      'Both accounts must exist. Check balances.containsKey for each ID and use from.equals(to) to reject a transfer to the same account. Return false on any refusal, leaving both maps untouched.',
      'Read each balance with get. The sender must have at least cents available. An int can hold at most Integer.MAX_VALUE. If cents exceeds Integer.MAX_VALUE minus the receiving balance, the sum would be too large. Refuse that transfer too.',
      'Only after all checks pass, use put twice to save the reduced sender balance and the increased receiver balance. Save a new Transfer(from, to, cents) in payments under the reference. Return true.',
      'Check the combined balance after each call. The sample starts with 1,000 cents. It should still have 1,000 at the end. Also check each account individually. Even a duplicate transfer can keep the total correct.',
    ],
    filename: 'Main.java',
    starter: `import java.util.*;

class Main {
  record Transfer(String from, String to, int cents) {}
  final Map<String, Integer> balances = new TreeMap<>(Map.of("A", 900, "B", 100));
  final Map<String, Transfer> payments = new TreeMap<>();

  boolean transfer(String ref, String from, String to, int cents) {
    // Check the reference, accounts, amount and both balances first.
    // On success, update both accounts and record the transfer once.
    return false;
  }

  public static void main(String[] args) {
    Main bank = new Main();
    bank.transfer("T1", "A", "B", 250);
    bank.transfer("T1", "A", "B", 250);
    bank.transfer("T2", "B", "A", 500);
    System.out.println(bank.payments);
    System.out.println(bank.balances);
  }
}`,
    checks: [
      'Run the sample. Expect {T1=Transfer[from=A, to=B, cents=250]} and {A=650, B=350}. The repeated T1 and unaffordable T2 both return false.',
      'After the sample, retry T2 for 350 cents from B to A. The failed attempt left T2 free. Expect true and {A=1000, B=0}.',
      'Try a missing account, a transfer to the same account, a blank reference and a negative amount. Verify both maps stay unchanged after each.',
      'Set B to Integer.MAX_VALUE. Try to send one cent from A. Verify that neither account changes and no payment is recorded.',
    ],
    stretch: 'Report an identical repeat separately from a reused reference with a different amount. Explain why an in-memory map cannot prevent duplicates after a restart or make this a real banking system.',
    tests: checks(`    Main bank = new Main();
    boolean sent = bank.transfer("T1", "A", "B", 250);
    check("Both balances and receipt", sent && bank.balances.equals(Map.of("A", 650, "B", 350))
        && bank.payments.equals(Map.of("T1", new Main.Transfer("A", "B", 250))));

    var balances = Map.copyOf(bank.balances);
    var payments = Map.copyOf(bank.payments);
    check("Repeated reference", !bank.transfer("T1", "A", "B", 250)
        && !bank.transfer("T1", "B", "A", 50) && balances.equals(bank.balances)
        && payments.equals(bank.payments));

    check("Invalid requests", !bank.transfer("T2", "A", "A", 1)
        && !bank.transfer("T2", "X", "B", 1) && !bank.transfer("T2", "A", "X", 1)
        && !bank.transfer(" ", "A", "B", 2) && !bank.transfer("T2", "A", "B", 0)
        && !bank.transfer("T2", "A", "B", -1) && balances.equals(bank.balances)
        && payments.equals(bank.payments));

    check("Refusal then full balance", !bank.transfer("T2", "B", "A", 500)
        && bank.transfer("T2", "B", "A", 350)
        && bank.balances.equals(Map.of("A", 1000, "B", 0))
        && bank.payments.get("T2").equals(new Main.Transfer("B", "A", 350)));

    Main full = new Main();
    full.balances.put("B", Integer.MAX_VALUE);
    check("No partial update on overflow", !full.transfer("T3", "A", "B", 1)
        && full.balances.equals(Map.of("A", 900, "B", Integer.MAX_VALUE))
        && full.payments.isEmpty());`),
  },
  {
    id: 'library-management',
    title: 'Build a library management system for book returns',
    brief: 'A loan links a particular copy of a book to its borrower. At the returns desk, close a loan only when the borrower matches and the late fee is paid exactly. Charge two units per late day, up to ten units. Model one batch of returns using fictional copy IDs and members. Save both Java files in a separate project folder.',
    preparation: [
      'Run java Main.java. The first line is {} because there are no recorded fees yet. The next line lists three open loans. A single member may borrow more than one copy.',
      'Write returnBook. Assume copy and member are non-null text codes. Look up the borrower with loans.get(copy). A missing entry gives null. Use member.equals(borrower) to check the borrower safely. Refuse a mismatch or a negative day count.',
      'One day late costs two units and five days late costs ten. Use Math.min(lateDays, 5) to take the smaller number before multiplying by two. That keeps even a large day count within the fee limit.',
      'Compare the amount paid with the calculated fee. Return false for too little or too much. An on-time return must have zero paid. Leave both maps unchanged whenever you refuse a return.',
      'For a valid return, remove only the given copy from loans. If the fee is positive, use fees.put to record it under that copy ID. Return true even when an accepted book is on time.',
      'Try returning the same copy twice. The second lookup should find no open loan. In this batch there are no new loans, so one copy can generate at most one fee payment.',
    ],
    filename: 'Main.java',
    starter: `import java.util.*;

class Main {
  final Map<String, String> loans = new TreeMap<>(Map.of(
      "B1", "Mia", "B2", "Lee", "B3", "Mia"));
  final Map<String, Integer> fees = new TreeMap<>();

  boolean returnBook(String copy, String member, int lateDays, int paid) {
    // Check the open loan and the capped fee before updating the maps.
    // Record a payment only when a positive fee is due.
    return false;
  }

  public static void main(String[] args) {
    Main desk = new Main();
    desk.returnBook("B1", "Mia", 3, 6);
    desk.returnBook("B2", "Lee", 0, 0);
    desk.returnBook("B3", "Mia", 8, 8);
    System.out.println(desk.fees);
    System.out.println(desk.loans);
  }
}`,
    checks: [
      'Run the sample. Expect {B1=6} and {B3=Mia}. B2 was on time. B3 still needs ten units, so the attempted payment of eight did not close it.',
      'Return B3 with ten units for eight days late. Expect an empty loans map and two recorded fees. No further fee should appear for another B3 return.',
      'Start again. Try to return B1 under Lee rather than Mia, or B9 under any name. Both requests should return false and leave all three loans open.',
      'Try a negative day count, then four units for one day late. Verify that both attempts leave the original loan and fees unchanged.',
    ],
    stretch: 'Add a checkout operation and give each loan a unique ID. Lend the same copy twice, with a return between loans. Keep the fee history of both loans without overwriting the first payment.',
    tests: checks(`    Main desk = new Main();
    var before = Map.copyOf(desk.loans);
    check("Verify borrower and copy", !desk.returnBook("B1", "Lee", 3, 6)
        && !desk.returnBook("B9", "Mia", 0, 0)
        && before.equals(desk.loans) && desk.fees.isEmpty());

    check("Incorrect day count or payment", !desk.returnBook("B1", "Mia", -1, 0)
        && !desk.returnBook("B1", "Mia", 1, 4) && !desk.returnBook("B3", "Mia", 8, 8)
        && before.equals(desk.loans) && desk.fees.isEmpty());

    check("Remove one copy", desk.returnBook("B1", "Mia", 3, 6)
        && desk.loans.equals(Map.of("B2", "Lee", "B3", "Mia"))
        && desk.fees.equals(Map.of("B1", 6)));

    check("On-time return", desk.returnBook("B2", "Lee", 0, 0)
        && desk.loans.equals(Map.of("B3", "Mia")) && desk.fees.equals(Map.of("B1", 6)));

    check("Cap the fee and reject a second return", desk.returnBook("B3", "Mia", 8, 10)
        && !desk.returnBook("B3", "Mia", 1, 2) && desk.loans.isEmpty()
        && desk.fees.equals(Map.of("B1", 6, "B3", 10)));`),
  },
];
