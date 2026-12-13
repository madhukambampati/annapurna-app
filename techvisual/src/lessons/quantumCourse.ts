import type { LessonEntry } from './registry';

export const lessons: LessonEntry[] = [
  {
    id: 'bits-and-qubits', slug: 'bits-and-qubits', topic: 'quantum-computing',
    title: "What is quantum computing? Bits and qubits",
    summary: "Start with a light switch. Discover what a qubit can do, read one result at a time and compare a chance with the counts you actually see.",
    level: 'beginner', minutes: 25, prerequisites: [],
    tags: ["quantum computing","bit","qubit","probability","shots","measurement"],
  },
  {
    id: 'quantum-gates', slug: 'quantum-gates', topic: 'quantum-computing',
    title: "Quantum gates, superposition and measurement",
    summary: "Run two instructions on a qubit. Watch the X gate flip a bit and the Hadamard gate prepare or undo a superposition.",
    level: 'beginner', minutes: 25, prerequisites: ['bits-and-qubits'],
    tags: ["quantum circuit","X gate","Hadamard","superposition","Qiskit"],
  },
  {
    id: 'quantum-interference', slug: 'quantum-interference', topic: 'quantum-computing',
    title: "Quantum interference and phase",
    summary: "Change the timing of two contributions to a result. See why the same measurement odds can hide different states and how reading too early changes the answer.",
    level: 'intermediate', minutes: 30, prerequisites: ['quantum-gates'],
    tags: ["interference","phase","amplitude","Hadamard","measurement"],
  },
  {
    id: 'quantum-entanglement', slug: 'quantum-entanglement', topic: 'quantum-computing',
    title: "Entanglement and paired measurements",
    summary: "Compare an entangled pair with a pair of matching classical records. Switch how you measure and check what one observer can learn alone.",
    level: 'intermediate', minutes: 30, prerequisites: ['quantum-interference'],
    tags: ["entanglement","Bell state","correlation","CNOT","measurement basis"],
  },
  {
    id: 'quantum-noise', slug: 'quantum-noise', topic: 'quantum-computing',
    title: "Quantum noise and error correction",
    summary: "Compare a single bit with a three-bit majority vote, inject errors and discover when shared faults defeat the extra protection.",
    level: 'intermediate', minutes: 30, prerequisites: ['quantum-entanglement'],
    tags: ["noise","error correction","repetition code","syndrome","bit flip"],
  },
  {
    id: 'quantum-algorithms', slug: 'quantum-algorithms', topic: 'quantum-computing',
    title: "Quantum algorithms, search and practical limits",
    summary: "Predict when Grover’s search helps, see why another round can hurt and learn how Shor’s algorithm uses repeating patterns.",
    level: 'advanced', minutes: 35, prerequisites: ['quantum-noise'],
    tags: ["quantum algorithms","Grover","Shor","amplitude amplification","order finding","quantum advantage"],
  },
];

export const predictions = {
  'bits-and-qubits': {
    question: {
      question: "A lamp has an equal chance of lighting on each independent try. It lit five times in a row. What is its next chance?",
      options: ["Less than half","Exactly half","More than half"], correct: 1,
      reason: "Independent tries keep the same odds after any streak.",
      hints: ["A dark result is never overdue.","","Past light does not make a new light more likely."],
    },
  },
  'quantum-gates': {
    question: {
      question: "A switch starts off. Two instructions each reverse it. What will the light show?",
      options: ["It will stay off","It will stay on","It will flicker"], correct: 0,
      reason: "One reversal turns the lamp on and the second turns it off.",
      hints: ["","That would follow one reversal.","Both instructions have a definite result."],
    },
  },
  'quantum-interference': {
    question: {
      question: "At one spot a water ripple lifts the surface by 2 cm and another lowers it by 2 cm. What is their combined displacement?",
      options: ["4 cm up","2 cm down","Level with still water"], correct: 2,
      reason: "The equal upward and downward contributions sum to zero.",
      hints: ["The contributions point in opposite directions.","Remember the upward ripple too.",""],
    },
  },
  'quantum-entanglement': {
    question: {
      question: "Two envelopes each contain a copy of the same randomly chosen colour. What can you tell before opening either?",
      options: ["The colour must be blue","The two colours will match","The colours must alternate"], correct: 1,
      reason: "The copying rule fixes the relationship while leaving the colour uncertain.",
      hints: ["Nothing selected blue in advance for you.","","Copies have the same colour."],
    },
  },
  'quantum-noise': {
    question: {
      question: "Three people write down the same address. Two copy the same typo. What does a majority vote return?",
      options: ["The misspelt address","The original address","No address at all"], correct: 0,
      reason: "The repeated mistake has two votes out of three.",
      hints: ["","A majority trusts the two matching copies.","Three votes here give a winner."],
    },
  },
  'quantum-algorithms': {
    question: {
      question: "Four lockers look identical. One has a prize. What chance does one uniform guess have?",
      options: ["One in two","One in three","One in four"], correct: 2,
      reason: "Exactly one of four equally likely guesses is right.",
      hints: ["There are four options, not two.","Count the winning locker too.",""],
    },
  },
};
