import { expect, it } from 'vitest';
import { tracks } from '../../programming/courses/all';
import { MODULE_COUNT } from '../../programming/catalogue';
import { CATALOG } from '../../data/catalog';
import { closestMaterials } from './closest';
import { pythonBasics } from './pythonBasics';
import { findStudyNote, studyExercise, usesAnswerScript } from './studyNotes';

const cases = {
  errors: [
    'naa code pani cheyatledu', 'na code pani cheyatledhu', 'pani cheyatledu naa program',
    'నా కోడ్ పని చేయట్లేదు', 'मेरा कोड काम नहीं कर रहा',
    'my code shows an error what do I do', 'what do I do when my program throws an erorr?',
    'I am getting an error in my Python code', 'my code is not working', 'why won’t my code run?', "I can't run my code", 'Python run avvatledu',
    'code run avvatledu', 'run avvatledhu naa code', 'naa code lo error vasthundi', 'program run kavatledu',
    'నా కోడ్‌లో ఎర్రర్ వస్తుంది ఏం చేయాలి?', 'కోడ్ రన్ అవ్వట్లేదు', 'నా ప్రోగ్రామ్ పని చేయడం లేదు',
    'मेरे कोड में एरर आ रहा है क्या करूँ?', 'कोड चल नहीं रहा है', 'मेरा प्रोग्राम रन नहीं होता',
  ],
  'syntax-error': [
    'what is SyntaxError', 'Syntax Error ante enti', 'my code shows a syntax error', 'syntxerror meaning',
    'సింటాక్స్ ఎర్రర్ అంటే ఏంటి?', 'सिंटैक्स एरर क्या है?',
  ],
  'name-error': [
    'what is NameError?', 'NameError vasthe em cheyali?', 'నేమ్ ఎర్రర్ అంటే ఏంటి?', 'नेम एरर क्या है?',
  ],
  'list-remove': [
    'remove an item from a list', 'how do I delete a value from my list in Python?',
    'list lo item ela remove cheyali', 'item ni list nunchi ela teeyali',
    'లిస్ట్ నుంచి ఒక ఐటమ్ ఎలా తీసేయాలి?', 'लिस्ट से कोई चीज़ कैसे हटाएँ?',
  ],
  'list-dictionary': [
    'list vs dictionary', 'how are dictionaries and lists different?', 'difference between a list and a dict',
    'dictionary ki list ki teda enti?', 'list vs dictonary', 'లిస్ట్‌కి డిక్షనరీకి తేడా ఏంటి?', 'लिस्ट और डिक्शनरी में क्या फर्क है?',
  ],
  dictionary: ['dictonary', 'what is a dictonary?', 'dictionray ante enti?', 'pyhton dictonary'],
  list: [
    'pyhton list', 'What is a list in Pyhton?', 'pyhton lo list ante enti?',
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
    const units = [...tracks[lang].topics.map(t => t.id), ...Array.from({ length: MODULE_COUNT }, (_, i) => 'start-' + (i + 1))];
    expect(units).toContain(exercise?.unit);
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
      if (id === 'errors') {
        expect(answer).not.toMatch(/stock|received|packing|NameError/);
        expect(answer).toContain('print("Hi")');
      }
      if (id === 'list-remove') expect(answer).toContain('cart.remove("tea")');
      if (id === 'list-dictionary') {
        expect(answer).toContain('cart[0]');
        expect(answer).toContain('prices["tea"]');
      }
      if (id === 'syntax-error') expect(answer).toContain('print("Paid")');
      if (id === 'name-error') expect(answer).toContain('print(Total)');
    }
  });
}

it.each([
  ['How do I add an item to a list in Java?', 'java'],
  ['How do I remove an item from a list in Java?', 'java'], ['What is a SyntaxError in JavaScript?', 'javascript'],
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
  'remove duplicates from list', 'remove by index in list', 'remove from linked list',
  'what is an SQL syntax error?', 'list vs dictionary in Java', 'list all dictionary keys',
])('does not present a Python definition for %s', question => {
  expect(findStudyNote(question)?.source).not.toBe('topic:programming');
});
