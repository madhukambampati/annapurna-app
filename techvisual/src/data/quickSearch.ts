import { searchWithSuggestion, type SearchDoc, type SearchKind } from '../platform/search/search';
import { studioDocs } from '../studio/discovery';
import { PROGRAMMING_DOCS } from './programmingDocs';
import { STUDY_LINKS } from './studyLinks';

// The full search catalogue also imports every lab, incident, interview and project.
// Keep the header limited to the existing title index and programming destinations.
const links: readonly SearchDoc<SearchKind>[] = [
  ...STUDY_LINKS.map(({ key, title, url, kind }) => ({ key, title, url, kind, tags: [kind], summary: '' })),
  ...PROGRAMMING_DOCS, ...studioDocs,
];

export function quickSearch(query: string) {
  if (query.trim().length < 2) return [];
  return searchWithSuggestion(links, query, {}, 5).hits.map(hit => hit.doc);
}
