import { useEffect, useLayoutEffect } from 'react';
import type { Lang } from '../i18n/languages';
import { getHomeLanguage } from '../i18n/preference';
import { headTags, type HeadData } from '../seo/meta';

/**
 * Client-side head management. The build also prerenders the same tags into
 * static HTML for every indexable route (scripts/prerender.mjs), marked
 * data-managed so they are replaced here rather than duplicated.
 */
export function useDocumentHead(data: HeadData, lang: Lang = 'en') {
  const key = JSON.stringify(data);
  // Commit the tab title in the same paint as the destination view.
  useLayoutEffect(() => {
    document.title = lang === 'en' && getHomeLanguage() === 'te' ? data.title + ' (English)' : data.title;
    document.documentElement.lang = lang;
  }, [data.title, lang]);

  useEffect(() => {
    const d = JSON.parse(key) as HeadData;
    document.head.querySelectorAll('[data-managed]').forEach((el) => el.remove());
    const allowIndexing = __PRODUCTION_BUILD__ && window.location.origin === __SITE_URL__;
    for (const tag of headTags(d, __SITE_URL__, allowIndexing)) {
      const el = document.createElement(tag.tag);
      if (tag.tag === 'meta') {
        el.setAttribute(tag.attr, tag.key);
        el.setAttribute('content', tag.content);
      } else if (tag.tag === 'link') {
        el.setAttribute('rel', tag.rel);
        el.setAttribute('href', tag.href);
      } else {
        el.setAttribute('type', tag.type);
        el.textContent = tag.json;
      }
      el.dataset.managed = '';
      document.head.appendChild(el);
    }
  }, [key]);
}
