# Deploying TechVisual to Cloudflare Pages

> **Status: configured, not deployed.** Nothing in this repository deploys
> automatically. The owner decides when (and whether) to deploy. No paid
> services, domains or subscriptions are needed.

## What the build produces

`npm run build` writes a fully static site to `techvisual/dist/`:

| File | Purpose |
|---|---|
| `en.html`, `te.html`, `en/<lesson>.html`, `te/<lesson>.html` | Prerendered pages (12) with their own title, description, canonical, hreflang, OG tags and a no-JavaScript fallback |
| `index.html` | SPA fallback for any other path (`noindex,follow`) |
| `assets/*` | Content-hashed JS, CSS, fonts and lesson content chunks |
| `og/*.jpg` | Social preview images |
| `sitemap.xml`, `robots.txt` | For search engines |
| `_headers` | Security headers and caching rules, read by Cloudflare Pages |

Cloudflare Pages serves `/en/load-balancing` from `en/load-balancing.html`, and
because there is no top-level `404.html` it serves `index.html` for unknown
paths, so the app's own "not found" page handles them. No `_redirects` file is
needed.

## Headers (`_headers`, generated at build time)

- **Content-Security-Policy:** only same-origin scripts, styles, fonts, images
  and requests apart from the documented Cloudflare analytics allowlist.
  No inline script permissions, framing or plugins. Serve the generated
  `_headers` and hashed stylesheet together. Use `npm run build` to generate them.
- `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
  a restrictive `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`
  and `Strict-Transport-Security: max-age=31536000`.
- `/assets/*` is cached for a year (`immutable`), which is safe because those
  file names change whenever their content changes. Everything else keeps
  Cloudflare's default (revalidate on every request).

The e2e suite (`e2e/security-headers.spec.ts`) applies the generated CSP to
real pages and fails on any violation.

## One-time setup (owner, in the Cloudflare dashboard)

1. Create a free Cloudflare account if needed. **Do not buy anything**; the free
   Pages plan and the free `*.pages.dev` subdomain are enough.
2. Workers & Pages → Create → Pages → connect the GitHub repository.
3. Build settings:
   - Production branch: the branch you choose to publish from (for example
     `main` after merging).
   - Framework preset: **None**.
   - Root directory: **`techvisual`**
   - Build command: **`npm ci && npm run build`**
   - Build output directory: **`dist`**
4. Environment variables (Production and Preview):
   - `SITE_URL` = the site's public https origin, for example
     `https://<project-name>.pages.dev` or your own domain later. This is used
     for canonical links, hreflang, OG URLs and the sitemap. Without it the
     build uses the placeholder `https://techvisual.pages.dev` and prints a
     warning.
   - Preview builds (any branch other than `PRODUCTION_BRANCH`, default
     `main`) always use Cloudflare's `CF_PAGES_URL`, even when `SITE_URL` is
     set, so their canonical, OG and sitemap URLs work on the preview itself
     (DECISIONS.md D-022).
   - `NODE_VERSION` = `22` (also pinned in `techvisual/.nvmrc`).
5. Save and deploy, **only after the owner approves going live**.

For a Wrangler preview of `techvisual/fresher-roadmaps`, build with
`SITE_URL=https://techvisual-fresher-roadmaps.techvisual.pages.dev`. The
branch alias gives canonical URLs, Open Graph metadata and sitemap entries
a consistent host across unique deployment URLs. This setting is specific
to the preview. Configure the production site's origin separately.

Preview deployments (other branches) get `X-Robots-Tag: noindex` from
Cloudflare automatically, so they will not compete with the production site in
search results.

## Before going live: checklist

- [ ] Owner has reviewed and approved the Telugu text (change each file's
      `_meta.status` only after approval).
- [ ] `SITE_URL` is set to the real origin.
- [ ] CI is green on the commit being deployed.
- [ ] After the first deploy: open `/`, `/en`, `/te`, a lesson in each language,
      `/sitemap.xml`, `/robots.txt`; check the response headers in the browser's
      developer tools; share one lesson link in a chat app to see its preview.
- [ ] Optionally submit `sitemap.xml` in Google Search Console (free).

## Optional: cookieless analytics (needs owner approval)

Not enabled. If the owner approves, Cloudflare Web Analytics is free and
cookieless. Enabling it adds a Cloudflare script, so the CSP in
`src/seo/pages.ts` (`contentSecurityPolicy`) must be extended to allow that
script and its reporting endpoint. Check the exact hosts in Cloudflare's
documentation at that time, update the privacy line in the footer and
`REQUIREMENTS.md`, and keep the security-headers e2e test passing.

## Custom domain (later, optional)

A domain costs money, so it needs an explicit owner decision. If one is added,
set `SITE_URL` to it and rebuild; canonical URLs and the sitemap follow.
