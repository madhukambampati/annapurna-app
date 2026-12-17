import { describe, expect, it } from 'vitest';
import { CATALOG } from './catalog';
import { CAREER_PATHS } from './careers';
import { LESSONS } from '../lessons/registry';
import { search, searchWithSuggestion, stems } from '../platform/search/search';
import { quickSearch } from './quickSearch';
import { SEARCH_CATALOG } from './searchCatalog';

describe('beginner discovery', () => {
  it.each(['how to become software tester', 'tester', 'testing', 'manual testing', 'fresher',
    'beginner', 'career', 'job', 'start', 'no coding', 'I am a fresher with no coding. Which career should I start with?', 'I am a fresher, where do I start?',
    'How can I start my career in software testing without coding?'])('starts %s with the manual QA path and its first lesson', query => {
    const expected = ['path:qa-engineer', 'lesson:requirements-acceptance-criteria'];
    expect(searchWithSuggestion(SEARCH_CATALOG, query, {}, 2).hits.map(h => h.doc.key)).toEqual(expected);
    expect(quickSearch(query).slice(0, 2).map(h => h.key)).toEqual(expected);
  });

  it.each([
    ['ETL testing', 'path:etl-testing'], ['how to become an automation tester', 'path:qa-automation'],
    ['AI tester', 'path:ai-quality'], ['how to become a business analyst', 'path:business-analyst'],
  ])('keeps the specific role for %s', (query, key) => {
    expect(search(SEARCH_CATALOG, query)[0]?.doc.key).toBe(key);
  });

  it('applies filters before ranking and preserves typo correction within a question', () => {
    const filters = { kinds: ['lesson'], topic: 'networking', levels: ['beginner'] } as const;
    const hits = search(SEARCH_CATALOG, 'fresher', filters);
    expect(hits.length).toBeGreaterThan(0);
    for (const { doc } of hits) expect(doc).toMatchObject({ kind: 'lesson', topic: 'networking', level: 'beginner' });
    expect(search(SEARCH_CATALOG, 'tester', filters)).toEqual([]);
    expect(searchWithSuggestion(SEARCH_CATALOG, 'How do I learn pythn?').suggestion).toBe('python');
    expect(search(SEARCH_CATALOG, 'how to become intergalactic tester')).toEqual([]);
  });
});

/** QA audit TV-003, TV-004: everything with a page can be found by its own name. */
describe('search coverage', () => {
  it('finds every career path by its title', () => {
    for (const p of CAREER_PATHS) {
      const hits = search(CATALOG, p.title).map((h) => h.doc.key);
      expect(hits, p.title).toContain(`path:${p.id}`);
    }
  });

  it('finds every lesson by its title', () => {
    for (const l of LESSONS) {
      const hits = search(CATALOG, l.title).map((h) => h.doc.key);
      expect(hits, l.title).toContain(`lesson:${l.id}`);
    }
  });

  it('matches common word forms', () => {
    expect(search(CATALOG, 'hashing').map((h) => h.doc.key)).toContain('lesson:hashing');
    expect(stems('queries')).toContain('query');
    expect(stems('tables')).toContain('table');
    expect(stems('api')).toEqual(['api']);
  });
});
