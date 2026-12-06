import { useEffect } from 'react';
import { LANGUAGE_TAGS, type Lang } from '../i18n/languages';
import { headTags } from '../seo/meta';

export interface HeadOptions {
  title: string;
  description: string;
  lang: Lang;
  /** Path without the language prefix, e.g. "/load-balancing" or "" for home. */
  path: string;
  noindex?: boolean;
  canonicalPath?: string;
}

/**
 * Client-side head management. The build also prerenders the same tags into
 * static HTML for every route (scripts/prerender.mjs), marked data-managed so
 * they are replaced here rather than duplicated.
 */
export function useDocumentHead({ title, description, lang, path, noindex, canonicalPath }: HeadOptions) {
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = LANGUAGE_TAGS[lang];
    const slug = path.replace(/^\//, '') || undefined;
    const tags = headTags({ title, description, lang, slug: canonicalPath ? undefined : slug, noindex, canonicalPath }, __SITE_URL__);
    document.head.querySelectorAll('[data-managed]').forEach((el) => el.remove());
    for (const tag of tags) {
      const el = document.createElement(tag.tag);
      if (tag.tag === 'meta') {
        el.setAttribute(tag.attr, tag.key);
        el.setAttribute('content', tag.content);
      } else {
        el.setAttribute('rel', tag.rel);
        el.setAttribute('href', tag.href);
        if (tag.hreflang) el.setAttribute('hreflang', tag.hreflang);
      }
      el.dataset.managed = '';
      document.head.appendChild(el);
    }
  }, [title, description, lang, path, noindex, canonicalPath]);
}
