// Generate the 1200×630 social preview images in public/og/ from lesson and UI
// text. Run manually after changing titles or summaries, then commit the JPEGs:
//   npm run og-images
// Uses the Playwright Chromium already installed for the e2e tests.
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { loadSeo, root } from './load-seo.mjs';

const seo = await loadSeo();
const font = (w) => readFile(join(root, `node_modules/@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-${w}-normal.woff2`)).then((b) => b.toString('base64'));
const [te400, te700] = await Promise.all([font(400), font(700)]);
const display = await readFile(join(root, 'node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2'));
const logo = await readFile(join(root, 'public/favicon.svg'), 'utf8');
const esc = seo.escapeHtml;

const html = (c) => `<!doctype html><html lang="${c.lang}"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Space Grotesk'; font-weight: 300 700; src: url(data:font/woff2;base64,${display.toString('base64')}) format('woff2'); }
@font-face { font-family: Telugu; font-weight: 400; src: url(data:font/woff2;base64,${te400}) format('woff2'); }
@font-face { font-family: Telugu; font-weight: 700; src: url(data:font/woff2;base64,${te700}) format('woff2'); }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; font-family: system-ui, 'Segoe UI', Roboto, Arial, Telugu, sans-serif; color: #fff;
  background: radial-gradient(ellipse at 95% 5%, #0a5263, transparent 56%), #0f2040; }
.wrap { position: absolute; inset: 0; padding: 64px 72px; display: flex; flex-direction: column; }
.brand, h1 { font-family: 'Space Grotesk', system-ui, Telugu, sans-serif; letter-spacing: -.035em; }
.brand { display: flex; align-items: center; gap: 16px; font-size: 30px; font-weight: 700; }
.brand svg { width: 52px; height: 52px; }
.eyebrow { margin-top: 64px; font-size: 26px; font-weight: 700; color: #5ce5d2; }
h1 { margin-top: 12px; font-size: ${c.title.length > 34 ? 64 : 76}px; line-height: 1.12; font-weight: 700; max-width: 1000px; }
.sub { margin-top: 22px; font-size: 28px; line-height: 1.4; color: #d9e6f4; max-width: 980px;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.tag { margin-top: auto; font-size: 24px; color: #5ce5d2; }
.dots { position: absolute; right: 72px; top: 60px; display: flex; gap: 12px; }
.dots span { width: 14px; height: 14px; border-radius: 50%; background: #5ce5d2; }
.dots span + span { background: #0ea5a4; }
.dots span:last-child { background: #f59e0b; }
</style></head><body><div class="wrap">
<div class="brand">${logo}<span>TechVisual</span></div>
${c.eyebrow ? `<p class="eyebrow">${esc(c.eyebrow)}</p>` : '<p class="eyebrow">&nbsp;</p>'}<h1>${esc(c.title)}</h1><p class="sub">${esc(c.subtitle)}</p>
<p class="tag">${esc(c.tagline)}</p></div><div class="dots"><span></span><span></span><span></span></div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await mkdir(join(root, 'public/og'), { recursive: true });
for (const card of seo.ogCards()) {
  await page.setContent(html(card));
  const fits = await page.evaluate(async () => {
    await document.fonts.ready;
    const summary = document.querySelector('.sub');
    return summary.clientHeight >= 38 && document.querySelector('.tag').getBoundingClientRect().bottom <= 600;
  });
  if (!fits) throw new Error('Overflow in ' + card.file);
  await page.screenshot({ path: join(root, 'public', card.file), type: 'jpeg', quality: 88 });
  console.log(`wrote public/${card.file}`);
}
await browser.close();
