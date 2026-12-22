import { startTransition, useId, useLayoutEffect, useMemo, useOptimistic, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { PageHeader, LevelBadge } from '../components/ui';
import { SEARCH_CATALOG } from '../data/searchCatalog';
import { TOPICS } from '../data/topics';
import { LEVELS } from '../data/types';
import { useI18n } from '../i18n/useI18n';
import { useDocumentHead } from '../lib/useDocumentHead';
import { cleanQuery, newSearchId, readSearch, rememberSearch } from '../lib/searchSession';
import { searchWithSuggestion, MAX_QUERY_LENGTH, type SearchKind } from '../platform/search/search';
import { pageTitle } from '../seo/meta';
import { SEARCH_PAGE } from '../data/pages';

const PAGE_SIZE = 30;
const KINDS: readonly SearchKind[] = ['lesson', 'topic', 'programming', 'studio', 'path', 'lab', 'scenario', 'project', 'compare', 'interview', 'assessment', 'workplace'];

declare global {
  interface Window {
    /** A one-time handoff from the pre-paint script for old bookmarked links. */
    __techvisualSearch?: string;
  }
}

export default function SearchPage() {
  const { state } = useLocation();
  const [freshId] = useState(newSearchId);
  const searchId = typeof state?.searchId === 'string' ? state.searchId : freshId;
  // A new header submission or Back can change the query without changing the URL.
  return <Catalogue key={searchId} searchId={searchId} />;
}

function Catalogue({ searchId }: { searchId: string }) {
  const { t } = useI18n();
  const kindLabel = (kind: SearchKind) => kind === 'programming' ? t('nav.programming') : t(`kind.${kind}`);
  const [address, setParams] = useSearchParams();
  const [params, showParams] = useOptimistic(address);
  const { state } = useLocation();
  const [q, setQ] = useState(() => cleanQuery(address.get('q') ?? window.__techvisualSearch ?? readSearch(searchId)));
  useLayoutEffect(() => {
    delete window.__techvisualSearch;
    rememberSearch(searchId, q);
  }, [searchId, q]);
  const heading = useRef<HTMLHeadingElement>(null);
  const [page, setPage] = useState(0);
  const kind = KINDS.find((k) => k === params.get('type'));
  const level = LEVELS.find((l) => l === params.get('level'));
  // Keep existing topic bookmarks working while using tech for new links.
  const technology = params.get('tech') ?? params.get('topic');
  const topic = TOPICS.find((tp) => tp.id === technology)?.id;
  const ids = { kind: useId(), level: useId(), topic: useId() };
  useDocumentHead({ title: pageTitle(SEARCH_PAGE.title, t('site.name')), description: SEARCH_PAGE.description, path: '/search', noindex: true });

  // A malformed URL must never filter differently from the visible controls.
  // Keep other parameters (e.g. campaign links) intact and collapse duplicates.
  const clean = useMemo(() => {
    const next = new URLSearchParams(params);
    next.delete('q');
    next.delete('topic');
    for (const [key, value] of Object.entries({ type: kind, level, tech: topic })) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    return next;
  }, [params, kind, level, topic]);
  useLayoutEffect(() => {
    if (clean.toString() !== params.toString() || state?.searchId !== searchId) {
      setParams(clean, { replace: true, preventScrollReset: true, state: { searchId } });
    }
  }, [clean, params, setParams, searchId, state]);

  function change(key: 'type' | 'level' | 'tech', value: string) {
    const next = new URLSearchParams(clean);
    if (value) next.set(key, value);
    else next.delete(key);
    startTransition(() => {
      showParams(next);
      setParams(next, { replace: true, preventScrollReset: true, state: { searchId } });
    });
  }
  const { hits, suggestion } = useMemo(() => searchWithSuggestion(SEARCH_CATALOG, q, {
    kinds: kind ? [kind] : undefined, levels: level ? [level] : undefined, topic,
  }), [q, kind, level, topic]);

  const pages = Math.ceil(hits.length / PAGE_SIZE);
  const start = page * PAGE_SIZE;
  const results = hits.slice(start, start + PAGE_SIZE);
  // A header submission or browser navigation can also change the search.
  const criteria = JSON.stringify([q, kind, level, topic]);
  const [previousCriteria, setPreviousCriteria] = useState(criteria);
  if (criteria !== previousCriteria) {
    setPreviousCriteria(criteria);
    setPage(0);
  }
  function changePage(index: number) {
    setPage(index);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView?.({ block: 'start' });
    });
  }

  return (
    <>
      <PageHeader title={SEARCH_PAGE.title} intro={<p>{SEARCH_PAGE.intro}</p>} />
      <div className="search-form" role="search" aria-label={t('search.catalogue')}>
        <div className="field">
          <label htmlFor="catalogue-query">{t('search.label')}</label>
          <input id="catalogue-query" type="search" aria-controls="catalogue-results" aria-describedby="results-heading" autoComplete="off" spellCheck={false} value={q} maxLength={MAX_QUERY_LENGTH} onChange={(e) => setQ(cleanQuery(e.target.value))} placeholder={t('search.placeholder')} data-testid="search-input" />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor={ids.kind}>{t('search.filterKind')}</label>
            <select id={ids.kind} value={kind ?? ''} onChange={(e) => change('type', e.target.value)} data-testid="search-kind">
              <option value="">{t('search.any')}</option>
              {KINDS.map((k) => <option key={k} value={k}>{kindLabel(k)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor={ids.level}>{t('search.filterLevel')}</label>
            <select id={ids.level} value={level ?? ''} onChange={(e) => change('level', e.target.value)} data-testid="search-level">
              <option value="">{t('search.any')}</option>
              {LEVELS.map((l) => <option key={l} value={l}>{t(`level.${l}`)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor={ids.topic}>{t('search.filterTopic')}</label>
            <select id={ids.topic} value={topic ?? ''} onChange={(e) => change('tech', e.target.value)} data-testid="search-topic">
              <option value="">{t('search.any')}</option>
              {TOPICS.map((tp) => <option key={tp.id} value={tp.id}>{tp.name}</option>)}
            </select>
          </div>
        </div>
      </div>
      <section id="catalogue-results" aria-labelledby="results-heading">
        <h2 id="results-heading" aria-live="polite" tabIndex={-1} ref={heading}>
          {t(hits.length === 1 ? 'search.result' : 'search.results', { count: hits.length })}
          {pages > 1 && ' · ' + (start + 1) + '–' + (start + results.length)}
        </h2>
        {suggestion && (
          <p><button type="button" className="btn" data-testid="search-suggestion" onClick={() => setQ(cleanQuery(suggestion))}>
            {t('search.didYouMean', { query: suggestion })}
          </button></p>
        )}
        {hits.length === 0 ? (
          <p data-testid="search-empty">{q.trim() ? t('search.noResults', { query: q }) : t('search.noFilters')}</p>
        ) : (
          <ul className="search-results" data-testid="search-results">
            {results.map(({ doc }) => (
              <li key={doc.key}>
                <span className="badge badge--kind">{kindLabel(doc.kind)}</span>{' '}
                <Link to={doc.url}>{doc.title}</Link> {doc.level && <LevelBadge level={doc.level} />}
                <p className="muted">{doc.summary}</p>
              </li>
            ))}
          </ul>
        )}
        {pages > 1 && (
          <nav className="button-row" aria-label={t('search.pages')}>
            <button type="button" className="btn" disabled={page === 0} onClick={() => changePage(page - 1)}>{t('search.previous')}</button>
            <span>{t('search.page', { page: page + 1, pages })}</span>
            <button type="button" className="btn" disabled={page === pages - 1} onClick={() => changePage(page + 1)}>{t('search.next')}</button>
          </nav>
        )}
      </section>
    </>
  );
}
