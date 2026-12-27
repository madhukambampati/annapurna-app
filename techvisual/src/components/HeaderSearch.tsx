import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { cleanQuery, newSearchId, rememberSearch } from '../lib/searchSession';
import { MAX_QUERY_LENGTH } from '../platform/search/search';
import './HeaderSearch.css';

export function HeaderSearch({ onFocus }: { onFocus: () => void }) {
  const { pathname, search } = useLocation();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [index, setIndex] = useState<typeof import('../data/quickSearch')>();
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const options = useMemo(() => focused && index ? index.quickSearch(q) : [], [focused, index, q]);
  const selected = options[active];
  const activeId = selected ? listId + '-' + active : undefined;

  function focus() {
    onFocus();
    setFocused(true);
    // Only public titles and destinations are loaded. Typing makes no search requests.
    // Ordinary form submission works even if the optional local index is unavailable.
    if (!index) void import('../data/quickSearch').then(setIndex).catch(() => {});
  }

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView?.({ block: 'nearest' });
  }, [activeId]);

  useEffect(() => {
    function showSearch(event: KeyboardEvent) {
      if (event.defaultPrevented || event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (input.current?.offsetWidth) {
        if (document.activeElement instanceof HTMLElement && document.activeElement !== input.current) {
          returnTo.current = document.activeElement;
        }
        input.current.select();
      } else if (pathname === '/search') document.querySelector<HTMLInputElement>('#catalogue-query')?.select();
      else navigate('/search');
    }
    document.addEventListener('keydown', showSearch);
    return () => document.removeEventListener('keydown', showSearch);
  }, [navigate, pathname]);

  function open(url: string) {
    setQ('');
    input.current?.blur();
    navigate(url);
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      const previous = returnTo.current;
      setQ('');
      event.currentTarget.blur();
      previous?.focus();
    } else if (event.key === 'Enter' && selected) {
      event.preventDefault();
      open(selected.url);
    } else if (options.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      if (event.key === 'ArrowDown') setActive((active + 1) % options.length);
      else setActive(active <= 0 ? options.length - 1 : active - 1);
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = cleanQuery(q.trim());
    setQ('');
    if (pathname === '/search' && !text) {
      document.querySelector<HTMLInputElement>('#catalogue-query')?.select();
      return;
    }
    const params = new URLSearchParams(pathname === '/search' ? search : '');
    params.delete('q');
    const searchId = newSearchId();
    rememberSearch(searchId, text);
    navigate({ pathname: '/search', search: params.toString() }, { state: { searchId } });
  };
  return (
    <form role="search" aria-label={t('search.site')} className="header-search" onSubmit={submit}>
      <input
        id="header-search-input"
        aria-label={t('search.headerLabel')}
        aria-describedby="header-search-hint"
        enterKeyHint="search"
        ref={input}
        aria-keyshortcuts="Control+k Meta+k"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={options.length > 0}
        aria-controls={listId}
        aria-activedescendant={activeId}
        inputMode="search"
        onFocus={focus}
        onBlur={() => { setFocused(false); setActive(-1); returnTo.current = null; }}
        onKeyDown={onKeyDown}
        autoComplete="off"
        spellCheck={false}
        value={q}
        onChange={(e) => { setQ(e.target.value); setActive(-1); }}
        placeholder={t('search.placeholder')}
        maxLength={MAX_QUERY_LENGTH}
        data-testid="header-search"
      />
      <span id="header-search-hint" hidden>
        {t(pathname === '/search' ? 'search.headerFilteredHint' : 'search.headerHint')}
      </span>
      <button type="submit" className="icon-btn" aria-label={t('search.submit')} aria-describedby="header-search-hint" title={t('search.submit')}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
      </button>
      <kbd aria-hidden="true">{navigator.platform?.includes('Mac') ? '⌘' : 'Ctrl'} K</kbd>
      {focused && index && q.trim().length >= 2 && !options.length && (
        <p role="status" className="header-results header-empty">{t('search.noQuickMatch')}</p>
      )}
      <div className="header-results" role="listbox" id={listId} aria-label={t('search.suggestions')} hidden={!options.length}>
        {options.map(({ key, kind, url, title }, i) => (
          <button
            type="button" role="option" id={listId + '-' + i} key={key}
            aria-selected={i === active} tabIndex={-1}
            onMouseDown={event => event.preventDefault()}
            onClick={() => open(url)}
          >
            <span lang="en">{title}</span>
            <small>{kind === 'programming' ? t('nav.programming') : t(`kind.${kind}`)}</small>
          </button>
        ))}
      </div>
    </form>
  );
}
