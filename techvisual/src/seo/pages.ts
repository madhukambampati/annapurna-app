import { LEARNING_PAGES } from '../learning/catalogue';
import { PUBLISHED_LANGUAGES, LANGUAGE_TAGS, type Lang } from '../i18n/languages';
import { UI_MESSAGES, type MessageKey } from '../i18n/messages';
import type { LessonContent } from '../content/schema';
import { categoryKey, LESSONS, lessonSummaryKey, lessonTitleKey } from '../lessons/registry';
import { headTags, homeTitle, ogImagePath, pagePath, pageTitle, type HeadTag } from './meta';

/** Everything the build needs to write one prerendered HTML file. */
export interface PrerenderPage {
  /** URL path, e.g. "/te/api-testing". */
  path: string;
  /** Output file relative to dist, e.g. "te/api-testing.html". */
  file: string;
  lang: Lang;
  htmlLang: string;
  title: string;
  tags: HeadTag[];
  /** Readable fallback for visitors without JavaScript (inside <noscript>). */
  noscriptHtml: string;
}

const contentFiles = import.meta.glob<LessonContent>('../../content/*/*.json', { eager: true, import: 'default' });

export function lessonContent(id: string, lang: Lang): LessonContent {
  const c = contentFiles[`../../content/${id}/${lang}.json`];
  if (!c) throw new Error(`Missing content ${id}/${lang}`);
  return c;
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const tx = (lang: Lang, key: MessageKey) => UI_MESSAGES[lang][key];
const published = () => LESSONS.filter((l) => l.status === 'published');

function lessonLinks(lang: Lang): string {
  const items = published()
    .map((l) => `<li><a href="${pagePath(lang, l.id)}">${escapeHtml(tx(lang, lessonTitleKey(l.id)))}</a> – ${escapeHtml(tx(lang, lessonSummaryKey(l.id)))}</li>`)
    .join('');
  return `<ul>${items}</ul>`;
}

const paragraphs = (ps: readonly string[]) => ps.map((p) => `<p>${escapeHtml(p)}</p>`).join('');

function homePage(lang: Lang, origin: string): PrerenderPage {
  const title = homeTitle(tx(lang, 'site.name'), tx(lang, 'site.tagline'));
  const description = tx(lang, 'site.metaDescription');
  return {
    path: pagePath(lang),
    file: `${lang}.html`,
    lang,
    htmlLang: LANGUAGE_TAGS[lang],
    title,
    tags: headTags({ title, description, lang }, origin),
    noscriptHtml:
      `<main class="noscript"><h1>${escapeHtml(tx(lang, 'home.title'))}</h1><p>${escapeHtml(tx(lang, 'home.intro'))}</p>` +
      `<h2>${escapeHtml(tx(lang, 'home.lessonsHeading'))}</h2>${lessonLinks(lang)}<p>${escapeHtml(tx(lang, 'noscript.note'))}</p></main>`,
  };
}

function lessonPage(id: string, category: Parameters<typeof categoryKey>[0], lang: Lang, origin: string): PrerenderPage {
  const c = lessonContent(id, lang);
  const title = pageTitle(c.title, tx(lang, 'site.name'));
  return {
    path: pagePath(lang, id),
    file: `${lang}/${id}.html`,
    lang,
    htmlLang: LANGUAGE_TAGS[lang],
    title,
    tags: headTags({ title, description: c.metaDescription, lang, slug: id }, origin),
    noscriptHtml:
      `<main class="noscript"><p><a href="${pagePath(lang)}">${escapeHtml(tx(lang, 'lesson.backHome'))}</a></p>` +
      `<p>${escapeHtml(tx(lang, categoryKey(category)))}</p><h1>${escapeHtml(c.title)}</h1>` +
      `<h2>${escapeHtml(tx(lang, 'section.analogy'))}</h2>${paragraphs(c.analogy.paragraphs)}` +
      `<h2>${escapeHtml(tx(lang, 'section.explanation'))}</h2>${paragraphs(c.explanation.paragraphs)}` +
      `<p>${escapeHtml(tx(lang, 'noscript.note'))}</p></main>`,
  };
}

/** All indexable pages: the home page and every published lesson, in each published language. */
export function prerenderPages(origin: string): PrerenderPage[] {
  const lessons = PUBLISHED_LANGUAGES.flatMap((lang) => [
    homePage(lang, origin),
    ...published().map((l) => lessonPage(l.id, l.category, lang, origin)),
  ]);
  const publicLearning = [LEARNING_PAGES.careers, LEARNING_PAGES.qa, LEARNING_PAGES.incident, LEARNING_PAGES.project];
  return [...lessons, ...publicLearning.map((page): PrerenderPage => {
    const heading = tx('en', page.title);
    const title = pageTitle(heading, tx('en', 'site.name'));
    const description = tx('en', page.description);
    return {
      path: page.path,
      file: `${page.path.slice(1)}.html`,
      lang: 'en',
      htmlLang: 'en',
      title,
      tags: headTags({ title, description, lang: 'en', canonicalPath: page.path }, origin),
      noscriptHtml: `<main class="noscript"><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(description)}</p>` +
        `<ul>${publicLearning.filter((link) => link !== page).map((link) =>
          `<li><a href="${link.path}">${escapeHtml(tx('en', link.title))}</a></li>`).join('')}</ul>` +
        `<p>${escapeHtml(tx('en', 'noscript.note'))}</p></main>`,
    };
  })];
}

export function sitemapXml(origin: string): string {
  const urls = prerenderPages(origin)
    .map((p) => {
      const alternates =
        PUBLISHED_LANGUAGES.length < 2
          ? ''
          : PUBLISHED_LANGUAGES.map(
              (l) => `<xhtml:link rel="alternate" hreflang="${LANGUAGE_TAGS[l]}" href="${origin}${p.path.replace(/^\/(en|te)/, `/${l}`)}"/>`,
            ).join('');
      return `<url><loc>${origin}${p.path}</loc>${alternates}</url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

export const robotsTxt = (origin: string) => `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;

export function renderTag(t: HeadTag): string {
  if (t.tag === 'meta') return `<meta data-managed ${t.attr}="${escapeHtml(t.key)}" content="${escapeHtml(t.content)}" />`;
  return `<link data-managed rel="${t.rel}" href="${escapeHtml(t.href)}"${t.hreflang ? ` hreflang="${t.hreflang}"` : ''} />`;
}

/**
 * Replace the stylesheet link with the CSS itself, so the first paint does not
 * wait for a second request. `css` maps the href in the template to its text.
 */
export function inlineStylesheets(html: string, css: Record<string, string>): string {
  return html.replace(/<link rel="stylesheet"(?: crossorigin)? href="([^"]+)"\s*\/?>/g, (tag, href: string) =>
    href in css ? `<style>${css[href]!.replace(/<\/style/gi, '<\\/style')}</style>` : tag,
  );
}

/** Fill the built index.html template for one page. */
export function renderPage(template: string, page: PrerenderPage): string {
  const head = page.tags.map(renderTag).join('\n    ');
  return template
    .replace(/<html lang="[^"]*">/, `<html lang="${page.htmlLang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace(/\s*<meta data-managed name="description"[^>]*>/, '')
    .replace('</head>', `  ${head}\n  </head>`)
    .replace('<!--noscript-->', `<noscript>${page.noscriptHtml}</noscript>`);
}

/** The SPA fallback (index.html): generic, not indexed itself. */
export function renderFallback(template: string): string {
  return template
    .replace('</head>', '  <meta data-managed name="robots" content="noindex,follow" />\n  </head>')
    .replace('<!--noscript-->', `<noscript>${UI_MESSAGES.en['noscript.note']}</noscript>`);
}

/** Text for each social preview image (scripts/og-images.mjs). */
export interface OgCard {
  file: string;
  lang: Lang;
  eyebrow: string;
  title: string;
  subtitle: string;
  tagline: string;
}

export function ogCards(): OgCard[] {
  return PUBLISHED_LANGUAGES.flatMap((lang) => [
    {
      file: ogImagePath(lang).slice(1),
      lang,
      eyebrow: '',
      title: tx(lang, 'home.title'),
      subtitle: tx(lang, 'home.intro'),
      tagline: tx(lang, 'site.tagline'),
    },
    ...published().map((l) => ({
      file: ogImagePath(lang, l.id).slice(1),
      lang,
      eyebrow: tx(lang, categoryKey(l.category)),
      title: lessonContent(l.id, lang).title,
      subtitle: tx(lang, lessonSummaryKey(l.id)),
      tagline: tx(lang, 'site.tagline'),
    })),
  ]);
}

/** Content-Security-Policy for the whole site. `styleHashes` allow the inlined stylesheet. */
export function contentSecurityPolicy(styleHashes: readonly string[], pagesAnalytics = false): string {
  return [
    "default-src 'self'",
    `script-src 'self'${pagesAnalytics ? ' https://static.cloudflareinsights.com/beacon.min.js' : ''}`,
    `style-src 'self'${styleHashes.map((h) => ` '${h}'`).join('')}`,
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; ');
}

/**
 * Cloudflare Pages `_headers` file: security headers for every path and
 * long-lived caching for content-hashed build assets.
 */
export function headersFile(styleHashes: readonly string[], pagesAnalytics = false): string {
  return [
    '/*',
    `  Content-Security-Policy: ${contentSecurityPolicy(styleHashes, pagesAnalytics)}`,
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    '  Cross-Origin-Opener-Policy: same-origin',
    '  Strict-Transport-Security: max-age=31536000',
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ].join('\n');
}
