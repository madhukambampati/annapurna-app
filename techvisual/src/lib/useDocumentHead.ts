import { useEffect } from 'react';
import { LANGUAGES, LANGUAGE_TAGS, type Lang } from '../i18n/languages';

export interface HeadOptions {
  title: string;
  description: string;
  lang: Lang;
  /** Path without the language prefix, e.g. "/load-balancing" or "" for home. */
  path: string;
  noindex?: boolean;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setLinks(rel: string, links: { href: string; hreflang?: string }[]) {
  document.head.querySelectorAll(`link[rel="${rel}"][data-managed]`).forEach((el) => el.remove());
  for (const l of links) {
    const el = document.createElement('link');
    el.rel = rel;
    el.href = l.href;
    if (l.hreflang) el.hreflang = l.hreflang;
    el.dataset.managed = '';
    document.head.appendChild(el);
  }
}

/**
 * Client-side head management. Phase 4 adds build-time prerendering so these
 * tags are also present in the static HTML for crawlers.
 */
export function useDocumentHead({ title, description, lang, path, noindex }: HeadOptions) {
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = LANGUAGE_TAGS[lang];
    const origin = window.location.origin;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex' : 'index,follow');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:locale', lang === 'te' ? 'te_IN' : 'en_US');
    upsertMeta('property', 'og:url', `${origin}/${lang}${path}`);
    setLinks('canonical', [{ href: `${origin}/${lang}${path}` }]);
    setLinks(
      'alternate',
      [
        ...LANGUAGES.map((l) => ({ href: `${origin}/${l}${path}`, hreflang: LANGUAGE_TAGS[l] })),
        { href: `${origin}/en${path}`, hreflang: 'x-default' },
      ],
    );
  }, [title, description, lang, path, noindex]);
}
