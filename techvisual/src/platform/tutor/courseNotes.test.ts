import { describe, expect, it } from 'vitest';
import { tracks } from '../../programming/courses/all';
import { MODULE_COUNT } from '../../programming/catalogue';
import { CATALOG } from '../../data/catalog';
import { courseNotes, type AdditionalCourse } from './courseNotes';
import { closestMaterials } from './closest';
import { findStudyNote, studyExercise, usesAnswerScript, type TutorLanguage } from './studyNotes';

const basics = {
  start: ['how do I start', 'ela start cheyali', 'ఎలా మొదలుపెట్టాలి', 'कैसे शुरू करूँ'],
  variable: ['what is a variable', 'variable ante enti', 'వేరియబుల్ అంటే ఏంటి', 'वेरिएबल क्या है'],
  string: ['what is a string', 'strnig ante enti', 'స్ట్రింగ్ అంటే ఏంటి', 'स्ट्रिंग क्या है'],
  loop: ['what is a loop', 'loop ante enti', 'లూప్ అంటే ఏంటి', 'लूप क्या है'],
  function: ['what is a function', 'function ante enti', 'ఫంక్షన్ అంటే ఏంటి', 'फंक्शन क्या है'],
  list: ['what is a list', 'list ante enti', 'లిస్ట్ అంటే ఏంటి', 'लिस्ट क्या है'],
  'list-add': ['how to add an item to a list', 'list lo item ela add cheyali', 'లిస్ట్‌లో ఐటమ్ ఎలా చేర్చాలి', 'लिस्ट में एक चीज़ कैसे जोड़ें'],
  'list-remove': ['remove an item from a list', 'item ni list nunchi ela teeyali', 'లిస్ట్ నుంచి ఒక ఐటమ్ ఎలా తీసేయాలి', 'लिस्ट से कोई चीज़ कैसे हटाएँ'],
  dictionary: ['what is a dictonary', 'dictionary ante enti', 'డిక్షనరీ అంటే ఏంటి', 'डिक्शनरी क्या है'],
  'list-dictionary': ['list vs dictionary', 'list ki dictionary ki teda enti', 'లిస్ట్‌కి డిక్షనరీకి తేడా ఏంటి', 'लिस्ट और डिक्शनरी में क्या फर्क है'],
  errors: ['my code shows an error what do I do', 'naa code pani cheyatledu', 'నా కోడ్ పని చేయట్లేదు', 'मेरा कोड काम नहीं कर रहा'],
  'syntax-error': ['what is SyntaxError', 'syntax error ante enti', 'సింటాక్స్ ఎర్రర్ అంటే ఏంటి', 'सिंटैक्स एरर क्या है'],
};
const courses = Object.keys(courseNotes) as AdditionalCourse[];

for (const course of courses) describe(course + ' local Help', () => {
  const notes = courseNotes[course];
  const units = new Set([...tracks[course].topics.map(t => t.id),
    ...Array.from({ length: MODULE_COUNT }, (_, i) => 'start-' + (i + 1))]);

  it('has unique note ids and complete beginner subjects', () => {
    const ids = notes.map(n => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining([...Object.keys(basics), 'if', 'print', 'input', 'comments', 'type', 'name-error', 'break']));
  });

  for (const note of notes) it(note.id + ' has a working link, four short answers and searchable aliases', () => {
    expect(units.has(note.unit), note.unit).toBe(true);
    for (const lang of Object.keys(note.answers) as TutorLanguage[]) {
      const text = note.answers[lang];
      expect(usesAnswerScript(text, lang), text).toBe(true);
      const count = text.split(/(?<=[.!?।])\s+/u).length;
      expect(count, text).toBeGreaterThanOrEqual(3);
      expect(count, text).toBeLessThanOrEqual(5);
    }
    for (const term of note.terms) {
      const question = course + ' ' + term;
      const result = findStudyNote(question);
      expect(result?.answers === note.answers, question).toBe(true);
      expect(studyExercise(result, question)).toMatchObject({ course: { id: course }, unit: note.unit });
    }
  });

  for (const [id, prompts] of Object.entries(basics)) it('understands ' + id + ' with or without a named course', () => {
    const note = notes.find(n => n.id === id)!;
    for (const prompt of prompts) {
      const q = course + ' ' + prompt;
      expect(findStudyNote(q, undefined, 'python')?.answers === note.answers, q).toBe(true);
      const scoped = findStudyNote(prompt, undefined, course);
      expect(scoped?.answers === note.answers, prompt).toBe(true);
      expect(studyExercise(scoped, prompt, course)).toMatchObject({ course: { id: course }, unit: note.unit });
    }
  });

  it('does not guess other topics or override an explicitly named language', () => {
    for (const q of ['how to remove duplicates from a list', 'CSS class', 'what is a linked list?', 'a school class']) {
      expect(findStudyNote(q, undefined, course)?.exercise).toBeUndefined();
    }
    expect(closestMaterials(CATALOG, 'moonbeam compiler', undefined, course).links.map(doc => doc.key)).toEqual(['programming:' + course]);
    expect(findStudyNote('what is a Python list?', undefined, course)?.exercise).toEqual({ python: 'list-copy' });
    expect(findStudyNote('Rust vs JavaScript string', undefined, course)).toBeUndefined();
    expect(findStudyNote('What is a string in C++?', undefined, course)).toBeUndefined();
    expect(findStudyNote('What is RAG?', undefined, course)?.source).toBe('lesson:rag');
    expect(findStudyNote('What does DNS do?', undefined, course)?.source).toBe('lesson:open-a-website');
  });
});

it.each([
  ['A variabel in Java', 'java', 'variable'],
  ['How do I declare a variable in Java?', 'java', 'variable'],
  ['Java lo comments ela rayali?', 'java', 'comments'],
  ['How can I read input in Rust?', 'rust', 'input'],
  ['How do I print in JavaScript?', 'javascript', 'print'],
  ['TypeScript lo function ela create cheyali?', 'typescript', 'function'],
  ['How to write a for loop in Java?', 'java', 'loop'],
  ['How do I add an item to a list in Java?', 'java', 'list-add'],
  ['How do I remove an item from a list in Java?', 'java', 'list-remove'],
  ['list vs dictionary in Java', 'java', 'list-dictionary'],
  ['my Java code shows an error', 'java', 'errors'],
  ['जावा में क्लास क्या है?', 'java', 'class'],
  ['JS class ante enti?', 'javascript', 'class'],
  ['What is a SyntaxError in JavaScript?', 'javascript', 'syntax-error'],
  ['జావాస్క్రిప్ట్‌లో లిస్ట్ అంటే ఏంటి?', 'javascript', 'list'],
  ['What is a string in java script?', 'javascript', 'string'],
  ['Javascirpt lo promise ante enti?', 'javascript', 'promise'],
  ['TypeScript lo string ante enti?', 'typescript', 'string'],
  ['టైప్‌స్క్రిప్ట్‌లో వేరియబుల్ అంటే ఏంటి?', 'typescript', 'variable'],
  ['टाइपस्क्रिप्ट में लूप क्या है?', 'typescript', 'loop'],
  ['ts interface ante enti?', 'typescript', 'interface'],
  ['How do I append to a list in Rust?', 'rust', 'list-add'],
  ['రస్ట్‌లో స్ట్రింగ్ అంటే ఏమిటి?', 'rust', 'string'],
  ['रस्ट में लिस्ट क्या है?', 'rust', 'list'],
  ['rsut lo ownership ante enti?', 'rust', 'ownership'],
] as const)('routes %s to the intended course', (q, course, id) => {
  const note = courseNotes[course].find(n => n.id === id)!;
  expect(findStudyNote(q)?.answers).toBe(note.answers);
  expect(studyExercise(findStudyNote(q), q)).toMatchObject({ course: { id: course }, unit: note.unit });
});
