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
  const { links, matched } = closestMaterials(CATALOG, question);
  expect(matched).toBe(true);
  expect(links[0]?.key).toBe(first);
  expect(new Set(links.map(d => d.url)).size).toBe(3);
  for (const link of links) expect(CATALOG).toContain(link);
});

it('uses lesson context before labelled starting points when no term is recognised', () => {
  const question = 'zzzyyyyxxxx';
  const fallback = closestMaterials(CATALOG, question);
  expect(fallback.matched).toBe(false);
  expect(fallback.links).toHaveLength(3);
  const inLesson = closestMaterials(CATALOG, question, 'quantum-gates');
  expect(inLesson.links[0]!.key).toBe('lesson:quantum-gates');
  expect(inLesson.links.every(link => link.topic === 'quantum-computing')).toBe(true);
});
