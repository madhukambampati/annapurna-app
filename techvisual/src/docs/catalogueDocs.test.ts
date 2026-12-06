import { describe, expect, it } from 'vitest';
import { CATALOGUE_DOCS } from './catalogueDocs';

const committed = import.meta.glob<string>('../../*.md', { eager: true, query: '?raw', import: 'default' });

describe('catalogue docs', () => {
  it.each(Object.keys(CATALOGUE_DOCS))('%s is up to date (run npm run docs:catalogue)', (file) => {
    expect(committed[`../../${file}`]).toBe(CATALOGUE_DOCS[file]!());
  });
});
