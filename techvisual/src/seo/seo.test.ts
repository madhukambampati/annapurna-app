import { describe, expect, it } from 'vitest';
import { DEFAULT_SITE_URL } from '../../scripts/site-url.mjs';
import redirects from '../../public/_redirects?raw';
import { LESSONS, lessonPath } from '../lessons/registry';
import { LANGUAGE_COURSES, MODULE_COUNT } from '../programming/catalogue';
import { lessonContent } from './sitePages';
import { headTags } from './meta';
import { entriesForPath, escapeHtml, fileForPath, headersFile, ogCards, prerenderPages, renderNotFound, renderPage, renderTag, robotsTxt, sitemapXml } from './pages';

const ORIGIN = 'https://example.test';
const TEMPLATE = `<!doctype html><html lang="en"><head><title>Old</title>
<meta data-managed name="description" content="old" />
</head><body><div id="root"></div><!--noscript--></body></html>`;

describe('head tags', () => {
  it('include canonical, absolute OG image and breadcrumb JSON-LD', () => {
    const tags = headTags(
      { title: 'T', description: 'D', path: '/learn/testing/api-testing', image: '/og/api-testing-en.jpg', breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'API', path: '/learn/testing/api-testing' }] },
      ORIGIN,
    );
    expect(tags.filter((t) => t.tag === 'link')).toEqual([{ tag: 'link', rel: 'canonical', href: `${ORIGIN}/learn/testing/api-testing` }]);
    expect(tags).toContainEqual({ tag: 'meta', attr: 'property', key: 'og:image', content: `${ORIGIN}/og/api-testing-en.jpg` });
    const ld = tags.find((t) => t.tag === 'script');
    expect(ld && ld.tag === 'script' && JSON.parse(ld.json)['@type']).toBe('BreadcrumbList');
  });

  it('noindex pages get no canonical', () => {
    const tags = headTags({ title: 'T', description: 'D', path: '/search', noindex: true }, ORIGIN);
    expect(tags.some((t) => t.tag === 'link')).toBe(false);
    expect(tags).toContainEqual({ tag: 'meta', attr: 'name', key: 'robots', content: 'noindex' });
  });

  it('JSON-LD cannot close its script element', () => {
    expect(renderTag({ tag: 'script', type: 'application/ld+json', json: '{"a":"</script>"}' })).not.toContain('</script>"');
  });
});

describe('prerendered pages', () => {
  const pages = prerenderPages(ORIGIN);

  it('cover home and every lesson at its meaningful URL', () => {
    const files = pages.map((p) => p.file);
    expect(files).toContain('index.html');
    expect(files).toContain('learn/kubernetes/self-healing.html');
    for (const l of LESSONS) expect(files).toContain(fileForPath(lessonPath(l)));
    expect(files.some((f) => f.startsWith('en/') || f.startsWith('te/'))).toBe(false);
  });

  it('explains the visitor counter separately from Web Analytics without JavaScript', () => {
    const html = pages.find(p => p.path === '/privacy')!.noscriptHtml;
    expect(html).toContain('id="visitor-count"');
    expect(html).toContain('Global Privacy Control');
    expect(html).toContain('Cloudflare Web Analytics is off');
  });

  it('opens My Learning with an immediate status, no invented stats and its own module preload', () => {
    const page = pages.find(p => p.path === '/my-learning')!;
    expect(page.noindex).toBe(true);
    expect(entriesForPath(page.path)).toEqual(['src/pages/my-learning/MyLearningPage.tsx']);
    expect(page.openingHtml).toContain('<h1>My Learning</h1>');
    expect(page.openingHtml).toContain('Your progress stays in this browser.');
    expect(page.openingHtml).toContain('role="status">Loading your saved activities');
    expect(page.openingHtml).not.toMatch(/0 XP|Nothing here yet/);
    expect(page.noscriptHtml).toContain('needs JavaScript');
  });

  it('renders the programming hub and each language with its own examples and preloads', () => {
    const hub = pages.find(p => p.path === '/programming')!;
    const entry = 'src/programming/ProgrammingPage.tsx';
    expect(entriesForPath(hub.path)).toEqual([entry]);
    expect(entriesForPath('/programming/unknown')).toEqual([]);
    for (const { id, name, summary } of LANGUAGE_COURSES) {
      const path = hub.path + '/' + id;
      expect(hub.noscriptHtml).toContain(`href="${path}"`);
      const course = pages.find(p => p.path === path)!;
      expect(course.title).toContain(name);
      expect(course.noindex).toBe(false);
      expect(course.openingHtml).toContain(escapeHtml(summary));
      expect(course.noscriptHtml).toContain('href="/programming"');
      expect(course.noscriptHtml.match(/<code>/g)).toHaveLength(MODULE_COUNT);
      expect(course.noscriptHtml.match(/<details>/g)).toHaveLength(MODULE_COUNT);
      expect(entriesForPath(path)).toEqual([entry, 'src/programming/' + id + '.ts', 'src/programming/courses/' + id + '.ts']);
    }
  });

  it('gives each lesson its own definition, purpose, example and unscored question, even without JavaScript', () => {
    const meanings = new Set<string>();
    const examples = new Set<string>();
    for (const lesson of LESSONS) {
      const html = pages.find(p => p.path === lessonPath(lesson))!.noscriptHtml;
      const intro = lessonContent(lesson.id).introduction;
      let previous = -1;
      for (const field of ['question', 'meaning', 'purpose', 'example', 'check', 'answer'] as const) {
        const pos = html.indexOf(escapeHtml(intro[field]), previous + 1);
        expect(pos, lesson.id + ' ' + field).toBeGreaterThan(previous);
        previous = pos;
      }
      for (const [term, meaning] of Object.entries(lessonContent(lesson.id).vocabulary)) {
        expect(html, lesson.id).toContain('<dt>' + escapeHtml(term) + '</dt><dd>' + escapeHtml(meaning) + '</dd>');
      }
      meanings.add(intro.meaning);
      examples.add(intro.example);
    }
    expect(meanings.size).toBe(LESSONS.length);
    expect(examples.size).toBe(LESSONS.length);
  });

  it('have unique paths, titles and descriptions for indexable pages', () => {
    const idx = pages.filter((p) => !p.noindex);
    expect(new Set(pages.map((p) => p.path)).size).toBe(pages.length);
    expect(new Set(idx.map((p) => p.title)).size).toBe(idx.length);
    const descs = idx.map((p) => p.tags.find((t) => t.tag === 'meta' && t.key === 'description'));
    expect(new Set(descs.map((d) => d && d.tag === 'meta' && d.content)).size).toBe(idx.length);
  });

  it('render title, one description and noscript content', () => {
    const page = pages.find((p) => p.path === '/learn/system-design/load-balancing')!;
    const html = renderPage(TEMPLATE, page);
    expect(html).not.toContain('<title>Old</title>');
    expect(html.match(/name="description"/g)).toHaveLength(1);
    expect(html).toContain('<noscript><main class="noscript">');
    expect(html).toContain(`href="${ORIGIN}/learn/system-design/load-balancing"`);
  });

  it('provides the same optional creator links without scripts or tracking parameters', () => {
    const home = pages.find(p => p.path === '/')!.noscriptHtml;
    const sponsors = pages.find(p => p.path === '/sponsors')!.noscriptHtml;
    for (const html of [home, sponsors]) {
      expect(html).toContain('href="https://buymeacoffee.com/madhubabu" rel="noopener noreferrer"');
      expect(html).not.toMatch(/<(?:iframe|script|form)\b/i);
    }
    expect(home).toContain('href="/sponsors"');
    expect(sponsors).toContain('href="https://x.com/madhubabuKM" rel="noopener noreferrer"');
    expect(sponsors).toContain('TechVisual has no sponsors at the moment.');
  });

  it('escape text', () => {
    expect(escapeHtml('a < b & "c"')).toBe('a &lt; b &amp; &quot;c&quot;');
    for (const p of pages) expect(p.noscriptHtml).not.toMatch(/<script/i);
  });

  it('keeps a readable 404 with a working home link while the router loads', () => {
    const html = renderNotFound(TEMPLATE);
    for (const id of ['qa-engineer', 'frontend', 'data-analyst']) {
      expect(html).toContain(`href="/career-paths/${id}"`);
      expect(prerenderPages(ORIGIN).some(page => page.path === '/career-paths/' + id)).toBe(true);
    }
    expect(html).toContain('name="robots" content="noindex"');
    expect(html).toContain('<html lang="en" data-opening>');
    expect(html).toContain('<noscript><p>Search needs JavaScript. You can <a href="/learn">browse lessons</a>');
    expect(html).not.toContain('<form');
    expect(html).toMatch(/<main id="first-read"[^>]*>[^]*<h1>Page not found<\/h1>[^]*<a href="\/">[^]*<\/main><div id="root">/);
  });

  it('starts every published lazy page in parallel with the shell', () => {
    for (const { path } of pages) {
      if (path === '/') continue;
      expect(entriesForPath(path)[0], path).toMatch(/^src\/.+Page\.tsx$/);
    }
  });
});

describe('sitemap and robots', () => {
  it('protects every preview while only public routes can be indexed in production', () => {
    const privatePaths = ['/engine-preview', '/help', '/my-learning', '/search'];
    for (const launch of [false, true]) {
      const pages = prerenderPages(DEFAULT_SITE_URL, launch);
      expect(pages.filter(p => p.noindex).map(p => p.path).sort()).toEqual(privatePaths);
      for (const page of pages) {
        const directive = launch && !privatePaths.includes(page.path) ? 'index,follow' : 'noindex';
        const html = renderPage(TEMPLATE, page);
        expect(html.match(/name="robots" content="[^"]+"/g), page.path).toEqual([`name="robots" content="${directive}"`]);
        expect(html.includes('rel="canonical"'), page.path).toBe(!page.noindex);
      }
    }
  });

  it('list only indexable pages', () => {
    const xml = sitemapXml(ORIGIN);
    const pages = prerenderPages(ORIGIN);
    expect(xml.match(/<url>/g)).toHaveLength(pages.filter((p) => !p.noindex).length);
    expect(xml.match(/<url>/g)).toHaveLength(388 + 1 + 50 + 10 + 12 + 10);
    expect(xml).toContain(`<loc>${ORIGIN}/learn/testing/api-testing</loc>`);
    for (const path of ['/search', '/my-learning', '/help']) {
      expect(xml).not.toContain(`<loc>${ORIGIN}${path}</loc>`);
    }
    expect(robotsTxt(ORIGIN)).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
  });
});

describe('legacy redirects', () => {
  it('every old /en/<lesson> URL redirects permanently to the new lesson URL', () => {
    // Only lessons published before the move to language-free URLs had /en/ addresses.
    const legacy = ['load-balancing', 'open-a-website', 'docker-image-vs-container', 'kubernetes-node-failure', 'api-testing', 'classes-and-objects', 'hashing', 'stack-and-queue', 'linked-list', 'how-llms-work', 'rag', 'ai-agent-loop'];
    for (const l of LESSONS.filter((x) => legacy.includes(x.id))) expect(redirects).toMatch(new RegExp(`^/en/${l.id}\\s+${lessonPath(l)}\\s+301$`, 'm'));
  });
});

describe('first paint', () => {
  it('keeps cacheable CSS and shows the real definition before JS', () => {
    const css = '<link rel="stylesheet" crossorigin href="/assets/main.css">';
    const page = prerenderPages(ORIGIN).find(p => p.path.endsWith('/variables-types-and-memory'))!;
    const html = renderPage(TEMPLATE.replace('</head>', css + '</head>'), page);
    expect(html).toContain(css);
    expect(html).not.toContain('<style>');
    expect(html.split('<div id="root">')[0]).toContain(escapeHtml(lessonContent('variables-types-memory').introduction.meaning));
    expect(headersFile()).toContain("style-src 'self';");
  });

  it('uses the current tagline for the website and every share card', () => {
    const tagline = 'Learn. Visualize. Practice. Grow Your Career.';
    const home = prerenderPages(ORIGIN).find(p => p.path === '/')!;
    expect(home.title).toContain(tagline);
    for (const key of ['og:title', 'twitter:title']) expect(home.tags).toEqual(expect.arrayContaining([expect.objectContaining({ key, content: home.title })]));
    expect(ogCards()).toHaveLength(LESSONS.length + 1);
    for (const card of ogCards()) expect([card.title, card.tagline]).toContain(tagline);
  });
});

describe('Cloudflare _headers', () => {
  it('limits scripts and connections to this origin while analytics is disabled', () => {
    const file = headersFile(['sha256-abc=']);
    expect(file.startsWith('/*\n')).toBe(true);
    expect(file).toContain('  Referrer-Policy: strict-origin\n');
    expect(file).toContain("script-src 'self';");
    expect(file).toContain("connect-src 'self';");
    expect(file).not.toContain('cloudflareinsights.com');
    expect(file).toContain("style-src 'self' 'sha256-abc=';");
    expect(file).not.toContain('unsafe-inline');
    expect(file).toContain("frame-ancestors 'none'");
    expect(file).toMatch(/\/assets\/\*\n {2}Cache-Control: public, max-age=31536000, immutable/);
  });

  it('every header line is indented under a path and short enough', () => {
    for (const line of headersFile(['sha256-abc=']).split('\n').filter(Boolean)) {
      expect(line.startsWith('/') || line.startsWith('  ')).toBe(true);
      expect(line.length).toBeLessThan(2000);
    }
  });
});

it('preloads just the requested lesson and its body, keeping other lessons lazy', () => {
  expect(entriesForPath('/')).toEqual([]);
  for (const lesson of LESSONS) {
    expect(entriesForPath(lessonPath(lesson))).toEqual([
      'src/pages/LessonPage.tsx', 'src/lessons/' + lesson.id + '/Lesson.tsx', 'content/' + lesson.id + '/en.json',
    ]);
  }
});
