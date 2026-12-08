import { describe, expect, it } from 'vitest';
import { LESSONS } from '../lessons/registry';
import { headTags } from './meta';
import { escapeHtml, headersFile, inlineStylesheets, prerenderPages, renderFallback, renderPage, robotsTxt, sitemapXml } from './pages';

const ORIGIN = 'https://example.test';
const TEMPLATE = `<!doctype html><html lang="en"><head><title>Old</title>
<meta data-managed name="description" content="old" />
</head><body><div id="root"></div><!--noscript--></body></html>`;

describe('head tags', () => {
  it('include canonical and an absolute OG image; no hreflang while only English is published', () => {
    const tags = headTags({ title: 'T', description: 'D', lang: 'en', slug: 'api-testing' }, ORIGIN);
    const links = tags.filter((t) => t.tag === 'link');
    expect(links).toEqual([{ tag: 'link', rel: 'canonical', href: `${ORIGIN}/en/api-testing` }]);
    expect(tags).toContainEqual({ tag: 'meta', attr: 'property', key: 'og:image', content: `${ORIGIN}/og/api-testing-en.jpg` });
  });

  it('noindex pages get no canonical or alternates', () => {
    const tags = headTags({ title: 'T', description: 'D', lang: 'en', noindex: true }, ORIGIN);
    expect(tags.some((t) => t.tag === 'link')).toBe(false);
    expect(tags).toContainEqual({ tag: 'meta', attr: 'name', key: 'robots', content: 'noindex' });
  });
});

describe('prerendered pages', () => {
  const pages = prerenderPages(ORIGIN);

  it('cover the home, published lessons and public learning pages in English only', () => {
    const published = LESSONS.filter((l) => l.status === 'published');
    expect(pages).toHaveLength(27 + published.length);
    expect(pages.map((p) => p.file)).toContain('en/kubernetes-node-failure.html');
    expect(pages.map((p) => p.file)).toContain('en.html');
    expect(pages.map((p) => p.file)).toContain('career-paths/qa-automation.html');
    expect(pages.map((p) => p.file)).toContain('troubleshooting/checkout-total-regression.html');
    expect(pages.map((p) => p.file)).not.toContain('my-learning.html');
    expect(pages.some((p) => p.lang === 'te')).toBe(false);
  });

  it('render title, html lang, one description and noscript content', () => {
    const page = pages.find((p) => p.path === '/en/load-balancing')!;
    const html = renderPage(TEMPLATE, page);
    expect(html).toContain('<html lang="en">');
    expect(html).not.toContain('<title>Old</title>');
    expect(html.match(/name="description"/g)).toHaveLength(1);
    expect(html).toContain('<noscript><main class="noscript">');
    expect(html).toContain(`href="${ORIGIN}/en/load-balancing"`);
  });

  it('escape text', () => {
    expect(escapeHtml('a < b & "c"')).toBe('a &lt; b &amp; &quot;c&quot;');
    for (const p of pages) expect(p.noscriptHtml).not.toMatch(/<script/i);
  });

  it('the SPA fallback is not indexed', () => {
    expect(renderFallback(TEMPLATE)).toContain('name="robots" content="noindex,follow"');
  });
});

describe('sitemap and robots', () => {
  it('list every prerendered page', () => {
    const xml = sitemapXml(ORIGIN);
    expect(xml.match(/<url>/g)).toHaveLength(prerenderPages(ORIGIN).length);
    expect(xml).toContain(`<loc>${ORIGIN}/en/api-testing</loc>`);
    expect(xml).not.toContain('/te/');
    expect(robotsTxt(ORIGIN)).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
  });
});

describe('inlineStylesheets', () => {
  it('replaces known stylesheet links and leaves others', () => {
    const html = '<link rel="stylesheet" crossorigin href="/assets/a.css"><link rel="stylesheet" href="/b.css">';
    expect(inlineStylesheets(html, { '/assets/a.css': 'body{color:red}' })).toBe('<style>body{color:red}</style><link rel="stylesheet" href="/b.css">');
  });
});

describe('Cloudflare _headers', () => {
  it('sets a strict CSP that allows only the given inline style hashes', () => {
    const file = headersFile(['sha256-abc=']);
    expect(file.startsWith('/*\n')).toBe(true);
    expect(file).toContain("script-src 'self';");
    expect(file).toContain("style-src 'self' 'sha256-abc=';");
    expect(file).not.toContain('unsafe-inline');
    expect(file).toContain("frame-ancestors 'none'");
    expect(file).toMatch(/\/assets\/\*\n {2}Cache-Control: public, max-age=31536000, immutable/);
  });

  it('allows only the official script and same-origin reports for Pages analytics', () => {
    const file = headersFile([], true);
    expect(file).toContain("script-src 'self' https://static.cloudflareinsights.com/beacon.min.js;");
    expect(file).toContain("connect-src 'self';");
  });

  it('every header line is indented under a path and short enough', () => {
    for (const line of headersFile(['sha256-abc=']).split('\n').filter(Boolean)) {
      expect(line.startsWith('/') || line.startsWith('  ')).toBe(true);
      expect(line.length).toBeLessThan(2000);
    }
  });
});
