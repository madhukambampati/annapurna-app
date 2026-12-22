import questions from '../../data/lessonQuestions.json';
import type { ItemKey } from '../../data/types';
import { expandWhats } from './codingQuestions';

const normalize = (text: string) => expandWhats(text).toLowerCase().replace(/[?!.]+$/u, '').trim().replace(/\s+/g, ' ');
const headlines = new Map(Object.entries(questions).map(([id, question]) => [normalize(question), id]));

// Keep these narrow. A question about a Terraform variable or an agent loop
// should still be matched against that technology, not a programming exercise.
const basics: [RegExp, ItemKey][] = [
  [/^what (?:is (?:a data structure|an array)|are (?:data structures|arrays))$/, 'lesson:array-operations'],
  [/^what are algorithms$/, 'lesson:search-complexity'],
  [/^what (?:is (?:quantum computing|a qubit)|are qubits)$/, 'lesson:bits-and-qubits'],
  [/^(?:what (?:is (?:a )?variable|are variables)|what does (?:a )?variable mean|explain variables?)$/, 'lesson:variables-types-memory'],
  [/^(?:what (?:is a loop|are loops)|what does (?:a )?loop mean|explain loops?)$/, 'lesson:control-flow-functions'],
  [/^(?:what (?:is a test case|are test cases)|what does (?:a )?test case mean|explain test cases?)$/, 'lesson:test-design-techniques'],
  [/^(?:what (?:is a database|are databases)|what does (?:a )?database mean|explain databases?)$/, 'topic:databases'],
];

export function definitionSource(question: string): ItemKey | undefined {
  const text = normalize(question);
  const lesson = headlines.get(text);
  if (lesson) return `lesson:${lesson}`;
  return basics.find(([pattern]) => pattern.test(text))?.[1];
}
