import { expect, it } from 'vitest';
import { tracks } from '../../programming/courses/all';
import { MODULE_COUNT } from '../../programming/catalogue';
import { pythonBasics } from './pythonBasics';
import { findStudyNote, studyExercise } from './studyNotes';

const units = new Set([...tracks.python.topics.map(t => t.id),
  ...Array.from({ length: MODULE_COUNT }, (_, i) => 'start-' + (i + 1))]);

for (const note of pythonBasics) {
  it(note.id + ' has a short answer in each language and links only to a real Python unit', () => {
    expect(units.has(note.unit)).toBe(true);
    for (const answer of Object.values(note.answers)) {
      const sentences = answer.split(/(?<=[.!?।])\s+/u);
      expect(sentences.length).toBeGreaterThanOrEqual(3);
      expect(sentences.length).toBeLessThanOrEqual(5);
    }
    for (const term of note.terms) {
      const match = findStudyNote(term);
      expect(match?.answers, term).toEqual(note.answers);
      expect(studyExercise(match, term), term).toMatchObject({ course: { id: 'python' }, unit: note.unit });
    }
  });
}

it.each([
  ['What is a list?', 'list-copy'], ['Python lo list ante enti?', 'list-copy'],
  ['What is a Python list?', 'list-copy'], ['What does elif mean in Python?', 'elif'],
  ['లిస్ట్ అంటే ఏమిటి?', 'list-copy'], ['पायथन में लिस्ट क्या है?', 'list-copy'],
  ['What is the difference between break and continue?', 'loop-control'],
  ['what should I do if I get an error?', 'error-messages'], ['error vaste em cheyali?', 'error-messages'],
  ['What is Python?', 'first-greeting'], ['Python ela start cheyali?', 'first-greeting'],
  ['What is a loop in Python?', 'start-3'], ['python lo loop ante enti', 'start-3'],
  ['What is a function?', 'start-4'], ['function ante enti', 'start-4'],
  ['What is a variable?', 'start-1'], ['variable ante enti', 'start-1'],
])('%s has a matching Python exercise', (question, unit) => {
  expect(studyExercise(findStudyNote(question), question)).toMatchObject({ course: { id: 'python' }, unit });
});

it.each(['What is a linked list?', 'What is an adjacency list?', 'a test input', 'set up Docker',
  'What is a Python moonbeam compiler?', 'Why did my deployment report an error?', 'a string of Git commits',
])('does not mistake "%s" for a Python basics question', question => {
  expect(studyExercise(findStudyNote(question), question)?.course.id).not.toBe('python');
});
