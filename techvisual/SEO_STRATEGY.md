# TechVisual — SEO strategy

## Technical

- **Prerendered HTML for every route** (`scripts/prerender.mjs`): each page in
  `sitePages()` and `EXTRA_PAGES()` gets its own `index.html` with title,
  description, canonical, Open Graph/Twitter tags, a 1200×630 OG image,
  breadcrumb and page JSON-LD (with `<` escaped), and a no-JavaScript fallback
  body containing the page's real text and links.
- **Sitemap and robots** generated at build time from the same page list; only
  indexable pages are in the sitemap. `SITE_URL` sets the origin.
- **Noindex** for personal or unfinished pages: My Learning, search, topics
  with no published lesson yet, and draft career paths. Noindex pages are still
  prerendered but get no canonical and are left out of the sitemap.
- **Clean URLs**: `/learn/<topic>/<lesson>`, `/career-paths/<id>`,
  `/labs/<id>`, `/troubleshooting/<id>`, `/compare/<id>`, `/interviews/<path>`,
  `/assessments/<id>`, `/projects/<id>`, `/workplace/<id>`.
- **Performance**: route-level code splitting, system fonts, no third-party
  scripts; Lighthouse ≥ 90 was measured for the original lesson pages (ROADMAP).

## Content

- One clear search intent per page ("how does a load balancer work",
  "kubernetes node not ready", "docker image vs container").
- Meta descriptions 120–160 characters, written per page, never generated filler.
- Comparison and troubleshooting pages target practical questions people search
  during real work.
- Internal links: lessons ↔ labs ↔ incidents ↔ career paths ↔ projects.
- No keyword stuffing, doorway pages, or pages for planned content.

## Checks

`src/seo/seo.test.ts` (tags, escaping, noindex rules) and `e2e/seo.spec.ts`
(prerendered HTML, sitemap, robots) run in CI.

## Owner steps after a public launch

Add the domain to Google Search Console and Bing Webmaster Tools and submit
`/sitemap.xml`. These are external account changes for the owner.
