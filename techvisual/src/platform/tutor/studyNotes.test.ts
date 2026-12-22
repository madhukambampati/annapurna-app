import { describe, expect, it } from 'vitest';
import { findDoc } from '../../data/catalog';
import { echoesQuestion, findStudyNote, LANGUAGES, STUDY_NOTES, studyExercise, usesAnswerScript } from './studyNotes';

describe('local TechVisual study notes', () => {
  it.each(['a linked list', 'an adjacency list', 'DNS', 'RAG', 'Git', 'a Git commit', 'a hash', 'a Python list', 'Python'])(
    'keeps the original answer for %s across short forms of what is', topic => {
      const expected = findStudyNote('what is ' + topic);
      for (const form of ['whats', "what's", 'What’s']) {
        expect(findStudyNote(form + ' ' + topic)).toBe(expected);
      }
    },
  );
  it.each(['What is DNS?', 'డీఎన్‌ఎస్ ఏంటి?', 'डीएनएस क्या है?', 'DNS em chestundi?'])('recognizes %s', (question) => {
    expect(findStudyNote(question)?.source).toBe('lesson:open-a-website');
  });

  it.each(['What is a variable in Python?', 'Python-variable', 'What are Python variables?',
    'పైథాన్‌లో వేరియబుల్ అంటే ఏమిటి?', 'Python में वेरिएबल क्या है?', 'Python lo variable ante enti?'])(
    'links %s to the variables definition instead of general career advice', question => {
      const note = findStudyNote(question);
      expect(note?.source).toBe('lesson:variables-types-memory');
      expect(note?.answers.en).toMatch(/^A variable is a name for a value.*tickets = 2/);
    },
  );

  it.each([
    'What is a variabel in Python?', 'What is a varible in pythn?', 'What are Pyhton variabels?',
    'Explain Python-varibles', 'PYTHN lo varaible ante enti?', 'What is a variable in Pythno?', 'variabel python',
  ])('uses the same cited definition in all four languages for %s', question => {
    const definition = findStudyNote('What is a variable in Python?');
    expect(findStudyNote(question, 'rag')).toBe(definition);
  });

  it.each(['What is a variabel?', 'pythn ante enti?', 'A variabel in an unsupported language', 'pythn settings'])(
    'leaves unsupported guesses to the closest matches list for %s', question => {
      expect(findStudyNote(question)).toBeUndefined();
    },
  );

  it('does not mistake general or unrelated topics for the Python variables note', () => {
    expect(findStudyNote('How can I learn Python?')?.source).toBe('path:ai-engineer');
    expect(findStudyNote('What is a variabel in Terraform?')?.source).toBe('lesson:terraform-plan-apply');
    expect(findStudyNote('Is Python valuable?')?.source).toBe('path:ai-engineer');
    expect(findStudyNote('Which environment variabel does Terraform use in Python?')?.source).toBe('lesson:terraform-plan-apply');
  });

  it.each([
    'I am a fresher with no coding. Which career should I start with?',
    'I am new to IT. Where do I start?',
    'నాకు కోడింగ్ రాదు. ఏ కోర్సు ఎంచుకోవాలి?',
    'मुझे कोडिंग नहीं आती। कहाँ से शुरू करूँ?',
    'Naku coding raadhu, IT job kavali, ekkada start cheyyali?',
  ])('starts %s with the shared lesson and links both career paths', question => {
    const note = findStudyNote(question);
    expect(note?.source).toBe('lesson:requirements-acceptance-criteria');
    expect(note?.related).toEqual(['path:qa-engineer', 'path:business-analyst']);
    expect(note?.answers.en).toContain('without coding');
  });

  it('prefers a specific study topic over general career guidance', () => {
    expect(findStudyNote('Where do I start with Python?')?.source).toBe('path:ai-engineer');
    expect(findStudyNote('Coding raadu. DNS ante enti?')?.source).toBe('lesson:open-a-website');
  });

  it.each([
    'python lo loop ante enti', 'What is a loop in Python?', 'Python loops', 'పైథాన్‌లో లూప్ అంటే ఏమిటి?', 'Python में लूप क्या है?',
  ])('answers the actual loop question in %s before recommending a course', question => {
    const note = findStudyNote(question);
    expect(note?.source).toBe('lesson:control-flow-functions');
    expect(note?.answers['te-Latn']).toMatch(/^Loop ante .*2, 4, 6/);
    expect(studyExercise(note, question)).toMatchObject({ course: { id: 'python' }, unit: 'start-3' });
  });

  it.each([
    ['Python lo function ante enti?', 'python', 'start-4'],
    ['JavaScript loop', 'javascript', 'start-3'],
    ['What is a loop in TypeScript?', 'typescript', 'start-4'],
    ['Java if else', 'java', 'start-2'],
    ['Rust lo functions ante enti?', 'rust', 'start-4'],
    ['How do I start with Python?', 'python', 'first-greeting'],
  ])('points %s to its own course exercise', (question, id, unit) => {
    expect(studyExercise(findStudyNote(question), question)).toMatchObject({ course: { id }, unit });
  });

  it.each([
    ['How does an agent loop work in Python?', 'lesson:ai-agent-loop'],
    ['Python lo API ante enti?', 'lesson:http-methods-status-codes'],
    ['DNS function in Python', 'lesson:open-a-website'],
  ])('keeps the more specific topic for %s', (question, source) => {
    expect(findStudyNote(question)?.source).toBe(source);
  });

  it('requires a complete term and preserves known lesson context', () => {
    expect(findStudyNote('Why is the photograph blue?')).toBeUndefined();
    expect(findStudyNote('Can you explain it again?', 'rag')?.source).toBe('lesson:rag');
    expect(findStudyNote('Can you explain it again?', 'unrecognized')).toBeUndefined();
  });

  it.each(['zzqvbbxq', 'Explain zzqvbbxq', 'zzqvbbxq అంటే ఏమిటి?', 'zzqvbbxq क्या है?', 'zzqvbbxq ante enti?'])(
    'does not present the lesson note as an answer to %s', (question) => {
      expect(findStudyNote(question, 'rag')).toBeUndefined();
    },
  );

  it.each(['What should I know about this lesson?', 'ఈ పాఠం గురించి చెప్పండి', 'इस पाठ को समझाइए', 'Ee lesson gurinchi cheppandi'])(
    'recognizes an explicit lesson recap request in %s', (question) => {
      expect(findStudyNote(question, 'rag')?.source).toBe('lesson:rag');
    },
  );

  it('recognizes when a generated answer uses an unexpected script', () => {
    expect(usesAnswerScript('This answer is in English', 'te')).toBe(false);
    expect(usesAnswerScript('DNS అంటే ఏంటి?', 'te')).toBe(true);
    expect(usesAnswerScript('पता कैसे मिलता है?', 'hi')).toBe(true);
    expect(usesAnswerScript('DNS ante enti?', 'te-Latn')).toBe(true);
    expect(usesAnswerScript('DNS అంటే ఏంటి?', 'te-Latn')).toBe(false);
    expect(usesAnswerScript('This answer is in English', 'te-Latn')).toBe(false);
    expect(echoesQuestion('DNS ante enti.', 'DNS ante enti?')).toBe(true);
    expect(echoesQuestion('DNS website address chupistundi.', 'DNS ante enti?')).toBe(false);
  });

  it('has a cited answer for each supported language', () => {
    for (const note of STUDY_NOTES) {
      expect(findDoc(note.source)).toBeDefined();
      for (const link of note.related ?? []) expect(findDoc(link)).toBeDefined();
      expect(Object.keys(note.answers)).toEqual(Object.keys(LANGUAGES));
      expect(note.answers.te).toMatch(/\p{Script=Telugu}/u);
      expect(note.answers.hi).toMatch(/\p{Script=Devanagari}/u);
      expect(note.answers['te-Latn']).toMatch(/^[\p{Script=Latin}\p{N}\p{P}\s=+<>|]+$/u);
    }
  });
});

it.each([
  ['Why changing b also changes a?', 'lesson:variables-types-memory'],
  ['What is a hash?', 'lesson:hashing'],
])('answers the beginner question %s from local notes', (q, source) => {
  expect(findStudyNote(q)?.source).toBe(source);
});

it.each([
  ['data science', 'data-science'], ['a median', 'sampling-and-averages'], ['pandas', 'cleaning-order-data'],
  ['customer churn', 'churn-thresholds'], ['an A/B test', 'ab-testing'],
  ['Kubernetes', 'pods-deployments'], ['Docker', 'docker-image-vs-container'],
  ['an API', 'http-methods-status-codes'], ['a pod', 'pods-deployments'],
  ['Selenium', 'selenium'], ['Cypress', 'cypress'], ['Jenkins', 'jenkins'],
  ['Spark', 'spark'], ['Power BI', 'power-bi'], ['AWS', 'aws-s3-access'],
  ['Azure', 'azure-blob-access'], ['ETL testing', 'etl-reconciliation'], ['DNS', 'open-a-website'],
])('answers What is %s? with a specific explanation and a working source', (topic, id) => {
  const note = findStudyNote('What is ' + topic + '?');
  expect(note?.source.split(':')[1]).toEqual(id);
  for (const language of Object.keys(LANGUAGES) as (keyof typeof LANGUAGES)[]) {
    expect(usesAnswerScript(note!.answers[language], language)).toBe(true);
  }
});
