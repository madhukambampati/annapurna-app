import { describe, expect, it } from 'vitest';
import { CATALOG } from './catalog';
import { CAREER_PATHS } from './careers';
import { LESSONS } from '../lessons/registry';
import { search, stems } from '../platform/search/search';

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
