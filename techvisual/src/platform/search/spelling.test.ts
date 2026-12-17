import { describe, expect, it } from 'vitest';
import { SEARCH_CATALOG } from '../../data/searchCatalog';
import { CATALOG } from '../../data/catalog';
import { search, searchWithSuggestion } from './search';
import { closestWord, spellingDistance } from './spelling';

describe('suggest spelling without replacing direct catalogue matches', () => {
  it.each([
    ['variabels', 'variables', 1],
    ['pythn', 'python', 1],
    ['vriabls', 'variables', 2],
    ['pythom', 'python', 1],
    ['variiablse', 'variables', 2],
  ] as const)('offers a real correction for %s', (query, word, distance) => {
    expect(spellingDistance(query, word, 2)).toBe(distance);
    expect(spellingDistance(word, query, 2)).toBe(distance);
    const { suggestion, hits } = searchWithSuggestion(CATALOG, query);
    expect(suggestion).toBe(word);
    expect(hits).toEqual(search(CATALOG, word));
    expect(hits[0]!.doc.key).toBe('lesson:variables-types-memory');
  });

  it('offers programming when a weak match on program would hide a missed letter', () => {
    const result = searchWithSuggestion(SEARCH_CATALOG, 'programing');
    expect(result.suggestion).toBe('programming');
    expect(result.hits).toEqual(search(SEARCH_CATALOG, 'programming'));
    expect(result.hits.map(hit => hit.doc.url)).toContain('/programming');
    for (const term of ['program', 'programs', 'programmi', 'programming', 'testing']) {
      expect(searchWithSuggestion(SEARCH_CATALOG, term).suggestion).toBeUndefined();
    }
  });

  it('leaves valid terms alone and respects filters and the hit limit', () => {
    expect(searchWithSuggestion(CATALOG, 'variab').suggestion).toBeUndefined();
    expect(searchWithSuggestion(CATALOG, 'variables').suggestion).toBeUndefined();
    const result = searchWithSuggestion(CATALOG, 'terraform variabels', { kinds: ['lesson'], topic: 'iac' }, 1);
    expect(result.suggestion).toBe('terraform variables');
    expect(result.hits.map(h => h.doc.key)).toEqual(['lesson:terraform-modules-variables']);
    expect(searchWithSuggestion(CATALOG, 'variabels', { topic: 'networking' })).toEqual({ hits: [] });
  });

  it('does not rewrite unrelated text, short acronyms, numbers or very long terms', () => {
    expect(closestWord('awz', ['aws'])).toBeUndefined();
    expect(closestWord('12345', ['12435'])).toBeUndefined();
    expect(closestWord('abcxyz', ['abcdef'])).toBeUndefined();
    expect(searchWithSuggestion(CATALOG, 'x'.repeat(5000))).toEqual({ hits: [] });
    expect(searchWithSuggestion(CATALOG, 'kubernetes intergalactic')).toEqual({ hits: [] });
  });
});

describe('full catalogue filtering', () => {
  it.each(['lesson', 'lab', 'scenario', 'assessment'] as const)('returns all matching %s entries before pagination', kind => {
    const { hits } = searchWithSuggestion(CATALOG, ' ', { kinds: [kind] });
    const expected = CATALOG.filter(doc => doc.kind === kind);
    expect(expected.length).toBeGreaterThan(30);
    expect(hits.map(h => h.doc.key).sort()).toEqual(expected.map(doc => doc.key).sort());
    expect(search(CATALOG, '', { kinds: [kind] }, 3)).toHaveLength(3);
  });

  it.each(['డాకర్', 'नेटवर्क', '???', '💡', '+', '#', '   ...  '])('does not interpret %s as a filter-only search', query => {
    expect(searchWithSuggestion(CATALOG, query)).toEqual({ hits: [] });
    expect(searchWithSuggestion(CATALOG, query, { kinds: ['lesson'] })).toEqual({ hits: [] });
  });
});
