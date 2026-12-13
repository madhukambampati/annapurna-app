import type { Lab } from './labs';

export const quantumLab: Lab = {
  id: 'quantum-circuits',
  title: 'Quantum circuit lab',
  summary: 'Build a one- or two-qubit circuit. See how gates change the chances of each answer, measure a Bell pair and check how readout errors affect the results.',
  topic: 'quantum-computing',
  level: 'beginner',
  minutes: 20,
  tags: ['quantum computing', 'qubits', 'gates', 'superposition', 'interference', 'entanglement', 'Bell pair', 'Bloch sphere', 'readout noise'],
  prerequisites: ['bits-and-qubits', 'quantum-gates'],
  intro: [
    'A qubit is a unit of quantum information. Measuring it here gives 0 or 1. A circuit is a sequence of operations called gates. Change the gates to see which results become more likely and which disappear.',
  ],
  tasks: [
    {
      id: 'split',
      title: 'Make two outcomes equally likely',
      detail: 'Start with one qubit and add H. Predict whether 1,000 measurements will give exactly 500 of each result. Measure with readout error at 0%.',
      hints: [
        'Each shot starts over with the same circuit. The two bars show the ideal chances.',
        'Choose 1 qubit, clear the gates, add H once and select Measure 1,000 shots. Equal chances allow different counts.',
      ],
    },
    {
      id: 'interfere',
      title: 'Make one outcome disappear',
      detail: 'Keep the first H, then add Z and a second H. Measure again at 0% error. Can you explain why only 1 appears?',
      hints: [
        'Z changes the sign of one amplitude, the number used to calculate a chance. The bars stay equal until the last H combines those numbers.',
        'Start with a clear one-qubit circuit. Add H, Z, H in that order, then measure. Compare with H, H in a separate run.',
      ],
    },
    {
      id: 'entangle',
      title: 'Build a Bell pair',
      detail: 'Start with two qubits. Use H and a controlled flip to make both digits agree, with 00 and 11 equally likely. Measure with 0% error.',
      hints: [
        'A controlled flip (CNOT) flips the other qubit only for the part of the state where the control is 1.',
        'Choose 2 qubits. Select q0 and add H, then CNOT with q0 as control. Measure 1,000 shots.',
      ],
    },
    {
      id: 'readout',
      title: 'Find the readout errors',
      detail: 'After measuring the clean Bell pair, raise the readout error to 10% per digit. Measure the pair again and find the two unexpected results.',
      hints: [
        'A recording error can turn 00 or 11 into 01 or 10. If both digits flip, they still match.',
        'Use two qubits with H and CNOT on q0. Set Readout error per digit to 10% and measure. Compare the mismatches with the ideal bars.',
      ],
    },
  ],
};
