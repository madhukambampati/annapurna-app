// Build step: write static HTML for every indexable route, plus sitemap.xml
// and robots.txt. Runs after `vite build`. See ARCHITECTURE.md → "Prerendering".
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { loadSeo, root } from './load-seo.mjs';
import { DEFAULT_SITE_URL, isProductionBuild, siteUrl } from './site-url.mjs';
import { writeOffline } from './write-offline.mjs';

const dist = join(root, 'dist');
const origin = siteUrl();
if (!process.env.SITE_URL) console.warn(`[prerender] SITE_URL not set; using ${siteUrl()}${siteUrl() === DEFAULT_SITE_URL ? ' (default production origin)' : ' (this preview deployment)'}`);

const seo = await loadSeo();
const built = await readFile(join(dist, 'index.html'), 'utf8');
// Keep the hashed stylesheet cacheable across all routes. Discover it before JS,
// and preload only the locally served Latin fonts used in the opening view.
const styles = [...built.matchAll(/<link rel="stylesheet"(?: crossorigin)? href="([^"]+)"\s*\/?>/g)];
if (!styles.length) throw new Error('Missing Vite stylesheet');
const css = await Promise.all(styles.map(([, href]) => readFile(join(dist, href), 'utf8')));
const fontLinks = [...css.join('').matchAll(/url\((\/assets\/(?:dm-sans|space-grotesk)-latin-[\w-]+\.woff2)\)/g)]
  .map(([, href]) => '<link rel="preload" as="font" fetchpriority="low" type="font/woff2" crossorigin href="' + href + '">');
const early = [...styles.map(([link]) => link.replace('<link ', '<link fetchpriority="high" ')), ...fontLinks].join('\n    ');
const template = styles.reduce((html, [link]) => html.replace(link, ''), built)
  .replace('<script type="module"', early + '\n    <script type="module"')
  .replace('</head>', '<!--route-preload-->\n  </head>');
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
    .map(f => '<link rel="modulepreload" fetchpriority="low" crossorigin href="/' + f + '">').join('\n    ');
}
// Reuse the same lazy responsive source as NetworkPreview, including Vite's
// content hash. A visible diagram can start loading before React is ready.
const art = {
  small: '/' + manifest['src/assets/web-stack-small.webp'].file,
  large: '/' + manifest['src/assets/web-stack.webp'].file,
};
const allowIndexing = isProductionBuild();
const pages = seo.prerenderPages(origin, allowIndexing);
for (const page of pages) {
  const file = join(dist, page.file);
  await mkdir(dirname(file), { recursive: true });
  // Start the visible request diagram with the stylesheet, ahead of React.
  // Short screens keep the normal lazy image. Use the same responsive
  // candidates as the opening and interactive image to avoid a second fetch.
  const hero = page.path === '/'
    ? `<link rel="preload" as="image" imagesrcset="${art.small} 720w, ${art.large} 1200w" imagesizes="(max-width: 760px) 100vw, 700px" media="(min-width: 960px), (min-height: 560px)" fetchpriority="high">`
    : '';
  const html = template.replace('<!--route-preload-->', hero || preload(page.path));
  await writeFile(file, seo.renderPage(html, page, art));
}
await writeFile(join(dist, '404.html'), seo.renderNotFound(template));
await writeFile(join(dist, 'sitemap.xml'), seo.sitemapXml(origin));
await writeFile(join(dist, 'robots.txt'), seo.robotsTxt(origin));
await writeFile(join(dist, '_headers'), seo.headersFile());
console.log(`[prerender] wrote ${pages.length} pages (${pages.filter((p) => !p.noindex).length} sitemap entries), 404.html, sitemap.xml, robots.txt and _headers for ${origin} (${allowIndexing ? 'public pages indexable' : 'noindex'})`);
const offline = await writeOffline(root, dist, art);
console.log(`[prerender] offline download: ${offline.files} files, ${(offline.bytes / 1024 / 1024).toFixed(1)} MiB (${(offline.unpacked / 1024 / 1024).toFixed(1)} MiB unpacked)`);
