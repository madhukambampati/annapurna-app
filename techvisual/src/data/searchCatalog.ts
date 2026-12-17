import type { SearchDoc, SearchKind } from '../platform/search/search';
import { CATALOG } from './catalog';
import { PROGRAMMING_DOCS } from './programmingDocs';

export const SEARCH_CATALOG: readonly SearchDoc<SearchKind>[] = [...CATALOG, ...PROGRAMMING_DOCS];
