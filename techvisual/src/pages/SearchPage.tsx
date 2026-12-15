import { useContext, useId, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SearchSubmission } from '../components/searchSubmission';
import { PageHeader, LevelBadge } from '../components/ui';
import { CATALOG } from '../data/catalog';
import { TOPICS } from '../data/topics';
import { LEVELS, type ItemKind, type Level } from '../data/types';
import { useI18n } from '../i18n/useI18n';
import { useDocumentHead } from '../lib/useDocumentHead';
import { searchWithSuggestion, MAX_QUERY_LENGTH } from '../platform/search/search';
import { pageTitle } from '../seo/meta';
import { SEARCH_PAGE } from '../data/pages';

const PAGE_SIZE = 30;
const KINDS: readonly ItemKind[] = ['lesson', 'topic', 'path', 'lab', 'scenario', 'project', 'compare', 'interview', 'assessment', 'workplace'];

export default function SearchPage() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const { query: q, setQuery } = useContext(SearchSubmission)!;
  const heading = useRef<HTMLHeadingElement>(null);
  const [page, setPage] = useState(0);
  const kind = KINDS.find((k) => k === params.get('type'));
  const level = LEVELS.find((l) => l === params.get('level'));
  const topic = TOPICS.find((tp) => tp.id === params.get('topic'))?.id;
  const ids = { q: useId(), kind: useId(), level: useId(), topic: useId() };
  useDocumentHead({ title: pageTitle(SEARCH_PAGE.title, t('site.name')), description: SEARCH_PAGE.description, path: '/search', noindex: true });

  const setFilter = (key: 'type' | 'level' | 'topic', value: string) => {
    // Only share the public filter choices. Never copy free text into the URL.
    const next = new URLSearchParams();
    const filters = { type: kind, level, topic, [key]: value };
    for (const [name, selected] of Object.entries(filters)) {
      if (selected) next.set(name, selected);
    }
    setParams(next, { replace: true });
  };
  const active = q.trim() || kind || level || topic;
  const { hits, suggestion } = useMemo(() => active
    ? searchWithSuggestion(CATALOG, q, { kinds: kind ? [kind] : undefined, levels: level ? [level as Level] : undefined, topic })
    : { hits: [], suggestion: undefined }, [active, q, kind, level, topic]);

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
          <label htmlFor={ids.q}>{t('search.label')}</label>
          <input id={ids.q} type="search" autoComplete="off" spellCheck={false} value={q} maxLength={MAX_QUERY_LENGTH} onChange={(e) => setQuery(e.target.value)} placeholder={t('search.placeholder')} data-testid="search-input" />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor={ids.kind}>{t('search.filterKind')}</label>
            <select id={ids.kind} value={kind ?? ''} onChange={(e) => setFilter('type', e.target.value)} data-testid="search-kind">
              <option value="">{t('search.any')}</option>
              {KINDS.map((k) => <option key={k} value={k}>{t(`kind.${k}`)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor={ids.level}>{t('search.filterLevel')}</label>
            <select id={ids.level} value={level ?? ''} onChange={(e) => setFilter('level', e.target.value)} data-testid="search-level">
              <option value="">{t('search.any')}</option>
              {LEVELS.map((l) => <option key={l} value={l}>{t(`level.${l}`)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor={ids.topic}>{t('search.filterTopic')}</label>
            <select id={ids.topic} value={topic ?? ''} onChange={(e) => setFilter('topic', e.target.value)} data-testid="search-topic">
              <option value="">{t('search.any')}</option>
              {TOPICS.map((tp) => <option key={tp.id} value={tp.id}>{tp.name}</option>)}
            </select>
          </div>
        </div>
      </div>
      {active && (
        <section aria-labelledby="results-heading">
          <h2 id="results-heading" aria-live="polite" tabIndex={-1} ref={heading}>
            {t('search.results', { count: hits.length })}
            {pages > 1 && ' · ' + (start + 1) + '–' + (start + results.length)}
          </h2>
          {suggestion && (
            <p><button type="button" className="btn" data-testid="search-suggestion" onClick={() => setQuery(suggestion)}>
              {t('search.didYouMean', { query: suggestion })}
            </button></p>
          )}
          {hits.length === 0 ? (
            <p data-testid="search-empty">{q.trim() ? t('search.noResults', { query: q }) : t('search.noFilters')}</p>
          ) : (
            <ul className="search-results" data-testid="search-results">
              {results.map(({ doc }) => (
                <li key={doc.key}>
                  <span className="badge badge--kind">{t(`kind.${doc.kind}`)}</span>{' '}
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
      )}
    </>
  );
}
