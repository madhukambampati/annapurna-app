import { ANALYTICS } from '../data/site';
import { startingTracks } from '../data/startingTracks';
import { UI_MESSAGES } from '../i18n/messages';
import { LESSONS, lessonPath } from '../lessons/registry';
import { LANGUAGE_COURSES } from '../programming/catalogue';
import { headTags, type HeadTag } from './meta';
import { escapeHtml, lessonContent, sitePages } from './sitePages';

export { escapeHtml } from './sitePages';

/** Everything the build needs to write one prerendered HTML file. */
export interface PrerenderPage {
  /** URL path, e.g. "/learn/kubernetes/self-healing". */
  path: string;
  /** Output file relative to dist, e.g. "learn/kubernetes/self-healing.html". */
  file: string;
  title: string;
  /** Always excluded from the sitemap, regardless of the deployment. */
  noindex: boolean;
  tags: HeadTag[];
  /** Readable fallback for visitors without JavaScript (inside <noscript>). */
  noscriptHtml: string;
  openingHtml: string;
}

export const fileForPath = (path: string) => (path === '/' ? 'index.html' : `${path.slice(1)}.html`);

/** Every route, ready to write. */
export function prerenderPages(origin: string, allowIndexing = false): PrerenderPage[] {
  return sitePages().map((p) => ({
    path: p.head.path,
    file: fileForPath(p.head.path),
    title: p.head.title,
    noindex: !!p.head.noindex,
    tags: headTags(p.head, origin, allowIndexing),
    noscriptHtml: p.noscript,
    openingHtml: p.opening ?? `<h1>${escapeHtml(p.head.title.replace(/ – TechVisual$/, ''))}</h1><p>${escapeHtml(p.head.description)}</p>`,
  }));
}

// Build-only mapping from a route to its own lazy entry points.
const sections = new Map([
  ['/learn', 'learn/LearnPage'], ['/career-paths', 'careers/CareerPathsPage'],
  ['/labs', 'labs/LabsPage'], ['/troubleshooting', 'troubleshooting/TroubleshootingPage'],
  ['/assessments', 'assessments/AssessmentsPage'], ['/interviews', 'interviews/InterviewsPage'],
  ['/projects', 'projects/ProjectsPage'], ['/compare', 'compare/ComparePage'],
  ['/workplace', 'workplace/WorkplacePage'], ['/visual-learning', 'VisualLearningPage'],
  ['/my-learning', 'my-learning/MyLearningPage'], ['/help', 'tutor/TutorPage'], ['/search', 'SearchPage'],
  ['/privacy', 'site/PrivacyPage'], ['/sponsors', 'site/SponsorsPage'], ['/about', 'site/AboutPage'],
  ['/engine-preview', 'enginePreview/EnginePreviewPage'],
]);
const details = new Map([
  ['learn', 'learn/TopicPage'], ['career-paths', 'careers/CareerPathPage'], ['labs', 'labs/LabPage'],
  ['troubleshooting', 'troubleshooting/ScenarioPage'], ['assessments', 'assessments/AssessmentPage'],
  ['interviews', 'interviews/InterviewSetPage'], ['projects', 'projects/ProjectPage'],
  ['compare', 'compare/ComparisonPage'], ['workplace', 'workplace/TicketPage'],
]);

export function entriesForPath(path: string): string[] {
  if (path === '/engineering') return ['src/studio/EngineeringPage.tsx'];
  if (path.startsWith('/specializations/')) return ['src/studio/paths/TrackPage.tsx'];
  if (/^\/engineering\/(projects|cases)\//.test(path)) return ['src/studio/AppliedPage.tsx'];
  if (path.startsWith('/engineering/')) return ['src/studio/WorkbenchPage.tsx'];
  const detail = /^\/([^/]+)\/[^/]+$/.exec(path);
  const entry = detail ? details.get(detail[1]!) : sections.get(path);
  if (entry) return ['src/pages/' + entry + '.tsx'];
  const programming = 'src/programming/ProgrammingPage.tsx';
  if (path === '/programming') return [programming];
  const course = LANGUAGE_COURSES.find(c => path === '/programming/' + c.id);
  if (course) return [programming, 'src/programming/' + course.id + '.ts', 'src/programming/courses/' + course.id + '.ts'];
  const lesson = LESSONS.find(l => lessonPath(l) === path);
  if (lesson) return ['src/pages/LessonPage.tsx', 'src/lessons/' + lesson.id + '/Lesson.tsx', 'content/' + lesson.id + '/en.json'];
  return [];
}

export function sitemapXml(origin: string): string {
  const urls = prerenderPages(origin)
    .filter((p) => !p.noindex)
    .map((p) => `<url><loc>${origin}${p.path}</loc></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const robotsTxt = (origin: string) => `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;

export function renderTag(t: HeadTag): string {
  if (t.tag === 'meta') return `<meta data-managed ${t.attr}="${escapeHtml(t.key)}" content="${escapeHtml(t.content)}" />`;
  if (t.tag === 'link') return `<link data-managed rel="${t.rel}" href="${escapeHtml(t.href)}" />`;
  // JSON-LD: escape "<" so the data can never close the script element.
  return `<script data-managed type="${t.type}">${t.json.replace(/</g, '\\u003c')}</script>`;
}

// Give slow connections a readable, route-specific opening before the
// interactive module arrives. This uses only escaped, build-time content.
interface HeroArt { small: string; large: string }
function firstRead(page: PrerenderPage, art?: HeroArt) {
  const home = page.path === '/';
  const homeCopy = (lang: 'en' | 'te') => {
    const ui = UI_MESSAGES[lang];
    return `<div class="welcome__copy" lang="${lang}">
    <div class="free-note">${escapeHtml(ui['home.free'])}</div>
    <h1>${escapeHtml(ui['home.title'])} <em>${escapeHtml(ui['home.emphasis'])}</em></h1>
    <p>${escapeHtml(ui['home.blurb'])}</p>
    <div class="hero__actions"><a class="btn btn--primary" href="/programming/python?unit=first-greeting">${escapeHtml(ui['home.start'])}</a>
    <div class="hero__actions"><a class="btn" href="/career-paths">${escapeHtml(ui['home.choose'])}</a>
    <a class="btn" href="/learn">${escapeHtml(ui['home.explore'])}</a></div></div>
    </div>`;
  };
  const intro = home ? `<div class="welcome">${homeCopy('en')}${homeCopy('te')}
    ${art ? `<div class="network-preview"><div class="network-stage">
      <img loading="lazy" decoding="async" width="1200" height="800" alt=""
        src="${escapeHtml(art.large)}" srcset="${escapeHtml(art.small)} 720w, ${escapeHtml(art.large)} 1200w" sizes="(max-width: 760px) 100vw, 700px">
    </div></div>` : ''}
  </div>` : `<div class="page-header">${page.openingHtml}</div>`;
  return `<div id="first-read" hidden>
    <div class="opening-banner"><div class="container site-header__inner"><span class="brand"><img class="brand__mark" src="/favicon.svg" width="40" height="40" alt=""><span class="brand__name">TechVisual</span></span></div></div>
    <div class="container site-main"${home ? ' data-home' : ''}>${intro}</div>
  </div>`;
}

/** Fill the built index.html template for one page. */
export function renderPage(template: string, page: PrerenderPage, art?: HeroArt): string {
  const head = page.tags.map(renderTag).join('\n    ');
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace(/\s*<meta data-managed name="description"[^>]*>/, '')
    .replace('</head>', `  ${head}\n  </head>`)
    .replace('<html lang="en">', `<html lang="en" data-route="${escapeHtml(page.path)}">`)
    .replace('<div id="root">', () => firstRead(page, art) + '<div id="root">')
    .replace('<!--noscript-->', () => `<noscript>${page.noscriptHtml}</noscript>`);
}

/** 404.html: served by Cloudflare Pages (with status 404) for unknown paths; the app shows "not found". */
export function renderNotFound(template: string): string {
  const tracks = startingTracks.map(({ path, name, goal }) =>
    `<li><a href="${path}"><strong>${escapeHtml(name)}</strong><span>${escapeHtml(UI_MESSAGES.en[goal])}</span></a></li>`
  ).join('');
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(UI_MESSAGES.en['notFound.title'])} – TechVisual</title>`)
    .replace('</head>', '  <meta data-managed name="robots" content="noindex" />\n  </head>')
    // Cloudflare serves this file with status 404. Show a working route home
    // even before React starts and when JavaScript is blocked.
    .replace('<html lang="en">', '<html lang="en" data-opening>')
    .replace('<div id="root">', `<main id="first-read" class="container site-main not-found">
      <h1>${escapeHtml(UI_MESSAGES.en['notFound.title'])}</h1>
      <p>${escapeHtml(UI_MESSAGES.en['notFound.body'])}</p>
      <p><a href="/">${escapeHtml(UI_MESSAGES.en['notFound.back'])}</a> · <a href="/search">${escapeHtml(UI_MESSAGES.en['nav.search'])}</a></p>
      <noscript><p>Search needs JavaScript. You can <a href="/learn">browse lessons</a> instead.</p></noscript>
      <h2>${escapeHtml(UI_MESSAGES.en['notFound.start'])}</h2>
      <ul class="not-found__tracks">${tracks}</ul></main><div id="root">`);
}

/** Text for each social preview image (scripts/og-images.mjs). */
export interface OgCard {
  file: string;
  lang: 'en';
  eyebrow: string;
  title: string;
  subtitle: string;
  tagline: string;
}

export function ogCards(): OgCard[] {
  const ui = UI_MESSAGES.en;
  return [
    { file: 'og/home-en.jpg', lang: 'en', eyebrow: '', title: ui['site.tagline'], subtitle: 'Free career paths, animated diagrams, browser labs and production troubleshooting.', tagline: ui['site.name'] },
    ...LESSONS.map((l) => ({
      file: `og/${l.id}-en.jpg`,
      lang: 'en' as const,
      eyebrow: l.topic,
      title: lessonContent(l.id).title,
      subtitle: l.summary,
      tagline: ui['site.tagline'],
    })),
  ];
}

/** Hosts allowed for Cloudflare Web Analytics (DECISIONS.md D-008). */
export const CF_ANALYTICS = { script: 'https://static.cloudflareinsights.com', beacon: 'https://cloudflareinsights.com' };

/** Content-Security-Policy for the whole site. `styleHashes` are empty for external stylesheets. */
export function contentSecurityPolicy(styleHashes: readonly string[] = []): string {
  return [
    "default-src 'self'",
    `script-src 'self'${ANALYTICS.enabled ? ' ' + CF_ANALYTICS.script : ''}`,
    `style-src 'self'${styleHashes.map((h) => ` '${h}'`).join('')}`,
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${ANALYTICS.enabled ? ' ' + CF_ANALYTICS.beacon : ''}`,
    "worker-src 'self'",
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
export function headersFile(styleHashes: readonly string[] = []): string {
  return [
    '/*',
    `  Content-Security-Policy: ${contentSecurityPolicy(styleHashes)}`,
    '  X-Frame-Options: DENY',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    '  Cross-Origin-Opener-Policy: same-origin',
    '  Strict-Transport-Security: max-age=31536000',
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/assets/tutor.worker-*',
    '  ! Content-Security-Policy',
    "  Content-Security-Policy: default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; connect-src 'self' https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/ https://*.cdn.hf.co https://*.xethub.hf.co",
    '',
    '/techvisual-offline.js',
    '  Cache-Control: no-cache',
    '',
  ].join('\n');
}
