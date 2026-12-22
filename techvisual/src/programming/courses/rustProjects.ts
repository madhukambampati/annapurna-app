import type { PracticeProject } from './model';

// Reviewed 2026-12-22. Each starter goes in its own dispatch_check package.
// Preserve the shared setup exercise before switching to project arguments.
const setup = 'The first cargo test reports zero tests until you add practice.rs below. Try the two sample rows in the setup instructions. With no arguments, main reads and repeats each row. Finish that run before trying the project. In the commands below, -- tells Cargo to pass the remaining words to your program.';

function starter(code: string) {
  return `${code}

fn main() -> std::io::Result<()> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.is_empty() {
        // Only the initial terminal check uses this path.
        for line in std::io::stdin().lines() {
            println!("{}", line?);
        }
    } else {
        run(&args);
    }
    Ok(())
}
`;
}

function checks(cases: string) {
  return String.raw`use std::process::Command;

fn check(args: &[&str], expected: &str) {
    let result = Command::new(env!("CARGO_BIN_EXE_dispatch_check"))
        .args(args)
        .output()
        .expect("Could not start dispatch_check");
    assert!(result.status.success(), "Program stopped with an error for {args:?}");
    let output = String::from_utf8(result.stdout).unwrap().replace("\r\n", "\n");
    assert_eq!(output.trim_end_matches('\n'), expected, "Arguments were {args:?}");
}

${cases}
`;
}

export const rustProjects: PracticeProject[] = [
  {
    id: 'cli-calculator',
    title: 'Build a command-line calculator',
    brief: 'A print shop needs quick calculations for paper orders. Let a colleague type two whole numbers with an operation between them. Return one answer or explain that the calculation failed. Use a new folder for this calculator.',
    preparation: [
      setup,
      'Run cargo run --quiet -- 8 + 7. Expect 15. Now try cargo run --quiet -- 8 - 7. The starter prints Invalid calculation because it only knows how to add.',
      'The pattern [first, op, last] asks for exactly three pieces of text. Each parse turns text into an i32, a whole number from -2147483648 to 2147483647. The expression .ok()? ends the calculation with None if a number cannot be read.',
      'An Option<i32> holds either Some with an answer or None for a failed calculation. The supplied checked_add returns None if the sum falls outside the allowed range. The match in run turns None into a message.',
      'Work in calculate. Copy the addition branch for "-" and use left.checked_sub(right). Keep the numbers in order. Add "x" with checked_mul. Using a letter avoids the special meaning that * can have in a terminal.',
      'Use checked_div for "/". Whole-number division drops the part after the decimal point, so -7 divided by 2 gives -3. The checked version handles division by zero and the one division that exceeds the i32 range. Keep the final branch for unknown symbols.',
    ],
    filename: 'main.rs',
    starter: starter(`fn calculate(args: &[String]) -> Option<i32> {
    let [first, op, last] = args else { return None };
    let left = first.parse::<i32>().ok()?;
    let right = last.parse::<i32>().ok()?;
    match op.as_str() {
        "+" => left.checked_add(right),
        // Add subtraction, multiplication and division here.
        _ => None,
    }
}

fn run(args: &[String]) {
    match calculate(args) {
        Some(answer) => println!("{answer}"),
        None => println!("Invalid calculation"),
    }
}`),
    checks: [
      'Run cargo run --quiet -- 8 - 7 and expect 1. Swap the numbers and expect -1.',
      'Try cargo run --quiet -- 6 x 4 and expect 24. Change 4 to 0 and expect 0.',
      'Run cargo run --quiet -- -7 / 2 and expect -3. Change the divisor to 0 and expect Invalid calculation.',
      'Try cargo run --quiet -- 2147483647 + 1 and cargo run --quiet -- two + 3. Both should print Invalid calculation and exit normally.',
    ],
    stretch: 'Add a remainder operation called mod using checked_rem. A job with 43 sheets fills four bundles of ten and leaves three sheets. Check the remainder for 43, 40 and a bundle size of zero.',
    tests: checks(String.raw`#[test]
fn add_and_subtract_in_order() {
    check(&["-5", "+", "8"], "3");
    check(&["3", "-", "9"], "-6");
}

#[test]
fn multiply_signed_values() {
    check(&["6", "x", "-3"], "-18");
    check(&["0", "x", "7"], "0");
}

#[test]
fn divide_toward_zero() {
    check(&["17", "/", "5"], "3");
    check(&["-7", "/", "2"], "-3");
}

#[test]
fn reject_bad_arguments() {
    check(&["two", "+", "3"], "Invalid calculation");
    check(&["2", "plus", "3"], "Invalid calculation");
    check(&["2", "+"], "Invalid calculation");
    check(&["1", "+", "2", "3"], "Invalid calculation");
}

#[test]
fn reject_overflow_and_zero_division() {
    check(&["2147483647", "+", "1"], "Invalid calculation");
    check(&["-2147483648", "-", "1"], "Invalid calculation");
    check(&["100000", "x", "100000"], "Invalid calculation");
    check(&["-2147483648", "/", "-1"], "Invalid calculation");
    check(&["1", "/", "0"], "Invalid calculation");
}`),
  },
  {
    id: 'guessing-game',
    title: 'Build a three-try guessing game',
    brief: 'Give a player a higher or lower clue after each missed guess. Stop when the player finds the number or uses three valid attempts. Use a fixed target of 42 so a player can replay a round and check every clue. Keep the game in its own folder.',
    preparation: [
      setup,
      'Try cargo run --quiet -- 25 60 42. Each word after -- is one guess in the same round. The starter repeats each valid guess. Edit run to turn the list into a game. Each new command starts a fresh round.',
      'The guess function returns Some for whole numbers from 1 through 100. In run, use let Some(n) = guess(raw) else { ... } to get that number. In the else block print Ignored and use continue to move to the next guess.',
      'Before the loop, start a mutable attempt counter at zero. Add one only after a guess passes the check. If n equals 42, print Found in followed by one space and the count. Use break to end the round immediately.',
      'For a smaller number print Higher. For a larger one print Lower. Each clue belongs on its own line. These words tell the player which way to move the next guess.',
      'After a missed guess, check the count. On the third miss, print Out of guesses after the clue and break. A correct third guess must still win. If the list ends early, leave just the messages so far.',
    ],
    filename: 'main.rs',
    starter: starter(`fn guess(raw: &str) -> Option<u8> {
    let n = raw.parse::<u8>().ok()?;
    (1..=100).contains(&n).then_some(n)
}

fn run(args: &[String]) {
    // Count only valid attempts.
    for raw in args {
        let Some(n) = guess(raw) else {
            println!("Ignored");
            continue;
        };
        // Replace this line with the win, clue and stopping rules.
        println!("Guess {n}");
    }
}`),
    checks: [
      'Run cargo run --quiet -- 25 60 42. Expect Higher, Lower and Found in 3 on separate lines.',
      'Try cargo run --quiet -- 42 10. Expect only Found in 1.',
      'Run cargo run --quiet -- 0 skip 101 42. Expect three Ignored lines and then Found in 1.',
      'Try cargo run --quiet -- 1 100 41 42. Expect Higher, Lower, Higher and Out of guesses. The fourth number arrives too late.',
    ],
    stretch: 'Keep the tightest possible range after each clue. With a target somewhere from 1 through 100, guesses of 30 and 70 leave 31 through 69. Check that a later guess of 20 cannot widen that range.',
    tests: checks(String.raw`#[test]
fn point_toward_the_target() {
    check(&["41", "43"], "Higher\nLower");
}

#[test]
fn stop_after_a_win() {
    check(&["42", "5"], "Found in 1");
}

#[test]
fn skip_invalid_values() {
    check(&["0", "101", "invalid", "42"], "Ignored\nIgnored\nIgnored\nFound in 1");
}

#[test]
fn allow_a_last_attempt_win() {
    check(&["15", "95", "42"], "Higher\nLower\nFound in 3");
}

#[test]
fn stop_after_three_misses() {
    check(&["1", "100", "50", "42"], "Higher\nLower\nLower\nOut of guesses");
}`),
  },
  {
    id: 'file-reader',
    title: 'Build a file reader for a shift handover',
    brief: 'A shift team keeps a short task list. Read a small local text file and count open tasks, completed tasks and entries that need correction. Work in a new folder using only the fictional tasks below. The program reads one fixed filename and leaves the file unchanged.',
    preparation: [
      setup,
      'Run cargo run --quiet -- tasks.txt before creating the file. Expect Cannot read tasks.txt. The program looks for the file beside Cargo.toml. Use a plain text editor there to save tasks.txt in UTF-8, a way to store text as bytes.',
      'Put OPEN Label boxes, DONE Fold cards and OPEN Count bags on separate lines. Save and run the command again. The starter counts all three lines as open. Work in report to separate them.',
      'Replace the single count with three mutable counters starting at zero. Loop over text.lines(). Use trim() on each line to remove outer spaces. If the result is empty, skip it with continue.',
      'For a nonempty line, starts_with("OPEN ") checks the capital letters and a following space. Increment open for that prefix or done for "DONE ". Count every other nonempty line as other. Trimming first means a label with only spaces after it cannot pass.',
      'Use format! to build a single line such as open=2 done=1 other=0. The supplied read_to_string returns an error for missing files or invalid UTF-8. Keep that separate from an empty file, which should return three zeros.',
    ],
    filename: 'main.rs',
    starter: starter(`fn report(text: &str) -> String {
    // Replace this count with a loop over the three kinds of task.
    let open = text.lines().count();
    format!("open={open} done=0 other=0")
}

fn run(args: &[String]) {
    if args != ["tasks.txt"] {
        println!("Use tasks.txt");
        return;
    }
    match std::fs::read_to_string("tasks.txt") {
        Ok(text) => println!("{}", report(&text)),
        Err(_) => println!("Cannot read tasks.txt"),
    }
}`),
    checks: [
      'With no tasks.txt in the project, run cargo run --quiet -- tasks.txt. Expect Cannot read tasks.txt.',
      'Run the three-line sample. Expect open=2 done=1 other=0. Check that the file still contains the same text.',
      'Replace the sample with OPEN, done Pack and DONE Ship on separate lines. Add a blank line. Expect open=0 done=1 other=2.',
      'Clear the sample text, save the empty file and run again. Expect open=0 done=0 other=0. Run cargo run --quiet -- notes.txt and expect Use tasks.txt.',
    ],
    stretch: 'Use BufReader to count one line at a time. Keep the same printed summary and handle a read error halfway through the file without showing a partial count.',
    tests: String.raw`use std::{fs, path::Path, process::Command};

fn check(case: &str, sample: Option<&[u8]>, expected: &str) {
    // Use a fresh folder for each case. Leave the learner's tasks.txt alone.
    let dir = Path::new(env!("CARGO_TARGET_TMPDIR"))
        .join(format!("reader-{}-{case}", std::process::id()));
    fs::create_dir(&dir).unwrap();
    let file = dir.join("tasks.txt");
    if let Some(bytes) = sample {
        fs::write(&file, bytes).unwrap();
    }
    let result = Command::new(env!("CARGO_BIN_EXE_dispatch_check"))
        .current_dir(&dir)
        .arg("tasks.txt")
        .output()
        .expect("Could not run the reader");
    if let Some(bytes) = sample {
        assert_eq!(fs::read(&file).unwrap(), bytes, "The reader changed the file");
        fs::remove_file(&file).unwrap();
    }
    fs::remove_dir(&dir).unwrap();
    assert!(result.status.success());
    let output = String::from_utf8(result.stdout).unwrap();
    assert_eq!(output.trim_end_matches(['\r', '\n']), expected, "Case {case}");
}

#[test]
fn count_every_task() {
    check("mixed", Some(b"OPEN Mix\nDONE Box\nOPEN Mail"), "open=2 done=1 other=0");
}

#[test]
fn catch_malformed_labels() {
    check("labels", Some(b"OPEN   \nDONE\nopen Pack\nOPENED Bag"), "open=0 done=0 other=4");
}

#[test]
fn trim_indented_lines_and_accept_utf8() {
    check("unicode", Some("  DONE Café  \r\n   OPEN Tea\r\n".as_bytes()), "open=1 done=1 other=0");
}

#[test]
fn skip_blank_lines() {
    check("blank", Some(b"  \n\n\t\n"), "open=0 done=0 other=0");
    check("empty", Some(b""), "open=0 done=0 other=0");
}

#[test]
fn handle_read_failures() {
    check("missing", None, "Cannot read tasks.txt");
    check("bytes", Some(b"OPEN Box\n\xff"), "Cannot read tasks.txt");
}
`,
  },
  {
    id: 'contact-manager',
    title: 'Build a contact manager for office desks',
    brief: 'A receptionist updates an internal list of desk names and three-digit extensions. Add, correct or remove a desk, then print the remaining list in name order. Use fictional desk labels and extensions. Each run starts empty and saves nothing. Give this project its own folder.',
    preparation: [
      setup,
      'Try cargo run --quiet -- "set Lab 023" "set Bay 125". The quotes keep each instruction together. The starter prints No contacts because it can remove a desk but cannot add one yet.',
      'A BTreeMap pairs each name with one extension and visits the keys in sorted order. Keep the extension as text to preserve a leading zero. The first String is the name and the second is the extension.',
      'Inside apply, split_whitespace turns "set Lab 023" into three words. In the match, add a branch with the pattern ["set", name, ext] before the final catch-all. Commands and names are case sensitive.',
      'A name must contain only the letters A to Z or a to z. Check name.bytes().all(|b| b.is_ascii_alphabetic()). For the extension require ext.len() == 3 and use is_ascii_digit() on every byte. Leave the list unchanged for an invalid instruction.',
      'When both tests pass, use contacts.insert(name.to_string(), ext.to_string()). The map owns the new strings. Setting the same name again replaces its old extension. Different names can share an extension.',
      'The supplied remove branch ignores a missing name. Keep the output loop after all the instructions so it prints the final directory once. Each name and extension share a line with an equals sign between them.',
    ],
    filename: 'main.rs',
    starter: starter(`use std::collections::BTreeMap;

fn apply(contacts: &mut BTreeMap<String, String>, command: &str) {
    let words: Vec<_> = command.split_whitespace().collect();
    match words.as_slice() {
        // Handle a valid set command here.
        ["remove", name] => { contacts.remove(*name); }
        _ => {}
    }
}

fn run(args: &[String]) {
    let mut contacts = BTreeMap::new();
    for command in args {
        apply(&mut contacts, command);
    }
    if contacts.is_empty() {
        println!("No contacts");
    }
    for (name, ext) in contacts {
        println!("{name}={ext}");
    }
}`),
    checks: [
      'Run cargo run --quiet -- "set Lab 023" "set Bay 125". Expect Bay=125 followed by Lab=023.',
      'Try cargo run --quiet -- "set Lab 023" "set Lab 105". Expect only Lab=105.',
      'Run cargo run --quiet -- "set Bay 201" "set Bay 3" "remove bay". Expect Bay=201. The short extension and lowercase name leave the entry unchanged.',
      'Try cargo run --quiet -- "set Lab 023" "remove Lab". Expect No contacts. Start another run with just "remove Bay" and expect No contacts again.',
    ],
    stretch: 'Add a find command that prints the current extension immediately. Try a search before setting a desk, after a correction and after removal. Keep the final directory in sorted order.',
    tests: checks(String.raw`#[test]
fn print_in_order_and_keep_leading_zeroes() {
    check(&["set Lab 023", "set Bay 023"], "Bay=023\nLab=023");
}

#[test]
fn replace_an_extension() {
    check(&["set Shop 312", "set   Shop   488"], "Shop=488");
}

#[test]
fn remove_only_an_exact_name() {
    check(&["set Bay 125", "set Lab 225", "remove lab", "remove Bay"], "Lab=225");
    check(&["set Hall 311", "remove Hall"], "No contacts");
}

#[test]
fn reject_invalid_names_and_extensions() {
    check(&["set A2 123", "set Arch 1234", "set Bay 1A2", "set Lab 25"], "No contacts");
}

#[test]
fn ignore_malformed_edits() {
    check(&["set Hall 321", "set Hall 123 extra", "set Hall", "delete Hall",
        "remove Hall extra", "set Hall 4444"], "Hall=321");
}`),
  },
  {
    id: 'task-processor',
    title: 'Build a multithreaded task processor',
    brief: 'Two packing desks share a queue of orders. Give each desk its own worker thread, a part of the program that can run independently. Work out how many labels each desk needs and print one combined report. Use fictional orders in a new folder. This exercise checks the work and the use of threads, without making a speed claim.',
    preparation: [
      setup,
      'Run cargo run --quiet -- 2 5 1. Each number gives the packs in one order. The starter sends the first and third to desk A and the second to desk B. It prints A=3 B=5 total=8 because it counts packs. Each pack needs six labels.',
      'In run, the pattern let Ok(n) reads a whole number. The existing else handles unreadable input. After that check, reject any value outside 1 through 100 with the same message and return. Check every order before starting the workers.',
      'In pack, multiply the sum by six. A Receipt pairs the ID of the thread doing the work with its label count. The tests use the IDs to check that different workers did the work. Only the label counts appear on screen.',
      'The starter calls pack twice on the main thread. In dispatch, replace the line beginning [pack with two calls to thread::spawn. For example, let left = thread::spawn(move || pack(a)) launches a worker. The word move gives it ownership of the first list. Save a second handle for b.',
      'A handle lets you wait for one worker. Start both workers before waiting for either. Use left.join().expect("desk A failed") to get the first receipt. Do the same for desk B. Return the two receipts in an array with A first, even if B finished earlier.',
      'The main thread prints once after dispatch returns. In first.1, position 1 is the second part of the receipt, the label count. Leave the print statement here so the output order stays the same on every run.',
    ],
    filename: 'main.rs',
    starter: starter(`use std::thread;

type Receipt = (thread::ThreadId, u64);

fn pack(orders: Vec<u64>) -> Receipt {
    let packs: u64 = orders.iter().sum();
    // Convert packs to labels.
    (thread::current().id(), packs)
}

pub fn dispatch(a: Vec<u64>, b: Vec<u64>) -> [Receipt; 2] {
    // Start both workers, then join them in desk order.
    [pack(a), pack(b)]
}

fn run(args: &[String]) {
    let mut a = Vec::new();
    let mut b = Vec::new();
    for (index, raw) in args.iter().enumerate() {
        let Ok(n) = raw.parse::<u64>() else {
            println!("Invalid order");
            return;
        };
        // Reject values outside 1 through 100.
        if index % 2 == 0 { a.push(n); } else { b.push(n); }
    }
    let [first, second] = dispatch(a, b);
    println!("A={} B={} total={}", first.1, second.1, first.1 + second.1);
}`),
    checks: [
      'Run cargo run --quiet -- 2 5 1 twice. Each time expect A=18 B=30 total=48.',
      'Try cargo run --quiet -- 4. Expect A=24 B=0 total=24. Both workers should still return a receipt.',
      'Run cargo run --quiet -- 1 100. Expect A=6 B=600 total=606. Try 0, 101 or bad as the second order and expect only Invalid order.',
      'Run cargo test --offline --test practice. Verify that use_two_worker_threads passes. A program can print correct counts even when it does all the work on one thread.',
    ],
    stretch: 'Give each worker a third receipt field for the number of orders it handled. Try five orders and expect three at desk A and two at desk B. Keep the worker IDs out of the printed report.',
    tests: checks(String.raw`// Load the same dispatch function so a correct total alone cannot hide serial work.
#[allow(dead_code)]
#[path = "../src/main.rs"]
mod app;

#[test]
fn use_two_worker_threads() {
    check(&["2", "3"], "A=12 B=18 total=30");
    let caller = std::thread::current().id();
    let [a, b] = app::dispatch(vec![2], vec![3]);
    assert_ne!(a.0, caller);
    assert_ne!(b.0, caller);
    assert_ne!(a.0, b.0);
    assert_eq!((a.1, b.1), (12, 18));
}

#[test]
fn allow_an_empty_second_desk() {
    check(&["7"], "A=42 B=0 total=42");
}

#[test]
fn alternate_all_orders_and_print_in_desk_order() {
    check(&["2", "5", "3", "8", "4"], "A=54 B=78 total=132");
}

#[test]
fn include_both_quantity_limits() {
    check(&["100", "1"], "A=600 B=6 total=606");
}

#[test]
fn reject_a_whole_batch_for_one_bad_order() {
    for bad in ["0", "101", "2.5", "-1", "many"] {
        check(&["4", bad, "2"], "Invalid order");
    }
}`),
  },
];
