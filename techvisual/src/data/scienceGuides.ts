import type { GuidedRoadmap } from './guidedRoadmaps';

const python = { label: 'Python data structures', href: 'https://docs.python.org/3/tutorial/datastructures.html' };
const structures = { label: 'Open Data Structures', href: 'https://opendatastructures.org/' };
const algorithms = { label: 'MIT Introduction to Algorithms', href: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/' };
const quantum = { label: 'IBM Quantum learning', href: 'https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information' };

export const scienceGuides: Record<string, GuidedRoadmap> = {
  'data-structures': {
    start: 'Begin with numbered positions. Finish by choosing which support ticket to serve next and explaining why.',
    steps: [
      {
        id: 'positions', title: 'Organise a row of records',
        learn: 'Data means information. A data structure is how a program organises it. In an array each record has a numbered position, so a program can go directly to that position.',
        practice: 'Write three order numbers in a row. Insert another in the second position. Predict which two records will move, then compare with the lesson.',
        doneWhen: 'You can identify position zero, move records without overwriting one and explain why the first slot costs more to insert into than an empty slot at the end.',
        resources: ['lesson:array-operations'], references: [python],
      },
      {
        id: 'order', title: 'Choose which record comes out first',
        learn: 'A queue serves the oldest waiting item first. A stack retrieves the most recently added item first. A linked list records which item follows each one.',
        practice: 'Trace three tickets A, B and C through a queue. Undo the last addition with a stack. In the linked list, connect A directly to C.',
        doneWhen: 'You can draw the remaining items in order and say why removing a link differs from shifting an array.',
        resources: ['lesson:stack-and-queue', 'lesson:linked-list'], references: [python, structures],
      },
      {
        id: 'lookup', title: 'Find a record by its key',
        learn: 'A key identifies a record. A hash table uses the key to select a place to search. A search tree uses comparisons to choose a branch.',
        practice: 'Make two names share a bucket in the hash table. Then trace an ordered lookup in a tree and see what happens if one value sits on the wrong side.',
        doneWhen: 'You can describe how to distinguish matching buckets from matching keys and how a misplaced value can hide a record.',
        resources: ['lesson:hashing', 'lesson:binary-search-trees'], references: [structures],
      },
      {
        id: 'relationships', title: 'Connect records and prioritise work',
        learn: 'A graph records links between items. A heap keeps the most urgent item easy to reach. An item can be urgent even when it arrived last.',
        practice: 'Check a one-way route in the graph. In the workbench insert and delete a record, then add an earlier deadline to the heap and remove the smallest value.',
        doneWhen: 'You can identify the direction of a link and explain why a heap can give you the minimum without sorting every item.',
        resources: ['lesson:graph-representations', 'lesson:priority-heaps', 'lab:structure-workbench'],
        references: [{ label: 'Python heap queues', href: 'https://docs.python.org/3/library/heapq.html' }],
      },
      {
        id: 'triage', title: 'Design a fair ticket queue',
        learn: 'A scheduling rule says what to do when two tickets have the same urgency. A good design makes its tie rule explicit and easy to test.',
        practice: 'Build the support desk case study. Include one urgent arrival and two tied priorities. Explain your choices aloud and take the assessment.',
        doneWhen: 'Someone else can reproduce your dispatch order and you can justify it with a test where arrival order alone would fail.',
        resources: ['project:ticket-priority', 'interview:data-structures', 'assessment:data-structures'], references: [python],
      },
    ],
    connections: [{ label: 'Next course · Algorithms', href: '/career-paths/algorithms' }],
  },
  algorithms: {
    start: 'Use order numbers to try different ways of solving the same problem. You can trace every example before reading code.',
    steps: [
      {
        id: 'search', title: 'Find a number and count the work',
        learn: 'An algorithm gives precise steps for solving a problem. One search reads every item until it finds a match. Another checks the middle of a sorted list to rule out a whole section.',
        practice: 'Search for the last number in a sorted row and then for a missing number. Count the checks in each method. What changes when the row doubles in size?',
        doneWhen: 'You can explain which method needs sorted input, what counts as one check and how much extra information each method keeps.',
        resources: ['lesson:search-complexity'], references: [algorithms],
      },
      {
        id: 'sort', title: 'Repair a search by putting records in order',
        learn: 'Sorting arranges items according to a rule. A stable sort keeps the original order of items that tie. Having the right order lets binary search discard part of a row safely.',
        practice: 'Compare two sorting methods on tied orders. In the lab compare searches for 42, disturb the order, then sort the list and repeat the search.',
        doneWhen: 'You can show the failed assumption, the corrected order and the new search result, and account for the cost of sorting.',
        resources: ['lesson:sorting-algorithms', 'lab:algorithm-race'], references: [{ label: 'Python sorting guide', href: 'https://docs.python.org/3/howto/sorting.html' }],
      },
      {
        id: 'reuse', title: 'Move a window or reverse a choice',
        learn: 'A window is a consecutive part of a list. Moving it one place lets us reuse part of a total. In a branching problem we can also undo a choice and try another.',
        practice: 'Trace a rolling total across four days. Then pack a bag to an exact weight. Identify the choice that leads to a dead end and the action that undoes it.',
        doneWhen: 'You can state what leaves and enters the window, and what must be restored when returning from a failed branch.',
        resources: ['lesson:sliding-windows', 'lesson:recursion-backtracking'], references: [algorithms],
      },
      {
        id: 'routes', title: 'Explore routes and reuse smaller answers',
        learn: 'A graph represents places and the links between them. Different search orders can find different routes. Dynamic programming stores answers to smaller problems so later decisions can reuse them.',
        practice: 'Find a route with the fewest links on a map. Then compare taking the largest coin first with keeping the best coin count for each smaller amount.',
        doneWhen: 'You can explain why following one branch can miss a shorter route and give an example where taking the largest coin uses too many coins.',
        resources: ['lesson:graph-traversal', 'lesson:dynamic-programming'], references: [algorithms],
      },
      {
        id: 'audit', title: 'Recommend a search method',
        learn: 'A fair comparison uses the same records and questions for both methods. The cost of preparing the records matters when they change frequently.',
        practice: 'Prepare a comparison for the order desk. Record a hit, a miss and an invalid input. Practise defending your recommendation and take the assessment.',
        doneWhen: 'You can show when the recommendation changes and distinguish a comparison count from a real speed measurement.',
        resources: ['project:search-audit', 'interview:algorithms', 'assessment:algorithms'], references: [algorithms],
      },
    ],
    connections: [{ label: 'Review Data Structures', href: '/career-paths/data-structures' }, { label: 'Apply these skills to backend development', href: '/career-paths/backend' }],
  },
  'quantum-computing': {
    start: 'Explore the chances of seeing a zero or one. All circuit experiments run in a local simulator. No hardware account or prior coding is needed.',
    steps: [
      {
        id: 'chance', title: 'Read one bit and count repeated results',
        learn: 'A bit stores a zero or a one. A qubit is a quantum system that gives one of those answers when measured in the usual way. Its state determines how likely each answer is.',
        practice: 'Predict the number of ones in 80 independent runs with an equal chance of either result. Compare your prediction with a simulated sample.',
        doneWhen: 'You can distinguish one observed result, the fraction of ones in a sample and the chance predicted before the experiment.',
        resources: ['lesson:bits-and-qubits'], references: [quantum],
      },
      {
        id: 'circuit', title: 'Change a qubit before measuring it',
        learn: 'A gate is an operation on a qubit. A sequence of gates makes a circuit. The order of gates changes how the possible results reinforce or cancel each other.',
        practice: 'Starting at zero, try one Hadamard (H) gate and then two in a row. Put a Z gate between them. Keep the measurement at the end.',
        doneWhen: 'You can explain why the two H gates undo each other and why adding Z between them changes the final answer.',
        resources: ['lesson:quantum-gates', 'lesson:quantum-interference'], references: [quantum],
      },
      {
        id: 'pairs', title: 'Measure two qubits together',
        learn: 'Two qubits can share a state that cannot be described by giving each one its own separate state. This is called entanglement. Read the two results as one pair.',
        practice: 'Prepare a pair with H followed by a controlled flip. Compare the four possible pairs, then investigate which evidence could also come from ordinary linked records.',
        doneWhen: 'You can explain how a single answer can be unpredictable while both answers match, and why matching alone cannot prove entanglement.',
        resources: ['lesson:quantum-entanglement'], references: [quantum],
      },
      {
        id: 'noise', title: 'Measure errors in a circuit',
        learn: 'Readout noise can change the result you record. A simulator lets you isolate this effect by keeping the circuit fixed and changing only the readout error.',
        practice: 'Complete the circuit lab. Compare the same two-qubit circuit with and without noise over 1,000 runs. Count mismatches and describe what the noise model leaves out.',
        doneWhen: 'You can distinguish variation from repeated sampling, a changed circuit and an error during readout.',
        resources: ['lesson:quantum-noise', 'lab:quantum-circuits'], references: [quantum],
      },
      {
        id: 'evidence', title: 'Evaluate a quantum computing claim',
        learn: 'A quantum algorithm uses carefully chosen gates to increase the chance of useful answers. An advantage depends on the task, the cost of preparing it and how the answer is checked.',
        practice: 'Try changing the number of search rounds. Write up a circuit comparison with its limits, discuss it in a mock interview and take the assessment.',
        doneWhen: 'You can state what the simulation shows and why its results cannot establish a speed advantage on real hardware.',
        resources: ['lesson:quantum-algorithms', 'project:quantum-evidence', 'interview:quantum-computing', 'assessment:quantum-computing'],
        references: [{ label: 'IBM fundamentals of quantum algorithms', href: 'https://quantum.cloud.ibm.com/learning/en/courses/fundamentals-of-quantum-algorithms' }],
      },
    ],
    connections: [{ label: 'Compare with classical algorithms', href: '/career-paths/algorithms' }],
  },
};
