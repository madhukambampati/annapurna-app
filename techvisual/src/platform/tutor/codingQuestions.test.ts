import { expect, it } from 'vitest';
import { tracks } from '../../programming/courses/all';
import { CATALOG } from '../../data/catalog';
import { closestMaterials } from './closest';
import { pythonBasics } from './pythonBasics';
import { findStudyNote, studyExercise, usesAnswerScript } from './studyNotes';

const cases = {
  errors: [
    'my code shows an error what do I do', 'what do I do when my program throws an erorr?',
    'I am getting an error in my Python code', 'my code is not working', 'why won’t my code run?', "I can't run my code", 'Python run avvatledu',
    'code run avvatledu', 'run avvatledhu naa code', 'naa code lo error vasthundi', 'program run kavatledu',
    'నా కోడ్‌లో ఎర్రర్ వస్తుంది ఏం చేయాలి?', 'కోడ్ రన్ అవ్వట్లేదు', 'నా ప్రోగ్రామ్ పని చేయడం లేదు',
    'मेरे कोड में एरर आ रहा है क्या करूँ?', 'कोड चल नहीं रहा है', 'मेरा प्रोग्राम रन नहीं होता',
  ],
  list: [
    'how to add an item to a list', 'can I append to this list?', 'How do I add an order to a lsit?',
    'list lo item ela add cheyali', 'item ni list ki append ela cheyyali?', 'లిస్ట్‌లో ఐటమ్ ఎలా చేర్చాలి?',
    'లిస్టుకి ఒకటి యాడ్ ఎలా చేయాలి?', 'लिस्ट में एक चीज़ कैसे जोड़ें?', 'सूची में नया नाम कैसे डालें?',
  ],
  'list-tuple': [
    'difference between list and tuple', 'compare a tuple with a list', 'a tuple vs a lsit', 'How are lists and tuples different?',
    'tuple ki list ki teda enti', 'list ki tuple ki difference enti?', 'టపుల్, లిస్ట్ మధ్య తేడా ఏంటి?',
    'लिस्ट और टपल में क्या फर्क है?', 'ट्यूपल और लिस्ट में अंतर क्या है?',
  ],
  class: [
    'class ante enti', 'what is a class?', 'In Python, what is a clas?', 'Python lo class gurinchi cheppu',
    'క్లాస్ అంటే ఏమిటి?', 'క్లాస్ గురించి చెప్పు', 'पायथन में क्लास क्या है?', 'क्लास क्या होती है?',
  ],
  'java-string': [
    'what is a string in java', 'what is a Java strnig?', 'Java String meaning', 'Java lo string ante enti?',
    'string ante enti java lo?', 'జావాలో స్ట్రింగ్ అంటే ఏమిటి?', 'जावा में स्ट्रिंग क्या है?', 'स्ट्रिंग क्या है जावा में?',
  ],
} as const;

for (const [id, questions] of Object.entries(cases)) {
  it.each([...questions])('routes "%s" to the relevant exercise in every answer language', question => {
    const note = findStudyNote(question);
    const exercise = studyExercise(note, question);
    const lang = id === 'java-string' ? 'java' : 'python';
    const python = pythonBasics.find(topic => topic.id === id);
    expect(exercise?.course.id).toBe(lang);
    expect(exercise?.unit).toBe(python?.unit ?? 'string-equality');
    expect(tracks[lang].topics.some(topic => topic.id === exercise?.unit)).toBe(true);
    if (python) expect(note?.answers).toEqual(python.answers);
    expect(note?.source).toBe('topic:programming');
    expect(note?.related).toBeUndefined();
    for (const language of ['en', 'te', 'hi', 'te-Latn'] as const) {
      const answer = note!.answers[language];
      expect(usesAnswerScript(answer, language)).toBe(true);
      if (lang === 'java') {
        expect(answer).toContain('.equals(');
        expect(answer).not.toMatch(/python|పైథాన్|पायथन/i);
      }
      if (id === 'list') expect(answer).toContain('append');
    }
  });
}

it.each([
  ['How do I add an item to a list in Java?', 'java'],
  ['JS class ante enti?', 'javascript'], ['How do I append to a list in Rust?', 'rust'],
  ['TypeScript lo string ante enti?', 'typescript'], ['my Java code shows an error', 'java'],
  ['What is a variable in Java?', 'java'], ['What is a string in C++?', 'index'],
  ['class in Kotlin', 'index'], ['a Python moonbeam compiler', 'python'],
  ['noSuchTopic42', 'python'],
])('gives one honest starting point on "%s"', (question, lang) => {
  expect(findStudyNote(question)).toBeUndefined();
  const result = closestMaterials(CATALOG, question);
  expect(result.reason).toBe('starter');
  expect(result.links.map(link => link.key)).toEqual(['programming:' + lang]);
});

it.each(['a linked list', 'an adjacency list', 'class attributes', 'a school class', 'glass',
  'list the classes', 'how to insert at the front of a list', 'a Docker deployment error',
  'how do I add to a linked list?', 'a CSS class', 'a DNS error', 'a list of graph nodes',
])('does not present a Python definition for %s', question => {
  expect(findStudyNote(question)?.source).not.toBe('topic:programming');
});
