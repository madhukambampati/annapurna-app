# TechVisual search strategy

## When a page can appear in search

Every local build, direct upload and Cloudflare Pages preview emits one
`<meta name="robots" content="noindex">` per page. This matches Cloudflare's
[preview deployment header](https://developers.cloudflare.com/pages/configuration/preview-deployments/#prevent-preview-deployments-from-appearing-in-search-results).
Do not strip or override `X-Robots-Tag: noindex` on a preview. A preview URL
is still accessible to anyone who has the link.

Only a Cloudflare Pages build of the official project's production branch
`main` can emit `index,follow` for public pages. The canonical origin must
be `https://techvisual.pages.dev`. The app also checks the browser origin
before allowing indexing after navigation. See [Deployment](DEPLOYMENT.md)
for the build checks. Changing `SITE_URL` alone cannot make a preview indexable.

Search, Learning Help, My Learning, the diagram engine preview and the 404
page keep `noindex` in all environments. They have no canonical link and are
absent from the sitemap. The same exclusions apply to draft career paths
and topics without lessons.

## What crawlers receive

- `scripts/prerender.mjs` writes static HTML for each route, including a
  unique title, description and readable fallback. Public pages have a
  canonical URL, Open Graph and Twitter card metadata, a 1200×630 social
  image and breadcrumb JSON-LD where applicable.
- `src/seo/meta.ts` supplies the same robots policy to the prerenderer and
  React. React replaces the managed tags when a learner changes pages.
- Previews keep the public links, breadcrumbs and **372 public sitemap
  entries** available for testing. Sitemap membership describes which pages
  are eligible at launch. The robots directive determines whether the
  current deployment permits indexing.
- `robots.txt` allows fetching pages so crawlers can read their `noindex`
  tags. It points to the sitemap for that build. Blocking the entire site
  in this file would prevent crawlers from seeing the tags.

## Content and checks

Use one clear question per page, a specific description and links to
related lessons, labs, scenarios and career paths. Keep personal data
out of URLs, titles and descriptions. Avoid pages created only for search.

`src/seo/siteUrl.test.ts` covers branch and origin selection.
`src/seo/seo.test.ts` compares both policies across all routes.
`e2e/seo.spec.ts` checks the initial HTML, sitemap and navigation in a
local preview.

## After a separately approved public launch

Verify the production response headers, source HTML and rendered head
against [the launch checklist](DEPLOYMENT.md#launch-checklist). The
owner may then submit the production sitemap to Google Search Console
and Bing Webmaster Tools. Permission to index does not guarantee inclusion.
