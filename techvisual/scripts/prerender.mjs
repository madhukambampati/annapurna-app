// Build step: write static HTML for every indexable route, plus sitemap.xml
// and robots.txt. Runs after `vite build`. See ARCHITECTURE.md → "Prerendering".
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { loadSeo, root } from './load-seo.mjs';
import { DEFAULT_SITE_URL, siteUrl } from './site-url.mjs';

const dist = join(root, 'dist');
const origin = siteUrl();
if (!process.env.SITE_URL) console.warn(`[prerender] SITE_URL not set; using placeholder ${DEFAULT_SITE_URL}`);

const seo = await loadSeo();
const built = await readFile(join(dist, 'index.html'), 'utf8');
// Inline the (small) stylesheet into every page to avoid a render-blocking request.
const css = {};
for (const [, href] of built.matchAll(/<link rel="stylesheet"(?: crossorigin)? href="([^"]+)"/g)) {
  css[href] = (await readFile(join(dist, href), 'utf8')).trim();
}
const template = seo.inlineStylesheets(built, css);
const pages = seo.prerenderPages(origin);
for (const page of pages) {
  const file = join(dist, page.file);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, seo.renderPage(template, page));
}
await writeFile(join(dist, 'index.html'), seo.renderFallback(template));
await writeFile(join(dist, 'sitemap.xml'), seo.sitemapXml(origin));
await writeFile(join(dist, 'robots.txt'), seo.robotsTxt(origin));
console.log(`[prerender] wrote ${pages.length} pages, sitemap.xml and robots.txt for ${origin}`);
