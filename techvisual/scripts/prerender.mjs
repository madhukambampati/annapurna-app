// Build step: write static HTML for every indexable route, plus sitemap.xml
// and robots.txt. Runs after `vite build`. See ARCHITECTURE.md → "Prerendering".
import { createHash } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { loadSeo, root } from './load-seo.mjs';
import { DEFAULT_SITE_URL, siteUrl } from './site-url.mjs';
import { writeOffline } from './write-offline.mjs';

const dist = join(root, 'dist');
const origin = siteUrl();
if (!process.env.SITE_URL) console.warn(`[prerender] SITE_URL not set; using ${siteUrl()}${siteUrl() === DEFAULT_SITE_URL ? ' (production placeholder)' : ' (this preview deployment)'}`);

const seo = await loadSeo();
const built = await readFile(join(dist, 'index.html'), 'utf8');
// Inline the (small) stylesheet into every page to avoid a render-blocking request.
const css = {};
for (const [, href] of built.matchAll(/<link rel="stylesheet"(?: crossorigin)? href="([^"]+)"/g)) {
  css[href] = (await readFile(join(dist, href), 'utf8')).trim();
}
// Discover the two local Latin fonts alongside the entry script, before
// React renders headings. Do not preload the optional Help language fonts.
const fontLinks = [...Object.values(css).join('').matchAll(/url\((\/assets\/(?:dm-sans|space-grotesk)-latin-[\w-]+\.woff2)\)/g)]
  .map(([, href]) => '<link rel="preload" as="font" type="font/woff2" crossorigin href="' + href + '">').join('\n    ');
const template = seo.inlineStylesheets(built, css)
  .replace('<style>', fontLinks + '\n    <!--route-preload-->\n    <style>');
// Start fetching the requested lesson in parallel with React. Do not traverse
// dynamicImports, which would pull in every lesson and simulation.
const manifestPath = join(dist, '.vite/manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
await unlink(manifestPath);
function preload(path) {
  const files = new Set();
  function visit(key) {
    const entry = manifest[key];
    if (!entry) throw new Error('Missing route entry ' + key);
    if (files.has(entry.file)) return;
    files.add(entry.file);
    entry.imports?.forEach(visit);
  }
  seo.entriesForPath(path).forEach(visit);
  return [...files].filter(f => f.endsWith('.js') && !built.includes('/' + f))
    .map(f => '<link rel="modulepreload" crossorigin href="/' + f + '">').join('\n    ');
}
const pages = seo.prerenderPages(origin);
for (const page of pages) {
  const file = join(dist, page.file);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, seo.renderPage(template.replace('<!--route-preload-->', preload(page.path)), page));
}
await writeFile(join(dist, '404.html'), seo.renderNotFound(template));
await writeFile(join(dist, 'sitemap.xml'), seo.sitemapXml(origin));
await writeFile(join(dist, 'robots.txt'), seo.robotsTxt(origin));
// CSP allows exactly the inline <style> blocks we wrote, by hash.
const styleHashes = [...new Set([...template.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(([, text]) => `sha256-${createHash('sha256').update(text).digest('base64')}`))];
await writeFile(join(dist, '_headers'), seo.headersFile(styleHashes));
console.log(`[prerender] wrote ${pages.length} pages (${pages.filter((p) => !p.noindex).length} indexable), 404.html, sitemap.xml, robots.txt and _headers for ${origin}`);
const offline = await writeOffline(root, dist);
console.log(`[prerender] offline download: ${offline.files} files, ${(offline.bytes / 1024 / 1024).toFixed(1)} MiB`);
