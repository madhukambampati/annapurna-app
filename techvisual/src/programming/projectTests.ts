import type { LanguageId } from './types';
import type { Project } from './courses/model';

// These are plain-text downloads. They run alongside a learner's project on
// their computer using only the language's standard tools, never in this app.
const python = `import json
import unittest
from io import StringIO

from refunds import reconcile


def refund(key, team, cents):
    return json.dumps({"id": key, "team": team, "cents": cents})


def report(*lines):
    return reconcile(StringIO("\\n".join(lines)))


class RefundTests(unittest.TestCase):
    def test_duplicate_and_malformed_row(self):
        first = refund("r1", "Web", 320)
        self.assertEqual(report(first, first, "bad json"), ({"Web": 320}, 1))

    def test_blank_lines_do_not_count_as_errors(self):
        self.assertEqual(report("   ", "bad json"), ({}, 1))

    def test_rejected_boolean_does_not_reserve_id(self):
        invalid = refund("r2", "Ops", True)
        valid = refund("r2", "Ops", 85)
        self.assertEqual(report(invalid, valid), ({"Ops": 85}, 1))

    def test_different_ids_same_team(self):
        first = refund("r3", "Web", 40)
        second = refund("r4", "Web", 55)
        self.assertEqual(report(first, second), ({"Web": 95}, 0))

    def test_invalid_rows_and_separate_teams(self):
        actual = report("null", "{}", refund("", "Web", 5),
                        refund("r5", "   ", 1), refund("r6", "Ops", -1),
                        refund("r7", "Web", 0), refund("r8", "Ops", 1.5),
                        refund("r9", "Ops", 25), refund("r10", "Web", 40))
        self.assertEqual(actual, ({"Ops": 25, "Web": 40}, 7))


if __name__ == "__main__":
    unittest.main(verbosity=2)
`;

const javascript = `import assert from "node:assert/strict";
import { summarise } from "./dispatch.mjs";

assert.deepEqual(summarise([]), [], "An empty queue should stay empty");
const orders = [
  { id: " in410 ", amount: 50 },
  { id: "IN410", amount: 90 },
  { id: "DE300", amount: 49 },
  { id: "GB200", amount: 80 }
];
const original = structuredClone(orders);
const first = summarise(orders);
assert.deepEqual(first, ["IN410", "GB200"], "Check cleaning, order and duplicates");
assert.deepEqual(orders, original, "Do not change the supplied rows");
assert.deepEqual(summarise(orders), first, "A second run must give the same result");
assert.deepEqual(orders, original, "The second run must also leave the rows intact");

assert.deepEqual(summarise([
  { id: "AA101", amount: 49 },
  { id: "AA102", amount: 50 },
  { id: "AA103", amount: 51 }
]), ["AA102", "AA103"], "Include orders at and above 50");

assert.deepEqual(summarise([
  { id: "AB010", amount: 25 },
  { id: "ab010", amount: 90 }
]), [], "The first valid amount wins, even below 50");

assert.deepEqual(summarise([{ id: "XY900", amount: "75" }]), [],
  "Reject text amounts before checking the threshold");
assert.deepEqual(summarise([
  { id: "XY900", amount: "75" },
  { id: "XY900", amount: 75 },
  { id: "BB300", amount: -1 },
  { id: "BB300", amount: 65 },
  { id: "REF CC400", amount: 70 },
  { id: "DD500", amount: 70.5 },
  { id: 123, amount: 90 }
]), ["XY900", "BB300"], "Invalid rows must not reserve IDs");
console.log("Extra dispatch checks passed");
`;

// Both files are scripts. tsc links them in the order supplied, so a
// beginner does not need to install typings or change the starter's exports.
const typescript = `function checkIntake(name: string, rows: unknown[], expected: [string, number][], errors: number) {
  const before = JSON.stringify(rows);
  const result = summarise(rows);
  if (JSON.stringify(rows) !== before) {
    throw new Error(name + " changed a supplied row");
  }
  const correct = result.totals.size === expected.length &&
    expected.every(([key, value]) => result.totals.get(key) === value);
  if (!correct || result.rejected !== errors) {
    console.log("Expected totals and rejected rows", expected, errors);
    console.log("Actual totals and rejected rows", [...result.totals], result.rejected);
    throw new Error(name + " failed");
  }
  console.log(name + " passed");
}

const originalRows = [{ code: " qa ", qty: 3 }, { code: "QA", qty: 2 }, null];
checkIntake("Combine codes", originalRows, [["QA", 5]], 1);
checkIntake("Repeat without changing input", originalRows, [["QA", 5]], 1);
checkIntake("Empty list", [], [], 0);
checkIntake("Invalid data", [
  { code: "   ", qty: 2 }, { qty: 7 },
  { code: "A", qty: "3" }, { code: "B", qty: 2.5 }
], [], 4);
checkIntake("Both boundaries", [
  { code: "A", qty: 0 }, { code: "A", qty: 1 },
  { code: "A", qty: 1000 }, { code: "A", qty: 1001 }
], [["A", 1001]], 2);
checkIntake("Different items", [
  { code: "B", qty: 3 }, { code: "a", qty: 2 }, { code: "B", qty: 1 }
], [["A", 2], ["B", 4]], 0);
console.log("All intake checks passed");
`;

const java = `import java.util.*;

class InvoiceChecks {
  static void check(String name, Map<String, Long> expected, String... rows) {
    Set<String> seen = new HashSet<>();
    Map<String, Long> totals = new TreeMap<>();
    for (String row : rows) Main.post(row, seen, totals);
    if (!expected.equals(totals)) {
      throw new AssertionError(name + " expected " + expected + ", got " + totals);
    }
    System.out.println(name + " passed " + totals);
  }

  public static void main(String[] args) {
    check("Sample", Map.of("CAFE", 75L, "SHOP", 300L),
        "x1, shop,250", "x1,SHOP,250", "x2,Shop,50", "x3,Cafe,75", "x4,SHOP,bad");
    check("Invalid before valid", Map.of("DESK", 140L),
        "p1,Desk,0", "p1,Desk,140", "p2,Desk,-2");
    check("Malformed rows", Map.of(),
        "z1,,35", "z2,Shop,", "z3,Shop,ten", "z4,Shop,4,extra", " ,Lab,25");
    check("Repeats and casing", Map.of("LAB", 40L),
        "a1, Lab ,20", "a1, Lab ,20", "a2,lab,20");
    check("Trim each field", Map.of("LAB", 15L),
        " k1 , Lab , 15 ", "k1,Lab,20");
    System.out.println("All invoice checks passed");
  }
}
`;

const rust = String.raw`use std::io::Write;
use std::process::{Command, Stdio};

fn check(input: &str, expected: &str) {
    let mut program = Command::new(env!("CARGO_BIN_EXE_dispatch_check"))
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .spawn()
        .expect("Could not start dispatch_check");
    // Drop the pipe when the last row has been sent so the reader sees EOF.
    program.stdin.take().unwrap().write_all(input.as_bytes()).unwrap();
    let result = program.wait_with_output().unwrap();
    assert!(result.status.success(), "The program stopped with an error");
    let output = String::from_utf8(result.stdout).unwrap().replace("\r\n", "\n");
    assert_eq!(output.trim_end_matches('\n'), expected, "Input was {input:?}");
}

#[test]
fn combine_shipments() {
    check("HYD,2\nHYD,5\n", "HYD=7\nrejected=0");
}

#[test]
fn print_sorted_codes() {
    check("HYD,1\nDEL,3\n", "DEL=3\nHYD=1\nrejected=0");
}

#[test]
fn ignore_blanks_count_bad_rows() {
    check("xy,3\nDEL,0\n\nDEL,4\n", "DEL=4\nrejected=2");
}

#[test]
fn reject_invalid_codes() {
    check("abC,4\nDELL,2\nAB1,7\n", "rejected=3");
}

#[test]
fn reject_invalid_quantities() {
    check("DEL,-1\nDEL,0\nDEL,ten\n", "rejected=3");
}

#[test]
fn preserve_total_on_overflow() {
    check("BOM,4294967295\nBOM,1\n", "BOM=4294967295\nrejected=1");
}
`;

interface ProjectTests {
  filename: string;
  code: string;
  instructions: string;
  command: string;
}

const checks: Record<LanguageId, ProjectTests> = {
  python: {
    filename: 'test_refunds.py',
    code: python,
    instructions: 'Run the command below on macOS or Linux. On Windows use py -3 test_refunds.py. The five tests import your reconcile function. Check for OK at the end.',
    command: 'python3 test_refunds.py',
  },
  javascript: {
    filename: 'dispatch-checks.mjs',
    code: javascript,
    instructions: 'Use Node.js 22 or newer. Importing your file runs its built-in checks first. Look for “Extra dispatch checks passed” at the end.',
    command: 'node dispatch-checks.mjs',
  },
  typescript: {
    filename: 'intake-checks.ts',
    code: typescript,
    instructions: 'Use the TypeScript 5.9 compiler installed in your project folder during setup. The first command combines both scripts in order. Only run the second command if compilation succeeds. Look for “All intake checks passed”.',
    command: 'npx --offline tsc intake.ts intake-checks.ts --strict --target ES2022 --module none --moduleDetection legacy --outFile intake-checked.js --noEmitOnError\nnode intake-checked.js',
  },
  java: {
    filename: 'InvoiceChecks.java',
    code: java,
    instructions: 'Use JDK 21. Compile both files with the first command. Once that succeeds, run the second command. Check for “All invoice checks passed”.',
    command: 'javac Main.java InvoiceChecks.java\njava InvoiceChecks',
  },
  rust: {
    filename: 'manifest.rs',
    code: rust,
    instructions: 'The six tests feed sample rows into your finished program and compare its printed lines. Run from the dispatch_check folder containing Cargo.toml. Check for 6 passed in the manifest test results.',
    command: 'cargo test --offline --test manifest',
  },
};

export function projectTests(language: LanguageId, project: Project): ProjectTests {
  if (language === 'python' && 'tests' in project && typeof project.tests === 'string') {
    const filename = 'test_' + project.filename;
    return {
      filename, code: project.tests, command: 'python3 -m unittest ' + filename,
      instructions: 'Save ' + filename + ' beside ' + project.filename + '. On Windows use py -3 -m unittest ' + filename + '. Finish the missing code and rerun until you see OK.',
    };
  }
  if (language === 'java' && 'tests' in project && typeof project.tests === 'string') {
    return {
      filename: 'ProjectChecks.java', code: project.tests,
      instructions: 'Save ProjectChecks.java beside Main.java in a separate folder for this project. Use JDK 21. Compile both files, then run the checks. Look for “All 5 checks passed”.',
      command: 'javac Main.java ProjectChecks.java\njava ProjectChecks',
    };
  }
  if (language === 'javascript' && 'tests' in project && typeof project.tests === 'string') {
    return {
      filename: 'checks.mjs', code: project.tests,
      instructions: 'Save checks.mjs beside dispatch.mjs in a separate folder for this project. Use Node.js 22 or newer. Look for “All 5 checks passed”.',
      command: 'node checks.mjs',
    };
  }
  if (language === 'typescript' && 'tests' in project && typeof project.tests === 'string') {
    return {
      filename: 'checks.ts', code: project.tests,
      command: 'npx --offline tsc intake.ts checks.ts --strict --target ES2022 --module none --moduleDetection legacy --outFile checked.js --noEmitOnError\nnode checked.js',
      instructions: 'Save both files together in a fresh project folder with TypeScript 5.9 installed. Run the first command to check and combine them. Only after it succeeds, run the second command and look for “All 5 checks passed”.',
    };
  }
  if (language === 'rust' && 'tests' in project && typeof project.tests === 'string') {
    return {
      filename: 'practice.rs', code: project.tests,
      command: 'cargo test --offline --test practice',
      instructions: 'Use a fresh dispatch_check package for this exercise. Put main.rs in src and practice.rs in tests. Run the command from the folder with Cargo.toml to check your program against the sample cases.',
    };
  }
  const entry = checks[language];
  const save = language === 'rust'
    ? 'Keep your solution in dispatch_check/src/' + project.filename + '. Create a tests folder next to src and save manifest.rs in tests.'
    : 'Save ' + entry.filename + ' in the same folder as your ' + project.filename + '.';
  return { ...entry, instructions: save + ' ' + entry.instructions };
}
