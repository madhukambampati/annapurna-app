import { expect, it } from 'vitest';
import { CATALOG } from '../../data/catalog';
import { closestMaterials } from './closest';

it.each([
  ['What is a variabel?', 'lesson:variables-types-memory'],
  ['pythn ante enti?', 'lesson:variables-types-memory'],
  ['quantm circuits', 'lesson:quantum-gates'],
  ['డాకర అంటే ఏంటి?', 'lesson:docker-image-vs-container'],
  ['डॉकरर क्या है?', 'lesson:docker-image-vs-container'],
])('finds three distinct public resources for %s', (question, first) => {
  const { links, reason } = closestMaterials(CATALOG, question);
  expect(reason).toBe('question');
  expect(links[0]?.key).toBe(first);
  expect(new Set(links.map(d => d.url)).size).toBe(3);
  for (const link of links) expect(CATALOG).toContain(link);
});

it.each(['zzzyyyyxxxx', 'What does zzzyyyyxxxx mean?', 'zzzyyyyxxxx అంటే ఏంటి?', 'zzzyyyyxxxx क्या है?', 'zzzyyyyxxxx ante enti?'])(
  'distinguishes general starter lessons from matches for %s', (question) => {
    const suggestions = closestMaterials(CATALOG, question, 'not-a-lesson');
    expect(suggestions.reason).toBe('starter');
    expect(suggestions.links.map(link => link.key)).toEqual([
      'lesson:variables-types-memory', 'lesson:open-a-website', 'lesson:test-design-techniques',
    ]);
  },
);

it('uses three links from the current lesson’s subject on an unknown term without claiming a match', () => {
  for (const lesson of CATALOG.filter(doc => doc.kind === 'lesson')) {
    const suggestions = closestMaterials(CATALOG, 'zzzyyyyxxxx', lesson.key.slice('lesson:'.length));
    expect(suggestions.reason).toBe('lesson');
    expect(suggestions.links[0]).toBe(lesson);
    expect(new Set(suggestions.links.map(link => link.url)).size).toBe(3);
    expect(suggestions.links.every(link => link.topic === lesson.topic), lesson.title).toBe(true);
  }
});

it('puts the question ahead of unrelated lesson context', () => {
  const suggestions = closestMaterials(CATALOG, 'డాకర అంటే ఏంటి?', 'rag');
  expect(suggestions.reason).toBe('question');
  expect(suggestions.links[0]?.key).toBe('lesson:docker-image-vs-container');
  expect(suggestions.links.every(link => link.topic === 'docker')).toBe(true);
});
