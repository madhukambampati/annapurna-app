import type { Project } from './projects';

function starter(name: string, label: string) {
  const file = name + '.py';
  return {
    starterIntro: `Optional local exercise. Save the file, open a terminal in that folder and run python3 ${file} on macOS or Linux, or py ${file} on Windows. Python 3 is the only requirement. You can also complete the report using the browser lab and your own notes.`,
    starters: [{ file, label }],
  };
}

export const scienceProjects: Project[] = [
  {
    id: 'ticket-priority', title: 'Design a fair support ticket queue', level: 'beginner', hours: '1–2 hours',
    topic: 'data-structures', paths: ['data-structures', 'backend'], tags: ['priority queue', 'heap', 'scheduler', 'Python'],
    summary: 'Dispatch urgent requests first while keeping equal-priority tickets in arrival order.',
    brief: [
      'A priority queue selects the most urgent waiting item. A support desk needs urgent reports to reach an agent quickly, but two equally urgent tickets should be served in arrival order.',
      'Trace fictional arrivals through a waiting list, a priority queue and a dispatch log. A smaller priority number means a more urgent ticket.',
    ],
    requirements: [
      'Use synthetic tickets only. Record a unique ID, priority and arrival sequence for each one. Treat urgency and arrival as separate values.',
      'Dispatch each ID exactly once. If priorities tie, compare arrival numbers before comparing IDs.',
      'Include an empty queue check and a counterexample to serving strictly by arrival.',
    ],
    steps: [
      { id: 'input', text: 'Queue A at priority 3, then Z at priority 1, then B at priority 1. Assume all three have arrived before anyone is served.' },
      { id: 'baseline', text: 'Record the plain arrival order A, Z, B. Show why Z waits too long under that rule.' },
      { id: 'heap', text: 'Try the min-heap in the structure workbench. In your notes pair each priority with its arrival number. Verify that the order becomes Z, B, A.' },
      { id: 'repair', text: 'Omit the arrival number. If B jumps ahead of Z because its ID sorts first, restore the arrival number as the second comparison field.' },
      { id: 'proof', text: 'Repeat with an empty queue and a new urgent ticket. Save the input, the expected order and the observed order for both runs.' },
    ],
    stretch: ['Show how a constant stream of urgent work could delay A indefinitely. Propose and test a maximum waiting rule.'],
    showcase: ['Include a queue diagram and a three-row test table in your README.', 'Explain why a heap only needs its smallest value at the top.'],
    tools: ['Structure workbench', 'Any text editor', 'Optional Python heapq'],
    practice: ['lesson:stack-and-queue', 'lesson:priority-heaps', 'lab:structure-workbench'],
    ...starter('ticket-priority', 'Download the queue trace'),
  },
  {
    id: 'search-audit', title: 'Audit a missing order search', level: 'intermediate', hours: '1–2 hours',
    topic: 'algorithms', paths: ['algorithms', 'backend', 'qa-automation'], tags: ['binary search', 'linear search', 'comparison count'],
    summary: 'Investigate a lookup that reports an existing order as missing. Compare two fixes and recommend a strategy.',
    brief: [
      'A search algorithm is a rule for finding a record. The order desk switched to binary search, which uses the middle record to discard half of a sorted list.',
      'A new import no longer arrives in order. Reproduce the false result, fix it and prepare an evidence table for the release decision.',
    ],
    requirements: [
      'Run both methods on the same synthetic data. Include a target at the front, one at the end and a missing key.',
      'Count one check per inspected element. Keep preparation costs separate from search counts.',
      'Record the input that fails, the bad branch and the corrected output. Avoid claims about real response time based on counts alone.',
    ],
    steps: [
      { id: 'baseline', text: 'Open the race lab. On 4, 7, 11, 18, 23, 31, 42 search for 42. Expect seven checks for linear search and three for binary search.' },
      { id: 'break', text: 'Move 42 to the second position. Trace why starting at 11 incorrectly rules out the left side.' },
      { id: 'repair', text: 'Sort the records before searching. Retest 42, 4 and 99. If the methods still disagree, inspect each remaining interval and its endpoints.' },
      { id: 'compare', text: 'Compare scanning once with sorting once and reusing the result for many lookups. State what happens after each import.' },
      { id: 'report', text: 'Record your recommendation, assumptions and a regression test that would catch an unordered import.' },
    ],
    stretch: ['Add duplicate records. Specify whether the desk needs any match or the first one and update your tests accordingly.'],
    showcase: ['Show the excluded range in a screenshot or sketch.', 'Explain why an occasional lookup might justify a scan even on a large list.'],
    tools: ['Algorithm race', 'Notes or a spreadsheet', 'Optional Python 3'],
    practice: ['lesson:search-complexity', 'lesson:sorting-algorithms', 'lab:algorithm-race'],
    ...starter('search-audit', 'Download the comparison counter'),
  },
  {
    id: 'quantum-evidence', title: 'Measure the reliability of a simulated qubit pair', level: 'intermediate', hours: '1–2 hours',
    topic: 'quantum-computing', paths: ['quantum-computing'], tags: ['Bell pair', 'measurement', 'probability', 'readout error'],
    summary: 'Prepare a pair, collect results and explain how errors change the number of matching readings.',
    brief: [
      'A readout error changes a digit while a measurement is recorded. A team sees pairs of digits that should agree but sometimes differ. Test whether a stated recording-error model could explain the pattern.',
      'Use the circuit lab and label the evidence as simulated. Each run prepares a new pair, measures both qubits and records a two-digit result.',
    ],
    requirements: [
      'Keep the preparation and 1,000 shots fixed. Change the independent readout error per digit from 0% to 10%.',
      'Record counts for 00, 01, 10 and 11. Identify mismatches as 01 or 10 and verify that the counts add up.',
      'Separate predicted rates from observed counts. Include a limit of the model and an alternative explanation for a mismatch.',
    ],
    steps: [
      { id: 'prepare', text: 'Select two qubits. Apply H to q0, then CNOT controlled by q0. Sketch the two wires and label the measurement order.' },
      { id: 'clean', text: 'Measure at zero readout error. Expect only 00 and 11. If 01 or 10 appears, check the control wire, gate order and noise setting.' },
      { id: 'noisy', text: 'Measure again with 10% readout error per digit. Record all four counts. Divide the sum of 01 and 10 by 1,000.' },
      { id: 'prediction', text: 'Compare with 0.1 × 0.9 + 0.9 × 0.1 = 0.18. Either digit alone can flip. When both flip the digits still agree.' },
      { id: 'limits', text: 'Explain why a sample need not contain exactly 180 mismatches and why these measurements alone cannot certify entanglement or hardware performance.' },
    ],
    stretch: ['Predict and test the mismatch rate at 20% per digit. Explain why correlated errors would require a different calculation.'],
    showcase: ['Include the circuit, a table of observations and a paragraph about sources of uncertainty.', 'Explain what the same measurements would show for a classical source producing matching bits.'],
    tools: ['Quantum circuit lab', 'A calculator or notebook', 'Optional Python 3'],
    practice: ['lesson:quantum-entanglement', 'lesson:quantum-noise', 'lab:quantum-circuits'],
    ...starter('quantum-evidence', 'Download the measurement worksheet'),
  },
];
